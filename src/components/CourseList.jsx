import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useFetch } from '../hooks/useFetch.js';
import { trackLabel } from '../config/settings.js';
import { ErrorView, LoadingView } from './ui.jsx';

// The rows themselves. Search results use them too.
export const CourseRows = ({ courses }) => (
  <div className="grid">
    {courses.map((c, i) => (
      <Link key={c.id} to={`/courses/${c.id}`} className="row-card" style={{ '--i': i }}>
        <span><b>{c.name}</b><small>{trackLabel(c.track)}</small></span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
      </Link>
    ))}
  </div>
);

// Every course in one department. Used on Home, and while a senior waits for their test.
export default function CourseList({ track }) {
  const { data, loading, error, retry, slow } = useFetch(() => api.courses(track), [track]);
  if (loading) return <LoadingView slow={slow} />;
  if (error) return <ErrorView error={error} retry={retry} />;
  return <CourseRows courses={data} />;
}
