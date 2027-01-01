// Small helpers for finding courses and showing course facts.

// Makes two spellings comparable: "Medicine & Surgery" and "medicine and surgery" become the same text.
const plain = (text) => (text ?? '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();

// Finds courses in every department. Each word typed must start a word in the course name or its meaning,
// so "eng civil" finds Civil Engineering. Matches in the name come first.
export function searchCourses(courses, query) {
  const words = plain(query).split(' ').filter(Boolean);
  if (!words.length) return [];
  const has = (text) => { const t = ` ${plain(text)}`; return words.every((w) => t.includes(` ${w}`)); };
  const inName = courses.filter((c) => has(c.name));
  const inMeaning = courses.filter((c) => !has(c.name) && has(`${c.name} ${c.description ?? ''}`));
  return [...inName, ...inMeaning];
}

// The university's own name for a course, or null when it is the same name spelled differently.
export const otherName = (local, name) => (plain(local) && plain(local) !== plain(name) ? local : null);

// "2026-11-26T07:56:37.493Z" -> "26 Nov 2026", in Nigerian time. Null when there is no usable date.
export function shortDate(value) {
  const date = new Date(value ?? NaN);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Lagos' });
}
