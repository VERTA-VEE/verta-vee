import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Logo } from './ui.jsx';
import Avatar from './Avatar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useOnline } from '../hooks/useOnline.js';

const LINKS = [
  { to: '/home', label: 'Home' },
  { to: '/result', label: 'Result' },
  { to: '/account', label: 'Account' },
];

// Wraps logged-in pages: top menu on desktop, bottom tab bar on phones.
export default function Layout() {
  const online = useOnline();
  const { user } = useAuth();
  const { pathname } = useLocation();
  return (
    <>
      {!online && <div className="offline-bar" role="status">You seem to be offline. Some things may not load.</div>}
      <header className="topnav">
        <Logo />
        <nav aria-label="Main">
          {LINKS.map((l) => <NavLink key={l.to} to={l.to}>{l.label}</NavLink>)}
        </nav>
        <Link to="/account" aria-label="Your profile and settings"><Avatar user={user} size={42} /></Link>
      </header>
      <main key={pathname} className="page has-tabs"><Outlet /></main>
      <nav className="tabbar" aria-label="Main">
        {LINKS.map((l) => <NavLink key={l.to} to={l.to}>{l.label}</NavLink>)}
      </nav>
    </>
  );
}
