import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllLeaves } from '../services/api';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const RADIAN = Math.PI / 180;

const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent === 0) return null;

  if (percent === 1) {
    return (
      <text x={cx} y={cy} fill="#334155" textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700}>
        100%
      </text>
    );
  }

  const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central" fontSize={14} fontWeight={700} style={{ textShadow: '0 1px 2px rgba(0,0,0,0.25)' }}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const color = payload[0].payload.fill;

  return (
    <div style={{
      backgroundColor: '#fff',
      border: '1px solid var(--color-border)',
      borderRadius: '8px',
      padding: '8px 12px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
      fontSize: '13px',
      fontWeight: 700,
      color: color,
    }}>
      {payload[0].name}: {payload[0].value}
    </div>
  );
};

const AdminDashboard = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        const data = await getAllLeaves();
        setLeaves(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaves();
  }, []);

  if (loading) return <div className="text-center mt-5">Loading dashboard...</div>;

  const totalCount = leaves.length;
  const pendingCount = leaves.filter((l) => l.status === 'Pending').length;
  const approvedCount = leaves.filter((l) => l.status === 'Approved').length;
  const rejectedCount = leaves.filter((l) => l.status === 'Rejected').length;
  const urgentCount = leaves.filter((l) => l.priority === 'Urgent').length;
  const normalCount = leaves.filter((l) => l.priority === 'Normal').length;

  const priorityData = [
    { name: 'Urgent', value: urgentCount },
    { name: 'Normal', value: normalCount },
  ];

  const statusData = [
    { name: 'Approved', value: approvedCount },
    { name: 'Rejected', value: rejectedCount },
    { name: 'Pending', value: pendingCount },
  ];

  const PRIORITY_COLORS = ['#f97316', '#64748b'];
  const STATUS_COLORS = ['#16a34a', '#dc2626', '#eab308'];

  return (
    <div className="container mt-4">
      <h3 className="mb-4">Admin Dashboard</h3>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <div className="card text-center shadow-sm">
            <div className="card-body">
              <h6 className="text-muted">Total Requests</h6>
              <h2>{totalCount}</h2>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card text-center shadow-sm">
            <div className="card-body">
              <h6 className="text-muted">Pending</h6>
              <h2 className="text-warning">{pendingCount}</h2>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card text-center shadow-sm">
            <div className="card-body">
              <h6 className="text-muted">Urgent (Pending)</h6>
              <h2 className="text-danger">
                {leaves.filter((l) => l.priority === 'Urgent' && l.status === 'Pending').length}
              </h2>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card text-center shadow-sm">
            <div className="card-body">
              <h6 className="text-muted">Approved</h6>
              <h2 className="text-success">{approvedCount}</h2>
            </div>
          </div>
        </div>
      </div>

      {totalCount === 0 ? (
        <p className="text-muted">No leave data yet to display charts.</p>
      ) : (
        <div className="row mb-4">
          <div className="col-md-6 mb-3">
            <div className="card shadow-sm">
              <div className="card-body">
                <h6 className="text-center mb-3">Priority Breakdown</h6>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
                    <Pie
                      data={priorityData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={85}
                      label={renderLabel}
                      labelLine={false}
                      isAnimationActive={false}
                    >
                      {priorityData.map((entry, index) => (
                        <Cell key={index} fill={PRIORITY_COLORS[index]} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} isAnimationActive={false} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="col-md-6 mb-3">
            <div className="card shadow-sm">
              <div className="card-body">
                <h6 className="text-center mb-3">Status Breakdown</h6>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={85}
                      label={renderLabel}
                      labelLine={false}
                      isAnimationActive={false}
                      stroke="none"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={index} fill={STATUS_COLORS[index]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} isAnimationActive={false} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      <Link to="/admin/manage-leaves" className="btn btn-primary">
        Go to Manage Leaves →
      </Link>
    </div>
  );
};

export default AdminDashboard;