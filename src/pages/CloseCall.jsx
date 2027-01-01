import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { Banner, Button } from '../components/ui.jsx';
import { TRACKS } from '../config/settings.js';

export default function CloseCall() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [pick, setPick] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  if (!state?.options) return <Navigate to="/assessment/intro" replace />;
  const open = state.nothingStoodOut; // every activity was rated 1, so nothing fits "almost equally"
  const options = TRACKS.filter((t) => state.options.includes(t.key));

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.choose(pick);
      navigate('/result', { replace: true });
    } catch (e) {
      if (e.status === 403) { // already saved, for example when the network dropped just after the first tap
        navigate('/result', { replace: true });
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
