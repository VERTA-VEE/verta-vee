import { useCountdown } from '../hooks/useCountdown.js';
import { LAUNCH_AT, LAUNCH_TEXT } from '../config/launch.js';

const two = (n) => String(n).padStart(2, '0');
const UNITS = [['days', 'DAYS', '#ffd84d'], ['hours', 'HOURS', '#3ddc84'], ['minutes', 'MINUTES', '#ff6b9d'], ['seconds', 'SECONDS', '#ffffff']];

// Flip-style countdown to the official launch of Verta.
export default function LaunchCountdown() {
  const t = useCountdown(LAUNCH_AT);
  const when = t.valid
    ? new Intl.DateTimeFormat('en-NG', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Africa/Lagos' }).format(new Date(LAUNCH_AT)) + ' (Nigeria time)'
    : null;

  if (!t.valid) return <p className="launch-date">{LAUNCH_TEXT || 'The launch date will be announced soon.'}</p>;
  if (t.live) return <p className="launch-live">Verta is live! Find your path today.</p>;
  return (
    <>
      <div className="flips" role="timer" aria-label={`Verta launches in ${t.days} days, ${t.hours} hours and ${t.minutes} minutes`}>
        {UNITS.map(([key, label, color]) => (
          <div className="flip-unit" key={key}>
            <div className="flip" style={{ '--k': color }} aria-hidden="true"><span key={t[key]} className="flip-digit">{two(t[key])}</span></div>
            <div className="flip-label" aria-hidden="true">{label}</div>
          </div>
        ))}
      </div>
      <p className="launch-date">Launching on {when}</p>
    </>
  );
}
