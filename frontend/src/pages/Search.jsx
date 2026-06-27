import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const categories = ['All','Wallet','Keys','ID Card','Laptop','Water Bottle','Earbuds','Calculator','Book','Other'];

function Search() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('All');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [claimItem, setClaimItem] = useState(null);
  const [claimStep, setClaimStep] = useState(1);
  const [proof, setProof] = useState('');
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimMsg, setClaimMsg] = useState('');

  const handleSearch = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:5000/api/search', {
        params: { keyword, category: category === 'All' ? '' : category }
      });
      setResults(res.data);
    } catch { setResults({ lostItems: [], foundItems: [] }); }
    setLoading(false);
  };

  const handleSubmitClaim = async () => {
    if (!proof.trim()) return;
    setClaimLoading(true);
    setClaimMsg('');
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      await axios.post(
        `http://localhost:5000/api/found/${claimItem._id}/claim`,
        { proof, claimerName: user.name },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setClaimStep(2);
    } catch (err) {
      setClaimMsg(err.response?.data?.message || 'Claim failed. Try again.');
    }
    setClaimLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', color: 'white', fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* Top bar */}
      <div style={{ background: '#1e293b', borderBottom: '1px solid #334155', padding: '0 32px', display: 'flex', alignItems: 'center', gap: 16, height: 64 }}>
        <button onClick={() => navigate('/dashboard')}
          style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20 }}>←</button>
        <span style={{ fontWeight: 800, fontSize: 18 }}>🔍 Lost<span style={{ color: '#3b82f6' }}>&</span>Found</span>
        <span style={{ color: '#64748b' }}>/ Search Items</span>
      </div>

      <div style={{ maxWidth: 960, margin: '0 auto', padding: '48px 24px' }}>
        <h1 style={{ fontSize: 26, fontWeight: 900, margin: '0 0 6px' }}>Search Items</h1>
        <p style={{ color: '#64748b', margin: '0 0 28px', fontSize: 14 }}>
          Search lost and found reports. Click <b style={{ color: '#22c55e' }}>"This is mine"</b> on any found item to claim it.
        </p>

        {/* Search bar */}
        <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 16, marginBottom: 32, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input placeholder="Search by item name..." value={keyword}
            onChange={e => setKeyword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            style={{ flex: 1, minWidth: 200, padding: '10px 14px', background: '#0f172a', border: '1px solid #334155', borderRadius: 10, color: 'white', fontSize: 14, outline: 'none' }} />
          <select value={category} onChange={e => setCategory(e.target.value)}
            style={{ padding: '10px 14px', background: '#0f172a', border: '1px solid #334155', borderRadius: 10, color: 'white', fontSize: 14, outline: 'none' }}>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button onClick={handleSearch}
            style={{ padding: '10px 24px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>

        {/* Results */}
        {results && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>

            {/* Lost */}
            <div>
              <h3 style={{ color: '#ef4444', marginBottom: 14, fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
                📋 Lost Items
                <span style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', borderRadius: 20, padding: '1px 10px', fontSize: 12 }}>{results.lostItems.length}</span>
              </h3>
              {results.lostItems.length === 0 && <div style={{ color: '#475569', fontSize: 14 }}>No lost items found.</div>}
              {results.lostItems.map(item => (
                <div key={item._id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 16, marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>{item.itemName}</span>
                    <span style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', fontSize: 11, padding: '2px 8px', borderRadius: 6, fontWeight: 600 }}>{item.category}</span>
                  </div>
                  <div style={{ color: '#64748b', fontSize: 13, marginBottom: 3 }}>📍 {item.lostLocation}</div>
                  <div style={{ color: '#64748b', fontSize: 13, marginBottom: 8 }}>📅 {new Date(item.lostDate).toLocaleDateString()}</div>
                  {item.description && <div style={{ color: '#94a3b8', fontSize: 13, marginBottom: 10, fontStyle: 'italic' }}>"{item.description}"</div>}
                  <div style={{ borderTop: '1px solid #334155', paddingTop: 10, fontSize: 12, color: '#475569' }}>
                    👤 {item.userId?.name} · 📧 {item.userId?.email}
                  </div>
                </div>
              ))}
            </div>

            {/* Found */}
            <div>
              <h3 style={{ color: '#22c55e', marginBottom: 14, fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
                📦 Found Items
                <span style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', borderRadius: 20, padding: '1px 10px', fontSize: 12 }}>{results.foundItems.length}</span>
              </h3>
              {results.foundItems.length === 0 && <div style={{ color: '#475569', fontSize: 14 }}>No found items yet.</div>}
              {results.foundItems.map(item => (
                <div key={item._id}
                  style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: 16, marginBottom: 12, transition: 'border-color 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#22c55e'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#334155'}>
                  {item.imageData && (
                    <img src={`data:${item.imageType};base64,${item.imageData}`}
                      alt={item.itemName}
                      style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 8, marginBottom: 12 }} />
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>{item.itemName}</span>
                    <span style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', fontSize: 11, padding: '2px 8px', borderRadius: 6, fontWeight: 600 }}>{item.category}</span>
                  </div>
                  <div style={{ color: '#64748b', fontSize: 13, marginBottom: 3 }}>📍 {item.foundLocation}</div>
                  <div style={{ color: '#64748b', fontSize: 13, marginBottom: 8 }}>📅 {new Date(item.foundDate).toLocaleDateString()}</div>
                  {item.description && <div style={{ color: '#94a3b8', fontSize: 13, marginBottom: 10, fontStyle: 'italic' }}>"{item.description}"</div>}
                  <div style={{ borderTop: '1px solid #334155', paddingTop: 10, marginBottom: 12, fontSize: 12, color: '#475569' }}>
                    👤 Found by: {item.finderName || item.userId?.name}
                  </div>
                  <button onClick={() => { setClaimItem(item); setClaimStep(1); setProof(''); setClaimMsg(''); }}
                    style={{ width: '100%', padding: 10, background: 'rgba(34,197,94,0.12)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                    🙋 This is mine — Claim Item
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {!results && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#475569' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
            <div style={{ fontSize: 16, marginBottom: 8 }}>Search for your lost item</div>
            <div style={{ fontSize: 13 }}>Enter a keyword or select a category above</div>
          </div>
        )}
      </div>

      {/* Claim Modal */}
      {claimItem && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)', padding: 24 }}
          onClick={e => { if (e.target === e.currentTarget && claimStep === 1) setClaimItem(null); }}>
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 20, padding: 36, width: '100%', maxWidth: 460 }}>

            {claimStep === 1 && (
              <>
                <h2 style={{ margin: '0 0 6px', fontSize: 20, fontWeight: 800 }}>Claim This Item</h2>
                <p style={{ color: '#64748b', fontSize: 13, margin: '0 0 24px' }}>
                  Describe proof that this belongs to you. The college office will verify before handing it over.
                </p>

                <div style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 12, padding: 16, marginBottom: 20 }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    {claimItem.imageData && (
                      <img src={`data:${claimItem.imageType};base64,${claimItem.imageData}`}
                        alt="" style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 8 }} />
                    )}
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{claimItem.itemName}</div>
                      <div style={{ color: '#64748b', fontSize: 13 }}>📍 {claimItem.foundLocation}</div>
                      <div style={{ color: '#64748b', fontSize: 13 }}>🗂️ {claimItem.category}</div>
                    </div>
                  </div>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: 12, fontWeight: 700, marginBottom: 8, textTransform: 'uppercase' }}>Proof of Ownership *</label>
                  <textarea
                    placeholder="Describe what only you would know — contents inside, serial number, name written on it, unique marks, purchase details..."
                    value={proof}
                    onChange={e => setProof(e.target.value)}
                    rows={4}
                    style={{ width: '100%', padding: '11px 14px', background: '#0f172a', border: '1px solid #334155', borderRadius: 10, color: 'white', fontSize: 14, boxSizing: 'border-box', outline: 'none', resize: 'vertical' }} />
                  <p style={{ color: '#475569', fontSize: 12, marginTop: 6 }}>ℹ️ Be specific. Vague descriptions will not be accepted.</p>
                </div>

                <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, padding: '12px 14px', marginBottom: 20, display: 'flex', gap: 10 }}>
                  <span>⚠️</span>
                  <span style={{ color: '#fbbf24', fontSize: 13, lineHeight: 1.5 }}>
                    False claims are a disciplinary offence. You must visit the college office with your ID to collect the item.
                  </span>
                </div>

                {claimMsg && <p style={{ color: '#f87171', fontSize: 13, marginBottom: 12 }}>{claimMsg}</p>}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <button onClick={() => setClaimItem(null)}
                    style={{ padding: 12, background: '#334155', color: 'white', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer', fontWeight: 600 }}>
                    Cancel
                  </button>
                  <button onClick={handleSubmitClaim} disabled={!proof.trim() || claimLoading}
                    style={{ padding: 12, background: proof.trim() ? '#22c55e' : '#334155', color: 'white', border: 'none', borderRadius: 10, fontSize: 14, cursor: proof.trim() ? 'pointer' : 'not-allowed', fontWeight: 700 }}>
                    {claimLoading ? 'Submitting...' : 'Submit Proof →'}
                  </button>
                </div>
              </>
            )}

            {claimStep === 2 && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ width: 72, height: 72, background: 'rgba(34,197,94,0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, margin: '0 auto 20px' }}>✅</div>
                <h2 style={{ fontSize: 20, fontWeight: 800, margin: '0 0 8px', color: '#22c55e' }}>Claim Submitted!</h2>
                <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 24, lineHeight: 1.7 }}>
                  Your claim for <b style={{ color: 'white' }}>"{claimItem.itemName}"</b> has been recorded.<br /><br />
                  Visit the <b style={{ color: 'white' }}>college office</b> with your <b style={{ color: 'white' }}>student ID</b> to verify and collect.
                </p>
                <div style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 12, padding: 16, marginBottom: 20, textAlign: 'left' }}>
                  {[
                    ['🏫', 'Go to the college office (Admin Block)'],
                    ['🪪', 'Carry your student / faculty ID card'],
                    ['📋', `Mention item name: ${claimItem.itemName}`],
                    ['✅', 'Office will verify your proof and hand over the item'],
                  ].map(([icon, text]) => (
                    <div key={text} style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                      <span>{icon}</span>
                      <span style={{ color: '#94a3b8', fontSize: 13, lineHeight: 1.5 }}>{text}</span>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <button onClick={() => setClaimItem(null)}
                    style={{ padding: 12, background: '#334155', color: 'white', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer', fontWeight: 600 }}>
                    Close
                  </button>
                  <button onClick={() => navigate('/my-claims')}
                    style={{ padding: 12, background: '#3b82f6', color: 'white', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer', fontWeight: 700 }}>
                    Track My Claim →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Search;