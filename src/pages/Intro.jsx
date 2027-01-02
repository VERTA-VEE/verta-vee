import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BackBar, Banner, Button, ErrorView, LoadingView } from '../components/ui.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { api } from '../api/client.js';
import { TRACKS } from '../config/settings.js';

// Loads the account first, because the level decides what this screen shows.
async function loadIntro() {
  const me = await api.me(true);
  if (me.finished || me.level === 'SSS') return { me, count: null };
  // Juniors all get the same questions, so we can say how many. If this fails, the screen still works.
  const data = await api.questions().catch(() => null);
  return { me, count: data ? data.sections.reduce((n, s) => n + s.questions.length, 0) : null };
}

export default function Intro() {
  const navigate = useNavigate();
  const { data, loading, error, retry, slow } = useFetch(loadIntro);
  const [picked, setPicked] = useState(null); // null means nothing tapped on this visit
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState(false);

  if (loading) return <main className="page"><LoadingView slow={slow} /></main>;
  if (error) return <main className="page"><ErrorView error={error} retry={retry} /></main>;
  if (data.me.finished) return <Navigate to="/result" replace />; // the test can only be taken once

  const isSenior = data.me.level === 'SSS';
  const dept = picked ?? data.me.department ?? ''; // start on the department saved last time, if any

  const start = async () => {
    if (isSenior) {
      // The department must be saved before the questions load, because it decides which ones they get.
      setSaveError(false);
      setBusy(true);
      try {
        await api.setDepartment(dept);
      } catch (e) {
        if (e.status === 403) { // finished on another phone or tab since this screen opened
          navigate('/result', { replace: true });
          return;
        }
        setSaveError(true);
        setBusy(false);
        return;
      }
    }
    navigate('/assessment');
  };

  return (
    <main className="page narrow">
      <BackBar title="Before you start" to="/home" />
      <h1 className="title">{isSenior ? 'Let’s find what you enjoy' : 'Let’s find your best fit'}</h1>
      <p className="muted">
        Rate how much each activity sounds like you.{' '}
        {isSenior
          ? 'Verta uses your answers to show you areas and courses to explore.'
          : 'Verta uses your answers to suggest a department. The choice is always yours.'}
      </p>
      <ul className="ticks">
        <li>{data.count ? `${data.count} short questions` : 'Short questions about what you enjoy'}</li>
        <li>No right or wrong answers</li>
        <li>You can take it once. Your result is saved.</li>
      </ul>
      {isSenior && (
        <fieldset className="card pad">
          <legend>Which department are you in at school?</legend>
          <div className="pills">
            {TRACKS.map((t) => (
              <button key={t.key} type="button" aria-pressed={dept === t.key} className={`pill${dept === t.key ? ' on' : ''}`} onClick={() => setPicked(t.key)}>{t.label}</button>
            ))}
          </div>
          <p className="tiny muted dept-note">Your questions depend on this. You can change it until you finish.</p>
        </fieldset>
      )}
      {saveError && <Banner>We couldn’t save your department. Please try again.</Banner>}
      <div className="spacer" />
      <Button onClick={start} disabled={isSenior && !dept} loading={busy} loadingText="Saving…">Start</Button>
    </main>
  );
}
