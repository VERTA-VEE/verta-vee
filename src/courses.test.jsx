// Finding a course, and the facts on its page.
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';
import CourseSearch from './components/CourseSearch.jsx';
import { startFakeBackend } from './test/fakeBackend.js';
import { otherName, searchCourses } from './utils/courses.js';

beforeEach(() => { sessionStorage.clear(); startFakeBackend(); });
afterEach(cleanup);
const open = (path) => render(<MemoryRouter useTransitions={false} initialEntries={[path]}><AuthProvider><App /></AuthProvider></MemoryRouter>);

test('search looks in every department, and clearing it brings the normal list back', async () => {
  const user = userEvent.setup();
  render(<MemoryRouter useTransitions={false}><CourseSearch><p>The normal list</p></CourseSearch></MemoryRouter>);
  const box = screen.getByLabelText('Search all courses');
  await user.type(box, 'medicine and');
  expect((await screen.findByRole('link', { name: /Medicine & Surgery/ })).getAttribute('href')).toBe('/courses/1');
  expect(screen.queryByText('The normal list')).toBeNull();
  await user.clear(box);
  expect(screen.getByText('The normal list')).toBeTruthy();
  await user.type(box, 'zzz');
  expect(await screen.findByText(/No course matches “zzz”/)).toBeTruthy();
});

test('search puts name matches first, takes words in any order, and matches from the start of a word', () => {
  const list = [
    { name: 'Building', description: 'The law of loads.' }, { name: 'Law' }, { name: 'Civil Engineering' },
  ];
  const names = (q) => searchCourses(list, q).map((c) => c.name);
  expect(names('law')).toEqual(['Law', 'Building']);
  expect(names('eng civ')).toEqual(['Civil Engineering']);
  expect(names('aw')).toEqual([]);
  expect(names(' & ')).toEqual([]);
});

test('a course page shows the salary estimate, the local course name and when an approved cut-off was updated', async () => {
  open('/courses/2');
  expect(await screen.findByText('₦2M - ₦30M / year')).toBeTruthy();
  expect(screen.getByText(/rough estimate.*Source: Test source, 2026\./)).toBeTruthy();
  expect(screen.getByText('Common and Islamic Law')).toBeTruthy();
  expect(screen.getAllByText(/Last updated/).map((e) => e.textContent)).toEqual(['2026/2027 · Last updated 26 Nov 2026']); // Lagos time, approved only
  expect(screen.queryByText('LAW')).toBeNull(); // same name, different spelling
});

test('a salary figure with no source is never shown', async () => {
  open('/courses/3');
  await screen.findByRole('heading', { name: 'Philosophy' });
  expect(screen.queryByText(/salary|₦/i)).toBeNull();
});

test('a missing university name is never shown as a different one', () => {
  expect(otherName(null, 'Law')).toBeNull();
  expect(otherName('Medicine and Surgery', 'Medicine & Surgery')).toBeNull();
});
