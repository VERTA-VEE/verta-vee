import { useState } from 'react';
import { Link } from 'react-router-dom';
import CourseList from '../components/CourseList.jsx';
import CourseSearch from '../components/CourseSearch.jsx';
import { BackBar } from '../components/ui.jsx';
import { TRACKS } from '../config/settings.js';
import { useAuth } from '../context/AuthContext.jsx';

// Every course, open to everyone. Students can look here while they wait for their parent, and nothing about them is saved.
export default function Courses() {
  const { user } = useAuth();
  const [track, setTrack] = useState(TRACKS[0].key);
  return (
    <main className="page">
      <BackBar title="Back" />
      <h1 className="title">Look at courses</h1>
      {!user && <p className="muted">Got your code? <Link to="/signup" state={{ step: 'code' }}>Finish signing up</Link></p>}
      <CourseSearch>
        <div className="seg" role="tablist" aria-label="Departments">
          {TRACKS.map((t) => (
            <button key={t.key} role="tab" aria-selected={track === t.key} className={track === t.key ? 'on' : ''} onClick={() => setTrack(t.key)}>{t.label}</button>
          ))}
        </div>
        <CourseList track={track} />
      </CourseSearch>
    </main>
  );
}
