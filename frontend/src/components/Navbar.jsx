import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark px-3 px-sm-4 py-3" style={{ backgroundColor: '#312e81' }}>
      <Link className="navbar-brand-custom" to="/">
        <span className="brand-text-main">LeaveSense</span>
        <span className="brand-text-sub">AI-Powered Leave Management</span>
      </Link>

      <div className="d-flex flex-wrap ms-auto nav-actions">
        {user && user.role === 'employee' && (
          <>
            <Link className="nav-link-pill" to="/employee/dashboard">Dashboard</Link>
            <Link className="nav-link-pill" to="/employee/apply-leave">Apply Leave</Link>
            <Link className="nav-link-pill" to="/employee/my-leaves">My Leaves</Link>
          </>
        )}

        {user && user.role === 'admin' && (
          <>
            <Link className="nav-link-pill" to="/admin/dashboard">Dashboard</Link>
            <Link className="nav-link-pill" to="/admin/manage-leaves">Manage Leaves</Link>
          </>
        )}

        {user && (
          <button className="nav-link-pill" onClick={handleLogout}>
            Logout
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;