import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';

function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const roleColor = user.role === 'faculty' ? '#f59e0b' : '#3b82f6';
  const [stats, setStats] = useState({ lost: 0, found: 0, matched: 0 });
  const [recentLost, setRecentLost] = useState([]);
  const [recentFound, setRecentFound] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [l, f] = await Promise.all([
          axios.get('http://localhost:5000/api/lost'),
          axios.get('http://localhost:5000/api/found'),
        ]);
        const lostItems = l.data;
        const foundItems = f.data;
        let matched = 0;
        lostItems.forEach(lost => {
          foundItems.forEach(found => {
            if (
              found.itemName.toLowerCase().includes(lost.itemName.toLowerCase()) ||
              lost.itemName.toLowerCase().includes(found.itemName.toLowerCase())
            ) matched++;
          });
        });
        setStats({ lost: lostItems.length, found: foundItems.length, matched });
        setRecentLost(lostItems.slice(0, 3));
        setRecentFound(foundItems.slice(0, 3));
      } catch {}
    };
    fetchStats();
  }, []);

  const cards = [
    {
      icon: '🔎', label: 'Search Items',
      desc: 'Find lost or found items by keyword or category',
      path: '/search', color: '#3b82f6', bg: 'rgba(59,130,246,0.1)'
    },
    {
      icon: '📋', label: 'Report Lost Item',
      desc: 'Lost something? Report it here immediately',
      path: '/report-lost', color: '#ef4444', bg: 'rgba(239,68,68,0.1)'
    },
    {
      icon: '📦', label: 'Report Found Item',
      desc: 'Found something? Upload photo and details',
      path: '/report-found', color: '#22c55e', bg: 'rgba(34,197,94,0.1)'
    },
    {
      icon: '📌', label: 'My Claims',
      desc: 'Track status: Pending → Verified → Collected',
      path: '/my-claims', color: '#a78bfa', bg: 'rgba(167,139,250,0.1)'
    },
    {
      icon: '📁', label: 'My Reports',
      desc: 'View, manage and resolve your own reports',
      path: '/my-reports', color: '#06b6d4', bg: 'rgba(6,182,212,0.1)'
    },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', color: 'white', fontFamily: 'Inter, system-ui, sans-serif', display: 'flex', flexDirection: 'column' }}>

      {/* Top bar */}
      <div style={{ background: '#1e293b', borderBottom: '1px solid #334155', padding: '0 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 64, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 34, height: 34, background: 'linear-gradient(135deg,#3b82f6,#6366f1)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🔍</div>
          <span style={{ fontWeight: 800, fontSize: 18 }}>
            Lost<span style={{ color: '#3b82f6' }}>&</span>Found
          </span>
          <span style={{ background: roleColor + '22', color: roleColor, fontSize: 11, padding: '3px 12px', borderRadius: 20, textTransform: 'capitalize', fontWeight: 700 }}>
            {user.role}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ color: '#64748b', fontSize: 14 }}>👋 {user.name}</span>
          <button onClick={() => { localStorage.clear(); navigate('/'); }}
            style={{ background: '#334155', color: '#94a3b8', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
            Logout
          </button>
        </div>
      </div>

      <div style={{ flex: 1, padding: '40px', maxWidth: 1200, width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>

        {/* Welcome */}
        <div style={{ marginBottom: 36 }}>
          <h1 style={{ fontSize: 32, fontWeight: 900, margin: '0 0 6px', background: 'linear-gradient(90deg,#fff,#94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Welcome back, {user.name?.split(' ')[0]} 👋
          </h1>
          <p style={{ color: '#64748b', fontSize: 14, margin: 0 }}>
            {user.college} · {user.role === 'faculty' ? 'Faculty Member' : `Register No: ${user.registerId}`}
          </p>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 36 }}>
          {[
            ['📋', 'Lost Reports',      stats.lost,    '#ef4444'],
            ['📦', 'Found Reports',     stats.found,   '#22c55e'],
            ['🔔', 'Potential Matches', stats.matched, '#f59e0b'],
          ].map(([icon, label, val, color]) => (
            <div key={label} style={{ background: '#1e293b', border: `1px solid ${color}33`, borderRadius: 14, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 50, height: 50, background: color + '18', borderRadius: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                {icon}
              </div>
              <div>
                <div style={{ fontSize: 30, fontWeight: 900, color, lineHeight: 1 }}>{val}</div>
                <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>{label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Feature cards */}
        <h2 style={{ fontSize: 13, fontWeight: 700, color: '#64748b', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '1px' }}>
          What would you like to do?
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 16, marginBottom: 40 }}>
          {cards.map(card => (
            <div key={card.path} onClick={() => navigate(card.path)}
              style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 16, padding: '24px 20px', cursor: 'pointer', transition: 'all 0.2s', position: 'relative' }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = card.color;
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = `0 12px 32px ${card.color}22`;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = '#334155';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}>
              <div style={{ width: 46, height: 46, background: card.bg, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, marginBottom: 16 }}>
                {card.icon}
              </div>
              <h3 style={{ color: 'white', margin: '0 0 6px', fontSize: 14, fontWeight: 800 }}>{card.label}</h3>
              <p style={{ color: '#64748b', fontSize: 12, margin: '0 0 14px', lineHeight: 1.5 }}>{card.desc}</p>
              <div style={{ color: card.color, fontSize: 13, fontWeight: 700 }}>Go →</div>
            </div>
          ))}
        </div>

        {/* Recent activity */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 28 }}>

          {/* Recent Lost */}
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#ef4444' }}>📋 Recent Lost Items</h3>
              <button onClick={() => navigate('/search')}
                style={{ background: 'none', border: 'none', color: '#64748b', fontSize: 12, cursor: 'pointer' }}>View all →</button>
            </div>
            {recentLost.length === 0 && <p style={{ color: '#475569', fontSize: 13 }}>No lost items yet.</p>}
            {recentLost.map(item => (
              <div key={item._id} style={{ padding: '10px 0', borderBottom: '1px solid #334155' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{item.itemName}</div>
                    <div style={{ color: '#64748b', fontSize: 12, marginTop: 2 }}>📍 {item.lostLocation} · {item.category}</div>
                  </div>
                  <span style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', fontSize: 10, padding: '2px 8px', borderRadius: 6, fontWeight: 700 }}>
                    LOST
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Recent Found */}
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#22c55e' }}>📦 Recent Found Items</h3>
              <button onClick={() => navigate('/search')}
                style={{ background: 'none', border: 'none', color: '#64748b', fontSize: 12, cursor: 'pointer' }}>View all →</button>
            </div>
            {recentFound.length === 0 && <p style={{ color: '#475569', fontSize: 13 }}>No found items yet.</p>}
            {recentFound.map(item => (
              <div key={item._id} style={{ padding: '10px 0', borderBottom: '1px solid #334155', display: 'flex', alignItems: 'center', gap: 10 }}>
                {item.imageData ? (
                  <img src={`data:${item.imageType};base64,${item.imageData}`}
                    alt={item.itemName}
                    style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />
                ) : (
                  <div style={{ width: 40, height: 40, background: '#334155', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>📦</div>
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{item.itemName}</div>
                      <div style={{ color: '#64748b', fontSize: 12, marginTop: 2 }}>📍 {item.foundLocation} · {item.category}</div>
                    </div>
                    <span style={{ background: 'rgba(34,197,94,0.1)', color: '#22c55e', fontSize: 10, padding: '2px 8px', borderRadius: 6, fontWeight: 700 }}>
                      FOUND
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tech strip */}
        <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 14, padding: '18px 28px', display: 'flex', gap: 36, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ fontSize: 12, color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Powered by</div>
          {[
            ['☁️', 'MongoDB Atlas',  'Cloud Database'],
            ['🔔', 'Nodemailer',     'Email Alerts'],
            ['🤖', 'AI Matching',    'Smart Detection'],
            ['🛡️', 'JWT Auth',       'Secure Login'],
            ['⚡', 'Node.js',        'Backend Server'],
          ].map(([icon, title, sub]) => (
            <div key={title} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 18 }}>{icon}</span>
              <div>
                <div style={{ color: 'white', fontSize: 13, fontWeight: 600 }}>{title}</div>
                <div style={{ color: '#475569', fontSize: 11 }}>{sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div style={{ borderTop: '1px solid #1e293b', padding: '16px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: '#334155', fontSize: 12 }}>Lost & Found Network · Educational Institution Platform</span>
        <span style={{ color: '#334155', fontSize: 12 }}>Cloud-Based · Secure · Real-time</span>
      </div>
    </div>
  );
}

export default Dashboard;