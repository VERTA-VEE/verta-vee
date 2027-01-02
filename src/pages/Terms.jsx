import { Link } from 'react-router-dom';
import { BackBar } from '../components/ui.jsx';

export default function Terms() {
  return (
    <main className="page narrow">
      <BackBar title="Terms" closeTab />
      <h1 className="title">Terms</h1>
      <ul className="muted list">
        <li>Verta helps you explore courses. Your result is guidance, not a promise of admission.</li>
        <li>Cutoffs show only when verified, and they can change.</li>
        <li>If you are under 18, a parent or guardian must agree before you can have an account.</li>
      </ul>
      <p>How we use your information is on the <Link to="/privacy">Privacy page</Link>.</p>
    </main>
  );
}
