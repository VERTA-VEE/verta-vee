import { useId, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export const Spinner = ({ size = 18 }) => (
  <span className="spinner" style={{ width: size, height: size }} aria-hidden="true" />
);

export function Logo({ large }) {
  // Replace this block with the real logo when the branding arrives.
  return (
    <Link to="/" className={`logo${large ? ' logo-large' : ''}`} aria-label="Verta home">
      <span className="logo-dot" />
      Verta
    </Link>
  );
}

export function Button({ variant = 'primary', loading, loadingText, children, disabled, className = '', ...rest }) {
  return (
    <button className={`btn btn-${variant} ${className}`} disabled={disabled || loading} {...rest}>
      {loading ? (<><Spinner />{loadingText || children}</>) : children}
    </button>
  );
}

export function Field({ label, error, ...input }) {
  const id = useId();
  const [show, setShow] = useState(false); // the eye button
  const secret = input.type === 'password';
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={error ? 'true' : undefined} className={error ? 'has-error' : ''} {...input} type={secret && show ? 'text' : input.type} />
      {secret && <button type="button" className="linklike" aria-pressed={show} onClick={() => setShow(!show)}>👁 {show ? 'Hide' : 'Show'} password</button>}
      {error && <div className="field-error" role="alert">{error}</div>}
    </div>
  );
}

export const Banner = ({ children, tone = 'error' }) => (
  <div className={`banner banner-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>{children}</div>
);

export const Card = ({ children, className = '', style }) => <div className={`card ${className}`} style={style}>{children}</div>;

// Goes to "to", or to the page before this one. A page opened from a shared link has nothing before it
// in Verta, so Back goes to Home, or to the landing page for a visitor.
// A page opened in its own tab (closeTab) closes, which shows the tab the student came from.
export function BackBar({ title, to, closeTab }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const first = useLocation().key === 'default'; // React Router's name for the first page opened
  const back = () => {
    if (to) return navigate(to);
    if (!first) return navigate(-1);
    if (closeTab) window.close(); // the browser ignores this if it did not open the tab for us
    return navigate(user ? '/home' : '/', { replace: true });
  };
  return (
    <div className="backbar">
      <button className="back" aria-label="Back" onClick={back}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
      </button>
      <span>{title}</span>
    </div>
  );
}

export const ProgressBar = ({ value }) => (
  <div className="bar" role="progressbar" aria-valuenow={value} aria-valuemin="0" aria-valuemax="100">
    <div style={{ width: `${value}%` }} />
  </div>
);

const ICONS = {
  wake: <><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" /></>,
  error: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 17h.01" /></>,
  offline: <><path d="M3 3l18 18M8.5 8.5A10 10 0 004 11M16 11a10 10 0 00-3-2M12 20h.01M9 15a5 5 0 016 0" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></>,
};

export function StateView({ icon = 'error', title, text, actionLabel, onAction, children }) {
  return (
    <div className="state">
      <div className="state-icon">
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[icon]}</svg>
      </div>
      <h1>{title}</h1>
      {text && <p className="muted">{text}</p>}
      {children}
      {actionLabel && <Button onClick={onAction}>{actionLabel}</Button>}
    </div>
  );
}

// Shown under a form button when the server is slow to answer, so the page never looks frozen.
export const WakingNote = ({ show }) => (
  <p className="center tiny muted" role="status">{show ? 'Verta is waking up. This can take up to a minute.' : ''}</p>
);

// Shows the right friendly screen for a failed request: too slow, offline, or another error.
export function ErrorView({ error, retry }) {
  if (error?.code === 'TOO_SLOW') return <StateView icon="wake" title="Verta is taking too long" text="The server did not answer in time. Please try again." actionLabel="Try again" onAction={retry} />;
  const offline = error?.status === 0 || !navigator.onLine;
  return offline
    ? <StateView icon="offline" title="You seem to be offline" text="Check your connection, then try again." actionLabel="Try again" onAction={retry} />
    : <StateView icon="error" title="Something went wrong" text="We couldn’t load this. Please try again." actionLabel="Try again" onAction={retry} />;
}

export function LoadingView({ slow }) {
  if (slow) {
    return (
      <StateView icon="wake" title="Verta is waking up" text="This can take a moment the first time. Thanks for waiting!">
        <Spinner size={28} />
      </StateView>
    );
  }
  return (
    <div className="skeletons" aria-busy="true" aria-label="Loading">
      {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" />)}
    </div>
  );
}
