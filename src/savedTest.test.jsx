// Unfinished answers stay on the phone under their own account, and the smaller launch fixes:
// Terms in a new tab, Back on a shared link, no second test, and a name on every tab.
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';
import { startFakeBackend } from './test/fakeBackend.js';
import { loadAnswers, saveAnswers } from './utils/savedTest.js';

let user;
beforeEach(() => { user = userEvent.setup(); });
afterEach(() => { cleanup(); sessionStorage.clear(); localStorage.clear(); vi.useRealTimers(); });

const show = (entry) => render(<MemoryRouter useTransitions={false} initialEntries={[entry]}><AuthProvider><App /></AuthProvider></MemoryRouter>);
const logInAs = (id) => {
  sessionStorage.setItem('verta_token', `token-${id}`);
  sessionStorage.setItem('verta_user', JSON.stringify({ id, fullName: 'Ada Obi', level: 'JSS' }));
};

test('a closed tab loses nothing, and the next student on the phone starts at question 1', async () => {
  startFakeBackend();
  logInAs(1);
  show('/assessment');
  for (const n of [5, 4]) {
    await user.click(await screen.findByLabelText(`Rating ${n}`));
    await user.click(screen.getByRole('button', { name: 'Next' }));
  }
  cleanup();
  sessionStorage.clear(); // what closing the tab does

  logInAs(2);
  show('/assessment');
  await screen.findByText('Question 1 of 6');
  expect(screen.queryByRole('button', { pressed: true })).toBeNull();
  cleanup();

  logInAs(1);
  show('/assessment');
  await screen.findByText('Question 3 of 6');
});

test('another student cannot send the close call left on the screen', async () => {
  const backend = startFakeBackend();
  saveAnswers(1, { 1: 3 });
  logInAs(2);
  show({ pathname: '/assessment/close-call', state: { options: ['science', 'arts'] } });
  await screen.findByRole('button', { name: 'Start' });
  expect(backend.calls.some((c) => c.path === '/aptitude/submit-ratings')).toBe(false);
});

test('answers go 7 days after the last one, for every student on the phone', () => {
  vi.useFakeTimers({ now: new Date('2027-01-01') });
  saveAnswers(1, { 1: 3 });
  vi.setSystemTime(new Date('2027-01-07'));
  saveAnswers(2, { 1: 5 });
  expect(loadAnswers(1)).toEqual({ 1: 3 });
  vi.setSystemTime(new Date('2027-01-09'));
  expect(loadAnswers(2)).toEqual({ 1: 5 });
  expect(localStorage.getItem('verta_test_1')).toBeNull();
});

test('when a login ends during the test, logging in again returns to the same question', async () => {
  startFakeBackend({ login: 200 });
  logInAs(1);
  saveAnswers(1, { 1: 3 });
  const real = globalThis.fetch;
  // The page sends two requests, and the second answer arrives after the first has logged the student out.
  let wait = 0;
  globalThis.fetch = async () => {
    await new Promise((done) => { setTimeout(done, wait += 30); });
    return { ok: false, status: 401, json: async () => ({ message: 'Ended' }) };
  };
  show('/assessment');
  await screen.findByText(/You’ve been logged out/);
  await new Promise((done) => { setTimeout(done, 80); });
  globalThis.fetch = real;
  await user.type(screen.getByLabelText('Email'), 'ada@example.com');
  await user.type(screen.getByLabelText('Password'), 'password123');
  await user.click(screen.getByRole('button', { name: 'Log in' }));
  await screen.findByText('Question 2 of 6');
});

test('a finished student who opens the questions sees their result', async () => {
  startFakeBackend();
  logInAs(1);
  await fetch('x/api/aptitude/submit-ratings', { method: 'POST', body: JSON.stringify({ ratings: [] }) });
  show('/assessment');
  await screen.findByText('Your best fit');
});

test('the Terms open in a new tab, and no longer mention Olu', () => {
  startFakeBackend();
  sessionStorage.setItem('verta_born', '2000-04-09'); // past the date of birth step
  show({ pathname: '/signup', state: { step: 'details' } });
  for (const name of ['Terms', 'Privacy page']) expect(screen.getByRole('link', { name }).getAttribute('target')).toBe('_blank');
  cleanup();
  show('/terms');
  expect(screen.queryByText(/Olu/)).toBeNull();
});

test.each([['a visitor', false, /Plan it/], ['a student', true, /^Hi, Ada/]])('Back on a shared course link keeps %s in Verta', async (_, loggedIn, words) => {
  startFakeBackend();
  if (loggedIn) logInAs(1);
  show('/courses/2');
  await user.click(await screen.findByRole('button', { name: 'Back' }));
  expect(await screen.findByText(words)).toBeTruthy();
});

test('every tab says which page it is', async () => {
  startFakeBackend();
  logInAs(1);
  for (const [path, title] of [['/', 'Verta'], ['/settings', 'Settings | Verta'], ['/assessment', 'Your test | Verta'], ['/nope', 'Page not found | Verta']]) {
    show(path);
    expect(document.title).toBe(title);
    cleanup();
  }
  show('/courses/2');
  await screen.findByRole('heading', { name: 'Law' });
  expect(document.title).toBe('Law | Verta');
});
