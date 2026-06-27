import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function AdminDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const [tab, setTab] = useState('overview');
  const [users, setUsers] = useState([]);
  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [matches, setMatches] = useState([]);
  const [form, setForm] = useState({ name: '', registerId: '', email: '', password: '', college: '', department: '', phone: '', role: 'student' });
  const [msg, setMsg] = useState('');
  const [showSignup, setShowSignup] = useState(false);

  const fetchAll = async () => {
    try {
      const [u, l, f] = await Promise.all([
        axios.get('http://localhost:5000/api/auth/users', { headers }),
        axios.get('http://localhost:5000/api/lost', { headers }),
        axios.get('http://localhost:5000/api/found', { headers }),
      ]);
      setUsers(u.data);
      setLostItems(l.data);
      setFoundItems(f.data);

      // Find matches: lost item name appears in found items
      const matched = [];
      l.data.forEach(lost => {
        f.data.forEach(found => {
          if (found.itemName.toLowerCase().includes(lost.itemName.toLowerCase()) ||
              lost.itemName.toLowerCase().includes(found.itemName.toLowerCase())) {
            matched.push({ lost, found });
          }
        });
      });
      setMatches(matched);
    } catch {}
  };

  useEffect(() => { fetchAll(); }, []);

  const createUser = async () => {
    if (!form.name || !form.registerId || !form.password) { setMsg('Name, ID and Password required'); return; }
    try {
      await axios.post('http://localhost:5000/api/auth/admin-create', form, { headers });
      setMsg(`✅ Account created for ${form.name} (${form.role})`);
      setForm({ name: '', registerId: '', email: '', password: '', college: '', department: '', phone: '', role: 'student' });
      fetchAll();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error creating user');
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Remove this user?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/auth/users/${id}`, { headers });
      setUsers(users.filter(u => u._id !== id));
    } catch {}
  };

  const tabs = [
    ['overview', '📊', 'Overview'],
    ['users', '👥', 'Users'],
    ['signup', '➕', 'Add User'],
    ['items', '📋', 'Items'],
    ['matches', '🔔', 'Matches'],
  ];

  const students = users.filter(u => u.role === 'student');
  const faculty = users.filter(u => u.role === 'faculty');

  return (
    <div style={{ minHeight: '100vh', background: '#f0f4f8', display: 'flex' }}>

      {/* Sidebar */}
      <div style={{ width: 220, background: '#1a4731', minHeight: '100vh', padding: '0', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: 20, marginBottom: 4 }}>🛡️</div>
          <div style={{ color: 'white', fontWeight: 700, fontSize: 15 }}>Admin Panel</div>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 2 }}>Lost & Found Network</div>
        </div>

        <nav style={{ padding: '16px 12px', flex: 1 }}>
          {tabs.map(([t, icon, label]) => (
            <button key={t} onClick={() => setTab(t)}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                width: '100%', padding: '11px 14px', border: 'none', borderRadius: 9,
                background: tab === t ? 'rgba(255,255,255,0.15)' : 'transparent',
                color: tab === t ? 'white' : 'rgba(255,255,255,0.55)',
                fontWeight: tab === t ? 600 : 400, fontSize: 14,
                cursor: 'pointer', marginBottom: 4, textAlign: 'left'
              }}>
              <span>{icon}</span> {label}
              {t === 'matches' && matches.length > 0 &&
                <span style={{ marginLeft: 'auto', background: '#e74c3c', color: 'white', borderRadius: 10, padding: '1px 7px', fontSize: 11 }}>{matches.length}</span>}
            </button>
          ))}
        </nav>

        <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, marginBottom: 8, paddingLeft: 4 }}>{user.name || 'Admin'}</div>
          <button onClick={() => { localStorage.clear(); navigate('/'); }}
            style={{ width: '100%', padding: '9px', background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>
            Logout
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, padding: 32, overflow: 'auto' }}>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div>
            <h2 style={{ color: '#1a4731', marginTop: 0 }}>Overview</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
              {[
                ['👥', 'Total Users', users.length, '#1e3a5f'],
                ['🎓', 'Students', students.length, '#2471a3'],
                ['👨‍🏫', 'Faculty', faculty.length, '#7b3f00'],
                ['🔔', 'Matches Found', matches.length, '#c0392b'],
              ].map(([icon, label, val, color]) => (
                <div key={label} style={{ background: 'white', borderRadius: 14, padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', borderTop: `4px solid ${color}` }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
                  <div style={{ fontSize: 26, fontWeight: 800, color }}>{val}</div>
                  <div style={{ fontSize: 13, color: '#888', marginTop: 4 }}>{label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ background: 'white', borderRadius: 14, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                <h3 style={{ color: '#c0392b', marginTop: 0 }}>📋 Lost Items ({lostItems.length})</h3>
                {lostItems.slice(0,5).map(item => (
                  <div key={item._id} style={{ padding: '8px 0', borderBottom: '1px solid #f5f5f5', fontSize: 13 }}>
                    <b>{item.itemName}</b> — {item.category}
                    <span style={{ float: 'right', color: '#aaa' }}>{item.userId?.name}</span>
                  </div>
                ))}
                {lostItems.length === 0 && <p style={{ color: '#aaa', fontSize: 13 }}>No lost items yet.</p>}
              </div>
              <div style={{ background: 'white', borderRadius: 14, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                <h3 style={{ color: '#27ae60', marginTop: 0 }}>📦 Found Items ({foundItems.length})</h3>
                {foundItems.slice(0,5).map(item => (
                  <div key={item._id} style={{ padding: '8px 0', borderBottom: '1px solid #f5f5f5', fontSize: 13 }}>
                    <b>{item.itemName}</b> — {item.category}
                    <span style={{ float: 'right', color: '#aaa' }}>{item.userId?.name}</span>
                  </div>
                ))}
                {foundItems.length === 0 && <p style={{ color: '#aaa', fontSize: 13 }}>No found items yet.</p>}
              </div>
            </div>
          </div>
        )}

        {/* ADD USER */}
        {tab === 'signup' && (
          <div>
            <h2 style={{ color: '#1a4731', marginTop: 0 }}>Add New User</h2>
            <div style={{ background: 'white', borderRadius: 14, padding: 28, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', maxWidth: 560 }}>

              <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
                {['student', 'faculty'].map(r => (
                  <button key={r} onClick={() => setForm({ ...form, role: r })}
                    style={{
                      flex: 1, padding: 11, borderRadius: 9,
                      border: `2px solid ${form.role === r ? (r === 'student' ? '#1e3a5f' : '#7b3f00') : '#e0e0e0'}`,
                      background: form.role === r ? (r === 'student' ? '#eaf0fb' : '#fdf3e7') : 'white',
                      color: form.role === r ? (r === 'student' ? '#1e3a5f' : '#7b3f00') : '#888',
                      fontWeight: 600, cursor: 'pointer', fontSize: 14
                    }}>
                    {r === 'student' ? '🎓 Student' : '👨‍🏫 Faculty'}
                  </button>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[
                  ['name', 'Full Name', 'span 2'],
                  ['registerId', form.role === 'student' ? 'Register Number' : 'Faculty ID', 'auto'],
                  ['password', 'Password', 'auto'],
                  ['email', 'Email', 'span 2'],
                  ['college', 'College Name', 'auto'],
                  ['department', 'Department', 'auto'],
                  ['phone', 'Phone Number', 'auto'],
                ].map(([key, placeholder, col]) => (
                  <input key={key}
                    type={key === 'password' ? 'password' : 'text'}
                    placeholder={placeholder}
                    value={form[key]}
                    onChange={e => setForm({ ...form, [key]: e.target.value })}
                    style={{ ...inp2, gridColumn: col }} />
                ))}
              </div>

              {msg && <p style={{ color: msg.startsWith('✅') ? '#1a4731' : '#c0392b', fontSize: 14, marginTop: 8 }}>{msg}</p>}

              <button onClick={createUser}
                style={{ marginTop: 16, width: '100%', padding: 13, background: '#1a4731', color: 'white', border: 'none', borderRadius: 9, fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>
                Create Account
              </button>
            </div>
          </div>
        )}

        {/* USERS LIST */}
        {tab === 'users' && (
          <div>
            <h2 style={{ color: '#1a4731', marginTop: 0 }}>All Users ({users.length})</h2>
            <div style={{ background: 'white', borderRadius: 14, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
              {users.length === 0 && <p style={{ color: '#aaa' }}>No users yet. Add users from "Add User" tab.</p>}
              {users.map(u => (
                <div key={u._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid #f5f5f5' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: u.role === 'faculty' ? '#fdf3e7' : '#eaf0fb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                      {u.role === 'faculty' ? '👨‍🏫' : '🎓'}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: '#222', fontSize: 14 }}>{u.name}</div>
                      <div style={{ fontSize: 12, color: '#888' }}>{u.registerId} · {u.college} · {u.department}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 20, background: u.role === 'faculty' ? '#fdf3e7' : '#eaf0fb', color: u.role === 'faculty' ? '#7b3f00' : '#1e3a5f', textTransform: 'capitalize' }}>{u.role}</span>
                    <button onClick={() => deleteUser(u._id)}
                      style={{ background: '#fdecea', color: '#c0392b', border: 'none', borderRadius: 7, padding: '6px 14px', cursor: 'pointer', fontSize: 12 }}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ALL ITEMS */}
        {tab === 'items' && (
          <div>
            <h2 style={{ color: '#1a4731', marginTop: 0 }}>All Reported Items</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div style={{ background: 'white', borderRadius: 14, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                <h3 style={{ color: '#c0392b', marginTop: 0 }}>Lost Items ({lostItems.length})</h3>
                {lostItems.map(item => (
                  <div key={item._id} style={{ padding: '10px 0', borderBottom: '1px solid #f5f5f5' }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{item.itemName}</div>
                    <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>
                      📍 {item.lostLocation} · {item.category}
                    </div>
                    <div style={{ fontSize: 12, color: '#aaa' }}>By: {item.userId?.name}</div>
                  </div>
                ))}
                {lostItems.length === 0 && <p style={{ color: '#aaa', fontSize: 13 }}>No lost items.</p>}
              </div>
              <div style={{ background: 'white', borderRadius: 14, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                <h3 style={{ color: '#27ae60', marginTop: 0 }}>Found Items ({foundItems.length})</h3>
                {foundItems.map(item => (
                  <div key={item._id} style={{ padding: '10px 0', borderBottom: '1px solid #f5f5f5' }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{item.itemName}</div>
                    <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>
                      📍 {item.foundLocation} · {item.category}
                    </div>
                    <div style={{ fontSize: 12, color: '#aaa' }}>By: {item.userId?.name}</div>
                    {item.imageUrl && <img src={item.imageUrl} alt="" style={{ width: 60, borderRadius: 6, marginTop: 6 }} />}
                  </div>
                ))}
                {foundItems.length === 0 && <p style={{ color: '#aaa', fontSize: 13 }}>No found items.</p>}
              </div>
            </div>
          </div>
        )}

        {/* MATCHES */}
        {tab === 'matches' && (
          <div>
            <h2 style={{ color: '#1a4731', marginTop: 0 }}>Potential Matches 🔔</h2>
            {matches.length === 0 && (
              <div style={{ background: 'white', borderRadius: 14, padding: 40, textAlign: 'center', color: '#aaa', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                No matches found yet. Matches appear when a lost item name matches a found item.
              </div>
            )}
            {matches.map((m, i) => (
              <div key={i} style={{ background: 'white', borderRadius: 14, padding: 20, marginBottom: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 16, alignItems: 'center' }}>
                <div style={{ background: '#fdecea', borderRadius: 10, padding: 16 }}>
                  <div style={{ fontSize: 11, color: '#c0392b', fontWeight: 700, marginBottom: 6 }}>LOST</div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{m.lost.itemName}</div>
                  <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>📍 {m.lost.lostLocation}</div>
                  <div style={{ fontSize: 12, color: '#888' }}>👤 {m.lost.userId?.name}</div>
                  <div style={{ fontSize: 12, color: '#888' }}>📧 {m.lost.userId?.email}</div>
                </div>
                <div style={{ textAlign: 'center', fontSize: 24 }}>🔄</div>
                <div style={{ background: '#eafaf1', borderRadius: 10, padding: 16 }}>
                  <div style={{ fontSize: 11, color: '#27ae60', fontWeight: 700, marginBottom: 6 }}>FOUND</div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{m.found.itemName}</div>
                  <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>📍 {m.found.foundLocation}</div>
                  <div style={{ fontSize: 12, color: '#888' }}>👤 {m.found.userId?.name}</div>
                  <div style={{ fontSize: 12, color: '#888' }}>📧 {m.found.userId?.email}</div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

const inp2 = {
  padding: '10px 14px', border: '1.5px solid #e0e0e0',
  borderRadius: 8, fontSize: 14, width: '100%', boxSizing: 'border-box', outline: 'none'
};

export default AdminDashboard;