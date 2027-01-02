import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../api/client.js';
import AuthShell from '../components/AuthShell.jsx';
import HelpEmail from '../components/HelpEmail.jsx';
import { BackBar, Banner, Button, Field, WakingNote } from '../components/ui.jsx';
import { useSlow } from '../hooks/useSlow.js';

function problem(error) {
  if (error.status === 0) return 'We couldn’t reach Verta. Check your connection and try again.';
  if ([400, 429].includes(error.status)) return error.message; // the backend says what to change
  return 'We can’t send reset links right now. Please email us instead.';
}

export default function ForgotPassword() {
  const [email, setEmail] = useState(useLocation().state?.email || ''); // already typed on Log in
  const [sentTo, setSentTo] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const slow = useSlow(busy);
  useEffect(() => { api.wake(); }, []);

  const submit = async (ev) => {
    ev.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api.forgotPassword(email);
      setSentTo(email.trim());
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell heading="Forgot your password?" text="It happens. Let’s get you back in.">
      <BackBar title="Log in" to="/login" />
      {sentTo ? (
        <div className="stack" role="status">
          <h1 className="title">Check your email, and your spam folder too.</h1>
          <p>If <b>{sentTo}</b> has a Verta account, a link is on its way. It works once, for 1 hour.</p>
        </div>
      ) : (
        <form className="stack" onSubmit={submit}>
          <h1 className="title">Forgot your password?</h1>
          <p className="muted">Type the email you signed up with. We’ll send you a link to choose a new password.</p>
          {error && <Banner>{problem(error)}</Banner>}
          <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          <Button type="submit" loading={busy} loadingText="Sending…">Reset password</Button>
          <WakingNote show={slow} />
        </form>
      )}
      <div className="center tiny muted">Still stuck? Email us: <HelpEmail /></div>
    </AuthShell>
  );
}
