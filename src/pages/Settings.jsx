import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { BackBar, Banner, Button, Card } from '../components/ui.jsx';
import { NameForm, PasswordForm } from '../components/AccountForms.jsx';
import HelpEmail from '../components/HelpEmail.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';

export default function Settings() {
  const { user, signOut, updateUser } = useAuth();
  const navigate = useNavigate();
  const { data: me } = useFetch(api.me); // only used to know if this is a reviewer
  const [editing, setEditing] = useState(null); // 'name', 'password' or null
  const [saved, setSaved] = useState('');

  const open = (form) => { setSaved(''); setEditing(form); };
  const done = (message) => { setEditing(null); setSaved(message); };
  const close = () => setEditing(null);
  return (
    <div className="stack settings">
      <BackBar title="Profile" to="/profile" />
      <h1 className="title">Settings</h1>

      {saved && <Banner tone="info">{saved}</Banner>}
      {editing === 'name' ? (
        <Card className="pad">
          <NameForm name={user?.fullName || ''} onCancel={close}
            onSaved={(fullName) => { updateUser({ ...user, fullName }); done('Your name is saved.'); }} />
        </Card>
      ) : <button type="button" className="row-card" onClick={() => open('name')}>Change name</button>}
      {editing === 'password' ? (
        <Card className="pad"><PasswordForm onCancel={close} onSaved={() => done('Your password is changed.')} /></Card>
      ) : <button type="button" className="row-card" onClick={() => open('password')}>Change password</button>}

      <section className="stack" aria-labelledby="s-account">
        <h2 id="s-account">Your account</h2>
        <Card className="pad">
          <div className="info-rows">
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

      <section className="stack" aria-labelledby="s-help">
        <h2 id="s-help">Need help?</h2>
        <Card className="pad stack">
          {user?.level === 'SSS' && <p><b>Picked the wrong department?</b> Email us.</p>}
          <p className="muted">You can also email us to change your email or level, or to delete your account.</p>
          <HelpEmail />
        </Card>
        <Link className="row-card" to="/terms"><b>Terms and Privacy</b></Link>
      </section>

      <Button variant="ghost" onClick={() => { signOut(); navigate('/'); }}>Log out</Button>
    </div>
  );
}
