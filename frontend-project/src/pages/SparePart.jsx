import { useState, useEffect } from 'react';
import { getSpareParts, addSparePart } from '../services/api';

export default function SparePart() {
  const [parts, setParts] = useState([]);
  const [form, setForm] = useState({ Name: '', Category: '', Quantity: '', UnitPrice: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadParts(); }, []);

  const loadParts = async () => {
    setLoading(true);
    const data = await getSpareParts();
    setParts(data);
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await addSparePart(form);
    setForm({ Name: '', Category: '', Quantity: '', UnitPrice: '' });
    loadParts();
  };

  const totalValue = parts.reduce((sum, p) => sum + Number(p.TotalPrice), 0);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Spare Parts</h1>
        <div className="stats-card">
          <div className="stats-icon" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>💰</div>
          <div className="stats-info">
            <h3>Total Inventory Value</h3>
            <p>{totalValue.toLocaleString()} FRW</p>
          </div>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label>Part Name</label>
          <input placeholder="Enter part name" value={form.Name} onChange={e => setForm({...form, Name: e.target.value})} required />
        </div>
        <div className="form-group">
          <label>Category</label>
          <input placeholder="Enter category" value={form.Category} onChange={e => setForm({...form, Category: e.target.value})} required />
        </div>
        <div className="form-group">
          <label>Quantity</label>
          <input type="number" placeholder="Enter quantity" value={form.Quantity} onChange={e => setForm({...form, Quantity: e.target.value})} required />
        </div>
        <div className="form-group">
          <label>Unit Price (FRW)</label>
          <input type="number" placeholder="Enter unit price" value={form.UnitPrice} onChange={e => setForm({...form, UnitPrice: e.target.value})} required />
        </div>
        <div className="flex items-end">
          <button type="submit">Add Spare Part</button>
        </div>
      </form>
      
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Category</th>
              <th>Quantity</th>
              <th>Unit Price</th>
              <th>Total Price</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan="6" className="loading">Loading...</td></tr> :
            parts.length === 0 ? <tr><td colSpan="6" className="empty-state">No spare parts available</td></tr> :
            parts.map((part) => (
              <tr key={part.PartID}>
                <td style={{ color: '#64748b' }}>{part.PartID}</td>
                <td style={{ fontWeight: 600 }}>{part.Name}</td>
                <td><span className="badge badge-purple">{part.Category}</span></td>
                <td><span className="badge badge-teal">{part.Quantity}</span></td>
                <td>{Number(part.UnitPrice).toLocaleString()} FRW</td>
                <td style={{ fontWeight: 600, color: '#a78bfa' }}>{Number(part.TotalPrice).toLocaleString()} FRW</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}