import { useState, useEffect } from 'react';
import { getMyLeaves } from '../services/api';
import StatusBadge from '../components/StatusBadge';

const MyLeaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        const data = await getMyLeaves();
        setLeaves(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaves();
  }, []);

  if (loading) return <div className="text-center mt-5">Loading your leaves...</div>;

  return (
    <div className="container mt-4">
      <h3 className="mb-4">My Leave History</h3>

      {error && <div className="alert alert-danger">{error}</div>}

      {leaves.length === 0 ? (
        <p className="text-muted">You haven't applied for any leave yet.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover">
            <thead className="table-light">
              <tr>
                <th>Type</th>
                <th>From</th>
                <th>To</th>
                <th>Days</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Admin Remark</th>
              </tr>
            </thead>
            <tbody>
              {leaves.map((leave) => (
                <tr key={leave._id}>
                  <td>{leave.leaveType}</td>
                  <td>{new Date(leave.fromDate).toLocaleDateString()}</td>
                  <td>{new Date(leave.toDate).toLocaleDateString()}</td>
                  <td>{leave.totalDays}</td>
                  <td>{leave.reason}</td>
                  <td><StatusBadge status={leave.status} /></td>
                  <td>{leave.adminRemark || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyLeaves;