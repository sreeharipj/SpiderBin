import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const formStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
  maxWidth: '400px',
  margin: '2rem auto',
  padding: '2rem',
  backgroundColor: 'var(--color-surface)',
  borderRadius: '8px',
  border: '1px solid var(--color-border)',
};

const inputStyle = {
  padding: '0.8rem',
  borderRadius: '4px',
  border: '1px solid var(--color-border)',
  backgroundColor: '#2c2c2c',
  color: 'white',
};

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/auth/login', { username, password });
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      navigate('/');
      window.location.reload();
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <h1>SpiderBin Login</h1>
      <form style={formStyle} onSubmit={handleLogin}>
        {error && <p style={{ color: 'var(--color-error)' }}>{error}</p>}
        <input 
          style={inputStyle} 
          type="text" 
          placeholder="Username" 
          value={username} 
          onChange={(e) => setUsername(e.target.value)} 
          required 
        />
        <input 
          style={inputStyle} 
          type="password" 
          placeholder="Password" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          required 
        />
        <button type="submit">Login</button>
      </form>
    </div>
  );
}

export default Login;
