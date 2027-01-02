// Date of birth, a parent or school code for students under 18, the parent's page, the team page and deleting an account.
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';
import { startFakeBackend } from './test/fakeBackend.js';
import { ageFrom, toDate } from './utils/birthDate.js';

let user;
beforeEach(() => { user = userEvent.setup(); window.scrollTo = () => {}; });
afterEach(() => { cleanup(); sessionStorage.clear(); localStorage.clear(); });
const show = (entry) => render(<MemoryRouter useTransitions={false} initialEntries={[entry]}><AuthProvider><App /></AuthProvider></MemoryRouter>);
const tap = (name) => user.click(screen.getByRole('button', { name }));
const sentTo = (backend, path) => backend.calls.filter((c) => c.path === path).map((c) => c.body);

async function born(day, month, year) {
  for (const [label, value] of [['Day', day], ['Year', year]]) {
    await user.clear(screen.getByLabelText(label));
    await user.type(screen.getByLabelText(label), value);
  }
  await user.selectOptions(screen.getByLabelText('Month'), month);
  await tap('Continue');
}
const YOUNG = String(new Date().getFullYear() - 14);

async function fillForm() {
  await user.type(screen.getByLabelText('Email'), 'ada@example.com');
  await user.type(screen.getByLabelText('Password'), 'password123');
  await user.click(screen.getByLabelText(/JSS/));
  await user.click(screen.getByLabelText(/I agree/));
  await tap('Create account');
}

test('ages change on the birthday in Nigeria, and impossible dates are refused', () => {
  expect(ageFrom('2009-03-10', new Date('2027-03-09T22:59:00Z'))).toBe(17);
  expect(ageFrom('2009-03-10', new Date('2027-03-09T23:00:00Z'))).toBe(18);
  expect(toDate('9', '4', '2011')).toBe('2011-04-09');
  for (const odd of [['31', '2', '2011'], ['9', '', '2011'], ['', '4', '2011'], ['9', '4', '11'], ['x', '4', '2011']]) expect(toDate(...odd)).toBeNull();
});

test('a student under 18 asks a parent, waits, then signs up with the code', async () => {
  const backend = startFakeBackend();
  show('/signup');
  await born('31', 'February', YOUNG);
  expect(screen.getByText('Please check the day, month and year.')).toBeTruthy();
  await born('9', 'April', YOUNG);
  await tap('Ask my parent or guardian');
  await tap('Send the message');
  expect(screen.getByText('Please tell us your first name.')).toBeTruthy();
  await user.type(screen.getByLabelText('Your first name'), 'Ada');
  await user.type(screen.getByLabelText('Parent or guardian’s email'), 'mum@example.com');
  await tap('Send the message');
  await screen.findByRole('heading', { name: 'We have sent a message to your parent or guardian' });
  expect(sentTo(backend, '/consent/ask')).toEqual([{ first_name: 'Ada', parent_email: 'mum@example.com' }]); // and not the date of birth

  await user.click(screen.getByRole('link', { name: 'Look at courses' }));
  await user.click(await screen.findByRole('tab', { name: 'Arts' }));
  expect(await screen.findByText('Law')).toBeTruthy();
  await tap('Back');
  await user.click(await screen.findByRole('button', { name: 'I have my code' })); // still waiting, and no date typed twice
  await user.type(screen.getByLabelText('Your code'), 'WRONG');
  await tap('Continue');
  await screen.findByText(/That code is not right/);
  await user.clear(screen.getByLabelText('Your code'));
  await user.type(screen.getByLabelText('Your code'), 'GOOD-CODE');
  await tap('Continue');
  expect((await screen.findByLabelText('Full name')).value).toBe('Ada');
  await fillForm();
  await screen.findByRole('button', { name: 'Start' });
  expect(sentTo(backend, '/auth/signup')[0]).toMatchObject({ date_of_birth: `${YOUNG}-04-09`, privacy_version: '2027-01-02', consent_code: 'GOOD-CODE' });
  expect(sessionStorage.getItem('verta_born')).toBeNull();
});

test('nobody reaches the form without a date of birth, or without a code under 18', async () => {
  startFakeBackend();
  show({ pathname: '/signup', state: { step: 'details' } });
  expect(screen.getByRole('heading', { name: 'When were you born?' })).toBeTruthy();
  cleanup();
  sessionStorage.setItem('verta_born', `${YOUNG}-04-09`);
  show({ pathname: '/signup', state: { step: 'details' } });
  expect(screen.getByRole('button', { name: 'I have a code' })).toBeTruthy();
});

test.each([
  [[503, { code: 'MAIL_FAILED', message: 'x' }], /nothing was saved.*ask your school/],
  [[503, { code: 'MAIL_FULL', message: 'x' }], /try again tomorrow/],
  [[429, { code: 'ALREADY_ASKED', message: 'We have already written to this email' }], /already written/],
])('when the parent’s email cannot go out, the student is told why', async (ask, words) => {
  startFakeBackend({ ask });
  sessionStorage.setItem('verta_born', `${YOUNG}-04-09`);
  show({ pathname: '/signup', state: { step: 'ask' } });
  await user.type(screen.getByLabelText('Your first name'), 'Ada');
  await user.type(screen.getByLabelText('Parent or guardian’s email'), 'mum@example.com');
  await tap('Send the message');
  expect(await screen.findByText(words)).toBeTruthy();
});

test('a parent reads, agrees, and copies the code', async () => {
  const backend = startFakeBackend();
  show('/parent#good');
  await screen.findByRole('heading', { name: 'Ada wants to use Verta, and needs your permission' });
  expect(screen.queryByText(/minute/)).toBeNull(); // Olamide asked us not to say how long it takes
  await tap('I agree');
  for (const words of ['Please type your full name.', 'Choose mother, father or guardian.', 'Tick both boxes to agree.']) expect(screen.getByText(words)).toBeTruthy();
  expect(sentTo(backend, '/consent/answer')).toEqual([]);
  await user.type(screen.getByLabelText('Your full name'), 'Ngozi Obi');
  await user.click(screen.getByLabelText('Mother'));
  await user.click(screen.getByLabelText(/18 or older/));
  await user.click(screen.getByLabelText(/I have read the/));
  expect(screen.getByRole('link', { name: 'Privacy page' }).getAttribute('target')).toBe('_blank');
  await tap('I agree');
  await tap2('Copy code');
  expect(await navigator.clipboard.readText()).toBe('VT7K-4MQ2');
  expect(screen.getByRole('button', { name: 'Copied ✓' })).toBeTruthy();
  expect(screen.getByText(/We’ve emailed you a copy/)).toBeTruthy();
  expect(sentTo(backend, '/consent/answer')).toEqual([{ token: 'good', agree: true, parent_name: 'Ngozi Obi', relationship: 'Mother', is_adult_guardian: true, accept_privacy: true, privacy_version: '2027-01-02' }]);
});
const tap2 = async (name) => user.click(await screen.findByRole('button', { name }));

test('a parent can say no, and an old link is explained', async () => {
  const backend = startFakeBackend();
  show('/parent#good');
  await tap2('I do not agree');
  expect(sentTo(backend, '/consent/answer')).toEqual([]); // it asks first
  await tap('Yes, I do not agree');
  await screen.findByText(/We have deleted these details/);
  expect(sentTo(backend, '/consent/answer')).toEqual([{ token: 'good', agree: false }]);
  cleanup();
  show('/parent#old');
  await screen.findByRole('heading', { name: 'This link doesn’t work any more' });
});

function logIn() {
  sessionStorage.setItem('verta_token', 'test-token');
  sessionStorage.setItem('verta_user', JSON.stringify({ id: 1, fullName: 'Ada Okafor', email: 'ada@example.com', level: 'JSS' }));
}

test('the team makes codes, copies them, and sees what needs checking', async () => {
  const backend = startFakeBackend({ team: true });
  logIn();
  show('/team');
  await screen.findByText(/REQUIRE_BIRTH_DATE/);
  expect(screen.getByText('1 of 3 codes used')).toBeTruthy();
  expect(screen.getByText(/3 Jan 2027, 00:30/)).toBeTruthy(); // Nigerian time
  expect(screen.getByText('The parent agreed for Ada')).toBeTruthy();
  expect(screen.getByText(/used the same email/)).toBeTruthy();
  await user.type(screen.getByLabelText('School'), 'Kings College');
  await user.type(screen.getByLabelText('How many codes'), '2');
  await tap('Make codes');
  expect(sentTo(backend, '/team/codes')).toEqual([]); // the box comes first
  await user.click(screen.getByLabelText(/signed form from a parent/));
  await tap('Make codes');
  await tap2('Copy all codes');
  expect(await navigator.clipboard.readText()).toBe('AAAA-2222\nBBBB-3333');
  cleanup();
  startFakeBackend();
  show('/team');
  await screen.findByText('This page is for the Verta team');
});

test('a student deletes their account, and this phone forgets them', async () => {
  const backend = startFakeBackend();
  logIn();
  localStorage.setItem('verta_test_1', JSON.stringify({ answers: { 1: 4 }, savedAt: Date.now() }));
  show('/settings');
  await tap('Delete my account');
  const form = within(screen.getByRole('form', { name: 'Delete my account' }));
  await user.click(form.getByRole('button', { name: 'Delete for good' }));
  expect(form.getByText('Type your password first.')).toBeTruthy();
  await user.type(form.getByLabelText('Your password'), 'nope');
  await user.click(form.getByRole('button', { name: 'Delete for good' }));
  await form.findByText('Your password is not right');
  await user.clear(form.getByLabelText('Your password'));
  await user.type(form.getByLabelText('Your password'), 'password123');
  await user.click(form.getByRole('button', { name: 'Delete for good' }));
  await screen.findByText(/Your account is deleted/);
  await waitFor(() => expect(sessionStorage.getItem('verta_token')).toBeNull());
  expect(localStorage.getItem('verta_test_1')).toBeNull();
  expect(sentTo(backend, '/auth/delete')).toHaveLength(2);
});
