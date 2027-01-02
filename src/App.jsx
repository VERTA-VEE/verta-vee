import { useEffect, useLayoutEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { setTitle, titleFor } from './config/titles.js';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Layout from './components/Layout.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';
import Welcome from './pages/Welcome.jsx';
import SignUp from './pages/SignUp.jsx';
import LogIn from './pages/LogIn.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Terms from './pages/Terms.jsx';
import Privacy from './pages/Privacy.jsx';
import Parent from './pages/Parent.jsx';
import Courses from './pages/Courses.jsx';
import Team from './pages/Team.jsx';
import Intro from './pages/Intro.jsx';
import Assessment from './pages/Assessment.jsx';
import CloseCall from './pages/CloseCall.jsx';
import Result from './pages/Result.jsx';
import Home from './pages/Home.jsx';
import CourseDetail from './pages/CourseDetail.jsx';
import Olu from './pages/Olu.jsx';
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
  const { pathname, hash, state } = useLocation();
  const how = useNavigationType(); // POP means Back, Forward or a reload, where the browser returns to the same place itself
  useEffect(() => setTitle(titleFor(pathname)), [pathname]);
  // A new page, or a new step of Sign up, opens at the top. Typing in the course search stays where it is.
  useLayoutEffect(() => {
    if (how !== 'POP' && !hash) window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, state?.step]);
  return (
    <ErrorBoundary page={pathname}>
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route element={<WithToggle />}>
        <Route path="/signup" element={<SignUp />} />
        <Route path="/login" element={<LogIn />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/parent" element={<Parent />} /> {/* the private link a parent gets by email */}
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        {/* Course pages are open to everyone */}
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:id" element={<main className="page"><CourseDetail /></main>} />

        <Route path="/assessment/intro" element={<RequireAuth><Intro /></RequireAuth>} />
        <Route path="/assessment" element={<RequireAuth><Assessment /></RequireAuth>} />
        <Route path="/assessment/close-call" element={<RequireAuth><CloseCall /></RequireAuth>} />

        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<RequireAuth><Layout /></RequireAuth>}>
        <Route path="/home" element={<Home />} />
        <Route path="/result" element={<Result />} />
        <Route path="/olu" element={<Olu />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/account" element={<Navigate to="/profile" replace />} /> {/* the old address */}
        <Route path="/review" element={<Review />} />
        <Route path="/team" element={<Team />} />
      </Route>
    </Routes>
    </ErrorBoundary>
  );
}
