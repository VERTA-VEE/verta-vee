import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { BackBar, Banner, Button, Card, ErrorView, Field, LoadingView, StateView } from '../components/ui.jsx';
import { useCopy } from '../hooks/useCopy.js';
import { useFetch } from '../hooks/useFetch.js';
import { shortDate } from '../utils/courses.js';

// For the Verta team only: school codes, and the proof of who agreed and when.

const explain = (e) => (e.status === 0 ? 'Could not reach the server. Please try again.' : e.message);

// A button that asks first, because what it does cannot be undone.
function AskFirst({ label, question, confirm, work, onDone }) {
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const go = async () => {
    setBusy(true);
    setError('');
    try {
      await work();
      onDone();
    } catch (e) { setError(explain(e)); }
    setBusy(false);
  };
  if (!sure) return <Button type="button" variant="ghost" className="btn-sm" onClick={() => setSure(true)}>{label}</Button>;
  return (
    <div className="stack">
      <p className="tiny">{question}</p>
      {error && <Banner>{error}</Banner>}
      <div className="profile-actions">
        <Button type="button" className="btn-sm" loading={busy} loadingText="Working…" onClick={go}>{confirm}</Button>
        <Button type="button" variant="ghost" className="btn-sm" disabled={busy} onClick={() => setSure(false)}>Cancel</Button>
      </div>
    </div>
  );
}

function NewCodes({ onMade }) {
  const [form, setForm] = useState({ school: '', count: '', signed: false });
  const [made, setMade] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, copy] = useCopy();

  const submit = async (ev) => {
    ev.preventDefault();
    setError('');
    if (!form.signed) return setError('Tick the box first. Codes are only for students whose parents have signed the form.');
    setBusy(true);
    try {
      setMade(await api.team.makeCodes(form.school, Number(form.count)));
      setForm({ school: '', count: '', signed: false });
      onMade();
    } catch (e) { setError(explain(e)); }
    return setBusy(false);
  };

  if (made) {
    const text = made.codes.join('\n');
    return (
      <Card className="pad stack">
        <h2>{made.codes.length} {made.codes.length === 1 ? 'code' : 'codes'} for {made.school}</h2>
        <Banner tone="info">Copy them now. We save codes in a hidden form, so this page can’t show them again. If the list is lost, cancel the unused codes and make new ones.</Banner>
        <div className="code-list">{text}</div>
        <Button onClick={() => copy(text)}>{note === 'Copied' ? 'Copied ✓' : made.codes.length === 1 ? 'Copy the code' : 'Copy all codes'}</Button>
        <p className="center tiny muted" role="status">{note !== 'Copied' && note}</p>
        <Button variant="ghost" onClick={() => setMade(null)}>I have saved them</Button>
      </Card>
    );
  }
  return (
    <Card className="pad">
      <form className="stack" onSubmit={submit} noValidate aria-label="Make school codes">
        <h2>Make school codes</h2>
        <p className="muted tiny">One code for each student whose signed form came back. Each code works once.</p>
        {error && <Banner>{error}</Banner>}
        <Field label="School" value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value })} maxLength={150} />
        <Field label="How many codes" inputMode="numeric" value={form.count} onChange={(e) => setForm({ ...form, count: e.target.value })} maxLength={3} />
        <label className="tick"><input type="checkbox" checked={form.signed} onChange={(e) => setForm({ ...form, signed: e.target.checked })} /><span>The school has a signed form from a parent or guardian for every one of these students.</span></label>
        <Button type="submit" loading={busy} loadingText="Making…">Make codes</Button>
      </form>
    </Card>
  );
}

function Permission({ item, onDone }) {
  const student = item.student_name ?? item.student_first_name;
  return (
    <Card className="pad stack">
      <div>
        <b>{student}</b>
        {item.student_email && <div className="tiny muted">{item.student_email}</div>}
        {item.source === 'parent' ? (
          <>
            <div>{item.parent_name}, {item.parent_relationship.toLowerCase()}</div>
            <div className="tiny muted">{item.parent_email}</div>
            <div className="tiny muted">Agreed {new Date(item.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Lagos' })}</div>
            {item.student_name && item.student_name.split(' ')[0].toLowerCase() !== item.student_first_name.toLowerCase() && <div className="tiny review-note">The parent agreed for {item.student_first_name}</div>}
          </>
        ) : <div>Signed form at {item.school_name}</div>}
        <div className="tiny muted">{item.used_at ? `Signed up ${shortDate(item.used_at)}` : 'Code not used yet'}{item.privacy_version && ` · Privacy page of ${item.privacy_version}`}</div>
        {item.same_email && <div className="tiny review-note">The student and the parent used the same email. Please check this one.</div>}
      </div>
      <AskFirst label="Take back permission" confirm="Delete for good" onDone={onDone} work={() => api.team.withdraw(item.id)}
        question={`Only do this when the parent asks. It deletes ${student}’s ${item.used_at ? 'account, result and permission' : 'code and permission'} for good.`} />
    </Card>
  );
}

export default function Team() {
  const navigate = useNavigate();
  const [typed, setTyped] = useState('');
  const [query, setQuery] = useState('');
  useEffect(() => { // wait until the typing stops
    const id = setTimeout(() => setQuery(typed.trim()), 400);
    return () => clearTimeout(id);
  }, [typed]);
  const { data: fresh, loading, error, retry, slow } = useFetch(() => api.team.list(query), [query]);
  // Keep what was on the screen if a refresh fails, so new codes that are not copied yet never disappear.
  const [last, setLast] = useState(null);
  useEffect(() => { if (fresh) setLast(fresh); }, [fresh]);
  const data = fresh ?? last;

  if (error?.status === 403) return <StateView icon="lock" title="This page is for the Verta team" text="Ask the Verta team if you should have access." actionLabel="Back to Home" onAction={() => navigate('/home')} />;
  if (error && !data) return <ErrorView error={error} retry={retry} />;
  if (!data) return <LoadingView slow={slow} />;

  return (
    <div className="stack">
      <BackBar title="Settings" to="/settings" />
      <h1 className="title">Parent permission</h1>
      {data.old_sign_up_open && <Banner>Sign ups without a date of birth are still allowed, for the old sign up page. Once the main site has the new page, open Render, Environment, and set REQUIRE_BIRTH_DATE to yes.</Banner>}
      <NewCodes onMade={retry} />

      {data.schools.length > 0 && (
        <section className="stack" aria-labelledby="t-schools">
          <h2 id="t-schools">Schools</h2>
          {data.schools.map((s) => (
            <Card key={s.name} className="pad stack">
              <div><b>{s.name}</b><div className="tiny muted">{s.used} of {s.codes} codes used</div></div>
              {s.used < s.codes && (
                <AskFirst label="Cancel unused codes" confirm="Cancel them" work={() => api.team.cancelCodes(s.name)} onDone={retry}
                  question={`This stops ${s.codes - s.used} unused ${s.codes - s.used === 1 ? 'code' : 'codes'}. Students who already signed up keep their accounts.`} />
              )}
            </Card>
          ))}
        </section>
      )}

      <section className="stack" aria-labelledby="t-agreed">
        <h2 id="t-agreed">Who agreed</h2>
        <p className="muted tiny">{data.waiting} {data.waiting === 1 ? 'parent has' : 'parents have'} not answered yet.</p>
        <Field label="Search by student, parent, email or school" type="search" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
        {loading && <p className="tiny muted" role="status">Loading…</p>}
        {error && <Banner>This list could not be refreshed. <button type="button" className="copy" onClick={retry}>Try again</button></Banner>}
        <div className="grid">{data.consents.map((c) => <Permission key={c.id} item={c} onDone={retry} />)}</div>
        {!data.consents.length && <p className="muted">{query ? 'Nobody matches that.' : 'Nobody yet.'}</p>}
        {data.consents.length === data.limit && <p className="tiny muted">Showing the newest {data.limit}. Search to find others.</p>}
      </section>
    </div>
  );
}
