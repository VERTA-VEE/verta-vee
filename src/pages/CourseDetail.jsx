import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { BackBar, Card, ErrorView, LoadingView, StateView } from '../components/ui.jsx';
import { trackLabel } from '../config/settings.js';
import { setTitle } from '../config/titles.js';
import { universitySite } from '../config/universitySites.js';
import { ScoreHelp, UniversityScores } from '../components/Scores.jsx';
import { otherName } from '../utils/courses.js';

const FILTERS = ['All', 'Federal', 'State', 'Private'];
const na = (v) => v ?? 'Not available yet';

// The name opens the university's official website in a new tab, so the student keeps their place in Verta.
function UniversityName({ name }) {
  const site = universitySite(name);
  if (!site) return <b>{name}</b>;
  return (
    <a className="uni-link" href={site} target="_blank" rel="noopener noreferrer">
      {name}<span aria-hidden="true"> ↗</span><span className="sr"> (opens the official website in a new tab)</span>
    </a>
  );
}

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: c, loading, error, retry, slow } = useFetch(() => api.course(id), [id]);
  const [filter, setFilter] = useState('All');
  useEffect(() => { if (c) setTitle(c.name); }, [c]);

  if (loading) return <LoadingView slow={slow} />;
  if (error?.status === 404) return <StateView icon="search" title="We can’t find that course" text="The link may be old. Let’s get you back." actionLabel="Back to Home" onAction={() => navigate(user ? '/home' : '/')} />;
  if (error) return <ErrorView error={error} retry={retry} />;

  const unis = c.universities.filter((u) => filter === 'All' || u.type === filter);

  return (
    <div className="detail">
      <div className="stack">
      <BackBar title="Course" />
      <h1 className="title">{c.name}</h1>
      <div className="eyebrow">{trackLabel(c.track)}</div>
      <p className="muted">{na(c.description)}</p>
      <Card className="pad details">
        <div>JAMB subjects: {na(c.jambSubjects)}</div>
        <div>O Level: {na(c.oLevel)}</div>
      </Card>
      {c.industries && (
        <Card className="pad details">
          <h2>Where it can lead</h2>
          <div>{c.industries}</div>
        </Card>
      )}
      {c.salary && c.salarySource && ( // never a figure without its source. The switch is SALARY_SOURCE in Render
        <Card className="pad">
          <div className="tiny muted">Estimated salary</div>
          <b className="salary">{c.salary}</b>
          <div className="tiny muted">A rough estimate. Real pay depends on the job, the place and experience. Source: {c.salarySource}.</div>
        </Card>
      )}
      </div>
      <div className="stack">
      <h2>Where you can study it</h2>
      <ScoreHelp />
      <div className="pills">
        {FILTERS.map((f) => <button key={f} className={`pill${filter === f ? ' on' : ''}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}
      </div>
      <div className="grid">
        {unis.map((u, i) => (
          <Card key={u.name} className="pad" style={{ '--i': i }}>
            <UniversityName name={u.name} />
            <div className="tiny muted">{u.state} · {u.type}</div>
            {otherName(u.courseName, c.name) && <div className="tiny local-name">Called <b>{u.courseName}</b> here</div>}
            <UniversityScores uni={u} />
          </Card>
        ))}
        {!unis.length && <p className="muted">No universities in this filter yet.</p>}
      </div>
      </div>
    </div>
  );
}
