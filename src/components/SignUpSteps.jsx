import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useSlow } from '../hooks/useSlow.js';
import { ageFrom, MONTHS, toDate } from '../utils/birthDate.js';
import { Banner, Button, Field, WakingNote } from './ui.jsx';

// The steps before the sign up form: date of birth for everyone, then a parent's or school's code for students under 18.

const OFFLINE = 'We couldn’t reach Verta. Check your connection and try again.';

export function BirthStep({ onDone }) {
  const [form, setForm] = useState({ day: '', month: '', year: '' });
  const [problem, setProblem] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value.trim() });

  const submit = (ev) => {
    ev.preventDefault();
    const date = toDate(form.day, form.month, form.year);
    const age = date && ageFrom(date);
    if (!date || age < 5 || age > 100) return setProblem('Please check the day, month and year.');
    return onDone(date, age);
  };

  return (
    <form className="stack" onSubmit={submit} noValidate>
      <h1 className="title">When were you born?</h1>
      <p className="muted">We ask because students under 18 need a parent or guardian to agree first.</p>
      <fieldset className="choice" aria-describedby={problem ? 'dob-problem' : undefined}>
        <legend>Date of birth</legend>
        <div className="dob">
          <div className="field"><label htmlFor="dob-d">Day</label><input id="dob-d" inputMode="numeric" maxLength={2} autoComplete="bday-day" placeholder="DD" value={form.day} onChange={set('day')} /></div>
          <div className="field">
            <label htmlFor="dob-m">Month</label>
            <select id="dob-m" autoComplete="bday-month" value={form.month} onChange={set('month')}>
              <option value="">Month</option>
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </div>
          <div className="field"><label htmlFor="dob-y">Year</label><input id="dob-y" inputMode="numeric" maxLength={4} autoComplete="bday-year" placeholder="YYYY" value={form.year} onChange={set('year')} /></div>
        </div>
        {problem && <div id="dob-problem" className="field-error" role="alert">{problem}</div>}
      </fieldset>
      <Button type="submit">Continue</Button>
      <p className="center muted tiny">Already a student here? <Link to="/login">Log in</Link></p>
    </form>
  );
}

export function ChooseStep({ onCode, onAsk }) {
  return (
    <div className="stack">
      <h1 className="title">Let’s get a parent or guardian to agree</h1>
      <p className="muted">Pick the one that fits you.</p>
      <Button onClick={onCode}>I have a code</Button>
      <p className="center tiny muted">From your school or your parent.</p>
      <Button variant="ghost" onClick={onAsk}>Ask my parent or guardian</Button>
      <p className="center tiny muted">We’ll email them a private link.</p>
    </div>
  );
}

function askProblem(error) {
  if (error.status === 0) return OFFLINE;
  if ([400, 429].includes(error.status)) return `${error.message}.`.replace('..', '.'); // the backend says what to change
  if (error.code === 'MAIL_FULL') return 'We can’t send any more emails today. Please try again tomorrow, or ask your school for a code.';
  return 'We couldn’t send the email, so nothing was saved. Please try again later, or ask your school for a code.';
}

export function AskStep({ onSent }) {
  const [form, setForm] = useState({ name: '', email: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const slow = useSlow(busy);

  const submit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (!form.name.trim()) e.name = 'Please tell us your first name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Enter an email like parent@example.com.';
    setErrors(e);
    setError(null);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await api.consent.ask(form.name.trim(), form.email.trim());
      onSent();
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <form className="stack" onSubmit={submit} noValidate>
      <h1 className="title">Who should we ask?</h1>
      {error && <Banner>{askProblem(error)}</Banner>}
      <Field label="Your first name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} autoComplete="given-name" maxLength={25} />
      <Field label="Parent or guardian’s email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} autoComplete="off" placeholder="parent@example.com" />
      <Button type="submit" loading={busy} loadingText="Sending…">Send the message</Button>
      <WakingNote show={slow} />
      <p className="tiny muted">If they don’t agree within 7 days, we delete these details.</p>
    </form>
  );
}

export function WaitingStep({ onCode }) {
  return (
    <div className="stack">
      <h1 className="title">We have sent a message to your parent or guardian</h1>
      <p>Once they agree, they’ll get a code to give you. Then you can take your test.</p>
      <p>Ask them to check their email, and their spam folder too.</p>
      <p className="muted">You can look at the courses while you wait.</p>
      <Link className="btn btn-primary" to="/courses">Look at courses</Link>
      <Button variant="ghost" onClick={onCode}>I have my code</Button>
    </div>
  );
}

export function CodeStep({ problem, onDone }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState(problem ?? '');
  const [busy, setBusy] = useState(false);
  const slow = useSlow(busy);

  const submit = async (ev) => {
    ev.preventDefault();
    if (!code.trim()) return setError('Type your code first.');
    setError('');
    setBusy(true);
    try {
      const { first_name: firstName } = await api.consent.check(code);
      return onDone(code, firstName ?? '');
    } catch (e) {
      setError(e.status === 0 ? OFFLINE : e.code === 'BAD_CODE' ? 'That code is not right, or it has already been used. Check it and try again.'
        : e.status === 429 ? e.message : 'We couldn’t check your code. Please try again.');
      return setBusy(false);
    }
  };

  return (
    <form className="stack" onSubmit={submit} noValidate>
      <h1 className="title">Type your code</h1>
      <p className="muted">It looks like ABCD-2345. Your parent, guardian or school has it.</p>
      <Field label="Your code" value={code} onChange={(e) => setCode(e.target.value)} error={error} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={20} />
      <Button type="submit" loading={busy} loadingText="Checking…">Continue</Button>
      <WakingNote show={slow} />
    </form>
  );
}
