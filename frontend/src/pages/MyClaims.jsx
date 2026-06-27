import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function MyClaims() {
  const navigate = useNavigate();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchClaims = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/found/my-claims', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setClaims(res.data);
      } catch {}
      setLoading(false);
    };
    fetchClaims();
  }, []);

  const statusConfig = {
    pending:   { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.25)',  icon: '⏳', label: 'Pending',   step: 1 },
    verified:  { color: '#3b82f6', bg: 'rgba(59,130,246,0.1)',  border: 'rgba(59,130,246,0.25)',  icon: '✅', label: 'Verified',  step: 2 },
    collected: { color: '#22c55e', bg: 'rgba(34,197,94,0.1)',   border: 'rgba(34,197,94,0.25)',   icon: '🎉', label: 'Collected', step: 3 },
    rejected:  { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.25)',   icon: '❌', label: 'Rejected',  step: 0 },
  };

  const steps = ['Claim Submitted', 'Verified by Office', 'Item Collected'];

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', color: 'white', fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* Top bar */}
      <div style={{ background: '#1e293b', borderBottom: '1px solid #334155', padding: '0 32px', display: 'flex', alignItems: 'center', gap: 16, height: 64 }}>
        <button onClick={() => navigate('/dashboard')}
          style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20 }}>←</button>
        <span style={{ fontWeight: 800, fontSize: 18 }}>🔍 Lost<span style={{ color: '#3b82f6' }}>&</span>Found</span>
        <span style={{ color: '#64748b' }}>/ My Claims</span>
      </div>

      <div style={{ maxWidth: 800, margin: '0 auto', padding: '48px 24px' }}>
        <h1 style={{ fontSize: 28, fontWeight: 900, margin: '0 0 6px' }}>My Claims</h1>
        <p style={{ color: '#64748b', margin: '0 0 40px', fontSize: 14 }}>Track the status of items you have claimed.</p>

        {loading && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#475569' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
            Loading your claims...
          </div>
        )}

        {!loading && claims.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#475569', background: '#1e293b', borderRadius: 16, border: '1px solid #334155' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No claims yet</div>
            <div style={{ fontSize: 13, marginBottom: 24 }}>Search for found items and claim ones that belong to you.</div>
            <button onClick={() => navigate('/search')}
              style={{ background: '#3b82f6', color: 'white', border: 'none', borderRadius: 10, padding: '10px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
              Search Items
            </button>
          </div>
        )}

        {claims.map((claim, i) => {
          const sc = statusConfig[claim.claimStatus] || statusConfig.pending;
          return (
            <div key={i} style={{ background: '#1e293b', border: `1px solid ${sc.border}`, borderRadius: 18, padding: 28, marginBottom: 24 }}>

              {/* Item info */}
              <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 28 }}>
                {claim.imageData ? (
                  <img src={`data:${claim.imageType};base64,${claim.imageData}`}
                    alt={claim.itemName}
                    style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 12, flexShrink: 0 }} />
                ) : (
                  <div style={{ width: 72, height: 72, background: '#334155', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, flexShrink: 0 }}>📦</div>
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
                    <div>
                      <h3 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 800 }}>{claim.itemName}</h3>
                      <div style={{ color: '#64748b', fontSize: 13 }}>📍 {claim.foundLocation} · {claim.category}</div>
                      <div style={{ color: '#475569', fontSize: 12, marginTop: 4 }}>
                        Claimed on {new Date(claim.claimedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    </div>
                    <div style={{ background: sc.bg, border: `1px solid ${sc.border}`, borderRadius: 10, padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>{sc.icon}</span>
                      <span style={{ color: sc.color, fontWeight: 800, fontSize: 13 }}>{sc.label}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Progress tracker */}
              {claim.claimStatus !== 'rejected' ? (
                <div style={{ marginBottom: 24 }}>
                  <div style={{ fontSize: 12, color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 20 }}>Claim Progress</div>
                  <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                    {steps.map((step, idx) => {
                      const done = sc.step > idx;
                      const active = sc.step === idx + 1;
                      return (
                        <div key={step} style={{ display: 'flex', alignItems: 'flex-start', flex: idx < steps.length - 1 ? 1 : 0 }}>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                            <div style={{
                              width: 42, height: 42, borderRadius: '50%',
                              background: done ? '#22c55e' : active ? 'rgba(34,197,94,0.15)' : '#0f172a',
                              border: `2px solid ${done ? '#22c55e' : active ? '#22c55e' : '#334155'}`,
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: done ? 18 : 15, fontWeight: 800,
                              color: done ? 'white' : active ? '#22c55e' : '#475569',
                            }}>
                              {done ? '✓' : idx + 1}
                            </div>
                            <span style={{
                              fontSize: 11, textAlign: 'center', maxWidth: 90, lineHeight: 1.4,
                              color: done || active ? 'white' : '#475569',
                              fontWeight: done || active ? 700 : 400
                            }}>{step}</span>
                          </div>
                          {idx < steps.length - 1 && (
                            <div style={{ flex: 1, height: 2, background: done ? '#22c55e' : '#334155', margin: '20px 8px 0', transition: 'background 0.3s' }} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, padding: '14px 18px', marginBottom: 20, display: 'flex', gap: 12 }}>
                  <span style={{ fontSize: 20 }}>❌</span>
                  <div>
                    <div style={{ color: '#ef4444', fontWeight: 700, fontSize: 14 }}>Claim Rejected</div>
                    <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>Your proof was not accepted. Visit the office for more details.</div>
                  </div>
                </div>
              )}

              {/* Proof */}
              <div style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 12, padding: '14px 18px', marginBottom: 16 }}>
                <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>Your Proof Submitted</div>
                <div style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.6, fontStyle: 'italic' }}>"{claim.proof}"</div>
              </div>

              {/* Guidance */}
              {claim.claimStatus === 'pending' && (
                <div style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)', borderRadius: 12, padding: '14px 18px', display: 'flex', gap: 10 }}>
                  <span>⏳</span>
                  <span style={{ color: '#fbbf24', fontSize: 13, lineHeight: 1.5 }}>
                    Your claim is under review. Visit the <b>college office</b> with your ID card to speed up verification.
                  </span>
                </div>
              )}
              {claim.claimStatus === 'verified' && (
                <div style={{ background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 12, padding: '14px 18px', display: 'flex', gap: 10 }}>
                  <span>🏫</span>
                  <span style={{ color: '#93c5fd', fontSize: 13, lineHeight: 1.5 }}>
                    <b>Claim verified!</b> Go to the college office with your student ID to collect your <b>{claim.itemName}</b> now.
                  </span>
                </div>
              )}
              {claim.claimStatus === 'collected' && (
                <div style={{ background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 12, padding: '14px 18px', display: 'flex', gap: 10 }}>
                  <span>🎉</span>
                  <span style={{ color: '#86efac', fontSize: 13, lineHeight: 1.5 }}>
                    Item successfully collected! We're glad we could help recover your <b>{claim.itemName}</b>.
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MyClaims;