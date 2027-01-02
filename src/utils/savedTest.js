// Keeps a student's unfinished answers on this phone, under their own account, so they can close Verta
// and continue, and the next student on the same phone never sees them.
import { readSaved } from '../safeStorage.js';

const START = 'verta_test_';
const KEEP_FOR = 7 * 24 * 60 * 60 * 1000; // 7 days after the last answer, in milliseconds

// The saved answers, { questionId: rating }, or {} if there are none.
export function loadAnswers(userId) {
  // Clear out anything too old first, whichever student left it here.
  Object.keys(localStorage).filter((k) => k.startsWith(START)).forEach((k) => {
    const saved = readSaved(localStorage, k);
    if (saved && !(Date.now() - saved.savedAt <= KEEP_FOR)) localStorage.removeItem(k);
  });
  return readSaved(localStorage, START + userId)?.answers ?? {};
}

export function saveAnswers(userId, answers) {
  try {
    localStorage.setItem(START + userId, JSON.stringify({ answers, savedAt: Date.now() }));
  } catch { /* the phone is full. The test still works, it just cannot be continued later */ }
}

export const clearAnswers = (userId) => localStorage.removeItem(START + userId);
