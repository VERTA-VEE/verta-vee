import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { StateView } from '../components/ui.jsx';

export default function NotFound() {
  const navigate = useNavigate();
  const { user } = useAuth();
  return (
    <main className="page">
      <StateView icon="search" title="We can’t find that page" text="It may have moved. Let’s get you back." actionLabel="Back to Home" onAction={() => navigate(user ? '/home' : '/')} />
    </main>
  );
}
