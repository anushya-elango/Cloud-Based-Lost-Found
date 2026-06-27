import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <nav style={{ background: '#1e3a5f', padding: '12px 24px', display: 'flex', gap: '20px', alignItems: 'center' }}>
      <Link to="/" style={{ color: 'white', fontWeight: 'bold', fontSize: '18px', textDecoration: 'none' }}>
        🔍 Lost & Found
      </Link>
      <Link to="/search" style={{ color: '#90caf9', textDecoration: 'none' }}>Search</Link>
      <Link to="/report-lost" style={{ color: '#90caf9', textDecoration: 'none' }}>Report Lost</Link>
      <Link to="/report-found" style={{ color: '#90caf9', textDecoration: 'none' }}>Report Found</Link>
      <Link to="/login" style={{ color: '#90caf9', textDecoration: 'none' }}>Login</Link>
      <Link to="/register" style={{ color: '#90caf9', textDecoration: 'none' }}>Register</Link>
    </nav>
  );
}

export default Navbar;