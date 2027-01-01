import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { Banner, Button, Card, LoadingView } from '../components/ui.jsx';
import { CourseRows } from '../components/CourseList.jsx';
import Departments from '../components/Departments.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { trackLabel } from '../config/settings.js';
import { Group } from './GroupResult.jsx';

const SHOWN = 3; // how many areas or courses appear here. The rest are on Result and Home.

async function loadProfile() {
  const me = await api.me();
  const result = me.finished ? await api.result() : null;
  // Seniors see areas from their test. Everyone else with a result sees courses from one department.
  const track = result && result.test !== 'groups' && !result.nothingStoodOut ? me.department ?? result.track : null;
  return { me, result, track, courses: track ? (await api.courses(track)).slice(0, SHOWN) : [] };
}

function CourseData({ me, result, track, courses }) {
  const navigate = useNavigate();
  if (!result) {
    return (
      <Card className="pad stack">
        <h2>Find what you enjoy</h2>
        <p className="muted">Take the test, and what you enjoy most will show here.</p>
        <Button onClick={() => navigate('/assessment/intro')}>Take the test</Button>
      </Card>
    );
  }
  if (result.test === 'groups') {
    return (
      <section className="stack" aria-labelledby="p-areas">
        <h2 id="p-areas">Your top areas</h2>
        {result.groups.slice(0, SHOWN).map((g, i) => <Group key={g.id} group={{ ...g, name: `${i + 1}. ${g.name}` }} startOpen={i === 0} />)}
        <p className="tiny muted">Tap an area to open or close it.</p>
      </section>
    );
  }
  if (result.nothingStoodOut) {
    return (
      <section className="stack" aria-labelledby="p-open">
        <h2 id="p-open">Nothing stood out yet, and that’s okay.</h2>
        <p className="muted">Look through the three departments and see what makes you curious.</p>
        <Departments />
      </section>
    );
  }
  return (
    <>
      {!me.department && <Card className="pad"><p className="tiny muted">Suggested department</p><h2 className="profile-name">{trackLabel(track)}</h2></Card>}
      <section className="stack" aria-labelledby="p-courses">
        <h2 id="p-courses">Courses to explore</h2>
        <CourseRows courses={courses} />
        <Link className="see-all" to="/home" state={{ track }}>See all {trackLabel(track)} courses</Link>
      </section>
    </>
  );
}

export default function Profile() {
  const { user } = useAuth();
  const { data, loading, error, retry, slow } = useFetch(loadProfile);
  return (
    <div className="stack settings">
      <h1 className="title">Profile</h1>
      <Card className="pad">
        <h2 className="profile-name">{user?.fullName}</h2>
        <p className="muted">{[user?.level, data?.me.department && trackLabel(data.me.department)].filter(Boolean).join(' · ')}</p>
      </Card>
      {loading && <LoadingView slow={slow} />}
      {error && <Banner>We couldn’t load your courses. <button type="button" className="copy" onClick={retry}>Try again</button></Banner>}
      {data && <CourseData {...data} />}
      {data?.result && <Link className="row-card" to="/result"><b>See my full result</b></Link>}
      <Link className="row-card" to="/settings"><b>Settings</b></Link>
    </div>
  );
}
