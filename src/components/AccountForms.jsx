import { useState } from 'react';
import { api } from '../api/client.js';
import { Banner, Button, Field, WakingNote } from './ui.jsx';
import { useSlow } from '../hooks/useSlow.js';
import { MIN_PASSWORD_LENGTH } from '../config/settings.js';

const explain = (e) => {
  if (e.status === 0) return 'We couldn’t reach Verta. Check your connection and try again.';
  return [400, 403, 429].includes(e.status) ? e.message : 'We couldn’t save that. Please try again.'; // these say what to change
};

// The part both forms share: saving, the error message and the two buttons.
// check() looks at what was typed, and returns false to stop before anything is sent.
function EditForm({ label, check, save, children, onCancel, action = 'Save', busyText = 'Saving…' }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const slow = useSlow(busy);

  const submit = async (ev) => {
    ev.preventDefault();
    setError('');
    if (!check()) return;
    setBusy(true);
    try {
      await save();
    } catch (e) {
      setError(explain(e));
      setBusy(false);
    }
  };

  return (
    <form className="stack" onSubmit={submit} noValidate aria-label={label}>
      {error && <Banner>{error}</Banner>}
      {children}
      <div className="profile-actions">
        <Button type="submit" className="btn-sm" loading={busy} loadingText={busyText}>{action}</Button>
        <Button type="button" variant="ghost" className="btn-sm" disabled={busy} onClick={onCancel}>Cancel</Button>
      </div>
      <WakingNote show={slow} />
    </form>
  );
}

export function NameForm({ name, onSaved, onCancel }) {
  const [value, setValue] = useState(name);
  const [problem, setProblem] = useState('');
  const check = () => {
    setProblem(value.trim() ? '' : 'Please tell us your name.');
    return Boolean(value.trim());
  };
  const save = async () => onSaved(await api.changeName(value.trim()));
  return (
    <EditForm label="Change name" check={check} save={save} onCancel={onCancel}>
      <Field label="Full name" value={value} onChange={(e) => setValue(e.target.value)} error={problem} autoComplete="name" maxLength={150} autoFocus />
    </EditForm>
  );
}

export function PasswordForm({ onSaved, onCancel }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [problems, setProblems] = useState({});
  const check = () => {
    const p = {};
    if (!current) p.current = 'Enter the password you use now.';
    if (next.length < MIN_PASSWORD_LENGTH) p.next = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    setProblems(p);
    return !p.current && !p.next;
  };
  const save = async () => onSaved(await api.changePassword(current, next));
  return (
    <EditForm label="Change password" check={check} save={save} onCancel={onCancel}>
      <Field label="Current password" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} error={problems.current} autoComplete="current-password" autoFocus />
      <Field label="New password" type="password" value={next} onChange={(e) => setNext(e.target.value)} error={problems.next} autoComplete="new-password" />
    </EditForm>
  );
}

export function DeleteForm({ onDeleted, onCancel }) {
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState('');
  const check = () => {
    setProblem(password ? '' : 'Type your password first.');
    return Boolean(password);
  };
  const save = async () => { await api.deleteAccount(password); onDeleted(); };
  return (
    <EditForm label="Delete my account" check={check} save={save} onCancel={onCancel} action="Delete for good" busyText="Deleting…">
      <h2>Delete your account?</h2>
      <p>This deletes your details, your result, and your parent’s or guardian’s permission. It cannot be undone.</p>
      <Field label="Your password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={problem} autoComplete="current-password" autoFocus />
    </EditForm>
  );
}
