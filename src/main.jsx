import './safeStorage.js';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import './styles.css';
import { initTheme } from './hooks/useTheme.js';

initTheme();

// MemoryRouter keeps the address bar untouched; it is only used for the shareable preview build.
const Router = import.meta.env.VITE_ROUTER === 'memory' ? MemoryRouter : BrowserRouter;

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* Without useTransitions off, pages change a moment late: typing in the search box jumps, and logging out forgets where to return. */}
    <Router useTransitions={false}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </Router>
  </React.StrictMode>
);
