import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { applyLeave } from '../services/api';

const ApplyLeave = () => {
  const [formData, setFormData] = useState({
    leaveType: 'Sick Leave',
    fromDate: '',
    toDate: '',
    reason: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  setError('');
  setSuccess('');
  setLoading(true);

  try {
    const result = await applyLeave(formData);
    setSuccess('Leave applied successfully!');

    setFormData({ leaveType: 'Sick Leave', fromDate: '', toDate: '', reason: '' });

    setTimeout(() => navigate('/employee/my-leaves'), 2000);

  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="container mt-4" style={{ maxWidth: '600px' }}>
      <h3 className="mb-4">Apply for Leave</h3>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit} className="card p-4 shadow-sm">
        <div className="mb-3">
          <label className="form-label">Leave Type</label>
          <select
            name="leaveType"
            className="form-select"
            value={formData.leaveType}
            onChange={handleChange}
            required
          >
            <option value="Sick Leave">Sick Leave</option>
            <option value="Casual Leave">Casual Leave</option>
            <option value="Emergency Leave">Emergency Leave</option>
            <option value="Vacation">Vacation</option>
          </select>
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">From Date</label>
            <input
              type="date"
              name="fromDate"
              className="form-control"
              value={formData.fromDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label">To Date</label>
            <input
              type="date"
              name="toDate"
              className="form-control"
              value={formData.toDate}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label">Reason</label>
          <textarea
            name="reason"
            className="form-control"
            rows="4"
            value={formData.reason}
            onChange={handleChange}
            placeholder="Describe your reason for leave..."
            required
          ></textarea>
        </div>

        <button type="submit" className="btn btn-primary w-100" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Application'}
        </button>
      </form>
    </div>
  );
};

export default ApplyLeave;