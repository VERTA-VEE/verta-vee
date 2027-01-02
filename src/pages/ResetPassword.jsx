import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import AuthShell from '../components/AuthShell.jsx';
import { Banner, Button, Field, WakingNote } from '../components/ui.jsx';
import { MIN_PASSWORD_LENGTH } from '../config/settings.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSlow } from '../hooks/useSlow.js';

// Opened from the link in the reset email: /reset-password#the-code
export default function ResetPassword() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const code = useLocation().hash.slice(1);
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const slow = useSlow(busy);
  useEffect(() => { api.wake(); }, []);

  const submit = async (ev) => {
    ev.preventDefault();
    setError(null);
    const short = password.length < MIN_PASSWORD_LENGTH;
    setProblem(short ? `Use at least ${MIN_PASSWORD_LENGTH} characters.` : '');
    if (short) return;
    setBusy(true);
    try {
      await api.resetPassword(code, password);
      signOut(); // every older login has ended, including one on this phone
      navigate('/login', { replace: true, state: { passwordChanged: true } });
    } catch (e) {
      setError(e);
      setBusy(false);
    }
  };

  return (
    <AuthShell heading="Almost there" text="Choose a new password and carry on.">
      {!code || error?.code === 'LINK_ENDED' ? (
        <div className="stack">
          <h1 className="title">This link doesn’t work any more</h1>
          <p className="muted">Each link works once, for 1 hour. You can ask for a new one.</p>
          <Link className="btn btn-primary" to="/forgot-password">Send me a new link</Link>
        </div>
      ) : (
        <form className="stack" onSubmit={submit} noValidate>
          <h1 className="title">Choose a new password</h1>
          {error && <Banner>{error.status === 0 ? 'We couldn’t reach Verta. Check your connection and try again.' : error.status === 400 ? error.message : 'We couldn’t save that. Please try again.'}</Banner>}
          <Field label="New password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={problem} autoComplete="new-password" />
          <Button type="submit" loading={busy} loadingText="Saving…">Save my new password</Button>
          <WakingNote show={slow} />
        </form>
      )}
    </AuthShell>
  );
}
