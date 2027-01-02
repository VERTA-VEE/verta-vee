import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { clearAnswers, loadAnswers } from '../utils/savedTest.js';
import { Banner, Button } from '../components/ui.jsx';
import { TRACKS } from '../config/settings.js';

export default function CloseCall() {
  const { state } = useLocation();
  const { user } = useAuth();
  const [answers] = useState(() => loadAnswers(user.id));
  const navigate = useNavigate();
  const [pick, setPick] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  // No answers here means this screen belongs to another student, or to a test that is already finished.
  if (!state?.options || !Object.keys(answers).length) return <Navigate to="/assessment/intro" replace />;
  const open = state.nothingStoodOut; // every activity was rated 1, so nothing fits "almost equally"
  const options = TRACKS.filter((t) => state.options.includes(t.key));

  const finish = () => {
    clearAnswers(user.id);
    navigate('/result', { replace: true });
  };

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.submit(answers, pick);
      finish();
    } catch (e) {
      if (e.status === 403) { // already saved, for example when the network dropped just after the first tap
        finish();
        return;
      }
      setError(e);
      setBusy(false);
    }
  };

  return (
    <main className="page narrow">
      <h1 className="title">{open ? 'Where would you like to start?' : 'It’s a close one!'}</h1>
      <p className="muted">{open ? 'Nothing stood out yet, and that’s okay. Pick one to look at first.' : 'These tracks fit you almost equally. You choose, because Verta won’t guess.'}</p>
      {error && <Banner>We couldn’t save your choice. Please try again.</Banner>}
      <div className="stack">
        {options.map((t) => (
          <button key={t.key} aria-pressed={pick === t.key} className={`option${pick === t.key ? ' on' : ''}`} onClick={() => setPick(t.key)}>
            <b>{t.label}</b><small>{t.blurb}</small>
          </button>
        ))}
      </div>
      <p className="tiny muted">{open ? 'You can look through all three departments at any time.' : 'This choice is final.'}</p>
      <div className="spacer" />
      <Button onClick={confirm} disabled={!pick} loading={busy} loadingText="Saving…">{pick ? 'Confirm my choice' : 'Pick a track to continue'}</Button>
    </main>
  );
}
