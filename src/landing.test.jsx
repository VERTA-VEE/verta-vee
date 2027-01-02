import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';
import { startFakeBackend } from './test/fakeBackend.js';

test('landing page shows the main message and switches theme', async () => {
  startFakeBackend(); // so the wake up call never leaves the test
  const user = userEvent.setup();
  render(
    <MemoryRouter useTransitions={false} initialEntries={['/']}>
      <AuthProvider><App /></AuthProvider>
    </MemoryRouter>
  );
  expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Plan it.');
  expect(screen.getByText('Launching January 2027')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'Switch to light' }));
  expect(document.documentElement.dataset.theme).toBe('day');
  await user.click(screen.getByRole('button', { name: 'Switch to dark' }));
  expect(document.documentElement.dataset.theme).toBe('night');
});
