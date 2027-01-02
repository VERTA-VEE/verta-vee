import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BackBar, Banner, Button, Field, WakingNote } from '../components/ui.jsx';
import AuthShell from '../components/AuthShell.jsx';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSlow } from '../hooks/useSlow.js';
import { AskStep, BirthStep, ChooseStep, CodeStep, WaitingStep } from '../components/SignUpSteps.jsx';
import { MIN_PASSWORD_LENGTH } from '../config/settings.js';
import { ADULT_AGE, ageFrom } from '../utils/birthDate.js';

const BORN = 'verta_born'; // kept until this tab closes, so a student can look at courses and come back

// Everyone starts with their date of birth. Under 18, a code from a parent or school comes before the form.
// Each step is its own page in the browser's history, so the phone's Back button goes one step back.
export default function SignUp() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [born, setBorn] = useState(() => sessionStorage.getItem(BORN));
  const [form, setForm] = useState({ fullName: '', email: location.state?.email || '', password: '', level: '', agree: false });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [busy, setBusy] = useState(false);
  const slow = useSlow(busy);
  useEffect(() => { api.wake(); }, []);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const { step: asked = 'birth', code = '', problem } = location.state ?? {};
  const needsCode = born && ageFrom(born) < ADULT_AGE;
  // A saved page can ask for a step that no longer fits, so fall back to the one that is missing.
  const step = !born ? 'birth' : asked === 'details' && needsCode && !code ? 'choose' : asked;
  const go = (next, more) => navigate('/signup', { state: { step: next, ...more } });

  const birthDone = (date, age) => {
    sessionStorage.setItem(BORN, date);
    setBorn(date);
    go(age >= ADULT_AGE ? 'details' : 'choose');
  };
  const codeDone = (typed, firstName) => {
    setForm((f) => ({ ...f, fullName: f.fullName || firstName }));
    go('details', { code: typed });
  };

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Please tell us your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter an email like you@example.com.';
    if (form.password.length < MIN_PASSWORD_LENGTH) e.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    if (!form.level) e.level = 'Choose JSS or SSS.';
    if (!form.agree) e.agree = 'Please agree to the Terms and the Privacy page to continue.';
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
      const { token, user } = await api.signup({ fullName: form.fullName.trim(), email: form.email.trim(), password: form.password, level: form.level, born, code: needsCode ? code : undefined });
      sessionStorage.removeItem(BORN);
      signIn(token, user);
      navigate('/assessment/intro');
    } catch (err) {
      if (err.code === 'BAD_CODE') return go('code', { problem: 'That code has already been used, or it is too old.' });
      if (err.code === 'NEEDS_CONSENT') return go('choose');
      setServerError(err);
    } finally {
      setBusy(false);
    }
    return undefined;
  };

  if (step !== 'details') {
    return (
      <AuthShell heading="Welcome to Verta" text="Your interests, your courses, your future.">
        <BackBar title="Create your account" to={step === 'birth' ? '/' : undefined} />
        {step === 'birth' && <BirthStep onDone={birthDone} />}
        {step === 'choose' && <ChooseStep onCode={() => go('code')} onAsk={() => go('ask')} />}
        {step === 'ask' && <AskStep onSent={() => navigate('/signup', { replace: true, state: { step: 'waiting' } })} />}
        {step === 'waiting' && <WaitingStep onCode={() => go('code')} />}
        {step === 'code' && <CodeStep problem={problem} onDone={codeDone} />}
      </AuthShell>
    );
  }

  return (
    <AuthShell heading="Welcome to Verta" text="Your interests, your courses, your future.">
      <BackBar title="Back" />
      <h1 className="title">Create your account</h1>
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
          {/* A new tab, so nothing typed here is lost */}
          <span>I agree to the <Link to="/terms" target="_blank">Terms</Link>, and to Verta using my information as the <Link to="/privacy" target="_blank">Privacy page</Link> describes.</span>
        </label>
        {errors.agree && <div className="field-error" role="alert">{errors.agree}</div>}
        <Button type="submit" loading={busy} loadingText="Creating your account…">Create account</Button>
        <WakingNote show={slow} />
        <p className="center muted tiny">Already a student here? <Link to="/login">Log in</Link></p>
      </form>
    </AuthShell>
  );
}
