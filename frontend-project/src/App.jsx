import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import SparePart from './pages/SparePart';
import StockIn from './pages/StockIn';
import StockOut from './pages/StockOut';
import Reports from './pages/Reports';
import DailyStockStatus from './pages/DailyStockStatus';
import DailyStockOutReport from './pages/DailyStockOutReport';
import Login from './pages/Login';
import { checkSession } from './services/api';

function App() {
  const location = useLocation();
  const showNavbar = location.pathname !== '/login';
  const [isAuthenticated, setIsAuthenticated] = useState(null);

  useEffect(() => {
    verifySession();
  }, [location]);

  const verifySession = async () => {
    if (location.pathname === '/login') {
      setIsAuthenticated(false);
      return;
    }
    try {
      const data = await checkSession();
      setIsAuthenticated(data.authenticated);
    } catch (err) {
      setIsAuthenticated(false);
    }
  };

  if (isAuthenticated === null) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <>
      {showNavbar && isAuthenticated && <Navbar />}
      <Routes>
        <Route 
          path="/login" 
          element={isAuthenticated ? <Navigate to="/spare-part" /> : <Login />} 
        />
        <Route 
          path="/spare-part" 
          element={isAuthenticated ? <SparePart /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/stock-in" 
          element={isAuthenticated ? <StockIn /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/stock-out" 
          element={isAuthenticated ? <StockOut /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/daily-stock-status" 
          element={isAuthenticated ? <DailyStockStatus /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/daily-stockout-report" 
          element={isAuthenticated ? <DailyStockOutReport /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/reports" 
          element={isAuthenticated ? <Reports /> : <Navigate to="/login" />} 
        />
        <Route path="/" element={<Navigate to={isAuthenticated ? "/spare-part" : "/login"} />} />
      </Routes>
    </>
  );
}

export default App;