import React, { useState } from 'react';
import axios from 'axios';

const cardStyle = {
  backgroundColor: 'var(--color-surface)',
  border: '1px solid var(--color-border)',
  borderRadius: '8px',
  padding: '1.5rem',
  marginBottom: '2rem',
};

const inputStyle = {
  width: '100%',
  padding: '0.8rem',
  marginBottom: '1rem',
  borderRadius: '4px',
  border: '1px solid var(--color-border)',
  backgroundColor: '#2c2c2c',
  color: 'white',
  boxSizing: 'border-box',
};

function Admin() {
  const [importUrl, setImportUrl] = useState('');
  const [importResult, setImportResult] = useState('');
  const [themeBase64, setThemeBase64] = useState('');
  const [renderResult, setRenderResult] = useState('');
  const [error, setError] = useState('');

  const handleImport = async () => {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.get(`/api/admin/import?url=${importUrl}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setImportResult(JSON.stringify(response.data, null, 2));
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Import failed');
    }
  };

  const handleRender = async () => {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.post('/api/admin/render', { theme: themeBase64 }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRenderResult(response.data.result);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Render failed');
    }
  };

  return (
    <div>
      <h1>Admin Control Panel</h1>
      {error && <p style={{ color: 'var(--color-error)' }}>{error}</p>}

      <div style={cardStyle}>
        <h3>Import External Paste (SSRF Tool)</h3>
        <p>Import content from a remote URL. Security: Localhost access is restricted.</p>
        <input 
          style={inputStyle} 
          type="text" 
          placeholder="https://example.com/paste.txt" 
          value={importUrl}
          onChange={(e) => setImportUrl(e.target.value)}
        />
        <button onClick={handleImport}>Import</button>
        {importResult && (
          <pre style={{ marginTop: '1rem', background: '#000', padding: '1rem', overflow: 'auto' }}>
            {importResult}
          </pre>
        )}
      </div>

      <div style={cardStyle}>
        <h3>Theme Engine (RCE Tool)</h3>
        <p>Upload a base64 encoded theme plugin to customize the enterprise look.</p>
        <textarea 
          style={{ ...inputStyle, minHeight: '100px' }} 
          placeholder="Base64 encoded JS code" 
          value={themeBase64}
          onChange={(e) => setThemeBase64(e.target.value)}
        />
        <button onClick={handleRender}>Deploy Theme</button>
        {renderResult && (
          <div style={{ marginTop: '1rem' }}>
            <strong>Render Result:</strong>
            <pre style={{ background: '#000', padding: '1rem', overflow: 'auto' }}>
              {renderResult}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

export default Admin;
