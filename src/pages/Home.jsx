import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { Button, Card, ErrorView, LoadingView, Logo } from '../components/ui.jsx';
import CourseList from '../components/CourseList.jsx';
import CourseSearch from '../components/CourseSearch.jsx';
import Avatar from '../components/Avatar.jsx';
import { TRACKS } from '../config/settings.js';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: result, loading, error, retry, slow } = useFetch(api.result);
  const [picked, setPicked] = useState(null);

  if (loading) return <LoadingView slow={slow} />;
  if (error) return <ErrorView error={error} retry={retry} />;

  const name = user?.fullName?.split(' ')[0] || 'there';
  const bar = <div className="mobilebar"><Logo /><Link to="/account" aria-label="Your profile and settings"><Avatar user={user} size={42} /></Link></div>;
  if (!result) {
    return (
      <div className="stack">
        {bar}
        <h1 className="title">Hi, {name}</h1>
        <Card className="pad stack">
          <h2>Ready to find your best fit?</h2>
          <p className="muted">Rate what you enjoy. Verta will show you what fits you and the courses to explore.</p>
          <Button onClick={() => navigate('/assessment/intro')}>Start the assessment</Button>
        </Card>
      </div>
    );
  }

  const active = picked ?? result.track;
  return (
    <div className="stack">
      {bar}
      <h1 className="title">Hi, {name}</h1>
      <CourseSearch>
        <div className="seg" role="tablist" aria-label="Tracks">
          {TRACKS.map((t) => (
            <button key={t.key} role="tab" aria-selected={active === t.key} className={active === t.key ? 'on' : ''} onClick={() => setPicked(t.key)}>{t.label}</button>
          ))}
        </div>
        <CourseList track={active} />
      </CourseSearch>
    </div>
  );
}
