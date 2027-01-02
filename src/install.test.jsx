// The "Add Verta to your phone" message on Home.
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import InstallCard from './components/InstallCard.jsx';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const phone = (ua) => vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(ua);
const title = () => screen.queryByText('Add Verta to your phone');
function offer() {
  const event = new Event('beforeinstallprompt', { cancelable: true });
  event.prompt = vi.fn();
  act(() => { window.dispatchEvent(event); });
  return event;
}

beforeEach(() => localStorage.clear());
afterEach(() => { act(() => { window.dispatchEvent(new Event('appinstalled')); }); cleanup(); vi.restoreAllMocks(); delete window.matchMedia; });

test('Android gets a button, which opens the phone’s own question', async () => {
  render(<InstallCard />);
  expect(title()).toBeNull(); // nothing until the browser says it can
  const event = offer();
  expect(event.defaultPrevented).toBe(true);
  await userEvent.click(screen.getByRole('button', { name: 'Add Verta' }));
  expect(event.prompt).toHaveBeenCalledTimes(1);
  expect(title()).toBeNull();
});

test('an iPhone gets the steps, and closing them is remembered', async () => {
  phone(IPHONE);
  const { unmount } = render(<InstallCard />);
  expect(screen.getByText('Add to Home Screen')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Add Verta' })).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(title()).toBeNull();
  unmount();
  render(<InstallCard />);
  expect(title()).toBeNull();
});

test('nothing shows once Verta is opened from the home screen', () => {
  phone(IPHONE);
  window.matchMedia = () => ({ matches: true });
  render(<InstallCard />);
  expect(title()).toBeNull();
});

test('nothing shows in a browser inside another app', () => {
  phone(IPHONE.replace(' Safari/604.1', ' Instagram 300.0'));
  render(<InstallCard />);
  expect(title()).toBeNull();
});
