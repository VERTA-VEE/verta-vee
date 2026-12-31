import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BackBar, Banner, Button, Field, WakingNote } from '../components/ui.jsx';
import AuthShell from '../components/AuthShell.jsx';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSlow } from '../hooks/useSlow.js';
import { MIN_PASSWORD_LENGTH } from '../config/settings.js';

export default function SignUp() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ fullName: '', email: location.state?.email || '', password: '', level: '', agree: false });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [busy, setBusy] = useState(false);
  const slow = useSlow(busy);
  useEffect(() => { api.wake(); }, []);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Please tell us your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter an email like you@example.com.';
    if (form.password.length < MIN_PASSWORD_LENGTH) e.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    if (!form.level) e.level = 'Choose JSS or SSS.';
    if (!form.agree) e.agree = 'Please agree to the Terms and Privacy to continue.';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    setServerError(null);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      const { token, user } = await api.signup({ fullName: form.fullName.trim(), email: form.email.trim(), password: form.password, level: form.level });
      signIn(token, user);
      navigate('/assessment/intro');
    } catch (err) {
      setServerError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell heading="Welcome to Verta" text="Your interests, your courses, your future.">
      <div className="mobile-only"><BackBar title="Create your account" to="/" /></div>
      <h1 className="title desk-only">Create your account</h1>
      <form className="stack" onSubmit={submit} noValidate>
        {serverError && (
          <Banner>
            {serverError.status === 409 ? <>That email already has an account. <Link to="/login">Log in instead?</Link></>
              : serverError.status === 0 ? 'We couldn’t reach Verta. Check your connection and try again.'
              : [400, 429].includes(serverError.status) ? serverError.message // the backend says what to change
              : 'We couldn’t create your account. Please try again.'}
          </Banner>
        )}
        <Field label="Full name" value={form.fullName} onChange={set('fullName')} error={errors.fullName} autoComplete="name" placeholder="Your full name" />
        <Field label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" placeholder="you@example.com" />
        <Field label="Password" type="password" value={form.password} onChange={set('password')} error={errors.password} autoComplete="new-password" placeholder="Choose a password" />
        <fieldset className="choice">
          <legend>Your level</legend>
          <div className="choice-row">
            {[['JSS', 'Junior secondary'], ['SSS', 'Senior secondary']].map(([v, sub]) => (
              <label key={v} className={`choice-card${form.level === v ? ' on' : ''}`}>
                <input type="radio" name="level" value={v} checked={form.level === v} onChange={set('level')} />
                <b>{v}</b><small>{sub}</small>
              </label>
            ))}
          </div>
          {errors.level && <div className="field-error" role="alert">{errors.level}</div>}
        </fieldset>
        <label className="tick">
          <input type="checkbox" checked={form.agree} onChange={set('agree')} />
          <span>I agree to the <Link to="/terms">Terms</Link> and <Link to="/terms">Privacy</Link>.</span>
        </label>
        {errors.agree && <div className="field-error" role="alert">{errors.agree}</div>}
        <Button type="submit" loading={busy} loadingText="Creating your account…">Create account</Button>
        <WakingNote show={slow} />
        <p className="center muted tiny">Already a student here? <Link to="/login">Log in</Link></p>
      </form>
    </AuthShell>
  );
}
