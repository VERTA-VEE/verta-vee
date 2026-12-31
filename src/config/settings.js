// Track names shown on screen. The "key" is what the backend uses.
// When the team decides on the new curriculum names (for example
// Humanities and Business), change ONLY the "label" values here.
export const TRACKS = [
  { key: 'science', label: 'Science', blurb: 'Maths, nature, health and technology.' },
  { key: 'commercial', label: 'Commercial', blurb: 'Business, money and markets.' },
  { key: 'arts', label: 'Arts', blurb: 'Language, people, law and creativity.' },
];

export const trackLabel = (key) => TRACKS.find((t) => t.key === key)?.label ?? key;

// TO CONFIRM with the team (the spec marks this as undecided).
export const MIN_PASSWORD_LENGTH = 8;
