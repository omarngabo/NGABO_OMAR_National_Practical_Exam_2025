import { Link, useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../services/api';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try { await logout(); } catch (err) { console.error(err); }
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar">
      <div className="nav-brand">SIMS</div>
      <div className="nav-links">
        <Link to="/spare-part" className={isActive('/spare-part')}>SparePart</Link>
        <Link to="/stock-in" className={isActive('/stock-in')}>StockIn</Link>
        <Link to="/stock-out" className={isActive('/stock-out')}>StockOut</Link>
        <Link to="/daily-stock-status" className={isActive('/daily-stock-status')}>Daily Stock</Link>
        <Link to="/daily-stockout-report" className={isActive('/daily-stockout-report')}>StockOut Report</Link>
        <Link to="/reports" className={isActive('/reports')}>Reports</Link>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </div>
    </nav>
  );
}