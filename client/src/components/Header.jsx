import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const headerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '1rem 2rem',
  backgroundColor: 'var(--color-surface)',
  borderBottom: '1px solid var(--color-border)',
};

const navStyle = {
  display: 'flex',
  gap: '1.5rem',
  alignItems: 'center',
};

const logoStyle = {
  fontSize: '1.5rem',
  fontWeight: 'bold',
  color: 'var(--color-primary)',
  textDecoration: 'none',
};

function Header() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
    window.location.reload();
  };

  return (
    <header style={headerStyle}>
      <Link to="/" style={logoStyle}>
        SpiderBin <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>Enterprise v2.4.1</span>
      </Link>
      <nav style={navStyle}>
        {token ? (
          <>
            <Link to="/">Create</Link>
            <Link to="/profile">Profile</Link>
            {user.role === 'admin' && <Link to="/admin" style={{ color: 'var(--color-secondary)' }}>Admin</Link>}
            <button onClick={handleLogout} style={{ padding: '0.4rem 0.8rem' }}>Logout</button>
          </>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </nav>
    </header>
  );
}

export default Header;
