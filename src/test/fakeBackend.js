// A tiny pretend backend for the tests. It answers fetch() the way the real API does,
// so the tests check the screens and client.js together, without the internet.
const COURSES = [
  { id: 1, name: 'Medicine & Surgery', primary_track: 'Science', description: 'Training to be a doctor.', industry_verticals: 'Healthcare, Research' },
  { id: 2, name: 'Law', primary_track: 'Arts' },
  { id: 3, name: 'Philosophy', primary_track: 'Arts' },
];
const GROUPS = ['Law and society', 'Languages', 'Media', 'History'].map((name, i) => ({
  id: i + 1, name, score: 90 - i * 10.4, rank: i + 1, courses: [{ id: i === 3 ? 3 : 2, name: i === 3 ? 'Philosophy' : 'Law' }],
}));
const TEAM_LIST = [{ id: 7, source: 'parent', student_first_name: 'Ada', parent_name: 'Ngozi Obi', parent_relationship: 'Mother', parent_email: 'ada@example.com',
  privacy_version: '2027-01-01', created_at: '2027-01-02T23:30:00Z', used_at: '2027-01-03T10:00:00Z', student_name: 'Ife Obi', student_email: 'ada@example.com', same_email: true }];
const items = (from, n) => Array.from({ length: n }, (_, i) => ({ id: from + i, item_text: `Activity ${from + i}` }));

export function startFakeBackend({ login = 401, tie = false, nothing = false, forgot = [200, {}], ask = [201, { message: 'Email sent' }], emailed = true, team = false, olu = false, chat = [200, { reply: 'Law needs Literature.', left: 4 }] } = {}) {
  const account = { level: null, department: null, assessment_locked: false, olu };
  const calls = []; // every request, so a test can check what was sent
  let result = null;

  const answer = (method, path, body) => {
    if (path === '/auth/signup') {
      account.level = body.level;
      return [201, { token: 'test-token', user: { id: 1, full_name: body.full_name, email: body.email, level: body.level } }];
    }
    if (path === '/chat') return chat;
    if (path === '/consent/ask') return ask;
    if (path === '/consent/check') return body.code === 'GOOD-CODE' ? [200, { first_name: 'Ada' }] : [400, { code: 'BAD_CODE', message: 'Not right' }];
    if (path === '/consent/open') return body.token === 'good' ? [200, { state: 'waiting', first_name: 'Ada' }] : [400, { code: 'LINK_ENDED', message: 'Ended' }];
    if (path === '/consent/answer') return [200, body.agree ? { state: 'agreed', first_name: 'Ada', code: 'VT7K-4MQ2', emailed } : { state: 'refused' }];
    if (path === '/auth/delete') return body.password === 'password123' ? [200, { message: 'Deleted' }] : [400, { code: 'WRONG_PASSWORD', message: 'Your password is not right' }];
    if (path.startsWith('/team/consents?')) return team ? [200, { schools: [{ name: 'Queens College', codes: 3, used: 1 }], waiting: 1, limit: 200, old_sign_up_open: true, consents: TEAM_LIST }] : [403, { code: 'NOT_ON_TEAM', message: 'No' }];
    if (path === '/team/codes') return [201, { school: body.school, codes: ['AAAA-2222', 'BBBB-3333'] }];
    if (path === '/auth/login') return [login, { message: 'From the server', token: 'test-token', user: { id: 1, full_name: 'Ada Okafor', level: 'JSS' } }];
    if (path === '/auth/forgot') return forgot;
    if (path === '/auth/reset') return body.token === 'good' ? [200, { message: 'Password changed' }] : [400, { code: 'LINK_ENDED', message: 'Ended' }];
    if (path === '/auth/me' && method === 'PATCH') return [200, { user: { id: 1, full_name: body.full_name } }];
    if (path === '/auth/password') {
      return body.current_password === 'password123' ? [200, { message: 'Password changed', token: 'new-token' }]
        : [400, { code: 'WRONG_PASSWORD', message: 'Your current password is not right' }];
    }
    if (path === '/auth/me') return [200, { user: account }];
    if (path === '/aptitude/department') { account.department = body.department; return [200, { department: body.department }]; }
    if (path === '/aptitude/items') {
      if (account.level === 'SSS' && !account.department) return [409, { code: 'DEPARTMENT_NEEDED', error: 'Choose your department first' }];
      // Arts is ready. Science is not, so its seniors wait.
      if (account.department === 'Science') return [409, { code: 'DEPARTMENT_NOT_READY', department: 'Science', error: 'Not ready' }];
      if (account.department === 'Arts') return [200, { test: 'groups', sections: [{ track: 'Arts', items: items(100, 4) }] }];
      return [200, { test: 'tracks', sections: ['Science', 'Commercial', 'Arts'].map((track, i) => ({ track, items: items(1 + i * 2, 2) })) }];
    }
    if (path === '/aptitude/submit-ratings') {
      if (nothing && !body.chosen_track) return [200, { tie: true, tied_tracks: ['Science', 'Commercial', 'Arts'], scores: { Science: 0, Commercial: 0, Arts: 0 } }];
      if (tie && !body.chosen_track) return [200, { tie: true, tied_tracks: ['Science', 'Arts'], scores: {} }];
      account.assessment_locked = true;
      result = account.department === 'Arts'
        ? { test: 'groups', department: 'Arts', groups: GROUPS, recommended_track: 'Arts', matches_department: true, scores: {} }
        : { test: 'tracks', recommended_track: 'Science', scores: { Science: 80, Commercial: 30, Arts: 20 }, department: null, matches_department: null };
      if (nothing) result = { ...result, recommended_track: body.chosen_track, scores: { Science: 0, Commercial: 0, Arts: 0 } };
      if (result.test === 'tracks') {
        Object.assign(account, { recommended_track: result.recommended_track, science_score: result.scores.Science.toFixed(2),
          commercial_score: result.scores.Commercial.toFixed(2), arts_score: result.scores.Arts.toFixed(2) }); // text, like the real one
      }
      return [200, { tie: false, ...result }];
    }
    if (path === '/aptitude/result') return result ? [200, result] : [404, { error: 'Not taken yet' }];
    if (path === '/courses') return [200, { courses: COURSES }];
    if (path === '/courses/1') return [200, COURSES[0]];
    if (path === '/courses/2') return [200, { ...COURSES[1], salary_range: '₦2M - ₦30M / year', salary_source: 'Test source, 2026' }];
    if (path === '/courses/3') return [200, { ...COURSES[2], salary_range: '₦1M - ₦9M / year' }];
    if (path === '/courses/2/universities') return [200, { universities: [
      { name: 'University of Lagos (UNILAG)', state: 'Lagos', type: 'Federal', localized_course_name: 'Common and Islamic Law',
        aggregate_cutoff: 75, cutoff_session: '2026/2027', cutoff_status: 'approved', cutoff_updated_at: '2026-11-25T23:30:00.000Z' },
      { name: 'A University We Have Not Checked', state: 'Oyo', type: 'Private', localized_course_name: 'LAW',
        aggregate_cutoff: 60, cutoff_session: '2026/2027', cutoff_status: 'pending', cutoff_updated_at: '2026-12-01T10:00:00.000Z' },
    ] }];
    return [404, { error: `No fake answer for ${method} ${path}` }];
  };

  globalThis.fetch = async (url, { method = 'GET', body } = {}) => {
    const path = url.split('/api')[1] ?? '/'; // '/' is the wake up call
    const sent = body ? JSON.parse(body) : undefined;
    calls.push({ method, path, body: sent });
    const [status, data] = answer(method, path, sent);
    return { ok: status < 400, status, json: async () => data };
  };
  return { calls };
}
