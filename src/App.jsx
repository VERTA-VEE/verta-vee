import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';
import Welcome from './pages/Welcome.jsx';
import SignUp from './pages/SignUp.jsx';
import LogIn from './pages/LogIn.jsx';
import Terms from './pages/Terms.jsx';
import Intro from './pages/Intro.jsx';
import Assessment from './pages/Assessment.jsx';
import CloseCall from './pages/CloseCall.jsx';
import Result from './pages/Result.jsx';
import Home from './pages/Home.jsx';
import CourseDetail from './pages/CourseDetail.jsx';
import Profile from './pages/Profile.jsx';
import Settings from './pages/Settings.jsx';
import Review from './pages/Review.jsx';
import NotFound from './pages/NotFound.jsx';

function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  return user ? children : <Navigate to="/login" state={{ from: location }} replace />;
}

// Pages without the menu still get the light and dark button, in the top corner.
const WithToggle = () => <div className="with-toggle"><div className="corner"><ThemeToggle /></div><Outlet /></div>;

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route element={<WithToggle />}>
        <Route path="/signup" element={<SignUp />} />
        <Route path="/login" element={<LogIn />} />
        <Route path="/terms" element={<Terms />} />
        {/* Course pages are open to everyone */}
        <Route path="/courses/:id" element={<main className="page"><CourseDetail /></main>} />

        <Route path="/assessment/intro" element={<RequireAuth><Intro /></RequireAuth>} />
        <Route path="/assessment" element={<RequireAuth><Assessment /></RequireAuth>} />
        <Route path="/assessment/close-call" element={<RequireAuth><CloseCall /></RequireAuth>} />

        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<RequireAuth><Layout /></RequireAuth>}>
        <Route path="/home" element={<Home />} />
        <Route path="/result" element={<Result />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/account" element={<Navigate to="/profile" replace />} /> {/* the old address */}
        <Route path="/review" element={<Review />} />
      </Route>
    </Routes>
  );
}
