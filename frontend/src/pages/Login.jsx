import { useState } from 'react';
import axios from 'axios';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  const handleLogin = async () => {
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      setMsg(`Welcome back, ${res.data.user.name}!`);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '40px auto', padding: 24 }}>
      <h2>Login</h2>
      <input type="email" placeholder="Email" value={email}
        onChange={e => setEmail(e.target.value)}
        style={{ display: 'block', width: '100%', margin: '8px 0', padding: 8 }} />
      <input type="password" placeholder="Password" value={password}
        onChange={e => setPassword(e.target.value)}
        style={{ display: 'block', width: '100%', margin: '8px 0', padding: 8 }} />
      <button onClick={handleLogin} style={{ padding: '10px 20px', background: '#1e3a5f', color: 'white', border: 'none', cursor: 'pointer' }}>
        Login
      </button>
      {msg && <p>{msg}</p>}
    </div>
  );
}

export default Login;