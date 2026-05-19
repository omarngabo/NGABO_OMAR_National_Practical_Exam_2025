import { useState, useEffect } from 'react';
import { getSpareParts, addStockIn, getStockIn } from '../services/api';

export default function StockIn() {
  const [parts, setParts] = useState([]);
  const [stockInList, setStockInList] = useState([]);
  const [form, setForm] = useState({ PartID: '', StockInQuantity: '', StockInDate: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    const [partsData, stockData] = await Promise.all([getSpareParts(), getStockIn()]);
    setParts(partsData);
    setStockInList(stockData);
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await addStockIn(form);
    setForm({ PartID: '', StockInQuantity: '', StockInDate: '' });
    loadData();
  };

  const totalStockIn = stockInList.reduce((sum, s) => sum + s.StockInQuantity, 0);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Stock In</h1>
        <div className="stats-card">
          <div className="stats-icon" style={{ background: 'linear-gradient(135deg, #10b981, #34d399)' }}>📥</div>
          <div className="stats-info">
            <h3>Total Stock In</h3>
            <p style={{ color: '#34d399' }}>{totalStockIn} units</p>
          </div>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label>Select Part</label>
          <select value={form.PartID} onChange={e => setForm({...form, PartID: e.target.value})} required>
            <option value="">Choose a spare part</option>
            {parts.map(p => <option key={p.PartID} value={p.PartID}>{p.Name} (Current: {p.Quantity})</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Quantity</label>
          <input type="number" placeholder="Enter quantity to add" value={form.StockInQuantity} onChange={e => setForm({...form, StockInQuantity: e.target.value})} required />
        </div>
        <div className="form-group">
          <label>Date</label>
          <input type="date" value={form.StockInDate} onChange={e => setForm({...form, StockInDate: e.target.value})} required />
        </div>
        <div className="flex items-end">
          <button type="submit">Add Stock In</button>
        </div>
      </form>
      
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Part ID</th>
              <th>Part Name</th>
              <th>Quantity</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan="5" className="loading">Loading...</td></tr> :
            stockInList.length === 0 ? <tr><td colSpan="5" className="empty-state">No stock in records found</td></tr> :
            stockInList.map((s) => (
              <tr key={s.StockInID}>
                <td style={{ color: '#64748b' }}>{s.StockInID}</td>
                <td style={{ color: '#64748b' }}>{s.PartID}</td>
                <td><span className="badge badge-green">Part #{s.PartID}</span></td>
                <td><span className="badge badge-teal" style={{ fontSize: '1rem', fontWeight: 700 }}>+{s.StockInQuantity}</span></td>
                <td style={{ color: '#94a3b8' }}>{s.StockInDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}