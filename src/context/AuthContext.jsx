import { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { setSessionEndedHandler } from '../api/client.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => JSON.parse(sessionStorage.getItem('verta_user') || 'null'));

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
    ['verta_token', 'verta_user', 'verta_answers', 'verta_dept'].forEach((k) => sessionStorage.removeItem(k));
    sessionStorage.clear();
    setUser(null);
  };

  useEffect(() => {
    // If the backend says our login is no longer valid, go to Log in with a friendly message.
    setSessionEndedHandler(() => {
      signOut();
      navigate('/login', { state: { sessionEnded: true } });
    });
  });

  return <AuthContext.Provider value={{ user, signIn, signOut, updateUser }}>{children}</AuthContext.Provider>;
}
