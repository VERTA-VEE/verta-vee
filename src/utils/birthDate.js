// A date of birth typed in three parts. The server checks it again, so nobody can get round these rules.
export const ADULT_AGE = 18;
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// "9", "4", "2011" -> "2011-04-09", or null if there is no such day.
export function toDate(day, month, year) {
  const [d, m, y] = [day, month, year].map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (!/^\d{4}$/.test(year) || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  return date.toISOString().slice(0, 10);
}

// The age today in Nigeria, which is one hour ahead of UTC all year.
export function ageFrom(date, now = new Date()) {
  const today = new Date(now.getTime() + 60 * 60 * 1000).toISOString().slice(0, 10);
  return Number(today.slice(0, 4)) - Number(date.slice(0, 4)) - (today.slice(5) < date.slice(5) ? 1 : 0);
}
