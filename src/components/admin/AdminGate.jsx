import React, { useState } from 'react';

const SESSION_KEY = 'shabbir_admin_authed_v1';

function getAdminPassword() {
  return (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADMIN_PASSWORD) || 'ChangeMe-SetVITE_ADMIN_PASSWORD';
}

export default function AdminGate({ children }) {
  const [authed, setAuthed] = useState(() => {
    try { return sessionStorage.getItem(SESSION_KEY) === 'true'; } catch { return false; }
  });
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input === getAdminPassword()) {
      try { sessionStorage.setItem(SESSION_KEY, 'true'); } catch {}
      setAuthed(true);
      setError('');
    } else {
      setError('Incorrect password.');
    }
  };

  if (authed) return children;

  return (
    <div style={styles.wrap}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <h1 style={styles.title}>Admin Access</h1>
        <p style={styles.subtitle}>Enter the admin password to continue.</p>
        <input
          type="password"
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Password"
          style={styles.input}
        />
        {error && <p style={styles.error}>{error}</p>}
        <button type="submit" style={styles.button}>Enter</button>
      </form>
    </div>
  );
}

const styles = {
  wrap: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'hsl(330, 22%, 7%)',
    fontFamily: "'Outfit', sans-serif",
  },
  card: {
    background: '#15151b',
    border: '1px solid rgba(212,175,55,0.25)',
    borderRadius: 12,
    padding: '32px 28px',
    width: 320,
    boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
  },
  title: { color: '#fff', fontSize: 20, margin: '0 0 6px' },
  subtitle: { color: 'rgba(255,255,255,0.55)', fontSize: 13, margin: '0 0 20px' },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid rgba(255,255,255,0.15)',
    background: '#0d0d11',
    color: '#fff',
    fontSize: 14,
    marginBottom: 12,
  },
  error: { color: '#f87171', fontSize: 12.5, margin: '0 0 12px' },
  button: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid #d4af37',
    background: '#d4af37',
    color: '#111',
    fontWeight: 600,
    fontSize: 14,
    cursor: 'pointer',
  },
};
