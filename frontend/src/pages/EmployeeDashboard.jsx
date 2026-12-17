import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyLeaves } from '../services/api';
import StatusBadge from '../components/StatusBadge';

const EmployeeDashboard = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const leavesData = await getMyLeaves();
        setLeaves(leavesData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const pendingCount = leaves.filter((l) => l.status === 'Pending').length;
  const approvedCount = leaves.filter((l) => l.status === 'Approved').length;
  const recentLeaves = leaves.slice(0, 5);

  if (loading) return <div className="text-center mt-5">Loading dashboard...</div>;

  return (
    <div className="container mt-4">
      <h3 className="mb-4">My Dashboard</h3>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row mb-4">
        <div className="col-md-4 mb-3">
          <div className="card text-center shadow-sm">
            <div className="card-body">
              <h6 className="text-muted">Pending Requests</h6>
              <h2>{pendingCount}</h2>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card text-center shadow-sm">
            <div className="card-body">
              <h6 className="text-muted">Approved Requests</h6>
              <h2>{approvedCount}</h2>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card text-center shadow-sm">
            <div className="card-body">
              <h6 className="text-muted">Total Applications</h6>
              <h2>{leaves.length}</h2>
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5>Recent Requests</h5>
        <Link to="/employee/apply-leave" className="btn btn-primary btn-sm">
          + Apply for Leave
        </Link>
      </div>

      {recentLeaves.length === 0 ? (
        <p className="text-muted">No leave requests yet.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover">
            <thead className="table-light">
              <tr>
                <th>Type</th>
                <th>From</th>
                <th>To</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentLeaves.map((leave) => (
                <tr key={leave._id}>
                  <td>{leave.leaveType}</td>
                  <td>{new Date(leave.fromDate).toLocaleDateString()}</td>
                  <td>{new Date(leave.toDate).toLocaleDateString()}</td>
                  <td><StatusBadge status={leave.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default EmployeeDashboard;