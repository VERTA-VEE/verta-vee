// The cut-off review page, and what a student sees after a mark is approved.
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';
import { ageNote } from './content/scores.js';

const mark = (id, extra) => ({ id, university: 'University of Lagos', university_id: 1, raw_course: 'LAW', course: 'Law', course_university_id: 9,
  session: '2026/2027', category: 'merit', aggregate_cutoff: 79.125, utme_cutoff: null, post_utme_cutoff: null, live_mark: null, together: true,
  source_url: 'https://unilag.edu.ng/marks', reviewed_by: null, ...extra });
let marks;
let runs;
let calls;
let reviewer;

beforeEach(() => {
  sessionStorage.setItem('verta_token', 't');
  sessionStorage.setItem('verta_user', JSON.stringify({ fullName: 'Mary' }));
  reviewer = true;
  calls = [];
  runs = [{ source: 'UI', ok: false, message: 'The page answered with status 404', finished_at: new Date().toISOString() }];
  marks = [mark(1), mark(2, { raw_course: 'TAX', course: null, course_university_id: null }),
    mark(3, { university: 'Lagos State University', category: 'utme_all', course: null, course_university_id: null, aggregate_cutoff: null, utme_cutoff: 195 })];
  globalThis.fetch = async (url, { method = 'GET', body } = {}) => {
    const path = url.split('/api')[1] ?? '/';
    calls.push([method, path, body && JSON.parse(body)]);
    const reply = (data, status = 200) => ({ ok: status < 400, status, json: async () => data });
    if (path === '/auth/me') return reply({ user: { is_reviewer: reviewer } });
    if (path.startsWith('/review') && !reviewer) return reply({ error: 'No' }, 403);
    if (path.startsWith('/review/cutoffs?')) return reply({ marks: path.endsWith('pending') ? marks : [], runs, counts: {} });
    if (path === '/review/universities/1/courses') return reply({ courses: [{ course_university_id: 7, name: 'Accounting' }] });
    if (path === '/review/approve-all') return reply({ approved: JSON.parse(body).ids, left: 0 });
    if (path === '/courses/2') return reply({ id: 2, name: 'Law', primary_track: 'Arts' });
    if (path === '/courses/2/universities') return reply({ universities: [
      { name: 'AAU', type: 'State', utme_cutoff: 260, post_utme_cutoff: null, utme_session: '2026/2027', utme_updated_at: '2026-12-31T10:00:00Z', utme_is_general: false, utme_source_url: 'https://aau.example/marks', aggregate_missing: 'waiting' },
      { name: 'LASU', type: 'State', utme_cutoff: 195, utme_session: '2026/2027', utme_is_general: true },
      { name: 'BU', type: 'Private', utme_cutoff: null, utme_missing: 'none', aggregate_missing: 'none' },
    ] });
    return reply({});
  };
});
afterEach(() => { cleanup(); sessionStorage.clear(); });
const open = (path) => render(<MemoryRouter useTransitions={false} initialEntries={[path]}><AuthProvider><App /></AuthProvider></MemoryRouter>);
const card = (text) => screen.getByText(text).closest('.review-mark');

test('a reviewer opens the page from Settings, sees crawler problems and approves a mark', async () => {
  const user = userEvent.setup();
  open('/settings');
  await user.click(await screen.findByRole('link', { name: 'Check cut-off marks' }));
  await screen.findByText('79.125 / 100');
  expect(screen.getByText(/status 404/)).toBeTruthy();
  expect(screen.getByText('UTME 195 / 400')).toBeTruthy();
  expect(screen.queryByText(/TAX/)).toBeNull(); // not matched, so it is in the other list
  await user.click(within(card('Law')).getByRole('button', { name: 'Approve' }));
  expect(calls.at(-1)).toEqual(['POST', '/review/cutoffs/1/approve', undefined]);
  expect(screen.queryByText('79.125 / 100')).toBeNull();
});

test('an unmatched mark cannot be approved until a course is picked', async () => {
  const user = userEvent.setup();
  open('/review');
  await user.click(await screen.findByRole('button', { name: 'No Verta course yet (1)' }));
  expect(screen.getByRole('button', { name: 'Approve' }).disabled).toBe(true);
  await user.click(screen.getByRole('button', { name: 'Match to a course' }));
  await user.selectOptions(await screen.findByRole('combobox'), 'Accounting');
  await user.click(screen.getByRole('button', { name: 'Approve' }));
  expect(calls.at(-1)).toEqual(['POST', '/review/cutoffs/2/approve', { course_university_id: 7 }]);
});

test('the page says when the crawler has stopped', async () => {
  runs[0].finished_at = '2026-01-01T06:00:00Z';
  open('/review');
  expect(await screen.findByText(/It should run every week/)).toBeTruthy();
});

test('a student sees no link and cannot open the page', async () => {
  reviewer = false;
  open('/settings');
  await screen.findByRole('heading', { name: 'Settings' });
  expect(screen.queryByText('Check cut-off marks')).toBeNull();
  cleanup();
  open('/review');
  expect(await screen.findByText('This page is for the review team')).toBeTruthy();
});

test('a course page labels both scores, says why one is missing, and never guesses', async () => {
  open('/courses/2');
  const card = (name) => within(screen.getByText(name).closest('.card'));
  await screen.findByText('AAU');
  expect(card('AAU').getByText('260')).toBeTruthy();
  expect(card('AAU').getByText(/Last updated 31 Dec 2026/)).toBeTruthy();
  expect(card('AAU').getByRole('link', { name: /JAMB score, opens/ }).getAttribute('href')).toBe('https://aau.example/marks');
  expect(card('AAU').getByText('We are still checking this one')).toBeTruthy();
  expect(card('LASU').getByText('The same for every course at this school')).toBeTruthy();
  expect(card('BU').getAllByText('We couldn’t find this on the school’s website').length).toBe(2);
});

test('the explanation opens and closes', async () => {
  const user = userEvent.setup();
  open('/courses/2');
  const button = await screen.findByRole('button', { name: /What do these scores mean/ });
  expect(button.getAttribute('aria-expanded')).toBe('false');
  await user.click(button);
  expect(screen.getByText('Your total score.')).toBeTruthy();
  expect(button.getAttribute('aria-expanded')).toBe('true');
});

test('an old score says how old it is', () => {
  const now = new Date('2026-12-31');
  expect(ageNote('2026/2027', now)).toBeNull();
  expect(ageNote('2025/2026', now)).toMatch(/^Last year’s score \(2025\/2026\)/);
  expect(ageNote('2023/2024', now)).toMatch(/^Old score, from 2023\/2024/);
  expect(ageNote('2026/2027', new Date('2027-07-02'))).toMatch(/^Last year’s/);
});

test('approve all asks first, sends one school, and leaves typed marks', async () => {
  const user = userEvent.setup();
  marks = [mark(1), mark(4, { raw_course: 'MUSIC', course: 'Music' }), mark(5, { raw_course: 'SCAN', course: 'Physics', together: false }),
    mark(6, { university: 'Another School' })];
  open('/review');
  await screen.findByText('Music');
  expect(screen.queryByRole('button', { name: /Approve all/ })).toBeNull(); // only after picking a school
  await user.click(screen.getByRole('button', { name: 'University of Lagos' }));
  await user.click(screen.getByRole('button', { name: 'Approve all 2 for University of Lagos' }));
  expect(calls.some(([m]) => m === 'POST')).toBe(false); // nothing sent yet
  await user.click(screen.getByRole('button', { name: 'I checked. Approve 2' }));
  expect(await screen.findByText('2 approved.')).toBeTruthy();
  expect(calls.find(([m]) => m === 'POST')).toEqual(['POST', '/review/approve-all', { ids: [1, 4] }]);
  expect(screen.queryByText('Music')).toBeNull();
  expect(screen.getByText('Physics')).toBeTruthy();
});
