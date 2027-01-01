import { Link, useNavigate } from 'react-router-dom';
import { Button, ProgressBar } from '../components/ui.jsx';
import { trackLabel } from '../config/settings.js';

const TOP = 3; // how many groups are shown large

const courseCount = (n) => `${n} ${n === 1 ? 'course' : 'courses'}`;

// One course group. Profile shows these too. <details> is the browser's own open and close box: tapping the
// <summary> shows or hides the rest, so we need no extra code and it works with a keyboard.
export function Group({ group, large, startOpen }) {
  return (
    <details className={`group${large ? ' group-large' : ''}`} open={startOpen}>
      <summary>
        {large && <span className="group-rank" aria-hidden="true">{group.rank}</span>}
        <span className="group-text">
          <b className="group-name">{group.name}</b>
          <small className="muted">{courseCount(group.courses.length)}</small>
          {large && (
            <span className="group-score">
              <ProgressBar value={group.score} />
              <small className="muted">{group.score} / 100</small>
            </span>
          )}
        </span>
      </summary>
      <ul className="group-courses">
        {group.courses.map((c) => <li key={c.id}><Link to={`/courses/${c.id}`}>{c.name}</Link></li>)}
      </ul>
    </details>
  );
}

// The senior result: every course group in their own department, best first.
// The backend already sorted them, so this screen only splits the list in two.
export default function GroupResult({ result }) {
  const navigate = useNavigate();
  const top = result.groups.slice(0, TOP);
  const rest = result.groups.slice(TOP); // empty for Commercial, which has exactly 3 groups

  return (
    <div className="stack group-result">
      <p className="eyebrow">{trackLabel(result.department)}</p>
      <h1 className="title">Areas to explore</h1>
      <p className="muted">These start with what you enjoy most. They are ideas to look into, not limits. Tap an area to see its courses.</p>
      {top.map((g, i) => <Group key={g.id} group={g} large startOpen={i === 0} />)}
      {rest.length > 0 && (
        <section className="stack" aria-labelledby="more-h">
          <h2 id="more-h">Explore more</h2>
          {rest.map((g) => <Group key={g.id} group={g} />)}
        </section>
      )}
      <p className="tiny muted">Saved to your account.</p>
      <Button onClick={() => navigate('/home')}>See all {trackLabel(result.department)} courses</Button>
    </div>
  );
}
