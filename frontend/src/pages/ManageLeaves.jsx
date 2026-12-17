import { useState, useEffect } from 'react';
import { getAllLeaves, updateLeaveStatus } from '../services/api';
import PriorityBadge from '../components/PriorityBadge';
import StatusBadge from '../components/StatusBadge';

const ManageLeaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [remarkInputs, setRemarkInputs] = useState({});
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const fetchLeaves = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);
      if (priorityFilter) params.append('priority', priorityFilter);

      const queryString = params.toString() ? `?${params.toString()}` : '';
      const data = await getAllLeaves(queryString);
      setLeaves(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, [statusFilter, priorityFilter]);

  const handleRemarkChange = (leaveId, value) => {
    setRemarkInputs({ ...remarkInputs, [leaveId]: value });
  };

  const handleAction = async (leaveId, status) => {
    setActionLoadingId(leaveId);
    setError('');
    try {
      await updateLeaveStatus(leaveId, {
        status,
        adminRemark: remarkInputs[leaveId] || '',
      });
      await fetchLeaves();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="container mt-4">
      <h3 className="mb-4">Manage Leave Requests</h3>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row mb-3">
        <div className="col-md-3 mb-2">
          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div className="col-md-3 mb-2">
          <select
            className="form-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="">All Priorities</option>
            <option value="Urgent">Urgent</option>
            <option value="Normal">Normal</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center mt-5">Loading leave requests...</div>
      ) : leaves.length === 0 ? (
        <p className="text-muted">No leave requests found.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Employee</th>
                <th>Type</th>
                <th>From</th>
                <th>To</th>
                <th>Days</th>
                <th>Reason</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Remark</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {leaves.map((leave) => (
                <tr key={leave._id}>
                  <td>{leave.employeeName}</td>
                  <td>{leave.leaveType}</td>
                  <td>{new Date(leave.fromDate).toLocaleDateString()}</td>
                  <td>{new Date(leave.toDate).toLocaleDateString()}</td>
                  <td>{leave.totalDays}</td>
                  <td style={{ maxWidth: '200px' }}>{leave.reason}</td>
                  <td><PriorityBadge priority={leave.priority} /></td>
                  <td><StatusBadge status={leave.status} /></td>
                  <td>
                    {leave.status === 'Pending' ? (
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Optional remark"
                        value={remarkInputs[leave._id] || ''}
                        onChange={(e) => handleRemarkChange(leave._id, e.target.value)}
                      />
                    ) : (
                      leave.adminRemark || '-'
                    )}
                  </td>
                  <td>
                    {leave.status === 'Pending' ? (
                      <div className="d-flex gap-1">
                        <button
                          className="btn btn-success btn-sm"
                          disabled={actionLoadingId === leave._id}
                          onClick={() => handleAction(leave._id, 'Approved')}
                        >
                          Approve
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          disabled={actionLoadingId === leave._id}
                          onClick={() => handleAction(leave._id, 'Rejected')}
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-muted">Done</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageLeaves;