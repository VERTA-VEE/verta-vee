import { useSyncExternalStore } from 'react';

// Theme choices: 'night', 'day', or 'system' (follow the device). The choice is remembered.
const KEY = 'verta_theme';
const listeners = new Set();
const subscribe = (cb) => { listeners.add(cb); return () => listeners.delete(cb); };
const getPref = () => localStorage.getItem(KEY) || 'night';
const resolve = (pref) => (pref === 'system' ? (window.matchMedia('(prefers-color-scheme: light)').matches ? 'day' : 'night') : pref);

function apply() {
  document.documentElement.dataset.theme = resolve(getPref());
  listeners.forEach((l) => l());
}

export function initTheme() {
  apply();
  window.matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', () => getPref() === 'system' && apply());
}

export function useTheme() {
  const pref = useSyncExternalStore(subscribe, getPref);
  const theme = useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme || 'night');
  const setPref = (p) => { localStorage.setItem(KEY, p); apply(); };
  return { pref, theme, setPref, toggle: () => setPref(theme === 'night' ? 'day' : 'night') };
}
