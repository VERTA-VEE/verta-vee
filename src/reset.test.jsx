// Forgotten passwords, everyday words in search, and the interest circles on the landing page.
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';
import { INTERESTS } from './content/landing.js';
import { startFakeBackend } from './test/fakeBackend.js';
import { searchCourses } from './utils/courses.js';

let user;
beforeEach(() => { user = userEvent.setup(); });
afterEach(() => { cleanup(); sessionStorage.clear(); });
const show = (entry) => render(<MemoryRouter useTransitions={false} initialEntries={[entry]}><AuthProvider><App /></AuthProvider></MemoryRouter>);

test('a student asks for a reset link from Log in, with the email they already typed', async () => {
  const backend = startFakeBackend();
  show('/login');
  await user.type(screen.getByLabelText('Email'), 'ada@example.com');
  await user.click(screen.getByRole('link', { name: 'Forgot your password?' }));
  await user.click(screen.getByRole('button', { name: 'Reset password' }));
  await screen.findByRole('heading', { name: 'Check your email, and your spam folder too.' });
  expect(backend.calls.find((c) => c.path === '/auth/forgot').body).toEqual({ email: 'ada@example.com' });
});

test('if links cannot be sent, the student is told to email us', async () => {
  startFakeBackend({ forgot: [503, { code: 'RESET_NOT_READY', message: 'Not ready' }] });
  show('/forgot-password');
  await user.type(screen.getByLabelText('Email'), 'ada@example.com');
  await user.click(screen.getByRole('button', { name: 'Reset password' }));
  await screen.findByText(/Please email us instead/);
});

test('the link in the email saves a new password, and a used link offers a new one', async () => {
  startFakeBackend();
  show('/reset-password#good');
  await user.type(screen.getByLabelText('New password'), 'short');
  await user.click(screen.getByRole('button', { name: 'Save my new password' }));
  expect(screen.getByText('Use at least 8 characters.')).toBeTruthy();
  await user.type(screen.getByLabelText('New password'), '-no-more');
  await user.click(screen.getByRole('button', { name: 'Save my new password' }));
  await screen.findByText(/Log in with the new one/);
  cleanup();
  show('/reset-password#used');
  await user.type(screen.getByLabelText('New password'), 'new-password1');
  await user.click(screen.getByRole('button', { name: 'Save my new password' }));
  await screen.findByRole('link', { name: 'Send me a new link' });
});

test('everyday words find the right courses, after any course with the word in its name', () => {
  const courses = ['Pharmacology', 'Pharmacy', 'Education & Biology', 'Education & English Language', 'Law', 'Banking & Finance'].map((name) => ({ name }));
  const find = (q) => searchCourses(courses, q).map((c) => c.name);
  expect(find('pharmacist')).toEqual(['Pharmacy']);
  expect(find('Teacher')).toEqual(['Education & Biology', 'Education & English Language']);
  expect(find('english teacher')).toEqual(['Education & English Language']);
  expect(find('astronaut')).toEqual([]);
});

test('each interest circle opens its courses for a visitor', async () => {
  startFakeBackend();
  show('/');
  const panel = () => within(screen.getByRole('region', { name: field.name }));
  let field = INTERESTS[0]; // already open
  expect(panel().getByRole('link', { name: /Computer Science/ })).toBeTruthy();
  for (field of INTERESTS) {
    await user.click(screen.getByRole('button', { name: field.name }));
    for (const c of field.courses) expect(panel().getByRole('link', { name: new RegExp(c.name) }).getAttribute('href')).toBe(`/courses/${c.id}`);
  }
  await user.click(screen.getByRole('link', { name: /Take the free test/ }));
  expect(screen.getByRole('heading', { name: 'When were you born?' })).toBeTruthy(); // the first step of sign up
});
