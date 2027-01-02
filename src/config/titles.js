import { matchPath } from 'react-router-dom';

// What the browser tab says on each page. A course page changes it to the course name once it loads.
const TITLES = {
  '/': null, // the landing page is just "Verta"
  '/signup': 'Sign up',
  '/login': 'Log in',
  '/forgot-password': 'Forgot password',
  '/reset-password': 'New password',
  '/parent': 'Parent or guardian',
  '/terms': 'Terms',
  '/privacy': 'Privacy',
  '/courses': 'Courses',
  '/courses/:id': 'Course',
  '/assessment/intro': 'Before you start',
  '/assessment': 'Your test',
  '/assessment/close-call': 'Your choice',
  '/home': 'Home',
  '/result': 'Your result',
  '/olu': 'Olu',
  '/profile': 'Profile',
  '/settings': 'Settings',
  '/review': 'Check cut-off marks',
  '/team': 'Parent permission',
};

export const setTitle = (name) => { document.title = name ? `${name} | Verta` : 'Verta'; };

export function titleFor(pathname) {
  const path = Object.keys(TITLES).find((p) => matchPath(p, pathname));
  return path ? TITLES[path] : 'Page not found';
}
