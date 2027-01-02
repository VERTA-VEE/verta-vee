// The student's choice was saved, but the answer from the server got lost on the way.
// Trying again must open the saved result, not repeat "We couldn't save your choice".
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { loadAnswers, saveAnswers } from './utils/savedTest.js';
import App from './App.jsx';

afterEach(() => { cleanup(); sessionStorage.clear(); localStorage.clear(); });

test('a choice that was already saved opens the result', async () => {
  const user = userEvent.setup();
  sessionStorage.setItem('verta_token', 'test-token');
  sessionStorage.setItem('verta_user', JSON.stringify({ id: 1, fullName: 'Ada Obi' }));
  saveAnswers(1, { 1: 3 });

  let tries = 0;
  globalThis.fetch = async (url) => {
    if (url.endsWith('/aptitude/submit-ratings')) {
      tries += 1;
      if (tries === 1) throw new TypeError('Failed to fetch'); // the network drops
      return { ok: false, status: 403, json: async () => ({ error: 'This account has already completed the assessment' }) };
    }
    return { ok: true, status: 200, json: async () => ({ test: 'tracks', recommended_track: 'Science', scores: { Science: 50, Commercial: 50, Arts: 50 }, department: null, matches_department: null }) };
  };

  const entry = { pathname: '/assessment/close-call', state: { options: ['science', 'arts'] } };
  render(<MemoryRouter useTransitions={false} initialEntries={[entry]}><AuthProvider><App /></AuthProvider></MemoryRouter>);
  await user.click(screen.getByRole('button', { name: /Science/ }));
  await user.click(screen.getByRole('button', { name: 'Confirm my choice' }));
  await screen.findByText(/couldn’t save your choice/);
  await user.click(screen.getByRole('button', { name: 'Confirm my choice' }));
  await screen.findByText('Your best fit');
  expect(loadAnswers(1)).toEqual({}); // finished, so this phone forgets the answers
});
