import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { clearAnswers, loadAnswers, saveAnswers } from '../utils/savedTest.js';
import { trackLabel } from '../config/settings.js';
import CourseList from '../components/CourseList.jsx';
import { BackBar, Banner, Button, Card, ErrorView, LoadingView, Logo, ProgressBar, Spinner } from '../components/ui.jsx';

// A senior whose department does not have all its questions yet. Nothing is submitted,
// so their one attempt is still there when the test opens.
function NotReady({ department }) {
  const navigate = useNavigate();
  return (
    <main className="page">
      <div className="stack">
        <BackBar title="Your test" to="/home" />
        <h1 className="title">The {trackLabel(department)} test is almost ready</h1>
        <p className="muted">We’re still finishing the questions for your department. Your one attempt is safe, so come back soon to take it. Until then, have a look at your courses.</p>
        <Button variant="ghost" onClick={() => navigate('/assessment/intro')}>I picked the wrong department</Button>
        <h2>{trackLabel(department)} courses</h2>
        <CourseList track={department} />
      </div>
    </main>
  );
}

// Asks for the account at the same time, because the test can only be taken once.
async function loadTest() {
  const questions = api.questions();
  questions.catch(() => {}); // handled below, unless the student has already finished
  const me = await api.me(true);
  return me.finished ? { finished: true } : questions;
}

export default function Assessment() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, loading, error, retry, slow } = useFetch(loadTest);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState(() => loadAnswers(user.id));
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const flat = useMemo(
    () => (data?.sections ? data.sections.flatMap((s) => s.questions) : []),
    [data]
  );

  // If the student left and came back, continue from the first unanswered question.
  useEffect(() => {
    if (!flat.length) return;
    const first = flat.findIndex((q) => !answers[q.id]);
    setIdx(first === -1 ? flat.length - 1 : first);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flat]);

  if (loading) return <main className="page"><LoadingView slow={slow} /></main>;
  // A senior with no department yet has to pick one first.
  if (error?.code === 'DEPARTMENT_NEEDED') return <Navigate to="/assessment/intro" replace />;
  if (error?.code === 'DEPARTMENT_NOT_READY') return <NotReady department={error.department} />;
  if (error) return <main className="page"><ErrorView error={error} retry={retry} /></main>;

  if (data.finished) return <Navigate to="/result" replace />;

  const total = flat.length;
  const q = flat[idx];

  const rate = (r) => {
    const next = { ...answers, [q.id]: r };
    setAnswers(next);
    saveAnswers(user.id, next);
  };

  const finish = () => {
    clearAnswers(user.id); // saved on the account for good, so this phone can forget them
    navigate('/result', { replace: true });
  };

  const submit = async () => {
    setSubmitError(null);
    setSubmitting(true);
    // Only the questions on this page. A senior who changed department may have older answers saved too.
    const mine = Object.fromEntries(flat.map((x) => [x.id, answers[x.id]]));
    saveAnswers(user.id, mine);
    try {
      const res = await api.submit(mine);
      if (res.status === 'close_call') navigate('/assessment/close-call', { state: { options: res.options, nothingStoodOut: res.nothingStoodOut }, replace: true });
      else finish();
    } catch (e) {
      if (e.status === 403) { // already finished, maybe on another phone or tab
        finish();
        return;
      }
      if (e.status === 400) retry(); // the questions changed since this page opened, so load them again
      setSubmitError(e);
      setSubmitting(false);
    }
  };

  const next = () => {
    if (idx < total - 1) setIdx(idx + 1);
    else submit();
  };
  const back = () => (idx > 0 ? setIdx(idx - 1) : navigate('/assessment/intro'));

  if (submitting) {
    return (
      <main className="page">
        <div className="state">
          <div className="state-icon"><Spinner size={40} /></div>
          <h1>Getting your result ready…</h1>
          <p className="muted">This only takes a moment. Your answers are safe.</p>
          <ProgressBar value={55} />
        </div>
      </main>
    );
  }

  const isLast = idx === total - 1;
  return (
    <main className="page narrow quiz">
      <div className="row-between">
        <span className="desk-only"><Logo /></span>
        <span className="eyebrow mobile-only">What you enjoy</span>
        <span className="tiny muted">Question {idx + 1} of {total}</span>
      </div>
      <ProgressBar value={Math.round(((idx + 1) / total) * 100)} />
      {submitError && (
        <Banner>
          {submitError.status === 400
            ? 'Your questions have changed since you opened this page. Please check your answers and submit again.'
            : 'We couldn’t send your answers. They’re all still here. Please try again.'}
        </Banner>
      )}
      <Card key={q.id} className="statement">{q.text}</Card>
      {q.options ? (
        <div className="choices" key={q.id} role="radiogroup" aria-label={q.text}>
          {q.options.map((o, i) => (
            <button key={o.id} role="radio" aria-checked={answers[q.id] === o.id} className={`choice-opt${answers[q.id] === o.id ? ' on' : ''}`} onClick={() => rate(o.id)}>
              <span className="letter" aria-hidden="true">{'ABCDEF'[i]}</span><span>{o.label}</span><span className="radio" aria-hidden="true" />
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="ratings" key={q.id} role="group" aria-label="How much is this like you?">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} aria-label={`Rating ${n}`} aria-pressed={answers[q.id] === n} className={`rate${answers[q.id] === n ? ' on' : ''}`} onClick={() => rate(n)}>{n}</button>
            ))}
          </div>
          <div className="row-between tiny muted"><span>Not me</span><span>Totally me</span></div>
        </>
      )}
      <div className="spacer" />
      <div className="row-gap">
        <Button variant="ghost" onClick={back}>Back</Button>
        <Button onClick={next} disabled={!answers[q.id]}>{answers[q.id] ? (isLast ? 'Submit' : 'Next') : (q.options ? 'Pick an answer to continue' : 'Pick a rating to continue')}</Button>
      </div>
    </main>
  );
}
