import { useId } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useFetch } from '../hooks/useFetch.js';
import { searchCourses } from '../utils/courses.js';
import { CourseRows } from './CourseList.jsx';
import { ErrorView, LoadingView } from './ui.jsx';

function Results({ query }) {
  const { data, loading, error, retry, slow } = useFetch(() => api.courses());
  if (loading) return <LoadingView slow={slow} />;
  if (error) return <ErrorView error={error} retry={retry} />;
  const found = searchCourses(data, query);
  return (
    <>
      <p className="tiny muted" role="status">
        {found.length
          ? `${found.length} ${found.length === 1 ? 'course' : 'courses'} found in all departments`
          : `No course matches “${query.trim()}”. Check the spelling or try a shorter word.`}
      </p>
      <CourseRows courses={found} />
    </>
  );
}

// A search box over every course, whatever the student's department. While it is empty, the
// normal list (children) shows. The words are kept in the address, so Back returns to the results.
export default function CourseSearch({ children }) {
  const id = useId();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const search = (q) => setParams(q ? { q } : {}, { replace: true });
  return (
    <>
      <div className="field">
        <label htmlFor={id}>Search all courses</label>
        <input id={id} type="search" value={query} onChange={(e) => search(e.target.value)} placeholder="For example, nursing" autoComplete="off" enterKeyHint="search" />
      </div>
      {query.trim() ? <Results query={query} /> : children}
    </>
  );
}
