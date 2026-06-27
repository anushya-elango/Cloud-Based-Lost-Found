import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function MyReports() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const headers = { Authorization: `Bearer ${token}` };

  const [activeTab, setActiveTab] = useState('lost');
  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [actionMsg, setActionMsg] = useState('');

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [l, f] = await Promise.all([
        axios.get('http://localhost:5000/api/lost/my-items', { headers }),
        axios.get('http://localhost:5000/api/found/my-items', { headers }),
      ]);
      setLostItems(l.data);
      setFoundItems(f.data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const handleDelete = async (type, id) => {
    try {
      await axios.delete(`http://localhost:5000/api/${type}/${id}`, { headers });
      if (type === 'lost') setLostItems(prev => prev.filter(i => i._id !== id));
      else setFoundItems(prev => prev.filter(i => i._id !== id));
      setConfirmDelete(null);
      showMsg('✅ Report deleted successfully');
    } catch {
      showMsg('❌ Failed to delete. Try again.');
    }
  };

  const handleResolve = async (id) => {
    try {
      await axios.patch(`http://localhost:5000/api/lost/${id}/resolve`, {}, { headers });
      setLostItems(prev => prev.map(i => i._id === id ? { ...i, status: 'found' } : i));
      showMsg('✅ Marked as resolved! Glad you found it.');
    } catch {
      showMsg('❌ Failed to update status.');
    }
  };

  const showMsg = (msg) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(''), 3000);
  };

  const statusBadge = (status) => {
    const map = {
      lost:      { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',  label: 'Lost' },
      found:     { color: '#22c55e', bg: 'rgba(34,197,94,0.1)',  label: 'Resolved ✓' },
      unclaimed: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', label: 'Unclaimed' },
      claimed:   { color: '#3b82f6', bg: 'rgba(59,130,246,0.1)', label: 'Claimed' },
      collected: { color: '#22c55e', bg: 'rgba(34,197,94,0.1)',  label: 'Collected ✓' },
    };
    const s = map[status] || map.lost;
    return (
      <span style={{ background: s.bg, color: s.color, fontSize: 11, padding: '3px 10px', borderRadius: 20, fontWeight: 700 }}>
        {s.label}
      </span>
    );
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', color: 'white', fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* Top bar */}
      <div style={{ background: '#1e293b', borderBottom: '1px solid #334155', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={() => navigate('/dashboard')}
            style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20 }}>←</button>
          <span style={{ fontWeight: 800, fontSize: 18 }}>🔍 Lost<span style={{ color: '#3b82f6' }}>&</span>Found</span>
          <span style={{ color: '#64748b' }}>/ My Reports</span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => navigate('/report-lost')}
            style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 9, padding: '8px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
            + Report Lost
          </button>
          <button onClick={() => navigate('/report-found')}
            style={{ background: 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 9, padding: '8px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
            + Report Found
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '48px 24px' }}>

        {/* Header */}
        <div style={{ marginBottom: 36 }}>
          <h1 style={{ fontSize: 28, fontWeight: 900, margin: '0 0 6px' }}>My Reports</h1>
          <p style={{ color: '#64748b', margin: 0, fontSize: 14 }}>
            All reports submitted by you. Mark as resolved when you recover your item.
          </p>
        </div>

        {/* Action message */}
        {actionMsg && (
          <div style={{ background: actionMsg.startsWith('✅') ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', border: `1px solid ${actionMsg.startsWith('✅') ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`, borderRadius: 10, padding: '12px 18px', marginBottom: 20, color: actionMsg.startsWith('✅') ? '#22c55e' : '#ef4444', fontSize: 14 }}>
            {actionMsg}
          </div>
        )}

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 32 }}>
          {[
            ['📋', 'Lost Reports', lostItems.length, '#ef4444'],
            ['✅', 'Resolved', lostItems.filter(i => i.status === 'found').length, '#22c55e'],
            ['📦', 'Found Reports', foundItems.length, '#3b82f6'],
            ['🙋', 'Claims Received', foundItems.reduce((a, i) => a + (i.claims?.length || 0), 0), '#f59e0b'],
          ].map(([icon, label, val, color]) => (
            <div key={label} style={{ background: '#1e293b', border: `1px solid ${color}33`, borderRadius: 12, padding: '16px 18px' }}>
              <div style={{ fontSize: 20, marginBottom: 6 }}>{icon}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color }}>{val}</div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          {[
            ['lost', '📋', `Lost Items (${lostItems.length})`],
            ['found', '📦', `Found Items (${foundItems.length})`],
          ].map(([tab, icon, label]) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{ padding: '10px 22px', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: activeTab === tab ? 700 : 400, background: activeTab === tab ? (tab === 'lost' ? '#ef4444' : '#22c55e') : '#1e293b', color: activeTab === tab ? 'white' : '#64748b' }}>
              {icon} {label}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#475569' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
            Loading your reports...
          </div>
        )}

        {/* LOST ITEMS */}
        {!loading && activeTab === 'lost' && (
          <div>
            {lostItems.length === 0 && (
              <div style={{ textAlign: 'center', padding: '60px 0', background: '#1e293b', borderRadius: 16, border: '1px solid #334155' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📋</div>
                <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No lost reports yet</div>
                <div style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Report a lost item to get started.</div>
                <button onClick={() => navigate('/report-lost')}
                  style={{ background: '#ef4444', color: 'white', border: 'none', borderRadius: 10, padding: '10px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
                  Report Lost Item
                </button>
              </div>
            )}

            {lostItems.map(item => (
              <div key={item._id} style={{ background: '#1e293b', border: `1px solid ${item.status === 'found' ? '#22c55e44' : '#334155'}`, borderRadius: 14, padding: 22, marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                      <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{item.itemName}</h3>
                      {statusBadge(item.status)}
                    </div>
                    <div style={{ color: '#64748b', fontSize: 13, marginBottom: 3 }}>🗂️ {item.category}</div>
                    <div style={{ color: '#64748b', fontSize: 13, marginBottom: 3 }}>📍 {item.lostLocation}</div>
                    <div style={{ color: '#64748b', fontSize: 13, marginBottom: 3 }}>📅 {new Date(item.lostDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                    {item.description && <div style={{ color: '#94a3b8', fontSize: 13, marginTop: 6, fontStyle: 'italic' }}>"{item.description}"</div>}
                    <div style={{ color: '#475569', fontSize: 11, marginTop: 8 }}>
                      Reported on {new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 10, borderTop: '1px solid #334155', paddingTop: 14 }}>
                  {item.status !== 'found' && (
                    <button onClick={() => handleResolve(item._id)}
                      style={{ flex: 1, padding: '9px', background: 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 9, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                      ✅ Mark as Resolved
                    </button>
                  )}
                  <button onClick={() => navigate('/search')}
                    style={{ flex: 1, padding: '9px', background: 'rgba(59,130,246,0.1)', color: '#3b82f6', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 9, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                    🔍 Search Matches
                  </button>
                  <button onClick={() => setConfirmDelete({ type: 'lost', id: item._id, name: item.itemName })}
                    style={{ padding: '9px 16px', background: 'rgba(239,68,68,0.08)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 9, fontSize: 13, cursor: 'pointer' }}>
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* FOUND ITEMS */}
        {!loading && activeTab === 'found' && (
          <div>
            {foundItems.length === 0 && (
              <div style={{ textAlign: 'center', padding: '60px 0', background: '#1e293b', borderRadius: 16, border: '1px solid #334155' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📦</div>
                <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No found reports yet</div>
                <div style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Report a found item to help others!</div>
                <button onClick={() => navigate('/report-found')}
                  style={{ background: '#22c55e', color: 'white', border: 'none', borderRadius: 10, padding: '10px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
                  Report Found Item
                </button>
              </div>
            )}

            {foundItems.map(item => (
              <div key={item._id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 22, marginBottom: 14 }}>
                <div style={{ display: 'flex', gap: 16 }}>
                  {item.imageData ? (
                    <img src={`data:${item.imageType};base64,${item.imageData}`}
                      alt={item.itemName}
                      style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 10, flexShrink: 0 }} />
                  ) : (
                    <div style={{ width: 80, height: 80, background: '#334155', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, flexShrink: 0 }}>📦</div>
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                      <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{item.itemName}</h3>
                      {statusBadge(item.status)}
                    </div>
                    <div style={{ color: '#64748b', fontSize: 13, marginBottom: 3 }}>🗂️ {item.category}</div>
                    <div style={{ color: '#64748b', fontSize: 13, marginBottom: 3 }}>📍 {item.foundLocation}</div>
                    <div style={{ color: '#64748b', fontSize: 13, marginBottom: 3 }}>📅 {new Date(item.foundDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                    {item.description && <div style={{ color: '#94a3b8', fontSize: 13, marginTop: 4, fontStyle: 'italic' }}>"{item.description}"</div>}
                  </div>
                </div>

                {/* Claims on this found item */}
                {item.claims?.length > 0 && (
                  <div style={{ marginTop: 16, background: '#0f172a', border: '1px solid #334155', borderRadius: 10, padding: 14 }}>
                    <div style={{ fontSize: 12, color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 10 }}>
                      Claims Received ({item.claims.length})
                    </div>
                    {item.claims.map((claim, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: idx < item.claims.length - 1 ? '1px solid #1e293b' : 'none' }}>
                        <div>
                          <span style={{ fontWeight: 600, fontSize: 13 }}>{claim.claimerName}</span>
                          <span style={{ color: '#64748b', fontSize: 12, marginLeft: 8 }}>"{claim.proof?.slice(0, 50)}..."</span>
                        </div>
                        <span style={{
                          fontSize: 11, padding: '2px 8px', borderRadius: 6, fontWeight: 700,
                          background: claim.status === 'verified' ? 'rgba(59,130,246,0.15)' : claim.status === 'collected' ? 'rgba(34,197,94,0.15)' : claim.status === 'rejected' ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)',
                          color: claim.status === 'verified' ? '#3b82f6' : claim.status === 'collected' ? '#22c55e' : claim.status === 'rejected' ? '#ef4444' : '#f59e0b'
                        }}>
                          {claim.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 10, borderTop: '1px solid #334155', paddingTop: 14, marginTop: 14 }}>
                  <div style={{ flex: 1, color: '#475569', fontSize: 12, alignSelf: 'center' }}>
                    Reported on {new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                  <button onClick={() => setConfirmDelete({ type: 'found', id: item._id, name: item.itemName })}
                    style={{ padding: '9px 16px', background: 'rgba(239,68,68,0.08)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 9, fontSize: 13, cursor: 'pointer', fontWeight: 700 }}>
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirm Modal */}
      {confirmDelete && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
          <div style={{ background: '#1e293b', border: '1px solid #ef444444', borderRadius: 18, padding: 32, width: '100%', maxWidth: 380, textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🗑️</div>
            <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 800 }}>Delete Report?</h3>
            <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
              Are you sure you want to delete <b style={{ color: 'white' }}>"{confirmDelete.name}"</b>?<br />
              This action cannot be undone.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <button onClick={() => setConfirmDelete(null)}
                style={{ padding: 12, background: '#334155', color: 'white', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer', fontWeight: 600 }}>
                Cancel
              </button>
              <button onClick={() => handleDelete(confirmDelete.type, confirmDelete.id)}
                style={{ padding: 12, background: '#ef4444', color: 'white', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer', fontWeight: 700 }}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyReports;