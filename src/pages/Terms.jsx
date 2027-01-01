import HelpEmail from '../components/HelpEmail.jsx';
import { BackBar } from '../components/ui.jsx';

export default function Terms() {
  return (
    <main className="page narrow">
      <BackBar title="Terms and Privacy" />
      <h2>Terms</h2>
      <ul className="muted list">
        <li>Verta helps you explore courses. Your result is guidance, not a promise of admission.</li>
        <li>Cutoffs show only when verified, and they can change.</li>
        <li>Olu is an AI and can be wrong. Check important details with your school and the university.</li>
      </ul>
      <h2>Privacy</h2>
      <ul className="muted list">
        <li>We keep your name, email, level, department and assessment result.</li>
        <li>Your password is stored in protected form only.</li>
        <li>Olu messages go to an AI service. We don’t save the chat.</li>
        <li>Questions or data removal: <HelpEmail /></li>
      </ul>
    </main>
  );
}
