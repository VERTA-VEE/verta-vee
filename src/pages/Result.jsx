import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useFetch } from '../hooks/useFetch.js';
import { Button, Card, ErrorView, LoadingView, ProgressBar, StateView } from '../components/ui.jsx';
import Departments from '../components/Departments.jsx';
import GroupResult from './GroupResult.jsx';
import { TRACKS, trackLabel } from '../config/settings.js';

export default function Result() {
  const navigate = useNavigate();
  const { data: r, loading, error, retry, slow } = useFetch(api.result);

  if (loading) return <LoadingView slow={slow} />;
  if (error) return <ErrorView error={error} retry={retry} />;
  if (!r) {
    return <StateView icon="search" title="No result yet" text="Take the assessment to see your result." actionLabel="Start the assessment" onAction={() => navigate('/assessment/intro')} />;
  }

  if (r.test === 'groups') return <GroupResult result={r} />; // the new senior result

  if (r.nothingStoodOut) { // a junior who rated everything 1
    return (
      <div className="stack">
        <h1 className="title">Nothing stood out yet, and that’s okay.</h1>
        <p className="muted">You’re still finding out what you enjoy. Look through the three departments and see what makes you curious.</p>
        <Departments />
        <p className="tiny muted">Saved to your account.</p>
      </div>
    );
  }

  // Everything below is the department result for juniors. A few seniors finished
  // before the new test existed, and they keep their old result without the comparison.
  const best = trackLabel(r.track);
  const dept = r.department ? trackLabel(r.department) : null;
  let banner = `Your best department: ${best}.`;
  if (r.matchesDepartment === true) banner = `Great news! This matches the department you’re in: ${dept}.`;
  if (r.matchesDepartment === false) banner = `This is from an earlier version of the test. Your department is ${dept}, and every course in it is on Home.`;

  return (
    <div className="result-grid">
      <div className="stack">
      <p className="eyebrow">Your best fit</p>
      <h1 className="big">{best}</h1>
      <div className="callout">{banner}</div>
      <p className="tiny muted">Saved to your account.</p>
      <Button onClick={() => navigate('/home')}>See courses for you</Button>
      </div>
      <Card className="pad stack">
        {TRACKS.map((t) => (
          <div key={t.key}>
            <div className="row-between"><b>{t.label}</b><span className="muted tiny">{r.scores?.[t.key] ?? 0} / 100</span></div>
            <ProgressBar value={r.scores?.[t.key] ?? 0} />
          </div>
        ))}
      </Card>
    </div>
  );
}
