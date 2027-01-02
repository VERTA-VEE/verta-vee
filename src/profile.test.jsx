// Profile and Settings, the light and dark button, and the kinder result for a junior who rated everything 1.
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';
import { initTheme } from './hooks/useTheme.js';
import { startFakeBackend } from './test/fakeBackend.js';

let user;
beforeEach(() => { user = userEvent.setup(); });
afterEach(() => { cleanup(); sessionStorage.clear(); localStorage.clear(); });

const show = (entry) => render(<MemoryRouter useTransitions={false} initialEntries={[entry]}><AuthProvider><App /></AuthProvider></MemoryRouter>);

// Creates the account through the pretend backend, then opens a page as that student.
async function openAs(level, entry, department) {
  const send = (path, body) => fetch(`x/api${path}`, { method: 'POST', body: JSON.stringify(body) });
  await send('/auth/signup', { full_name: 'Ada Okafor', email: 'ada@example.com', level });
  if (department) await send('/aptitude/department', { department });
  sessionStorage.setItem('verta_token', 'test-token');
  sessionStorage.setItem('verta_user', JSON.stringify({ id: 1, fullName: 'Ada Okafor', email: 'ada@example.com', level }));
  show(entry);
}

test('a student can change their name in Settings', async () => {
  const backend = startFakeBackend();
  await openAs('SSS', '/settings', 'Arts');
  await user.click(screen.getByRole('button', { name: 'Change name' }));
  await user.clear(screen.getByLabelText('Full name'));
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(screen.getByText('Please tell us your name.')).toBeTruthy();
  await user.type(screen.getByLabelText('Full name'), ' Ada Obi ');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  await screen.findByText('Your name is saved.');
  expect(JSON.parse(sessionStorage.getItem('verta_user')).fullName).toBe('Ada Obi'); // still there after a refresh
  expect(backend.calls.filter((c) => c.method === 'PATCH')).toHaveLength(1); // the empty name was never sent
});

test('a wrong current password is explained and does not log the student out', async () => {
  startFakeBackend();
  await openAs('JSS', '/settings');
  await user.click(screen.getByRole('button', { name: 'Change password' }));
  const form = within(screen.getByRole('form', { name: 'Change password' }));
  await user.type(form.getByLabelText('Current password'), 'not-this-one');
  await user.type(form.getByLabelText('New password'), 'short');
  await user.click(form.getByRole('button', { name: 'Save' }));
  expect(form.getByText('Use at least 8 characters.')).toBeTruthy();
  await user.type(form.getByLabelText('New password'), 'er-no-more');
  await user.click(form.getByRole('button', { name: 'Save' }));
  expect(await form.findByText('Your current password is not right')).toBeTruthy();
  await user.clear(form.getByLabelText('Current password'));
  await user.type(form.getByLabelText('Current password'), 'password123');
  await user.click(form.getByRole('button', { name: 'Save' }));
  expect(await screen.findByText(/Your password is changed\./)).toBeTruthy();
  expect(sessionStorage.getItem('verta_token')).toBe('new-token'); // this phone stays logged in
});

test('a junior who rates everything 1 gets the kinder message, and no suggestion on Profile', async () => {
  startFakeBackend({ nothing: true });
  await openAs('JSS', '/assessment');
  for (let i = 1; i <= 6; i += 1) {
    await screen.findAllByText(new RegExp(`Question ${i} of 6`));
    await user.click(screen.getByLabelText('Rating 1'));
    await user.click(screen.getByRole('button', { name: i === 6 ? 'Submit' : 'Next' }));
  }
  await screen.findByText('Where would you like to start?');
  await user.click(screen.getByRole('button', { name: /Commercial/ }));
  await user.click(screen.getByRole('button', { name: 'Confirm my choice' }));
  await screen.findByRole('heading', { name: 'Nothing stood out yet, and that’s okay.' });
  expect(screen.queryByText('Your best fit')).toBeNull();
  expect(screen.queryByText('0 / 100')).toBeNull();
  await user.click(screen.getByRole('link', { name: /Arts/ }));
  expect((await screen.findByRole('tab', { name: 'Arts' })).getAttribute('aria-selected')).toBe('true');
  cleanup();
  show('/profile');
  await screen.findByText('Nothing stood out yet, and that’s okay.');
  expect(screen.queryByText('Suggested department')).toBeNull();
});

test('Profile offers the test first, then a junior sees a suggestion and three courses', async () => {
  startFakeBackend();
  await openAs('JSS', '/account'); // the old address still works
  expect(await screen.findByRole('button', { name: 'Take the test' })).toBeTruthy();
  expect(screen.queryByText('Suggested department')).toBeNull();
  cleanup();
  await fetch('x/api/aptitude/submit-ratings', { method: 'POST', body: JSON.stringify({ ratings: [] }) });
  show('/profile');
  expect(await screen.findByText('Suggested department')).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Science' })).toBeTruthy();
  expect(screen.getByRole('link', { name: /Medicine & Surgery/ })).toBeTruthy();
  await user.click(screen.getByRole('link', { name: 'See all Science courses' }));
  expect((await screen.findByRole('tab', { name: 'Science' })).getAttribute('aria-selected')).toBe('true');
});

test('a senior sees their department and top 3 areas, and cannot change department', async () => {
  startFakeBackend();
  await openAs('SSS', '/profile', 'Arts');
  expect(await screen.findByText('SSS · Arts')).toBeTruthy();
  cleanup();
  await fetch('x/api/aptitude/submit-ratings', { method: 'POST', body: JSON.stringify({ ratings: [] }) });
  show('/profile');
  const areas = within(await screen.findByRole('region', { name: 'Your top areas' }));
  expect(areas.getByText('1. Law and society')).toBeTruthy();
  expect(areas.getByText('3. Media')).toBeTruthy();
  expect(areas.queryByText(/History/)).toBeNull();
  expect(screen.queryByText('Suggested department')).toBeNull();
  await user.click(screen.getByRole('link', { name: 'Settings' }));
  expect(await screen.findByText('Picked the wrong department?')).toBeTruthy();
});

test('the moon button is on every kind of page, and keeps test answers', async () => {
  startFakeBackend();
  await openAs('JSS', '/assessment');
  await screen.findByText('Question 1 of 6');
  await user.click(screen.getByLabelText('Rating 4'));
  await user.click(screen.getByRole('button', { name: 'Next' }));
  await user.click(screen.getByLabelText('Rating 2'));
  await user.click(screen.getByRole('button', { name: 'Switch to light' }));
  expect(screen.getByText('Question 2 of 6')).toBeTruthy();
  expect(screen.getByLabelText('Rating 2').getAttribute('aria-pressed')).toBe('true');
  await user.click(screen.getByRole('button', { name: 'Switch to dark' }));
  for (const path of ['/', '/login', '/signup', '/forgot-password', '/reset-password', '/terms', '/privacy', '/parent', '/courses', '/courses/2', '/assessment/intro', '/home', '/result', '/profile', '/settings', '/review', '/team', '/nope']) {
    cleanup();
    show(path);
    expect(screen.getAllByRole('button', { name: 'Switch to light' })).toHaveLength(1);
  }
});

test.each(['/forgot-password', '/parent', '/settings'])('the help email on %s opens the mail app and can be copied', async (path) => {
  startFakeBackend();
  await openAs('JSS', path);
  const email = 'vertavee@gmail.com';
  expect((await screen.findByRole('link', { name: email })).getAttribute('href')).toBe(`mailto:${email}`);
  await user.click(screen.getByRole('button', { name: 'Copy the help email' }));
  expect(await screen.findByText('Copied')).toBeTruthy();
  expect(await navigator.clipboard.readText()).toBe(email);
});

test('someone who used "My device" keeps the look their device has', () => {
  globalThis.matchMedia = () => ({ matches: true }); // a light phone
  localStorage.setItem('verta_theme', 'system');
  initTheme();
  expect(document.documentElement.dataset.theme).toBe('day');
  localStorage.clear();
  initTheme();
  expect(document.documentElement.dataset.theme).toBe('night'); // new students start dark
});
