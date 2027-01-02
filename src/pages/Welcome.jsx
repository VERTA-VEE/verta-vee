import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../components/ui.jsx';
import { CourseRows } from '../components/CourseList.jsx';
import Student from '../components/Student.jsx';
import Avatar from '../components/Avatar.jsx';
import Skyline from '../components/Skyline.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { LAUNCH_AT, LAUNCH_GATE, LAUNCH_TEXT } from '../config/launch.js';
import { useReveal } from '../hooks/useReveal.js';
import { FAQ, INTERESTS, STEPS } from '../content/landing.js';

const STAR_POINTS = [[120, 80], [300, 150], [520, 60], [760, 120], [900, 70], [1020, 170], [220, 260], [640, 210], [840, 250], [60, 190], [980, 40], [400, 40], [1180, 120], [1300, 220]];
const Check = () => (
  <span className="tick-dot" aria-hidden="true">
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>
  </span>
);

// Is it launch time yet? Checks every 30 seconds.
function useLive() {
  const [live, setLive] = useState(() => Date.now() >= new Date(LAUNCH_AT).getTime());
  useEffect(() => {
    const id = setInterval(() => setLive(Date.now() >= new Date(LAUNCH_AT).getTime()), 30000);
    return () => clearInterval(id);
  }, []);
  return live;
}

export default function Welcome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [field, setField] = useState(INTERESTS[0]); // the circle that is open
  const live = useLive();
  const rootRef = useRef(null);
  useReveal(rootRef);
  useEffect(() => { api.wake(); }, []);
  const gated = LAUNCH_GATE && !live && !user;
  const start = user ? '/home' : '/signup';

  const Cta = ({ to, children, variant = 'primary', ...rest }) =>
    gated
      ? <button className={`btn btn-${variant}`} disabled>Opens on launch day</button>
      : <Link className={`btn btn-${variant}`} to={to} {...rest}>{children}</Link>;

  return (
    <div className="lp" ref={rootRef}>
      <header className="lp-nav">
        <Logo />
        <nav className="lp-links" aria-label="Sections">
          <a href="#how">Diagnostic</a><a href="#interests">Courses</a><a href="#faq">FAQ</a>
        </nav>
        <div className="lp-actions">
          <ThemeToggle />
          {user ? (
            <Link to="/profile" aria-label="Your profile"><Avatar user={user} size={42} /></Link>
          ) : (
            <>
              <Link className="btn btn-ghost btn-sm" to="/login">Sign in</Link>
              <Link className="btn btn-primary btn-sm" to="/signup">Sign up</Link>
            </>
          )}
        </div>
      </header>

      <main id="top">
        <section className="lp-hero">
          <div className="stars" aria-hidden="true" style={{ boxShadow: STAR_POINTS.map(([x, y]) => `${x}px ${y}px 0 var(--star)`).join(',') }} />
          <div className="lp-hero-inner">
            <div className="lp-copy">
              {LAUNCH_TEXT && <p className="eyebrow">{LAUNCH_TEXT}</p>}
              <span className="lp-chip">Free diagnostic for every student</span>
              <h1>Don’t just pick a course. <span className="plan-word">Plan it.</span></h1>
              <p>Verta turns what you enjoy into areas and courses to explore.</p>
              <div className="lp-cta">
                <Cta to={start}>Take the free diagnostic</Cta>
              </div>
              <div className="lp-trust"><span><Check />Free to start</span><span><Check />Works on any phone</span><span><Check />Built for Nigerian students</span></div>
            </div>
            <div className="lp-art" aria-hidden="true">
              <span className="lp-ring" />
              <div className="lp-circle"><Student /></div>
              <span className="float f1">Match: Computer Science</span>
              <span className="float f4">JAMB subjects: checked</span>
            </div>
          </div>
          <Skyline />
        </section>

        <section className="lp-inner" id="interests" aria-labelledby="int-h">
          <div className="lp-head reveal"><h2 id="int-h">Explore by interest</h2><p>Tap a field to see some of its courses.</p></div>
          <div className="circles">
            {INTERESTS.map((i, n) => (
              <button type="button" className="circle-item reveal" style={{ '--d': n }} key={i.name} aria-pressed={field === i} aria-controls="field-courses" onClick={() => setField(i)}>
                <span className="ring-btn"><span><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: i.icon }} /></span></span>
                {i.name}
              </button>
            ))}
          </div>
          <section className="card pad stack field-courses reveal" id="field-courses" aria-labelledby="field-h">
            <h3 id="field-h" aria-live="polite">{field.name}</h3>
            <CourseRows courses={field.courses.map((c) => ({ ...c, track: field.track }))} />
            {!gated && <Link className="see-all" to={start}>Take the free test to find your best fit</Link>}
          </section>
        </section>

        <section className="lp-band" id="how" aria-labelledby="how-h">
          <div className="lp-inner">
            <h2 id="how-h" className="lp-h2 reveal">Three steps to your course</h2>
            <div className="steps-grid">
              {STEPS.map((s, i) => (
                <div className="step-card reveal" style={{ '--d': i }} key={s.title}><span className="no">{i + 1}</span><h3>{s.title}</h3><p>{s.text}</p></div>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-band" id="faq" aria-labelledby="faq-h">
          <div className="lp-inner faq-grid">
            <h2 id="faq-h" className="lp-h2 reveal">Questions, answered.</h2>
            <div className="faq-list reveal" style={{ '--d': 1 }}>
              {FAQ.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
            </div>
          </div>
        </section>

        <section className="lp-inner">
          <div className="cta-band reveal">
            <h2>Ready to find your course?</h2>
            <form className="cta-form" onSubmit={(e) => { e.preventDefault(); navigate(user ? '/home' : '/signup', { state: { email } }); }}>
              <label htmlFor="cta-email" className="sr">Your email</label>
              <input id="cta-email" type="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <button className="btn btn-dark" type="submit" disabled={gated}>{gated ? 'Opens on launch day' : 'Get started'}</button>
            </form>
          </div>
        </section>
      </main>

      <footer className="lp-foot">
        <Logo />
        <span><a href="#how">Diagnostic</a> · <a href="#interests">Courses</a></span>
        <span>© Verta · <Link to="/terms">Terms</Link> · <Link to="/privacy">Privacy</Link></span>
      </footer>
    </div>
  );
}
