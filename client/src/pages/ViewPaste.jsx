import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';

const preStyle = {
  backgroundColor: 'var(--color-surface)',
  border: '1px solid var(--color-border)',
  borderRadius: '8px',
  padding: '1.5rem',
  fontSize: '1rem',
  lineHeight: '1.7',
  color: 'var(--color-text)',
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
};

function ViewPaste() {
  const [paste, setPaste] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { id } = useParams();

  useEffect(() => {
    const fetchPaste = async () => {
      const token = localStorage.getItem('token');
      try {
        setLoading(true);
        const response = await axios.get(`/api/pastes/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setPaste(response.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Could not retrieve paste.');
      } finally {
        setLoading(false);
      }
    };
    fetchPaste();
  }, [id]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{ color: 'var(--color-error)' }}>{error}</p>;

  return (
    <div>
      <h1>View Paste</h1>
      <div style={{ marginBottom: '1rem', color: 'var(--color-text-secondary)' }}>
        ID: {paste.id} | {paste.is_private ? 'Private' : 'Public'}
      </div>
      <pre style={preStyle}>{paste.content}</pre>
    </div>
  );
}

export default ViewPaste;
