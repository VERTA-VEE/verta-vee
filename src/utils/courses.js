// Small helpers for finding courses and showing course facts.
import { COURSE_WORDS } from '../content/courseWords.js';

// Makes two spellings comparable: "Medicine & Surgery" and "medicine and surgery" become the same text.
const plain = (text) => (text ?? '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();

// Finds courses in every department. Each word typed must start a word in the course name, its everyday
// words or its meaning, so "eng civil" finds Civil Engineering. Matches in the name come first, then everyday words.
export function searchCourses(courses, query) {
  const words = plain(query).split(' ').filter(Boolean);
  if (!words.length) return [];
  const has = (text) => { const t = ` ${plain(text)}`; return words.every((w) => t.includes(` ${w}`)); };
  const rank = (c) => {
    const everyday = `${c.name} ${COURSE_WORDS[c.name] ?? ''}`;
    if (has(c.name)) return 1;
    if (has(everyday)) return 2;
    return has(`${everyday} ${c.description ?? ''}`) ? 3 : 0; // 0 means no match
  };
  return [1, 2, 3].flatMap((n) => courses.filter((c) => rank(c) === n));
}

// The university's own name for a course, or null when it is the same name spelled differently.
export const otherName = (local, name) => (plain(local) && plain(local) !== plain(name) ? local : null);

// "2026-11-26T07:56:37.493Z" -> "26 Nov 2026", in Nigerian time. Null when there is no usable date.
export function shortDate(value) {
  const date = new Date(value ?? NaN);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Lagos' });
}
