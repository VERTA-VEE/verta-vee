import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { Button, Card } from '../components/ui.jsx';
import Avatar from '../components/Avatar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../hooks/useTheme.js';
import { useFetch } from '../hooks/useFetch.js';

const THEMES = [['night', 'Night'], ['day', 'Day'], ['system', 'My device']];

export default function Account() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { pref, setPref } = useTheme();
  const { data: me } = useFetch(api.me); // only used to know if this is a reviewer
  return (
    <div className="stack settings">
      <h1 className="title">Account</h1>

      <section className="stack" aria-labelledby="s-profile">
        <h2 id="s-profile">Profile</h2>
        <Card className="pad stack">
          <div className="info-rows">
            <div><span className="muted">Name</span><b>{user?.fullName}</b></div>
            <div><span className="muted">Email</span><b>{user?.email}</b></div>
            <div><span className="muted">Level</span><b>{user?.level}</b></div>
          </div>
        </Card>
      </section>

      {me?.reviewer && (
        <section className="stack" aria-labelledby="s-team">
          <h2 id="s-team">Verta team</h2>
          <Link className="row-card" to="/review"><b>Check cut-off marks</b></Link>
        </section>
      )}

      <section className="stack" aria-labelledby="s-look">
        <h2 id="s-look">Appearance</h2>
        <div className="seg" role="radiogroup" aria-label="Theme">
          {THEMES.map(([k, label]) => (
            <button key={k} role="radio" aria-checked={pref === k} className={pref === k ? 'on' : ''} onClick={() => setPref(k)}>{label}</button>
          ))}
        </div>
      </section>

      <section className="stack" aria-labelledby="s-help">
        <h2 id="s-help">Help and legal</h2>
        <Link className="row-card" to="/result"><b>My saved result</b></Link>
        <Link className="row-card" to="/terms"><b>Terms and Privacy</b></Link>
      </section>

      <p className="tiny muted">Need something changed or deleted? Email afolabiprecious099@gmail.com.</p>

      <Button variant="ghost" onClick={() => { signOut(); navigate('/'); }}>Log out</Button>
    </div>
  );
}
