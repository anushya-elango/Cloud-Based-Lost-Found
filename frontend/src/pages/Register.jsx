import { useState } from 'react';
import axios from 'axios';

function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', college: '', department: '', phone: '' });
  const [msg, setMsg] = useState('');

  const handleSubmit = async () => {
    try {
      const res = await axios.post('http://localhost:5000/api/auth/register', form);
      setMsg(res.data.message);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error occurred');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '40px auto', padding: 24 }}>
      <h2>Register</h2>
      {['name','email','password','college','department','phone'].map(field => (
        <input key={field} type={field === 'password' ? 'password' : 'text'}
          placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
          value={form[field]}
          onChange={e => setForm({...form, [field]: e.target.value})}
          style={{ display: 'block', width: '100%', margin: '8px 0', padding: 8 }}
        />
      ))}
      <button onClick={handleSubmit} style={{ padding: '10px 20px', background: '#1e3a5f', color: 'white', border: 'none', cursor: 'pointer' }}>
        Register
      </button>
      {msg && <p>{msg}</p>}
    </div>
  );
}

export default Register;