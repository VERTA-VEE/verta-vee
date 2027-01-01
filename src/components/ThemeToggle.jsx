import { useTheme } from '../hooks/useTheme.js';

// One moon button: filled in on dark, only an outline on light.
export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const dark = theme === 'night';
  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label={dark ? 'Switch to light' : 'Switch to dark'}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill={dark ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
      </svg>
    </button>
  );
}
