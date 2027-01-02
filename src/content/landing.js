// The words on the landing page. Edit them here.
// The courses are written here, with their id and department, so they open at once even while the server is waking up.
export const INTERESTS = [
  {
    name: 'Tech & Data', track: 'science', icon: '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>',
    courses: [{ id: 2, name: 'Computer Science' }, { id: 74, name: 'Computer Engineering' }, { id: 72, name: 'Electrical & Electronics Engineering' }, { id: 70, name: 'Statistics' }],
  },
  {
    name: 'Business', track: 'commercial', icon: '<rect x="4" y="7" width="16" height="12" rx="2"/><path d="M9 7V5h6v2"/>',
    courses: [{ id: 17, name: 'Business Administration' }, { id: 16, name: 'Marketing' }, { id: 76, name: 'Estate Management' }],
  },
  {
    name: 'Media & Creative', track: 'arts', icon: '<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16"/>',
    courses: [{ id: 9, name: 'Mass Communication' }, { id: 11, name: 'Theatre Arts' }, { id: 101, name: 'Music' }, { id: 10, name: 'English Language' }],
  },
  {
    name: 'Health', track: 'science', icon: '<path d="M12 21s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.6-7 10-7 10z"/>',
    courses: [{ id: 1, name: 'Medicine & Surgery' }, { id: 3, name: 'Nursing Science' }, { id: 62, name: 'Pharmacy' }, { id: 64, name: 'Physiotherapy' }],
  },
  {
    name: 'Money', track: 'commercial', icon: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    courses: [{ id: 13, name: 'Accounting' }, { id: 15, name: 'Banking & Finance' }, { id: 14, name: 'Economics' }],
  },
  {
    name: 'Law & Society', track: 'arts', icon: '<path d="M12 4v16M8 20h8M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>',
    courses: [{ id: 8, name: 'Law' }, { id: 78, name: 'Political Science' }, { id: 80, name: 'Psychology' }, { id: 79, name: 'Sociology' }],
  },
];

export const STEPS = [
  { title: 'Take the diagnostic', text: 'Rate activities by how much you enjoy them.' },
  { title: 'Meet your matches', text: 'Juniors see a department that fits. Seniors see the course areas they enjoy most.' },
  { title: 'Explore courses', text: 'Read about courses and where to study them.' },
];

export const FAQ = [
  { q: 'Can I use it on my phone?', a: 'Yes. Verta is built phone-first, and it works on desktop too.' },
];
