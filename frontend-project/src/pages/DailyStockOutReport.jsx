import { useState, useEffect } from 'react';
import { getDailyStockOutReport } from '../services/api';

export default function DailyStockOutReport() {
  const [reportData, setReportData] = useState({ records: [], summary: {} });
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try { const data = await getDailyStockOutReport(); setReportData(data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const { records, summary } = reportData;

  return (
    <div className="page">
      <h1>Daily StockOut Report</h1>
      
      <div className="reports-grid">
        <div className="report-card"><h3>Transactions</h3><p className="report-value" style={{ color: '#60a5fa' }}>{summary.totalTransactions || 0}</p></div>
        <div className="report-card"><h3>Quantity Out</h3><p className="report-value" style={{ color: '#fb7185' }}>{summary.totalQuantity || 0}</p></div>
        <div className="report-card"><h3>Total Value</h3><p className="report-value" style={{ color: '#fbbf24' }}>{(summary.totalValue || 0).toLocaleString()}</p></div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead><tr><th>ID</th><th>Spare Name</th><th>Quantity</th><th>Unit Price</th><th>Total Price</th><th>Date</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan="6" className="loading">Loading...</td></tr> :
            records.length === 0 ? <tr><td colSpan="6" className="empty-state">No records</td></tr> :
            records.map(r => (
              <tr key={r.StockOutID}>
                <td style={{ color: '#64748b' }}>{r.StockOutID}</td>
                <td style={{ fontWeight: 600 }}>{r.SpareName}</td>
                <td><span className="badge badge-red">{r.StockOutQuantity}</span></td>
                <td>{r.StockOutUnitPrice} FRW</td>
                <td style={{ fontWeight: 600, color: '#fbbf24' }}>{Number(r.StockOutTotalPrice).toLocaleString()} FRW</td>
                <td style={{ color: '#94a3b8' }}>{r.StockOutDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}