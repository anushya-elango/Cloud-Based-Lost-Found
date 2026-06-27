import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const categories = ['Wallet', 'Keys', 'ID Card', 'Laptop', 'Water Bottle', 'Earbuds', 'Calculator', 'Book', 'Other'];

function ReportLost() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ itemName: '', category: '', lostLocation: '', lostDate: '', description: '' });
  const [status, setStatus] = useState('idle');
  const [msg, setMsg] = useState('');

  const handleSubmit = async () => {
    if (!form.itemName || !form.category || !form.lostLocation || !form.lostDate) {
      setMsg('Please fill all required fields'); return;
    }
    setStatus('loading');
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/api/lost', form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStatus('done');
      setMsg(`✅ Reported! ${res.data.matchesFound || 0} potential match(es) found. Check your email!`);
    } catch (err) {
      setStatus('error');
      setMsg(err.response?.data?.message || 'Error submitting report.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', color: 'white' }}>
      <div style={{ background: '#1e293b', borderBottom: '1px solid #334155', padding: '0 32px', display: 'flex', alignItems: 'center', gap: 16, height: 64 }}>
        <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20 }}>←</button>
        <span style={{ fontWeight: 700, fontSize: 18 }}>🔍 Lost & Found</span>
        <span style={{ color: '#64748b' }}>/ Report Lost Item</span>
      </div>

      <div style={{ maxWidth: 640, margin: '0 auto', padding: '48px 32px' }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: '0 0 8px' }}>Report Lost Item</h1>
        <p style={{ color: '#64748b', margin: '0 0 36px' }}>We'll notify you if someone uploads a matching item.</p>

        <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 16, padding: 32 }}>
          <div style={{ marginBottom: 20 }}>
            <label style={lbl}>Item Name *</label>
            <input placeholder="e.g. Black Puma Wallet" value={form.itemName}
              onChange={e => setForm({ ...form, itemName: e.target.value })} style={inp} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={lbl}>Category *</label>
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={inp}>
              <option value="">Select category</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div>
              <label style={lbl}>Lost Location *</label>
              <input placeholder="e.g. Library, Block A" value={form.lostLocation}
                onChange={e => setForm({ ...form, lostLocation: e.target.value })} style={inp} />
            </div>
            <div>
              <label style={lbl}>Date Lost *</label>
              <input type="date" value={form.lostDate}
                onChange={e => setForm({ ...form, lostDate: e.target.value })} style={inp} />
            </div>
          </div>
          <div style={{ marginBottom: 28 }}>
            <label style={lbl}>Description</label>
            <textarea placeholder="Any identifying features, contents, color, brand..." value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              rows={3} style={{ ...inp, resize: 'vertical' }} />
          </div>

          {msg && (
            <div style={{ marginBottom: 20, padding: '12px 16px', borderRadius: 10,
              background: status === 'done' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
              border: `1px solid ${status === 'done' ? '#22c55e44' : '#ef444444'}`,
              color: status === 'done' ? '#22c55e' : '#ef4444', fontSize: 14 }}>
              {msg}
            </div>
          )}

          {status === 'done' ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <button onClick={() => { setForm({ itemName: '', category: '', lostLocation: '', lostDate: '', description: '' }); setStatus('idle'); setMsg(''); }}
                style={{ padding: 13, background: '#334155', color: 'white', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer', fontWeight: 600 }}>
                Report Another
              </button>
              <button onClick={() => navigate('/dashboard')}
                style={{ padding: 13, background: '#3b82f6', color: 'white', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer', fontWeight: 600 }}>
                Go to Dashboard
              </button>
            </div>
          ) : (
            <button onClick={handleSubmit} disabled={status === 'loading'}
              style={{ width: '100%', padding: 14, background: status === 'loading' ? '#334155' : '#ef4444', color: 'white', border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
              {status === 'loading' ? 'Submitting...' : '📋 Submit Lost Report'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const lbl = { display: 'block', color: '#94a3b8', fontSize: 13, fontWeight: 600, marginBottom: 8 };
const inp = {
  width: '100%', padding: '11px 14px', background: '#0f172a',
  border: '1px solid #334155', borderRadius: 10, color: 'white',
  fontSize: 14, boxSizing: 'border-box', outline: 'none'
};

export default ReportLost;