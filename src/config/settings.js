// Track names shown on screen. The "key" is what the backend uses.
// When the team decides on the new curriculum names (for example
// Humanities and Business), change ONLY the "label" values here.
export const TRACKS = [
  { key: 'science', label: 'Science', blurb: 'Maths, nature, health and technology.' },
  { key: 'commercial', label: 'Commercial', blurb: 'Business, money and markets.' },
  { key: 'arts', label: 'Arts', blurb: 'Language, people, law and creativity.' },
];

export const trackLabel = (key) => TRACKS.find((t) => t.key === key)?.label ?? key;

// TO CONFIRM: where the salary figures come from, and their date, for example 'Jobberman, March 2026'.
// While this is empty, the course page only says the figure is an estimate.
export const SALARY_SOURCE = '';

// Where students write for help. Shown on Settings, Log in and Terms.
export const HELP_EMAIL = 'afolabiprecious099@gmail.com';

// TO CONFIRM with the team (the spec marks this as undecided).
export const MIN_PASSWORD_LENGTH = 8;
