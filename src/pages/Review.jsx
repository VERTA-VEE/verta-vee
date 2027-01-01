import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useFetch } from '../hooks/useFetch.js';
import { BackBar, Banner, Button, Card, ErrorView, LoadingView, StateView } from '../components/ui.jsx';
import { shortDate } from '../utils/courses.js';

// For the review team only. The crawler collects cut-off marks, and nothing it finds reaches students
// until a person has compared it with the school's own page here and approved it.

const TABS = [['pending', 'Waiting'], ['approved', 'Approved'], ['rejected', 'Rejected']];
const LATE_DAYS = 9; // the crawler runs at least once a week, so a longer gap means it has stopped

const markText = (m) => (m.aggregate_cutoff !== null
  ? `${m.aggregate_cutoff} / 100`
  : `UTME ${m.utme_cutoff} / 400${m.post_utme_cutoff !== null ? `, post-UTME ${m.post_utme_cutoff}` : ''}`);
const forWholeSchool = (m) => m.category === 'utme_all';
const needsCourse = (m) => !m.course_university_id && !forWholeSchool(m);

function CrawlerStatus({ runs }) {
  if (!runs.length) return <Banner tone="info">The crawler has not run yet since this page was added.</Banner>;
  const last = Math.max(...runs.map((r) => new Date(r.finished_at).getTime()));
  const late = Date.now() - last > LATE_DAYS * 24 * 60 * 60 * 1000;
  const problems = runs.filter((r) => r.message);
  return (
    <>
      {late && <Banner>The crawler last ran on {shortDate(last)}. It should run every week, so check it on GitHub.</Banner>}
      <Card className="pad">
        <b>Crawler</b>
        <div className="tiny muted">Last ran {shortDate(last)} · {runs.filter((r) => r.ok).length} of {runs.length} pages read</div>
        {problems.map((r) => <div key={r.source} className="tiny review-note"><b>{r.source}:</b> {r.message}</div>)}
      </Card>
    </>
  );
}

// Approves everything a program read from one school's page. It asks first, because students see the marks at once.
function ApproveAll({ school, marks, onDone }) {
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null);
  const ids = marks.filter((m) => m.together && !needsCourse(m)).map((m) => m.id);

  const go = async () => {
    setBusy(true);
    setNote(null);
    try {
      const { approved, left } = await api.review.approveAll(ids);
      setNote([left ? 'info' : 'ok', `${approved.length} approved.${left ? ` ${left} still need you to check them one by one.` : ''}`]);
      onDone(approved);
    } catch (e) {
      setNote(['error', e.status === 0 ? 'Could not reach the server. Please try again.' : e.message]);
    }
    setBusy(false);
    setSure(false);
  };

  return (
    <>
      {note && <Banner tone={note[0] === 'error' ? 'error' : 'info'}>{note[1]}</Banner>}
      {ids.length > 1 && (sure
        ? (
          <Card className="pad stack">
            <b>Approve {ids.length} marks for {school}?</b>
            <p className="tiny muted">Compare at least 10 of them with the school’s page first. Students will see all {ids.length} straight away.</p>
            <div className="row-gap">
              <Button variant="ghost" onClick={() => setSure(false)} disabled={busy}>Cancel</Button>
              <Button onClick={go} loading={busy} loadingText="Approving…">I checked. Approve {ids.length}</Button>
            </div>
          </Card>
        )
        : <Button variant="ghost" onClick={() => setSure(true)}>Approve all {ids.length} for {school}</Button>)}
      {marks.some((m) => !m.together) && <p className="tiny muted">Some marks here were typed out by a person, so check those one by one.</p>}
    </>
  );
}

function Mark({ mark, status, onDone }) {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);
  const [courses, setCourses] = useState(null);
  const [picked, setPicked] = useState('');
  const pick = status === 'pending' && needsCourse(mark);

  const act = async (action) => {
    setBusy(action);
    setError(null);
    try {
      await api.review.decide(mark.id, action, picked ? Number(picked) : undefined);
      onDone(mark.id);
    } catch (e) {
      setError(e.status === 0 ? 'Could not reach the server. Please try again.' : e.message);
      setBusy(null);
    }
  };
  const loadCourses = () => api.review.courses(mark.university_id).then(setCourses).catch(() => setError('Could not load the courses. Please try again.'));

  const title = forWholeSchool(mark) ? 'Every course' : mark.course ?? mark.raw_course;
  return (
    <Card className="pad stack review-mark">
      <div>
        <b>{title}</b>
        <div className="tiny muted">{mark.university} · {mark.session}</div>
        <div className="review-score">{markText(mark)}</div>
        {!forWholeSchool(mark) && <div className="tiny muted">On the school’s page: {mark.raw_course}</div>}
        {forWholeSchool(mark) && <div className="tiny muted">The lowest UTME score this school accepts for any course</div>}
        {status === 'pending' && mark.live_mark !== null && <div className="tiny muted">Students see now: {mark.live_mark}</div>}
        {mark.reviewed_by && <div className="tiny muted">By {mark.reviewed_by}, {shortDate(mark.reviewed_at)}</div>}
      </div>
      <a className="tiny" href={mark.source_url} target="_blank" rel="noopener noreferrer">Check it on the school’s page ↗</a>
      {error && <Banner>{error}</Banner>}
      {pick && (courses
        ? (
          <select aria-label={`Verta course for ${mark.raw_course}`} value={picked} onChange={(e) => setPicked(e.target.value)}>
            <option value="">Pick the Verta course</option>
            {courses.map((c) => <option key={c.course_university_id} value={c.course_university_id}>{c.name}</option>)}
          </select>
        )
        : <Button variant="ghost" onClick={loadCourses}>Match to a course</Button>)}
      {status === 'pending'
        ? (
          <div className="row-gap">
            <Button variant="ghost" onClick={() => act('reject')} disabled={!!busy} loading={busy === 'reject'} loadingText="Saving…">Reject</Button>
            <Button onClick={() => act('approve')} disabled={!!busy || (pick && !picked)} loading={busy === 'approve'} loadingText="Saving…">Approve</Button>
          </div>
        )
        : <Button variant="ghost" onClick={() => act('undo')} loading={!!busy} loadingText="Saving…">{status === 'approved' ? 'Undo and hide from students' : 'Undo'}</Button>}
    </Card>
  );
}

export default function Review() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('pending');
  const { data, loading, error, retry, slow } = useFetch(() => api.review.list(status), [status]);
  const [gone, setGone] = useState([]); // decided on this visit, so they leave the list at once
  const [school, setSchool] = useState('All');
  const [unmatched, setUnmatched] = useState(false);
  useEffect(() => { setGone([]); setSchool('All'); setUnmatched(false); }, [data]);

  if (error?.status === 403) return <StateView icon="lock" title="This page is for the review team" text="Ask the Verta team if you should have access." actionLabel="Back to Home" onAction={() => navigate('/home')} />;
  if (error) return <ErrorView error={error} retry={retry} />;

  const all = (data?.marks ?? []).filter((m) => !gone.includes(m.id));
  // A school stays in the list after its last mark is approved, so the message about it stays too.
  const schools = ['All', ...new Set((data?.marks ?? []).map((m) => m.university))];
  const mine = all.filter((m) => school === 'All' || m.university === school);
  const waiting = status === 'pending';
  const shown = waiting ? mine.filter((m) => needsCourse(m) === unmatched) : mine;
  const without = mine.filter(needsCourse).length;

  return (
    <div className="stack">
      <BackBar title="Settings" to="/settings" />
      <h1 className="title">Check cut-off marks</h1>
      <p className="muted">Open the school’s page, compare the number, then approve it. Students only see marks you approve.</p>
      <div className="seg" role="tablist" aria-label="Marks">
        {TABS.map(([key, label]) => (
          <button key={key} role="tab" aria-selected={status === key} className={status === key ? 'on' : ''} onClick={() => setStatus(key)}>{label}</button>
        ))}
      </div>
      {loading ? <LoadingView slow={slow} /> : (
        <>
          {waiting && <CrawlerStatus runs={data.runs} />}
          {schools.length > 1 && (
            <div className="pills" role="group" aria-label="University">
              {schools.map((s) => <button key={s} className={`pill${school === s ? ' on' : ''}`} aria-pressed={school === s} onClick={() => setSchool(s)}>{s}</button>)}
            </div>
          )}
          {waiting && (without > 0 || unmatched) && (
            <div className="pills" role="group" aria-label="Matching">
              <button className={`pill${unmatched ? '' : ' on'}`} aria-pressed={!unmatched} onClick={() => setUnmatched(false)}>Ready to check ({mine.length - without})</button>
              <button className={`pill${unmatched ? ' on' : ''}`} aria-pressed={unmatched} onClick={() => setUnmatched(true)}>No Verta course yet ({without})</button>
            </div>
          )}
          {waiting && unmatched && <p className="tiny muted">The crawler could not tell which Verta course these are. Match the ones Verta has and leave the rest.</p>}
          {waiting && !unmatched && school !== 'All' && <ApproveAll key={school} school={school} marks={shown} onDone={(ids) => setGone((g) => [...g, ...ids])} />}
          {waiting && !unmatched && school === 'All' && schools.length > 1 && <p className="tiny muted">Pick one school to approve its marks together.</p>}
          <div className="grid">
            {shown.map((m) => <Mark key={m.id} mark={m} status={status} onDone={(id) => setGone((g) => [...g, id])} />)}
          </div>
          {!shown.length && <p className="muted">{waiting ? 'Nothing is waiting here.' : 'Nothing here yet.'}</p>}
        </>
      )}
    </div>
  );
}
