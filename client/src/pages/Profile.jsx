import React, { useState, useEffect } from 'react';
import axios from 'axios';

const formStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
  maxWidth: '600px',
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

function Profile() {
  const [user, setUser] = useState(null);
  const [bio, setBio] = useState('');
  const [message, setMessage] = useState('');
  const [flag, setFlag] = useState('');

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('token');
      try {
        const response = await axios.get('/api/users/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUser(response.data);
        setBio(response.data.bio || '');
      } catch (err) {
        console.error(err);
      }
    };
    fetchUser();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      // The user can update their bio, but we send the whole user object or just bio
      const response = await axios.post('/api/users/profile', { bio }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage(response.data.message);
      if (response.data.flag) {
          setFlag(response.data.flag);
      }
      setUser(response.data.user);
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) return <p>Loading...</p>;

  return (
    <div>
      <h1>User Profile</h1>
      <div style={formStyle}>
        <p><strong>Username:</strong> {user.username}</p>
        <p><strong>Role:</strong> {user.role}</p>
        <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <label>Bio:</label>
          <textarea 
            style={{ ...inputStyle, minHeight: '100px' }} 
            value={bio} 
            onChange={(e) => setBio(e.target.value)}
          />
          <button type="submit">Update Profile</button>
        </form>
        {message && <p style={{ color: 'var(--color-success)' }}>{message}</p>}
        {flag && (
          <div style={{ marginTop: '1rem', padding: '1rem', border: '2px dashed var(--color-primary)', backgroundColor: 'rgba(187, 134, 252, 0.1)' }}>
            <p><strong>Flag Found:</strong> {flag}</p>
          </div>
        )}
      </div>
      <div style={{ marginTop: '2rem', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
        <p>Developer Note: Profile updates use Object.assign for performance. Security review pending.</p>
      </div>
    </div>
  );
}

export default Profile;
