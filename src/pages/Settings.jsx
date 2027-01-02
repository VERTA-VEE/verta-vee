import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { BackBar, Banner, Button, Card } from '../components/ui.jsx';
import { DeleteForm, NameForm, PasswordForm } from '../components/AccountForms.jsx';
import HelpEmail from '../components/HelpEmail.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { clearAnswers } from '../utils/savedTest.js';

export default function Settings() {
  const { user, signIn, signOut, updateUser } = useAuth();
  const navigate = useNavigate();
  const { data: me } = useFetch(api.me); // only used to know if this is someone on the team
  const [editing, setEditing] = useState(null); // 'name', 'password', 'delete' or null
  const [saved, setSaved] = useState('');

  const open = (form) => { setSaved(''); setEditing(form); };
  const done = (message) => { setEditing(null); setSaved(message); };
  const close = () => setEditing(null);
  const deleted = () => {
    clearAnswers(user.id); // the unfinished test on this phone
    navigate('/login', { replace: true, state: { accountDeleted: true } });
    signOut();
  };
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
        <Card className="pad"><PasswordForm onCancel={close}
          onSaved={({ token }) => { signIn(token, user); done('Your password is changed. Any other phones are now logged out.'); }} /></Card>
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

      {(me?.reviewer || me?.team) && (
        <section className="stack" aria-labelledby="s-team">
          <h2 id="s-team">Verta team</h2>
          {me.reviewer && <Link className="row-card" to="/review"><b>Check cut-off marks</b></Link>}
          {me.team && <Link className="row-card" to="/team"><b>Parent permission and school codes</b></Link>}
        </section>
      )}

      <section className="stack" aria-labelledby="s-help">
        <h2 id="s-help">Need help?</h2>
        <Card className="pad stack">
          {user?.level === 'SSS' && <p><b>Picked the wrong department?</b> Email us.</p>}
          <p className="muted">You can also email us to change your email or level, or to see what we have saved about you.</p>
          <HelpEmail />
        </Card>
        <Link className="row-card" to="/privacy"><b>Privacy</b></Link>
        <Link className="row-card" to="/terms"><b>Terms</b></Link>
      </section>

      <Button variant="ghost" onClick={() => { signOut(); navigate('/'); }}>Log out</Button>
      {editing === 'delete'
        ? <Card className="pad"><DeleteForm onCancel={close} onDeleted={deleted} /></Card>
        : <button type="button" className="row-card danger" onClick={() => open('delete')}>Delete my account</button>}
    </div>
  );
}
