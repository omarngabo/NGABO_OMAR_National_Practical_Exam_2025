import { useState, useEffect } from 'react';
import { getDailyStockStatus } from '../services/api';

export default function DailyStockStatus() {
  const [stockData, setStockData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try { const data = await getDailyStockStatus(); setStockData(data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const totalStored = stockData.reduce((sum, s) => sum + s.StoredQuantity, 0);
  const totalStockOut = stockData.reduce((sum, s) => sum + s.StockOutQuantity, 0);
  const totalRemaining = stockData.reduce((sum, s) => sum + s.RemainingQuantity, 0);

  return (
    <div className="page">
      <h1>Daily Stock Status</h1>
      
      <div className="reports-grid">
        <div className="report-card"><h3>Total Stored</h3><p className="report-value" style={{ color: '#60a5fa' }}>{totalStored}</p></div>
        <div className="report-card"><h3>Total Stock Out</h3><p className="report-value" style={{ color: '#fb7185' }}>{totalStockOut}</p></div>
        <div className="report-card"><h3>Total Remaining</h3><p className="report-value" style={{ color: '#34d399' }}>{totalRemaining}</p></div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead><tr><th>Part ID</th><th>Spare Name</th><th>Stored Qty</th><th>Stock Out Qty</th><th>Remaining Qty</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan="5" className="loading">Loading...</td></tr> :
            stockData.length === 0 ? <tr><td colSpan="5" class="empty-state">No data</td></tr> :
            stockData.map(s => (
              <tr key={s.PartID}>
                <td style={{ color: '#64748b' }}>{s.PartID}</td>
                <td style={{ fontWeight: 600 }}>{s.SpareName}</td>
                <td><span className="badge" style={{ background: '#3b82f6/15', color: '#60a5fa', border: '1px solid #3b82f6/30' }}>{s.StoredQuantity}</span></td>
                <td><span className="badge badge-red">{s.StockOutQuantity}</span></td>
                <td><span className="badge badge-teal" style={{ fontWeight: 700 }}>{s.RemainingQuantity}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}