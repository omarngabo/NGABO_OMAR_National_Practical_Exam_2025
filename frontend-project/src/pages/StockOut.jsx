import { useState, useEffect } from 'react';
import { getSpareParts, addStockOut, getStockOut, deleteStockOut, updateStockOut } from '../services/api';

export default function StockOut() {
  const [parts, setParts] = useState([]);
  const [stockOutList, setStockOutList] = useState([]);
  const [form, setForm] = useState({ PartID: '', StockOutQuantity: '', StockOutUnitPrice: '', StockOutDate: '' });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    const [partsData, stockData] = await Promise.all([getSpareParts(), getStockOut()]);
    setParts(partsData);
    setStockOutList(stockData);
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) { await updateStockOut(editingId, form); setEditingId(null); }
    else { await addStockOut(form); }
    setForm({ PartID: '', StockOutQuantity: '', StockOutUnitPrice: '', StockOutDate: '' });
    loadData();
  };

  const handleEdit = (stock) => {
    setForm({ PartID: stock.PartID, StockOutQuantity: stock.StockOutQuantity, StockOutUnitPrice: stock.StockOutUnitPrice, StockOutDate: stock.StockOutDate });
    setEditingId(stock.StockOutID);
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this record?')) { await deleteStockOut(id); loadData(); }
  };

  const totalStockOut = stockOutList.reduce((sum, s) => sum + s.StockOutQuantity, 0);
  const totalValue = stockOutList.reduce((sum, s) => sum + Number(s.StockOutTotalPrice), 0);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Stock Out</h1>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div className="stats-card">
            <div className="stats-icon" style={{ background: 'linear-gradient(135deg, #f43f5e, #fb7185)' }}>📤</div>
            <div className="stats-info"><h3>Total Stock Out</h3><p style={{ color: '#fb7185' }}>{totalStockOut} units</p></div>
          </div>
          <div className="stats-card">
            <div className="stats-icon" style={{ background: 'linear-gradient(135deg, #f59e0b, #fbbf24)' }}>💵</div>
            <div className="stats-info"><h3>Total Value</h3><p style={{ color: '#fbbf24' }}>{totalValue.toLocaleString()} FRW</p></div>
          </div>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label>Select Part</label>
          <select value={form.PartID} onChange={e => setForm({...form, PartID: e.target.value})} required>
            <option value="">Choose a spare part</option>
            {parts.map(p => <option key={p.PartID} value={p.PartID}>{p.Name} (Available: {p.Quantity})</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Quantity</label>
          <input type="number" placeholder="Enter quantity to remove" value={form.StockOutQuantity} onChange={e => setForm({...form, StockOutQuantity: e.target.value})} required />
        </div>
        <div className="form-group">
          <label>Unit Price (FRW)</label>
          <input type="number" placeholder="Enter selling price" value={form.StockOutUnitPrice} onChange={e => setForm({...form, StockOutUnitPrice: e.target.value})} required />
        </div>
        <div className="form-group">
          <label>Date</label>
          <input type="date" value={form.StockOutDate} onChange={e => setForm({...form, StockOutDate: e.target.value})} required />
        </div>
        <div className="flex items-end gap-2">
          <button type="submit">{editingId ? 'Update Record' : 'Add Stock Out'}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setForm({ PartID: '', StockOutQuantity: '', StockOutUnitPrice: '', StockOutDate: '' }); }} style={{ background: '#374151' }}>Cancel</button>}
        </div>
      </form>
      
      <div className="table-container">
        <table className="table">
          <thead>
            <tr><th>ID</th><th>Part Name</th><th>Quantity</th><th>Unit Price</th><th>Total Price</th><th>Date</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan="7" className="loading">Loading...</td></tr> :
            stockOutList.length === 0 ? <tr><td colSpan="7" className="empty-state">No stock out records found</td></tr> :
            stockOutList.map((s) => (
              <tr key={s.StockOutID}>
                <td style={{ color: '#64748b' }}>{s.StockOutID}</td>
                <td><span className="badge badge-red">Part #{s.PartID}</span></td>
                <td><span className="badge badge-red" style={{ fontSize: '1rem', fontWeight: 700 }}>-{s.StockOutQuantity}</span></td>
                <td>{Number(s.StockOutUnitPrice).toLocaleString()} FRW</td>
                <td style={{ fontWeight: 600, color: '#fbbf24' }}>{Number(s.StockOutTotalPrice).toLocaleString()} FRW</td>
                <td style={{ color: '#94a3b8' }}>{s.StockOutDate}</td>
                <td>
                  <button onClick={() => handleEdit(s)}>Edit</button>
                  <button onClick={() => handleDelete(s.StockOutID)} className="delete-btn">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}