import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Login() {
  const { signup, login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // 'login' or 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'signup') await signup(email, password);   // jobs 1-4: the server checks the rules
      else await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card auth-card">
      <h1>{mode === 'signup' ? 'Create account' : 'Sign in'}</h1>
      <form onSubmit={submit}>
        <input className="search" type="text" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} />
        <input className="search" type="password" placeholder="Password (8 characters or more)" value={password}
          onChange={(e) => setPassword(e.target.value)} style={{ marginTop: '0.6rem' }} />
        {error && <p className="error">{error}</p>}
        <button className="play-btn" type="submit" disabled={busy} style={{ marginTop: '0.8rem' }}>
          {mode === 'signup' ? 'Sign up' : 'Sign in'}
        </button>
      </form>
      <p className="muted">
        {mode === 'signup' ? 'Already have an account? ' : 'New here? '}
        <a href="#" onClick={(e) => { e.preventDefault(); setError(''); setMode(mode === 'signup' ? 'login' : 'signup'); }}
          style={{ color: 'var(--primary)' }}>
          {mode === 'signup' ? 'Sign in' : 'Create an account'}
        </a>
      </p>
    </div>
  );
}