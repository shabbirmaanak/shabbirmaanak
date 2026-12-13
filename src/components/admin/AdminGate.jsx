import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase.js';
import { LogOut } from 'lucide-react';

export default function AdminGate({ children }) {
  const [session, setSession] = useState(undefined); // undefined = checking, null = signed out
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setSubmitting(false);
    if (signInError) setError(signInError.message || 'Sign in failed.');
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  if (session === undefined) {
    return <div style={styles.wrap} />; // brief check, avoids flashing the login form
  }

  if (!session) {
    return (
      <div style={styles.wrap}>
        <form onSubmit={handleSubmit} style={styles.card}>
          <h1 style={styles.title}>Admin Access</h1>
          <p style={styles.subtitle}>Sign in with your admin account to continue.</p>
          <input
            type="email"
            autoFocus
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            style={styles.input}
          />
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            style={styles.input}
          />
          {error && <p style={styles.error}>{error}</p>}
          <button type="submit" disabled={submitting} style={styles.button}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <>
      <button type="button" onClick={handleSignOut} style={styles.signOutBtn} title="Sign out">
        <LogOut size={15} />
        <span>Sign out</span>
      </button>
      {children}
    </>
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
  signOutBtn: {
    position: 'fixed',
    top: 14,
    left: 14,
    zIndex: 2000,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '7px 12px',
    borderRadius: 8,
    border: '1px solid rgba(255,255,255,0.2)',
    background: '#15151b',
    color: '#fff',
    fontSize: 12.5,
    cursor: 'pointer',
  },
};
