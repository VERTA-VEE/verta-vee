import { Link } from 'react-router-dom';
import { TRACKS } from '../config/settings.js';

// Links to the three departments. For a junior who rated everything 1, so nothing is suggested.
export default function Departments() {
  return TRACKS.map((t) => (
    <Link key={t.key} className="row-card" to="/home" state={{ track: t.key }}><span><b>{t.label}</b><small>{t.blurb}</small></span></Link>
  ));
}
