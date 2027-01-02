// Olu stays out of sight until the backend says it is open, and the chat works when it is.
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';
import { startFakeBackend } from './test/fakeBackend.js';

let user;
beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  user = userEvent.setup();
  sessionStorage.setItem('verta_token', 'test-token');
  sessionStorage.setItem('verta_user', JSON.stringify({ id: 1, fullName: 'Ada Okafor', level: 'JSS' }));
});
afterEach(cleanup);

const show = (path) => render(<MemoryRouter useTransitions={false} initialEntries={[path]}><AuthProvider><App /></AuthProvider></MemoryRouter>);
const ask = async (words) => {
  await user.type(await screen.findByLabelText('Ask Olu a question'), words);
  await user.click(screen.getByRole('button', { name: 'Send' }));
};

test('while Olu is off, there is no menu link and the address does not exist', async () => {
  const backend = startFakeBackend();
  show('/home');
  await screen.findByRole('heading', { name: /^Hi, Ada/ });
  expect(backend.calls.some((c) => c.path === '/auth/me')).toBe(true);
  expect(screen.queryByText(/Olu/)).toBeNull();
  cleanup();
  show('/olu');
  await screen.findByText(/page/i, { selector: 'h1' });
  expect(screen.queryByLabelText('Ask Olu a question')).toBeNull();
});

test('a student can chat, and each message carries the chat so far', async () => {
  const backend = startFakeBackend({ olu: true });
  show('/home');
  await user.click((await screen.findAllByRole('link', { name: 'Olu' }))[0]);
  await ask('What does Law need?');
  await screen.findByText('Law needs Literature.');
  expect(screen.getByText(/4 messages left today/)).toBeTruthy();
  await ask('And History?');
  const sent = backend.calls.filter((c) => c.path === '/chat').map((c) => c.body);
  expect(sent).toEqual([
    { message: 'What does Law need?', history: [] },
    { message: 'And History?', history: [{ role: 'user', text: 'What does Law need?' }, { role: 'assistant', text: 'Law needs Literature.' }] },
  ]);
});

test('a failed message can be sent again, without typing it twice', async () => {
  const chat = [503, { code: 'OLU_FAILED', message: 'x' }];
  const backend = startFakeBackend({ olu: true, chat });
  show('/olu');
  await ask('Hello');
  chat.splice(0, 2, 200, { reply: 'Hi Ada', left: 1 });
  await user.click(await screen.findByRole('button', { name: 'Send again' }));
  await screen.findByText('Hi Ada');
  expect(screen.getAllByText('Hello')).toHaveLength(1);
  expect(backend.calls.filter((c) => c.path === '/chat').map((c) => c.body.history)).toEqual([[], []]);
  expect(screen.getByText(/1 message left today/)).toBeTruthy();
});

test.each([
  ['the last message', [200, { reply: 'Bye', left: 0 }], /last message for today/],
  ['the daily limit', [429, { code: 'OLU_LIMIT', message: 'You have used your 5 messages for today' }], /used your 5 messages/],
  ['everyone together using the daily total', [503, { code: 'OLU_FULL', message: 'Olu has answered a lot of students today' }], /a lot of students/],
])('the chat closes after %s', async (_, chat, words) => {
  startFakeBackend({ olu: true, chat });
  show('/olu');
  await ask('Hello');
  await screen.findByText(words);
  expect(screen.getByLabelText('Ask Olu a question').disabled).toBe(true);
  expect(screen.queryByRole('button', { name: 'Send again' })).toBeNull();
});
