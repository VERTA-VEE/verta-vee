import { useEffect, useState } from 'react';

// Counts down to a date. Returns days, hours, minutes, seconds and whether the time has passed.
export function useCountdown(target) {
  const end = new Date(target).getTime();
  const valid = Number.isFinite(end);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!valid) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [valid]);
  const left = valid ? Math.max(0, end - now) : 0;
  const s = Math.floor(left / 1000);
  return { valid, live: valid && left === 0, days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}
