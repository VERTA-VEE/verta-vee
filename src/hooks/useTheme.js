import { useSyncExternalStore } from 'react';

// Two looks: 'night' (the start) and 'day'. The choice is remembered.
const KEY = 'verta_theme';
const listeners = new Set();
const subscribe = (cb) => { listeners.add(cb); return () => listeners.delete(cb); };
const current = () => document.documentElement.dataset.theme || 'night';

function setTheme(theme) {
  localStorage.setItem(KEY, theme);
  document.documentElement.dataset.theme = theme;
  listeners.forEach((l) => l());
}

export function initTheme() {
  let saved = localStorage.getItem(KEY);
  // "My device" used to be a choice. Those students keep the look they have now.
  if (saved === 'system') {
    saved = window.matchMedia('(prefers-color-scheme: light)').matches ? 'day' : 'night';
    localStorage.setItem(KEY, saved);
  }
  document.documentElement.dataset.theme = saved === 'day' ? 'day' : 'night';
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, current);
  return { theme, toggle: () => setTheme(theme === 'night' ? 'day' : 'night') };
}
