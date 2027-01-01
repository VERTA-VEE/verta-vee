// Every word students read about the two scores lives here. Change the wording HERE, nowhere else.

export const SCORE_WORDS = {
  button: 'What do these scores mean?',
  jamb: 'JAMB score',
  total: 'Total score',
  intro: 'Most schools look at two scores.',
  steps: [
    ['Your JAMB score.', 'JAMB is the exam you write to enter university. It is marked over 400. If you reach the score shown, you can apply to that school.'],
    ['Your total score.', 'The school puts your JAMB score together with its own test or your WAEC or NECO grades. That gives you one score over 100. The number shown is what students needed for that course. Some schools accept a lower score from certain states.'],
  ],
  ending: 'Not there yet? That’s okay, you still have time to prepare. Scores can change every year, and the school makes the final choice.',

  everyCourse: 'The same for every course at this school',
  link: 'See it on the school’s page',
  // Why a score is missing. We never guess one.
  waiting: 'We are still checking this one',
  others: 'We found no score for this course',
  none: 'We couldn’t find this on the school’s website',
  jambOnly: 'This school uses only your JAMB score',
};

// Schools whose official page says there is no other test, so there is no total score to wait for.
// Ambrose Alli's 2026/2027 page says its marks are based strictly on the JAMB score. Check this every year.
const JAMB_ONLY = { 'Ambrose Alli University (AAU)': '2026/2027' };
export const usesOnlyJamb = (university) => JAMB_ONLY[university] === currentSession();

// The session students are applying for. A new one starts in July.
export function currentSession(now = new Date()) {
  const year = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  return `${year}/${year + 1}`;
}

// An older score stays up until the school's new one is approved, so it must say how old it is.
export function ageNote(session, now) {
  const age = Number(currentSession(now).slice(0, 4)) - Number(session?.slice(0, 4));
  if (!(age > 0)) return null;
  return age === 1
    ? `Last year’s score (${session}). We don’t have the new one yet.`
    : `Old score, from ${session}. We don’t have a newer one yet.`;
}
