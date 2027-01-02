import { createContext, useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { forget, setSessionEndedHandler } from '../api/client.js';
import { readSaved } from '../safeStorage.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(() => readSaved(sessionStorage, 'verta_user'));

  const signIn = (token, nextUser) => {
    sessionStorage.setItem('verta_token', token);
    sessionStorage.setItem('verta_user', JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const updateUser = (next) => {
    sessionStorage.setItem('verta_user', JSON.stringify(next));
    setUser(next);
  };

  const signOut = () => {
    sessionStorage.clear(); // unfinished answers stay in localStorage, for when this student comes back
    forget();
    setUser(null);
  };

  useEffect(() => {
    // If the backend says our login is no longer valid, go to Log in with a friendly message,
    // and come back to this page afterwards.
    setSessionEndedHandler(() => {
      signOut();
      navigate('/login', { state: { sessionEnded: true, from: location } });
    });
  });

  return <AuthContext.Provider value={{ user, signIn, signOut, updateUser }}>{children}</AuthContext.Provider>;
}
