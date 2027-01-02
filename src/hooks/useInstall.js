import { useSyncExternalStore } from 'react';

// Helps a student add Verta to their phone's home screen.
// 'button': the browser lets us offer a button (Chrome and similar, on Android and computers).
// 'steps': an iPhone or iPad, where Apple only allows students to do it themselves.
// null: already added, closed by the student, or a browser that can't do it.
const HIDDEN = 'verta_install_hidden';
const listeners = new Set();
const tell = () => listeners.forEach((l) => l());
const subscribe = (cb) => { listeners.add(cb); return () => listeners.delete(cb); };
let offer = null; // the browser's own install offer. It can come before Home is open, and works once.

window.addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); offer = event; tell(); });
window.addEventListener('appinstalled', () => { offer = null; tell(); });

const opened = () => navigator.standalone === true || Boolean(window.matchMedia?.('(display-mode: standalone)').matches);
// New iPads call themselves a Mac, but a Mac has no touch screen. Browsers inside other apps leave out "Safari".
const apple = () => {
  const ua = navigator.userAgent;
  return (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) && /Safari\//.test(ua);
};

function current() {
  if (localStorage.getItem(HIDDEN) || opened()) return null;
  if (offer) return 'button';
  return apple() ? 'steps' : null;
}

const close = () => { localStorage.setItem(HIDDEN, '1'); tell(); };
const install = () => { const event = offer; offer = null; event?.prompt(); tell(); };

export const useInstall = () => ({ way: useSyncExternalStore(subscribe, current), install, close });
