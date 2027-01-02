// Track names shown on screen. The "key" is what the backend uses.
// When the team decides on the new curriculum names (for example
// Humanities and Business), change ONLY the "label" values here.
export const TRACKS = [
  { key: 'science', label: 'Science', blurb: 'Maths, nature, health and technology.' },
  { key: 'commercial', label: 'Commercial', blurb: 'Business, money and markets.' },
  { key: 'arts', label: 'Arts', blurb: 'Language, people, law and creativity.' },
];

export const trackLabel = (key) => TRACKS.find((t) => t.key === key)?.label ?? key;

// Where students and parents write for help. Shown on Settings, Log in, Terms, Privacy and the parent's page.
export const HELP_EMAIL = 'vertavee@gmail.com';

// The date on the Privacy page. It is saved with every permission, so it must change whenever that page's words change.
// Add the new date to src/config/privacy.js in verta-backend first, or nobody can sign up.
export const PRIVACY_VERSION = '2027-01-01';

// TO CONFIRM with the team (the spec marks this as undecided).
export const MIN_PASSWORD_LENGTH = 8;
