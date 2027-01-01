// Talks to the real Verta backend and reshapes its answers into what the screens expect.
import { ApiError } from './errors.js';

const BASE = (import.meta.env.VITE_API_URL || 'https://verta-backend-96yg.onrender.com') + '/api';
const low = (t) => t?.toLowerCase();                       // "Science" -> "science"
let onSessionEnded = () => {};
export const setSessionEndedHandler = (fn) => { onSessionEnded = fn; };

async function request(path, { method = 'GET', body } = {}) {
  const token = sessionStorage.getItem('verta_token'); // gone when the tab closes
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Could not reach the server', 0);
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) onSessionEnded();
  if (!res.ok) throw new ApiError(data.message || data.error || 'Something went wrong', res.status, data.code, low(data.department));
  return data;
}

const cap = (t) => t && t[0].toUpperCase() + t.slice(1);   // "science" -> "Science"
const session = ({ token, user }) => ({ token, user: { ...user, fullName: user.full_name } });
const orNull = (fallback) => (e) => { if (e.status === 404) return fallback; throw e; };

// True when a junior rated every activity 1, so no department stands out.
// Before the test is taken the scores are null, and that is not the same as 0.
const allZero = (scores) => scores.length > 0 && scores.every((s) => s !== null && s !== undefined && Number(s) === 0);

// Sends the ratings. If tracks are close, keep them so the student's choice can be sent with them.
async function rate(body) {
  const data = await request('/aptitude/submit-ratings', { method: 'POST', body });
  if (!data.tie) { // saved for good, so the answers kept on this device can go
    ['verta_pending', 'verta_answers'].forEach((k) => sessionStorage.removeItem(k));
    return { status: 'done' };
  }
  sessionStorage.setItem('verta_pending', JSON.stringify(body));
  return { status: 'close_call', options: data.tied_tracks.map(low), nothingStoodOut: allZero(Object.values(data.scores)) };
}

export const api = {
  // The free server sleeps when nobody uses it. Calling it early wakes it while the student is still reading.
  wake: () => { fetch(BASE.replace(/\/api$/, '/')).catch(() => {}); },

  signup: (b) => request('/auth/signup', { method: 'POST', body: { full_name: b.fullName, email: b.email, password: b.password, level: b.level, accept_terms: true } }).then(session),
  login: (b) => request('/auth/login', { method: 'POST', body: b }).then(session),

  // The saved account: level, department and whether the test is already finished.
  me: () => request('/auth/me').then(({ user }) => ({
    level: user.level, department: low(user.department), finished: user.assessment_locked,
    reviewer: user.is_reviewer === true, // may open the cut-off review page
  })),
  changeName: (fullName) => request('/auth/me', { method: 'PATCH', body: { full_name: fullName } }).then(({ user }) => user.full_name),
  changePassword: (current, next) => request('/auth/password', { method: 'POST', body: { current_password: current, new_password: next } }),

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
  submit: ({ answers }) => rate({
    ratings: answers.map((a) => ({ item_id: a.questionId, rating: a.rating })),
  }),
  choose: (track) => rate({ ...JSON.parse(sessionStorage.getItem('verta_pending')), chosen_track: cap(track) }),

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

  courses: (track) => request('/courses').then((d) => d.courses
    .map((c) => ({ ...c, track: low(c.primary_track) }))
    .filter((c) => !track || c.track === track)),

  course: async (id) => {
    const [c, u] = await Promise.all([
      request(`/courses/${id}`),
      request(`/courses/${id}/universities`).catch(orNull({ universities: [] })),
    ]);
    return {
      name: c.name, track: low(c.primary_track), description: c.description,
      jambSubjects: c.jamb_combination, oLevel: c.olevel_requirements, salary: c.salary_range,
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
