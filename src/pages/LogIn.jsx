import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BackBar, Banner, Button, Field, WakingNote } from '../components/ui.jsx';
import AuthShell from '../components/AuthShell.jsx';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSlow } from '../hooks/useSlow.js';

// Only a 401 means the details were wrong. Anything else is not the student's mistake.
function problem(error) {
  if (error.status === 0) return 'We couldn’t reach Verta. Check your connection and try again.';
  if (error.status === 401) return 'Hmm, that didn’t work. Check your email and password and try again.';
  if (error.status === 429) return 'Too many tries. Please wait 15 minutes, then try again.';
  return 'Something went wrong on our side. Your details may be fine. Please try again in a moment.';
}

export default function LogIn() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const slow = useSlow(busy);
  useEffect(() => { api.wake(); }, []);

  const submit = async (ev) => {
    ev.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const { token, user } = await api.login(form);
      signIn(token, user);
      navigate(location.state?.from?.pathname || '/home', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell heading="Welcome back" text="Pick up where you left off.">
      <div className="mobile-only"><BackBar title="Welcome back" to="/" /></div>
      <h1 className="title">Log in</h1>
      {location.state?.sessionEnded && <Banner tone="info">You’ve been logged out. Log in again to pick up where you left off.</Banner>}
      {location.state?.passwordChanged && <Banner tone="info">Your password is changed. Log in with the new one.</Banner>}
      {location.state?.accountDeleted && <Banner tone="info">Your account is deleted, with everything we saved about you.</Banner>}
      {error && <Banner>{problem(error)}</Banner>}
      <form className="stack" onSubmit={submit}>
        <Field label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" required />
        <Field label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="current-password" required />
        <Button type="submit" loading={busy} loadingText="Logging you in…">Log in</Button>
        <WakingNote show={slow} />
        <p className="center muted tiny">New to Verta? <Link to="/signup">Create an account</Link></p>
      </form>
      <p className="center tiny muted"><Link to="/forgot-password" state={{ email: form.email }}>Forgot your password?</Link></p>
    </AuthShell>
  );
}
