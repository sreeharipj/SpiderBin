import React, { useState } from 'react';
import axios from 'axios';

const pageStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5rem',
};

const formStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
};

const inputGroupStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
};

const labelStyle = {
  color: 'var(--color-text-secondary)',
};

const inputStyle = {
  padding: '0.8rem',
  backgroundColor: 'var(--color-surface)',
  border: '1px solid var(--color-border)',
  borderRadius: '4px',
  color: 'var(--color-text)',
  fontSize: '1rem',
};

const textareaStyle = {
  ...inputStyle,
  minHeight: '200px',
  resize: 'vertical',
  fontFamily: 'inherit',
};

const buttonStyle = {
  alignSelf: 'flex-start',
  backgroundColor: 'var(--color-primary)',
  color: '#000000',
  fontWeight: 'bold',
};

const errorStyle = {
  color: 'var(--color-error)',
  backgroundColor: 'rgba(207, 102, 121, 0.1)',
  padding: '1rem',
  borderRadius: '4px',
  border: '1px solid var(--color-error)',
};

const successBoxStyle = {
    marginTop: '20px',
    padding: '1.5rem',
    backgroundColor: 'rgba(102, 187, 106, 0.1)',
    border: '1px solid var(--color-success)',
    borderRadius: '8px',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
};

function CreatePaste() {
  const [content, setContent] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [error, setError] = useState('');
  const [shareableUrl, setShareableUrl] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const token = localStorage.getItem('token');

    try {
      const response = await axios.post('/api/pastes', 
        { content, is_private: isPrivate },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const url = `${window.location.origin}/p/${response.data.id}`;
      setShareableUrl(url);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create paste');
    }
  };

  if (shareableUrl) {
    return (
      <div style={successBoxStyle}>
        <h2>Paste Created!</h2>
        <p>Share this link: <a href={shareableUrl}>{shareableUrl}</a></p>
        <button onClick={() => setShareableUrl('')} style={buttonStyle}>Create Another</button>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <h1>Create New Paste</h1>
      <form onSubmit={handleSubmit} style={formStyle}>
        <div style={inputGroupStyle}>
          <label style={labelStyle}>Content</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Enter your paste here..."
            style={textareaStyle}
            required
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <input 
            type="checkbox" 
            id="private" 
            checked={isPrivate} 
            onChange={(e) => setIsPrivate(e.target.checked)} 
          />
          <label htmlFor="private">Private Paste</label>
        </div>
        {error && <div style={errorStyle}>{error}</div>}
        <button type="submit" style={buttonStyle}>Create Paste</button>
      </form>
    </div>
  );
}

export default CreatePaste;
