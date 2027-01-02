// Talks to the real Verta backend and reshapes its answers into what the screens expect.
import { ApiError } from './errors.js';
import { PRIVACY_VERSION } from '../config/settings.js';

const BASE = (import.meta.env.VITE_API_URL || 'https://verta-backend-96yg.onrender.com') + '/api';
const low = (t) => t?.toLowerCase();                       // "Science" -> "science"
let onSessionEnded = () => {};
export const setSessionEndedHandler = (fn) => { onSessionEnded = fn; };

// A sleeping server needs up to a minute to wake. After this long, stop waiting and let the student try again.
const LIMIT = 75 * 1000;

// Keeps an answer in memory for a few minutes, so moving between pages does not ask for it again.
const kept = new Map();
export const forget = () => kept.clear();
function remember(key, minutes, load) {
  const old = kept.get(key);
  if (old && Date.now() < old.until) return old.answer;
  const entry = { answer: load(), until: Date.now() + minutes * 60 * 1000 };
  kept.set(key, entry);
  entry.answer.catch(() => { if (kept.get(key) === entry) kept.delete(key); }); // a failure is never kept
  return entry.answer;
}

async function request(path, { method = 'GET', body } = {}) {
  const token = sessionStorage.getItem('verta_token'); // gone when the tab closes
  let res;
  let data;
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), LIMIT);
  try {
    res = await fetch(BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: stop.signal,
    });
    // An answer that is not JSON counts as empty. One that is cut off half way is a failed request.
    data = await res.json().catch((e) => { if (e.name === 'SyntaxError') return {}; throw e; });
  } catch {
    throw new ApiError('Could not reach the server', 0, stop.signal.aborted ? 'TOO_SLOW' : undefined);
  } finally {
    clearTimeout(timer);
    if (method !== 'GET') kept.delete('me'); // it may have changed the account
  }
  // 401 means this login has ended, except on Log in, where it means a wrong password.
  // A page can have several requests running, so only the first 401 for a login counts.
  const stillCurrent = token && sessionStorage.getItem('verta_token') === token;
  if (res.status === 401 && stillCurrent && path !== '/auth/login') onSessionEnded();
  if (!res.ok) throw new ApiError(data.message || data.error || 'Something went wrong', res.status, data.code, low(data.department));
  return data;
}

const cap = (t) => t && t[0].toUpperCase() + t.slice(1);   // "science" -> "Science"
const session = ({ token, user }) => ({ token, user: { ...user, fullName: user.full_name } });
const orNull = (fallback) => (e) => { if (e.status === 404) return fallback; throw e; };

// True when a junior rated every activity 1, so no department stands out.
// Before the test is taken the scores are null, and that is not the same as 0.
const allZero = (scores) => scores.length > 0 && scores.every((s) => s !== null && s !== undefined && Number(s) === 0);

// Sends every rating, { questionId: 1 to 5 }. If tracks are close, nothing is saved yet: send the
// same answers again with the track the student chose.
async function submit(answers, track) {
  const body = { ratings: Object.entries(answers).map(([id, rating]) => ({ item_id: Number(id), rating })) };
  if (track) body.chosen_track = cap(track);
  const data = await request('/aptitude/submit-ratings', { method: 'POST', body });
  if (!data.tie) return { status: 'done' };
  return { status: 'close_call', options: data.tied_tracks.map(low), nothingStoodOut: allZero(Object.values(data.scores)) };
}

export const api = {
  // The free server sleeps when nobody uses it. Calling it early wakes it while the student is still reading.
  wake: () => { fetch(BASE.replace(/\/api$/, '/')).catch(() => {}); },

  signup: (b) => request('/auth/signup', { method: 'POST', body: { full_name: b.fullName, email: b.email, password: b.password, level: b.level, accept_terms: true,
    date_of_birth: b.born, privacy_version: PRIVACY_VERSION, consent_code: b.code } }).then(session),
  login: (b) => request('/auth/login', { method: 'POST', body: b }).then(session),

  // A forgotten password. The first emails a link, the second saves the new password using that link.
  forgotPassword: (email) => request('/auth/forgot', { method: 'POST', body: { email } }),
  resetPassword: (token, next) => request('/auth/reset', { method: 'POST', body: { token, new_password: next } }),

  // The saved account: level, department and whether the test is already finished. Kept for a minute.
  // The test asks for a fresh one, because it can only be taken once.
  me: (fresh) => {
    if (fresh === true) kept.delete('me');
    return remember('me', 1, () => request('/auth/me')).then(({ user }) => ({
      level: user.level, department: low(user.department), finished: user.assessment_locked,
      reviewer: user.is_reviewer === true, // may open the cut-off review page
      team: user.is_team === true, // may open the parent permission page
      olu: user.olu === true, // false until the team switches Olu on
    }));
  },
  changeName: (fullName) => request('/auth/me', { method: 'PATCH', body: { full_name: fullName } }).then(({ user }) => user.full_name),
  // Every older login ends. The answer has the new token that keeps this phone logged in.
  changePassword: (current, next) => request('/auth/password', { method: 'POST', body: { current_password: current, new_password: next } }),

  // Olu. Takes the whole chat, { role, text }, because Verta does not save it. The last one is the new message.
  chat: (messages) => request('/chat', { method: 'POST', body: { message: messages.at(-1).text, history: messages.slice(0, -1) } }),

  // Deletes everything saved about this student, for good.
  deleteAccount: (password) => request('/auth/delete', { method: 'POST', body: { password } }),

  // A parent or guardian agreeing. The student uses ask and check, and the parent's private link uses open and answer.
  consent: {
    ask: (firstName, parentEmail) => request('/consent/ask', { method: 'POST', body: { first_name: firstName, parent_email: parentEmail } }),
    check: (code) => request('/consent/check', { method: 'POST', body: { code } }),
    open: (token) => request('/consent/open', { method: 'POST', body: { token } }),
    refuse: (token) => request('/consent/answer', { method: 'POST', body: { token, agree: false } }),
    agree: (token, b) => request('/consent/answer', { method: 'POST', body: {
      token, agree: true, parent_name: b.name, relationship: b.relationship, is_adult_guardian: b.adult, accept_privacy: b.privacy, privacy_version: PRIVACY_VERSION } }),
  },

  // The parent permission page. The backend refuses anyone who is not on the team.
  team: {
    list: (q) => request(`/team/consents?q=${encodeURIComponent(q)}`),
    makeCodes: (school, count) => request('/team/codes', { method: 'POST', body: { school, count, forms_signed: true } }),
    cancelCodes: (school) => request('/team/codes/cancel', { method: 'POST', body: { school } }),
    withdraw: (id) => request(`/team/consents/${id}`, { method: 'DELETE' }),
  },

  // Seniors only. Saves the department, which decides which questions come next.
  setDepartment: (department) => request('/aptitude/department', { method: 'POST', body: { department: cap(department) } }),

  // The backend picks the questions from the account, so nothing is sent here.
  questions: async () => {
    const data = await request('/aptitude/items');
    // Mix the tracks (one from each in turn) so students cannot see which is which.
    const groups = data.sections.map((s) => s.items);
    const questions = [];
    for (let i = 0; groups.some((g) => g[i]); i += 1) {
      groups.forEach((g) => g[i] && questions.push({ id: g[i].id, text: g[i].item_text }));
    }
    return { sections: [{ name: 'What you enjoy', questions }] };
  },
  submit,

  // Two kinds of result. "groups" is the new senior test: course groups already in order.
  // "tracks" is for juniors.
  result: () => request('/aptitude/result').then((r) => (r.test === 'groups' ? {
    test: 'groups',
    track: low(r.department), // Home opens on this tab
    department: low(r.department),
    groups: r.groups.map((g) => ({ ...g, score: Math.round(g.score) })),
  } : {
    test: 'tracks',
    track: low(r.recommended_track),
    nothingStoodOut: allZero(Object.values(r.scores)) && !r.department, // juniors only
    scores: Object.fromEntries(Object.entries(r.scores).map(([k, v]) => [low(k), Math.round(v)])),
    department: low(r.department),
    matchesDepartment: r.matches_department,
  }), orNull(null)),

  // The cut-off review page. The backend refuses anyone who is not a reviewer.
  review: {
    list: (status) => request(`/review/cutoffs?status=${status}`),
    courses: (universityId) => request(`/review/universities/${universityId}/courses`).then((d) => d.courses),
    approveAll: (ids) => request('/review/approve-all', { method: 'POST', body: { ids } }),
    decide: (id, action, courseUniversityId) => request(`/review/cutoffs/${id}/${action}`, {
      method: 'POST', body: courseUniversityId ? { course_university_id: courseUniversityId } : undefined,
    }),
  },

  // Kept for 10 minutes. Course names and words rarely change.
  courses: (track) => remember('courses', 10, () => request('/courses')).then((d) => d.courses
    .map((c) => ({ ...c, track: low(c.primary_track) }))
    .filter((c) => !track || c.track === track)),

  course: async (id) => {
    const [c, u] = await Promise.all([
      request(`/courses/${id}`),
      request(`/courses/${id}/universities`).catch(orNull({ universities: [] })),
    ]);
    return {
      name: c.name, track: low(c.primary_track), description: c.description,
      jambSubjects: c.jamb_combination, oLevel: c.olevel_requirements,
      industries: c.industry_verticals,
      salary: c.salary_range, salarySource: c.salary_source,
      universities: u.universities.map((x) => ({
        name: x.name, state: x.state, type: x.type, session: x.cutoff_session,
        // Only numbers we approved are shown as verified.
        verified: x.cutoff_status === 'approved' && x.aggregate_cutoff !== null,
        score: x.aggregate_cutoff, updated: x.cutoff_updated_at,
        // JAMB marks. The backend only sends ones we approved.
        utme: x.utme_cutoff, postUtme: x.post_utme_cutoff, utmeSession: x.utme_session,
        utmeUpdated: x.utme_updated_at, utmeGeneral: x.utme_is_general,
        utmeUrl: x.utme_source_url, scoreUrl: x.cutoff_source_url, // the official pages
        utmeMissing: x.utme_missing, scoreMissing: x.aggregate_missing, // why there is no score
        courseName: x.localized_course_name, // what this university calls the course
      })),
    };
  },
};
