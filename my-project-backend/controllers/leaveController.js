const Leave = require('../models/Leave');
const User = require('../models/User');
const { detectPriority } = require('../utils/smartPriorityDetector');

const calculateWorkingDays = (fromDate, toDate) => {
  let count = 0;
  const currentDate = new Date(fromDate);

  while (currentDate <= toDate) {
    if (currentDate.getDay() !== 0) {
      count++;
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return count;
};

const applyLeave = async (req, res) => {
  try {
    const { leaveType, fromDate, toDate, reason } = req.body;

    if (!leaveType || !fromDate || !toDate || !reason) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const from = new Date(fromDate);
    const to = new Date(toDate);

    if (to < from) {
      return res.status(400).json({ message: '"To date" cannot be before "From date"' });
    }

    const totalDays = calculateWorkingDays(from, to);

    if (totalDays === 0) {
      return res.status(400).json({ message: 'Selected date range contains no valid leave days (only Sunday selected)' });
    }

    const user = await User.findById(req.user._id);

    if (user.leaveBalance < totalDays) {
      return res.status(400).json({
        message: `Insufficient leave balance. You have ${user.leaveBalance} day(s) left, but requested ${totalDays} day(s).`,
      });
    }

    const { priority, method } = await detectPriority(reason);

    const leave = await Leave.create({
      employeeId: user._id,
      employeeName: user.name,
      employeeEmail: user.email,
      leaveType,
      fromDate: from,
      toDate: to,
      totalDays,
      reason,
      priority,
      priorityDetectedBy: method,
      status: 'Pending',
    });

    res.status(201).json({
      message: 'Leave applied successfully',
      leave,
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getMyLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({ employeeId: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json(leaves);

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getAllLeaves = async (req, res) => {
  try {
    const { status, priority } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const leaves = await Leave.find(filter).sort({ createdAt: -1 });

    const sortedLeaves = leaves.sort((a, b) => {
      if (a.priority === b.priority) return 0;
      return a.priority === 'Urgent' ? -1 : 1;
    });

    res.status(200).json(sortedLeaves);

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateLeaveStatus = async (req, res) => {
  try {
    const { status, adminRemark } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be either Approved or Rejected' });
    }

    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    if (leave.status !== 'Pending') {
      return res.status(400).json({ message: `This leave has already been ${leave.status}` });
    }

    leave.status = status;
    leave.adminRemark = adminRemark || '';
    await leave.save();

    if (status === 'Approved') {
      const employee = await User.findById(leave.employeeId);
      employee.leaveBalance -= leave.totalDays;
      await employee.save();
    }

    res.status(200).json({
      message: `Leave ${status.toLowerCase()} successfully`,
      leave,
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { 
  applyLeave, 
  getMyLeaves, 
  getAllLeaves, 
  updateLeaveStatus 
};