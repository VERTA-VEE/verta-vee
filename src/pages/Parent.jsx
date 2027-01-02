import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api/client.js';
import CopyCode from '../components/CopyCode.jsx';
import HelpEmail from '../components/HelpEmail.jsx';
import { Banner, Button, Card, ErrorView, Field, LoadingView, Logo } from '../components/ui.jsx';
import { useFetch } from '../hooks/useFetch.js';

// Opened from the private link in a parent's email: /parent#the-token
// The student's own pages never show this link.

const RELATIONSHIPS = ['Mother', 'Father', 'Guardian'];

function About({ name }) {
  return (
    <>
      <h1 className="title">{name} wants to use Verta, and needs your permission</h1>
      <p>Hello. {name} asked us to send you this page. Please read it before you decide.</p>
      <h2>What is Verta?</h2>
      <p>Verta is a free website that helps secondary school students in Nigeria choose what to study. Many students pick Science, Commercial or Arts, or a university course, without knowing what it involves. Verta helps them see what they enjoy and what each choice can lead to.</p>
      <h2>What will {name} do on Verta?</h2>
      <ol className="list">
        <li>Rate short activities, such as “I like to fix things to see how they work”. There are no right or wrong answers.</li>
        <li>See a result. Junior students see a department that fits them. Senior students see the course areas they enjoy most.</li>
        <li>Read about courses, the JAMB subjects they need, and the universities that offer them.</li>
      </ol>
      <h2>What Verta does not do</h2>
      <ul className="list">
        <li>It does not decide {name}’s class or course. The result is only a guide to talk about together.</li>
        <li>It does not test intelligence or ability.</li>
        <li>It does not promise admission to any school.</li>
      </ul>
      <h2>Olu, our AI helper</h2>
      <p>Verta is adding Olu, an AI helper that answers questions about courses and universities. It may not be open yet. If {name} uses it, the messages in the chat go to Anthropic, an AI company in the United States, which writes the answers. We don’t send {name}’s name, email or test result, and Verta doesn’t save the chat.</p>
      <h2>What we save</h2>
      <p>{name}’s name, date of birth, level, department, email and test result. We also save your name, your email and the permission you give.</p>
      <h2>Who can see it</h2>
      <p>Only the Verta team members who need it, and the companies that run our website for us. We do not sell it, and schools do not see results.</p>
      <h2>You stay in control</h2>
      <p>You can ask to see, correct or delete {name}’s information, or take back your permission, at any time. Write to <HelpEmail /></p>
    </>
  );
}

const explain = (e) => (e.status === 0 ? 'We couldn’t reach Verta. Check your connection and try again.'
  : [400, 409, 429].includes(e.status) ? `${e.message}.` : 'We couldn’t save your answer. Please try again.');

function Answer({ name, token, onAnswered }) {
  const [form, setForm] = useState({ name: '', relationship: '', adult: false, privacy: false });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null); // 'agree', 'refuse' or null
  const [sure, setSure] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const send = async (kind, work) => {
    setError(null);
    setBusy(kind);
    try {
      onAnswered(await work());
    } catch (e) {
      if (e.code === 'LINK_ENDED') return onAnswered({ state: 'ended' });
      setError(e);
      setBusy(null);
    }
    return undefined;
  };

  const agree = (ev) => {
    ev.preventDefault();
    const e = {};
    if (!form.name.trim()) e.name = 'Please type your full name.';
    if (!form.relationship) e.relationship = 'Choose mother, father or guardian.';
    if (!form.adult || !form.privacy) e.boxes = 'Tick both boxes to agree.';
    setErrors(e);
    if (!Object.keys(e).length) send('agree', () => api.consent.agree(token, form));
  };

  return (
    <form className="stack" onSubmit={agree} noValidate aria-label="Your answer">
      <h2>Your answer</h2>
      <Field label="Your full name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" maxLength={150} />
      <fieldset className="choice">
        <legend>You are {name}’s</legend>
        <div className="choice-row">
          {RELATIONSHIPS.map((r) => (
            <label key={r} className={`choice-card${form.relationship === r ? ' on' : ''}`}>
              <input type="radio" name="relationship" value={r} checked={form.relationship === r} onChange={set('relationship')} /><b>{r}</b>
            </label>
          ))}
        </div>
        {errors.relationship && <div className="field-error" role="alert">{errors.relationship}</div>}
      </fieldset>
      <label className="tick"><input type="checkbox" checked={form.adult} onChange={set('adult')} /><span>I am 18 or older, and I am this student’s parent or legal guardian.</span></label>
      <label className="tick">
        <input type="checkbox" checked={form.privacy} onChange={set('privacy')} />
        {/* A new tab, so nothing typed here is lost */}
        <span>I have read the <Link to="/privacy" target="_blank">Privacy page</Link>, and I agree to Verta using {name}’s information as described.</span>
      </label>
      {errors.boxes && <div className="field-error" role="alert">{errors.boxes}</div>}
      {error && <Banner>{explain(error)}</Banner>}
      <Button type="submit" loading={busy === 'agree'} disabled={!!busy} loadingText="Saving…">I agree</Button>
      {sure ? (
        <Card className="pad stack">
          <p>If you say no, we delete these details and {name} can’t take the test.</p>
          <div className="profile-actions">
            <Button type="button" className="btn-sm" loading={busy === 'refuse'} disabled={!!busy} loadingText="Deleting…" onClick={() => send('refuse', () => api.consent.refuse(token))}>Yes, I do not agree</Button>
            <Button type="button" variant="ghost" className="btn-sm" disabled={!!busy} onClick={() => setSure(false)}>Go back</Button>
          </div>
        </Card>
      ) : <Button type="button" variant="ghost" disabled={!!busy} onClick={() => setSure(true)}>I do not agree</Button>}
      <p className="tiny muted">If you do nothing, we delete these details after 7 days and {name} can’t take the test.</p>
    </form>
  );
}

function Agreed({ name, code, emailed }) {
  return (
    <div className="stack">
      <h1 className="title">Thank you</h1>
      <p>Give {name} this code. {name} will use it to finish signing up.</p>
      <CopyCode code={code} />
      <p>It works once, within 30 days.{emailed === true && ' We’ve emailed you a copy.'}</p>
      {emailed === false && <Banner>We couldn’t email you a copy, so please copy the code now.</Banner>}
      <p className="muted">Changed your mind? You can ask us to delete {name}’s information at any time. Write to <HelpEmail /></p>
    </div>
  );
}

const Note = ({ title, children }) => <div className="stack"><h1 className="title">{title}</h1>{children}</div>;

export default function Parent() {
  const token = useLocation().hash.slice(1);
  const opened = useFetch(() => api.consent.open(token).catch((e) => { if (e.code === 'LINK_ENDED') return { state: 'ended' }; throw e; }), [token]);
  const [answered, setAnswered] = useState(null);
  useEffect(() => { if (answered) window.scrollTo(0, 0); }, [answered]);
  const now = answered ?? opened.data;
  const name = now?.first_name;

  return (
    <main className="page narrow reading">
      <div><Logo /></div>
      {!now && opened.loading && <LoadingView slow={opened.slow} />}
      {!now && opened.error && <ErrorView error={opened.error} retry={opened.retry} />}
      {now?.state === 'waiting' && <><About name={name} /><Answer name={name} token={token} onAnswered={setAnswered} /></>}
      {now?.state === 'agreed' && <Agreed name={name} code={now.code} emailed={now.emailed} />}
      {now?.state === 'used' && <Note title="You have already agreed"><p>{name} has used the code and has a Verta account. You can ask us to see, correct or delete {name}’s information at any time. Write to <HelpEmail /></p></Note>}
      {now?.state === 'refused' && <Note title="Your answer is saved"><p>We have deleted these details. Nothing else will happen, and you can close this page.</p></Note>}
      {now?.state === 'ended' && <Note title="This link doesn’t work any more"><p>It has been answered, or it is more than 7 days old. If you still want to agree, ask the student to send you a new one from Verta.</p><p className="muted">Need help? Write to <HelpEmail /></p></Note>}
    </main>
  );
}
