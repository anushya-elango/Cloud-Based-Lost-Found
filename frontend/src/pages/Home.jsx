import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Home() {
  const [showLogin, setShowLogin] = useState(false);
  const [role, setRole] = useState('student');
  const [registerId, setRegisterId] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const roleColor = { student: '#3b82f6', faculty: '#f59e0b', admin: '#22c55e' }[role];

  const handleLogin = async () => {
    if (!registerId || !password) { setMsg('Please fill all fields'); return; }
    setLoading(true); setMsg('');
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { registerId, password, role });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify({ ...res.data.user, role }));
      setShowLogin(false);
      navigate(role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Login failed. Check credentials.');
    }
    setLoading(false);
  };

  return (
    <div style={{ width: '100%', minHeight: '100vh', background: '#0f172a', color: 'white', fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* ── NAVBAR ── */}
      <nav style={{ width: '100%', background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.07)', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 40px', height: 68, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 38, height: 38, background: 'linear-gradient(135deg,#3b82f6,#6366f1)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🔍</div>
            <span style={{ fontWeight: 800, fontSize: 20, letterSpacing: '-0.5px' }}>Lost<span style={{ color: '#3b82f6' }}>&</span>Found</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <span style={{ color: '#64748b', fontSize: 14 }}>Educational Institution Platform</span>
            <button onClick={() => setShowLogin(true)}
              style={{ background: '#3b82f6', color: 'white', border: 'none', borderRadius: 10, padding: '10px 24px', fontWeight: 700, fontSize: 14, cursor: 'pointer', boxShadow: '0 4px 14px rgba(59,130,246,0.4)' }}>
              Login →
            </button>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{ width: '100%', minHeight: '92vh', background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>

        {/* Glowing orbs */}
        <div style={{ position: 'absolute', top: '10%', left: '5%', width: 500, height: 500, background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '5%', width: 400, height: 400, background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '40%', right: '15%', width: 300, height: 300, background: 'radial-gradient(circle, rgba(34,197,94,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 40px', width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>

          {/* Left */}
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 20, padding: '7px 18px', fontSize: 13, color: '#93c5fd', marginBottom: 32, fontWeight: 500 }}>
              <span style={{ width: 8, height: 8, background: '#3b82f6', borderRadius: '50%', display: 'inline-block', animation: 'pulse 2s infinite' }} />
              Cloud-Powered · AI-Matched · Real-time Alerts
            </div>

            <h1 style={{ fontSize: 58, fontWeight: 900, lineHeight: 1.1, letterSpacing: '-2px', marginBottom: 24, color: 'white' }}>
              Never Lose<br />
              <span style={{ background: 'linear-gradient(90deg, #3b82f6 0%, #818cf8 50%, #a78bfa 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                What Matters
              </span>
            </h1>

            <p style={{ fontSize: 18, color: '#94a3b8', lineHeight: 1.7, marginBottom: 40, maxWidth: 480 }}>
              A centralized lost & found platform built for educational institutions. Report, search, and recover items with AI-powered smart matching.
            </p>

            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 56 }}>
              <button onClick={() => setShowLogin(true)}
                style={{ background: 'linear-gradient(135deg, #3bf6f6, #6366f1)', color: 'white', border: 'none', borderRadius: 12, padding: '14px 32px', fontSize: 16, fontWeight: 700, cursor: 'pointer', boxShadow: '0 8px 24px rgba(59,130,246,0.4)' }}>
                Get Started →
              </button>
              <button onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
                style={{ background: 'rgba(255,255,255,0.05)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, padding: '14px 32px', fontSize: 16, cursor: 'pointer', fontWeight: 500 }}>
                Learn More ↓
              </button>
            </div>

            {/* Stats */}
            <div style={{ display: 'flex', gap: 40 }}>
              {[['500+', 'Items Recovered'], ['1,200+', 'Students Helped'], ['98%', 'Match Accuracy']].map(([num, label]) => (
                <div key={label}>
                  <div style={{ fontSize: 28, fontWeight: 900, color: 'white', letterSpacing: '-1px' }}>{num}</div>
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Live preview cards */}
          <div style={{ position: 'relative', height: 480 }}>
            {/* Main card */}
            <div style={{ position: 'absolute', top: 0, left: '10%', right: 0, background: 'linear-gradient(135deg, #1e293b, #0f172a)', border: '1px solid #334155', borderRadius: 20, padding: 24, boxShadow: '0 24px 64px rgba(0,0,0,0.5)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444' }} />
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#f59e0b' }} />
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#22c55e' }} />
                <span style={{ color: '#475569', fontSize: 12, marginLeft: 8 }}>lost-found-network.app</span>
              </div>

              <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                <div style={{ flex: 1, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, padding: 16 }}>
                  <div style={{ fontSize: 10, color: '#ef4444', fontWeight: 800, letterSpacing: '1px', marginBottom: 8 }}>LOST</div>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Black Wallet</div>
                  <div style={{ color: '#64748b', fontSize: 12 }}>📍 Library · Today</div>
                </div>
                <div style={{ flex: 1, background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 12, padding: 16 }}>
                  <div style={{ fontSize: 10, color: '#22c55e', fontWeight: 800, letterSpacing: '1px', marginBottom: 8 }}>FOUND</div>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Blue Bottle</div>
                  <div style={{ color: '#64748b', fontSize: 12 }}>📍 Canteen · 2hr ago</div>
                </div>
              </div>

              <div style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 12, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <span style={{ fontSize: 20 }}>🔔</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#fbbf24' }}>Potential Match Found!</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>Your lost "ID Card" may have been found</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ flex: 1, background: '#1e293b', borderRadius: 8, padding: '10px 14px', fontSize: 12, color: '#64748b', border: '1px solid #334155' }}>🔍 Search items...</div>
                <div style={{ background: '#046cdb', borderRadius: 8, padding: '10px 16px', fontSize: 12, color: 'white', fontWeight: 600 }}>Search</div>
              </div>
            </div>

            {/* Floating badge */}
            <div style={{ position: 'absolute', bottom: 40, left: 0, background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: '14px 18px', boxShadow: '0 8px 32px rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, background: 'rgba(34,197,94,0.15)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>✅</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>Item Recovered!</div>
                <div style={{ color: '#64748b', fontSize: 12 }}>Wallet returned to owner</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ width: '100%', background: '#0f172a', padding: '100px 40px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <div style={{ color: '#3b82f6', fontSize: 13, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 12 }}>How It Works</div>
            <h2 style={{ fontSize: 40, fontWeight: 900, letterSpacing: '-1px', marginBottom: 16 }}>Simple. Fast. Effective.</h2>
            <p style={{ color: '#64748b', fontSize: 16 }}>Four steps to recover any lost item</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 24, position: 'relative' }}>
            {/* Connecting line */}
            <div style={{ position: 'absolute', top: 36, left: '12%', right: '12%', height: 2, background: 'linear-gradient(90deg, #3b82f6, #6366f1, #a78bfa, #22c55e)', opacity: 0.3, zIndex: 0 }} />

            {[
              ['01', '#3b82f6', '🛡️', 'Admin Setup', 'Admin creates secure accounts for all students and faculty members.'],
              ['02', '#6366f1', '📝', 'Login & Report', 'Users log in and report lost or found items with photos instantly.'],
              ['03', '#a78bfa', '🤖', 'AI Matches', 'System compares items and sends email alerts for potential matches.'],
              ['04', '#22c55e', '🎉', 'Item Returned', 'Owner visits office with ID proof and collects their item safely.'],
            ].map(([num, color, icon, title, desc]) => (
              <div key={num} style={{ background: '#1e293b', border: `1px solid ${color}33`, borderRadius: 18, padding: '32px 24px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
                <div style={{ width: 56, height: 56, background: color + '18', border: `2px solid ${color}44`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 22 }}>{icon}</div>
                <div style={{ fontSize: 11, color, fontWeight: 800, letterSpacing: '1px', marginBottom: 10 }}>STEP {num}</div>
                <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 10 }}>{title}</div>
                <div style={{ color: '#64748b', fontSize: 13, lineHeight: 1.6 }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" style={{ width: '100%', background: '#1e293b', padding: '100px 40px', borderTop: '1px solid #334155', borderBottom: '1px solid #334155' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <div style={{ color: '#3b82f6', fontSize: 13, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 12 }}>Features</div>
            <h2 style={{ fontSize: 40, fontWeight: 900, letterSpacing: '-1px', marginBottom: 16 }}>Everything You Need</h2>
            <p style={{ color: '#64748b', fontSize: 16, maxWidth: 500, margin: '0 auto' }}>Built with modern cloud technology for educational institutions</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 }}>
            {[
              ['☁️', '#3b82f6', 'Cloud Database', 'All reports stored securely on MongoDB Atlas — accessible 24/7 from anywhere.'],
              ['🤖', '#a78bfa', 'AI Image Matching', 'Google Vision API compares photos to find the closest item match automatically.'],
              ['🔔', '#f59e0b', 'Instant Email Alerts', 'Automatic email notifications sent when a potential item match is detected.'],
              ['🔍', '#22c55e', 'Smart Search', 'Filter by name, category, location, and date to find items in seconds.'],
              ['🛡️', '#ef4444', 'Role-Based Access', 'Admin controls all accounts. Students and faculty get secure role-based login.'],
              ['📱', '#06b6d4', 'Fully Responsive', 'Works perfectly on phones, tablets, and desktops — anywhere, anytime.'],
            ].map(([icon, color, title, desc]) => (
              <div key={title}
                style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 16, padding: '28px 24px', transition: 'all 0.2s', cursor: 'default' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = 'translateY(-4px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#334155'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                <div style={{ width: 48, height: 48, background: color + '18', borderRadius: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, marginBottom: 18 }}>{icon}</div>
                <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 10 }}>{title}</div>
                <div style={{ color: '#64748b', fontSize: 14, lineHeight: 1.6 }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── LIVE PREVIEW ── */}
      <section style={{ width: '100%', background: '#0f172a', padding: '100px 40px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <div style={{ color: '#3b82f6', fontSize: 13, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 12 }}>Live Activity</div>
            <h2 style={{ fontSize: 40, fontWeight: 900, letterSpacing: '-1px' }}>See It In Action</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 }}>
            {[
              { tag: 'LOST', color: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)', icon: '📋', name: 'Black Puma Wallet', loc: 'Library, Block B', time: '2 hours ago', desc: 'Contains college ID and cash' },
              { tag: 'FOUND', color: '#22c55e', bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.2)', icon: '📦', name: 'Blue Water Bottle', loc: 'Canteen, Ground Floor', time: '30 min ago', desc: 'Milton brand, blue color' },
              { tag: 'MATCHED', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)', icon: '🔔', name: 'College ID Card', loc: 'Main Gate Area', time: 'Just now', desc: 'AI match confidence: 94%' },
            ].map(item => (
              <div key={item.name} style={{ background: '#1e293b', border: `1px solid ${item.border}`, borderRadius: 16, padding: 24, transition: 'transform 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                  <span style={{ background: item.bg, color: item.color, fontSize: 10, fontWeight: 800, padding: '4px 10px', borderRadius: 6, letterSpacing: '1px' }}>{item.tag}</span>
                  <span style={{ color: '#475569', fontSize: 12 }}>{item.time}</span>
                </div>
                <div style={{ fontSize: 28, marginBottom: 12 }}>{item.icon}</div>
                <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 6 }}>{item.name}</div>
                <div style={{ color: '#64748b', fontSize: 13, marginBottom: 8 }}>📍 {item.loc}</div>
                <div style={{ color: '#475569', fontSize: 13, fontStyle: 'italic' }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ width: '100%', background: 'linear-gradient(135deg, #1e1b4b, #0f172a)', padding: '100px 40px', textAlign: 'center', borderTop: '1px solid #334155' }}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <div style={{ fontSize: 48, marginBottom: 20 }}>🔍</div>
          <h2 style={{ fontSize: 40, fontWeight: 900, letterSpacing: '-1px', marginBottom: 16 }}>Ready to Get Started?</h2>
          <p style={{ color: '#64748b', fontSize: 16, marginBottom: 36, lineHeight: 1.6 }}>
            Login with your institution credentials and start using the platform today.
          </p>
          <button onClick={() => setShowLogin(true)}
            style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: 'white', border: 'none', borderRadius: 12, padding: '16px 48px', fontSize: 17, fontWeight: 800, cursor: 'pointer', boxShadow: '0 8px 32px rgba(59,130,246,0.4)' }}>
            Login Now →
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ width: '100%', background: '#0a0f1e', borderTop: '1px solid #1e293b', padding: '28px 40px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 30, height: 30, background: 'linear-gradient(135deg,#3b82f6,#6366f1)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>🔍</div>
            <span style={{ fontWeight: 800, fontSize: 16 }}>Lost<span style={{ color: '#3b82f6' }}>&</span>Found</span>
          </div>
          <span style={{ color: '#334155', fontSize: 13 }}>Cloud-Based Lost & Found Network · Educational Institutions · Built with React + Node.js + MongoDB</span>
        </div>
      </footer>

      {/* ── LOGIN MODAL ── */}
      {showLogin && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(8px)', padding: 24 }}
          onClick={e => { if (e.target === e.currentTarget) { setShowLogin(false); setMsg(''); setRegisterId(''); setPassword(''); } }}>
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 22, padding: '40px 44px', width: '100%', maxWidth: 420, boxShadow: '0 40px 100px rgba(0,0,0,0.7)' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
              <div>
                <h2 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 900 }}>Welcome back</h2>
                <p style={{ margin: 0, color: '#64748b', fontSize: 14 }}>Sign in to your account</p>
              </div>
              <button onClick={() => { setShowLogin(false); setMsg(''); }}
                style={{ background: '#334155', border: 'none', color: '#94a3b8', width: 34, height: 34, borderRadius: 9, cursor: 'pointer', fontSize: 16, fontWeight: 700 }}>✕</button>
            </div>

            {/* Role tabs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 28 }}>
              {[['student','🎓','Student'],['faculty','👨‍🏫','Faculty'],['admin','🛡️','Admin']].map(([r, icon, label]) => (
                <button key={r} onClick={() => { setRole(r); setMsg(''); }}
                  style={{
                    padding: '12px 4px', border: `1.5px solid ${role === r ? roleColor + '66' : '#334155'}`,
                    borderRadius: 11, cursor: 'pointer', textAlign: 'center',
                    background: role === r ? roleColor + '18' : '#0f172a',
                    color: role === r ? roleColor : '#64748b',
                    fontWeight: role === r ? 800 : 400, fontSize: 13, transition: 'all 0.15s'
                  }}>
                  <div style={{ fontSize: 18, marginBottom: 3 }}>{icon}</div>
                  {label}
                </button>
              ))}
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', color: '#64748b', fontSize: 11, fontWeight: 700, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                {{ student: 'Register Number', faculty: 'Faculty ID', admin: 'Admin ID' }[role]}
              </label>
              <input value={registerId} onChange={e => setRegisterId(e.target.value)}
                placeholder={`Enter your ${{ student: 'register number', faculty: 'faculty ID', admin: 'admin ID' }[role]}`}
                style={minp} />
            </div>

            <div style={{ marginBottom: 22 }}>
              <label style={{ display: 'block', color: '#64748b', fontSize: 11, fontWeight: 700, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.8px' }}>Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
                placeholder="Enter your password"
                style={minp} />
            </div>

            {msg && (
              <div style={{ marginBottom: 16, padding: '11px 14px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 10, color: '#f87171', fontSize: 13 }}>
                ⚠️ {msg}
              </div>
            )}

            <button onClick={handleLogin} disabled={loading}
              style={{ width: '100%', padding: 14, background: loading ? '#334155' : `linear-gradient(135deg, ${roleColor}, ${roleColor}cc)`, color: 'white', border: 'none', borderRadius: 11, fontSize: 15, fontWeight: 800, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: loading ? 'none' : `0 6px 20px ${roleColor}44` }}>
              {loading ? 'Signing in...' : `Sign in as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
            </button>

            <p style={{ textAlign: 'center', fontSize: 12, color: '#475569', marginTop: 18, marginBottom: 0, lineHeight: 1.6 }}>
              No account? Contact your institution<br />administrator for access.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

const minp = {
  width: '100%', padding: '12px 16px', background: '#0f172a',
  border: '1px solid #570404', borderRadius: 11, color: 'white',
  fontSize: 14, boxSizing: 'border-box', outline: 'none', fontFamily: 'Inter, system-ui, sans-serif'
};

export default Home;