// What happens when something goes wrong, and how pages open.
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { api } from './api/client.js';
import { startFakeBackend } from './test/fakeBackend.js';
import { loadAnswers } from './utils/savedTest.js';

let user;
beforeEach(() => { user = userEvent.setup(); });
afterEach(() => { cleanup(); sessionStorage.clear(); localStorage.clear(); window.scrollTo.mockClear(); vi.restoreAllMocks(); vi.useRealTimers(); });

const show = (entry) => render(<MemoryRouter useTransitions={false} initialEntries={[entry]}><AuthProvider><App /></AuthProvider></MemoryRouter>);
const logIn = () => {
  sessionStorage.setItem('verta_token', 'token-1');
  sessionStorage.setItem('verta_user', JSON.stringify({ id: 1, fullName: 'Ada Obi', level: 'JSS' }));
};

test('a new page opens at the top, and typing in the search does not move the page', async () => {
  startFakeBackend();
  show('/courses');
  await user.type(await screen.findByLabelText('Search all courses'), 'law');
  await screen.findByText('1 course found in all departments');
  expect(screen.getByLabelText('Search all courses').value).toBe('law');
  expect(window.scrollTo).not.toHaveBeenCalled();
  await user.click(screen.getByRole('link', { name: /Law/ }));
  await waitFor(() => expect(window.scrollTo).toHaveBeenCalledWith(0, 0));
  window.scrollTo.mockClear();
  await user.click(await screen.findByRole('button', { name: 'Back' }));
  await screen.findByText('1 course found in all departments');
  expect(window.scrollTo).not.toHaveBeenCalled(); // the browser returns to the same place by itself
});

test('saved data that cannot be read is ignored', async () => {
  startFakeBackend();
  logIn();
  localStorage.setItem('verta_test_1', '{broken');
  localStorage.setItem('verta_test_9', 'null');
  show('/assessment');
  await screen.findByText('Question 1 of 6');
  expect(loadAnswers(1)).toEqual({});
  cleanup();
  sessionStorage.setItem('verta_user', '{broken');
  show('/home');
  await screen.findByRole('button', { name: 'Log in' });
});

test('a full phone does not stop the test', async () => {
  startFakeBackend();
  logIn();
  show('/assessment');
  await screen.findByText('Question 1 of 6');
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
  await user.click(screen.getByLabelText('Rating 4'));
  await user.click(screen.getByRole('button', { name: 'Next' }));
  await screen.findByText('Question 2 of 6');
});

test('a page that breaks shows a message, and another page clears it', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const Broken = () => { throw new Error('a mistake in the code'); };
  const page = (name, child) => <MemoryRouter useTransitions={false}><ErrorBoundary page={name}>{child}</ErrorBoundary></MemoryRouter>;
  const { rerender } = render(page('/a', <Broken />));
  screen.getByText('Something went wrong');
  screen.getByRole('button', { name: 'Try again' });
  rerender(page('/b', <p>Fine</p>));
  screen.getByText('Fine');
});

test('a server that never answers gets 75 seconds, then Try again', async () => {
  vi.useFakeTimers();
  globalThis.fetch = (url, { signal } = {}) => new Promise((ok, no) => { signal?.addEventListener('abort', () => no(new DOMException('stopped', 'AbortError'))); });
  show('/courses/2');
  await act(() => vi.advanceTimersByTimeAsync(74000));
  screen.getByText('Verta is waking up');
  await act(() => vi.advanceTimersByTimeAsync(2000));
  screen.getByText('Verta is taking too long');
  screen.getByRole('button', { name: 'Try again' });
});

test('an answer cut off half way is a failed request, not an empty one', async () => {
  globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => { throw new TypeError('network error'); } });
  await expect(api.courses()).rejects.toMatchObject({ status: 0 });
});

test('the account and the course list are asked for once, and again after a change or a failure', async () => {
  const backend = startFakeBackend();
  logIn();
  const count = (path) => backend.calls.filter((c) => c.path === path && c.method === 'GET').length;
  await Promise.all([api.me(), api.me(), api.courses(), api.courses('arts')]);
  await api.me();
  expect([count('/auth/me'), count('/courses')]).toEqual([1, 1]);
  await api.changeName('Ada Obi');
  await api.me();
  expect(count('/auth/me')).toBe(2);
  await api.me(true); // the test always asks again
  expect(count('/auth/me')).toBe(3);

  const real = globalThis.fetch;
  cleanup();
  vi.useFakeTimers({ now: Date.now() + 11 * 60 * 1000 });
  globalThis.fetch = async () => { throw new TypeError('offline'); };
  await expect(api.courses()).rejects.toMatchObject({ status: 0 });
  globalThis.fetch = real;
  expect((await api.courses()).length).toBe(3);
});

test('the next student on the same phone never gets the account kept for the last one', async () => {
  const backend = startFakeBackend();
  logIn();
  show('/settings');
  await user.click(await screen.findByRole('button', { name: /Log out/ }));
  await waitFor(() => expect(sessionStorage.getItem('verta_token')).toBeNull());
  const before = backend.calls.filter((c) => c.path === '/auth/me').length;
  logIn();
  await api.me();
  expect(backend.calls.filter((c) => c.path === '/auth/me').length).toBe(before + 1);
});

test('a wrong address sends a visitor to the landing page and a student to Home', async () => {
  startFakeBackend();
  show('/nope');
  await user.click(await screen.findByRole('button', { name: 'Back to Home' }));
  await screen.findByRole('link', { name: 'Sign in' });
  cleanup();
  logIn();
  show('/nope');
  await user.click(await screen.findByRole('button', { name: 'Back to Home' }));
  await screen.findByText('Hi, Ada');
});

test('a course page says where the course can lead, when it is known', async () => {
  startFakeBackend();
  show('/courses/1');
  await screen.findByText('Where it can lead');
  screen.getByText('Healthcare, Research');
  cleanup();
  show('/courses/2');
  await screen.findByText('Where you can study it');
  expect(screen.queryByText('Where it can lead')).toBeNull();
});
