// Walks through the main journeys with a pretend backend:
// sign up -> before you start -> questions -> result -> home.
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';
import { startFakeBackend } from './test/fakeBackend.js';

let user;
let backend;
beforeEach(() => { sessionStorage.clear(); localStorage.clear(); user = userEvent.setup(); backend = startFakeBackend(); });
afterEach(cleanup);

async function born(year) {
  await user.type(screen.getByLabelText('Day'), '9');
  await user.selectOptions(screen.getByLabelText('Month'), 'April');
  await user.type(screen.getByLabelText('Year'), year);
  await user.click(screen.getByRole('button', { name: 'Continue' }));
}

async function signUp(level) {
  render(
    <MemoryRouter useTransitions={false} initialEntries={['/signup']}>
      <AuthProvider><App /></AuthProvider>
    </MemoryRouter>
  );
  await born('2000'); // an adult, so no code is needed
  await user.type(screen.getByLabelText('Full name'), 'Ada Okafor');
  await user.type(screen.getByLabelText('Email'), 'ada@example.com');
  await user.type(screen.getByLabelText('Password'), 'password123');
  await user.click(screen.getByLabelText(new RegExp(level)));
  await user.click(screen.getByLabelText(/I agree/));
  await user.click(screen.getByRole('button', { name: 'Create account' }));
  await screen.findByRole('button', { name: 'Start' });
}

async function answerAll(total) {
  for (let i = 1; i <= total; i++) {
    await screen.findAllByText(new RegExp(`Question ${i} of ${total}`));
    await user.click(screen.getByLabelText('Rating 4'));
    await user.click(screen.getByRole('button', { name: i === total ? 'Submit' : 'Next' }));
  }
}

test('junior gets a department suggestion', async () => {
  await signUp('JSS');
  expect(screen.getByText('6 short questions')).toBeTruthy();
  expect(screen.queryByText(/Which department/)).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Start' }));
  await answerAll(6);
  await screen.findByText('Your best fit');
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Science');
  await user.click(screen.getByRole('button', { name: 'See courses for you' }));
  expect(await screen.findByText('Medicine & Surgery')).toBeTruthy();
});

test('senior in a ready department sees the top 3 groups, then Explore more', async () => {
  await signUp('SSS');
  expect(screen.getByRole('button', { name: 'Start' }).disabled).toBe(true); // must pick a department first
  await user.click(screen.getByRole('button', { name: 'Arts' }));
  await user.click(screen.getByRole('button', { name: 'Start' }));
  await answerAll(4);
  await screen.findByText('Areas to explore');

  // The department was saved before the questions were asked for.
  const paths = backend.calls.map((c) => c.path);
  expect(paths.indexOf('/aptitude/department')).toBeLessThan(paths.indexOf('/aptitude/items'));

  const more = screen.getByRole('region', { name: 'Explore more' });
  expect(within(more).getByText('History')).toBeTruthy();
  expect(within(more).queryByText('Media')).toBeNull();
  expect(screen.queryByText(/best fit/i)).toBeNull(); // seniors are not given a department

  await user.click(screen.getByRole('button', { name: 'See all Arts courses' }));
  expect((await screen.findByRole('tab', { name: 'Arts' })).getAttribute('aria-selected')).toBe('true');
});

test('Science senior waits, can browse Science courses, and is not marked as finished', async () => {
  await signUp('SSS');
  await user.click(screen.getByRole('button', { name: 'Science' }));
  await user.click(screen.getByRole('button', { name: 'Start' }));
  await screen.findByText('The Science test is almost ready');
  expect(await screen.findByText('Medicine & Surgery')).toBeTruthy();
  expect(screen.queryByText('Law')).toBeNull();
  expect(backend.calls.some((c) => c.path === '/aptitude/submit-ratings')).toBe(false); // attempt not used

  await user.click(screen.getByRole('button', { name: 'I picked the wrong department' }));
  await user.click(await screen.findByRole('button', { name: 'Arts' }));
  await user.click(screen.getByRole('button', { name: 'Start' }));
  await screen.findByText('Question 1 of 4');
});

test('leaving the close call screen keeps a junior’s answers', async () => {
  backend = startFakeBackend({ tie: true });
  await signUp('JSS');
  await user.click(screen.getByRole('button', { name: 'Start' }));
  await answerAll(6);
  await screen.findByText('It’s a close one!');
  cleanup(); // the student leaves, then comes back
  render(<MemoryRouter useTransitions={false} initialEntries={['/assessment']}><AuthProvider><App /></AuthProvider></MemoryRouter>);
  await screen.findByText('Question 6 of 6');
  await user.click(screen.getByRole('button', { name: 'Submit' }));
  await user.click(await screen.findByRole('button', { name: /Science/ }));
  await user.click(screen.getByRole('button', { name: 'Confirm my choice' }));
  await screen.findByText('Your best fit');
  expect(localStorage.getItem('verta_test_1')).toBeNull();
});

test.each([[401, /Check your email and password/], [429, /wait 15 minutes/], [500, /on our side/]])('log in explains a %i honestly', async (login, words) => {
  startFakeBackend({ login });
  render(<MemoryRouter useTransitions={false} initialEntries={['/login']}><AuthProvider><App /></AuthProvider></MemoryRouter>);
  await user.type(screen.getByLabelText('Email'), 'ada@example.com');
  await user.type(screen.getByLabelText('Password'), 'password123');
  await user.click(screen.getByRole('button', { name: 'Log in' }));
  expect(await screen.findByText(words)).toBeTruthy();
});

test('a university name opens its official website, and an unchecked one is not a link', async () => {
  sessionStorage.setItem('verta_token', 'test-token');
  render(<MemoryRouter useTransitions={false} initialEntries={['/courses/2']}><AuthProvider><App /></AuthProvider></MemoryRouter>);
  const link = await screen.findByRole('link', { name: /University of Lagos/ });
  expect(link.getAttribute('href')).toBe('https://unilag.edu.ng/');
  expect(link.getAttribute('target')).toBe('_blank');
  expect(screen.getByText('A University We Have Not Checked').closest('a')).toBeNull();
});
