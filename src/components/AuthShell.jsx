import { Logo } from './ui.jsx';

const BOOKS = [[0, 34, 70], [36, 28, 100], [66, 40, 60], [108, 30, 92], [140, 36, 76], [178, 26, 108], [206, 42, 64], [250, 32, 96], [284, 38, 72], [324, 30, 104], [356, 26, 66]];

// Sign up and Log in share this frame: a plain page on phones, a split screen on desktop.
export default function AuthShell({ heading, text, children }) {
  return (
    <div className="auth">
      <aside className="brand-panel" aria-hidden="true">
        <Logo large />
        <div className="bp-text"><h2>{heading}</h2><p>{text}</p></div>
        <svg className="bp-books" viewBox="0 0 380 130" preserveAspectRatio="xMinYMax slice">
          {BOOKS.map(([x, w, h], i) => <rect key={i} x={x} y={130 - h} width={w} height={h} rx="3" fill={['#41305f', '#3a2c55', '#2b2342'][i % 3]} opacity=".75" />)}
        </svg>
      </aside>
      <main className="page narrow auth-main">{children}</main>
    </div>
  );
}
