import { useState, useEffect } from 'react';
import { getSpareParts, getStockIn, getStockOut } from '../services/api';

export default function Reports() {
  const [parts, setParts] = useState([]);
  const [stockIn, setStockIn] = useState([]);
  const [stockOut, setStockOut] = useState([]);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [partsData, inData, outData] = await Promise.all([getSpareParts(), getStockIn(), getStockOut()]);
    setParts(partsData); setStockIn(inData); setStockOut(outData);
  };

  const totalStockIn = stockIn.reduce((sum, s) => sum + s.StockInQuantity, 0);
  const totalStockOut = stockOut.reduce((sum, s) => sum + s.StockOutQuantity, 0);
  const totalStockOutValue = stockOut.reduce((sum, s) => sum + Number(s.StockOutTotalPrice), 0);
  const totalInventoryValue = parts.reduce((sum, p) => sum + Number(p.TotalPrice), 0);

  return (
    <div className="page">
      <h1>Reports & Analytics</h1>
      
      <div className="reports-grid">
        <div className="report-card"><h3>Total Spare Parts</h3><p className="report-value" style={{ color: '#6366f1' }}>{parts.length}</p></div>
        <div className="report-card"><h3>Total Stock In</h3><p className="report-value" style={{ color: '#34d399' }}>{totalStockIn}</p></div>
        <div className="report-card"><h3>Total Stock Out</h3><p className="report-value" style={{ color: '#fb7185' }}>{totalStockOut}</p></div>
        <div className="report-card"><h3>Stock Out Value</h3><p className="report-value" style={{ color: '#fbbf24' }}>{totalStockOutValue.toLocaleString()} FRW</p></div>
        <div className="report-card"><h3>Inventory Value</h3><p className="report-value" style={{ color: '#a78bfa' }}>{totalInventoryValue.toLocaleString()} FRW</p></div>
        <div className="report-card"><h3>Net Stock</h3><p className="report-value" style={{ color: '#2dd4bf' }}>{totalStockIn - totalStockOut}</p></div>
      </div>

      <h2>Spare Parts Inventory</h2>
      <div className="table-container">
        <table className="table">
          <thead><tr><th>Name</th><th>Category</th><th>Quantity</th><th>Unit Price</th><th>Total Value</th></tr></thead>
          <tbody>
            {parts.map(p => (
              <tr key={p.PartID}>
                <td style={{ fontWeight: 600 }}>{p.Name}</td>
                <td><span className="badge badge-purple">{p.Category}</span></td>
                <td><span className="badge badge-teal">{p.Quantity}</span></td>
                <td>{Number(p.UnitPrice).toLocaleString()} FRW</td>
                <td style={{ fontWeight: 600, color: '#a78bfa' }}>{Number(p.TotalPrice).toLocaleString()} FRW</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Stock In History</h2>
      <div className="table-container">
        <table className="table">
          <thead><tr><th>Date</th><th>Part ID</th><th>Quantity Added</th></tr></thead>
          <tbody>
            {stockIn.map(s => (
              <tr key={s.StockInID}>
                <td style={{ color: '#64748b' }}>{s.StockInDate}</td>
                <td style={{ color: '#64748b' }}>{s.PartID}</td>
                <td><span className="badge badge-green">+{s.StockInQuantity}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Stock Out History</h2>
      <div className="table-container">
        <table className="table">
          <thead><tr><th>Date</th><th>Part ID</th><th>Quantity Removed</th><th>Total Price</th></tr></thead>
          <tbody>
            {stockOut.map(s => (
              <tr key={s.StockOutID}>
                <td style={{ color: '#64748b' }}>{s.StockOutDate}</td>
                <td style={{ color: '#64748b' }}>{s.PartID}</td>
                <td><span className="badge badge-red">-{s.StockOutQuantity}</span></td>
                <td style={{ fontWeight: 600, color: '#fbbf24' }}>{Number(s.StockOutTotalPrice).toLocaleString()} FRW</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}