import { useId, useState } from 'react';
import { SCORE_WORDS as W, ageNote, usesOnlyJamb } from '../content/scores.js';
import { shortDate } from '../utils/courses.js';

// The button above the university list. It opens a short explanation of the two scores.
export function ScoreHelp() {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" className="score-help" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span className="score-q" aria-hidden="true">?</span>{W.button}<span className="score-arrow" aria-hidden="true">{open ? '▴' : '▾'}</span>
      </button>
      <div id={id} className="card pad score-text" hidden={!open}>
        <p>{W.intro}</p>
        <ol>{W.steps.map(([title, text]) => <li key={title}><b>{title}</b> {text}</li>)}</ol>
        <p>{W.ending}</p>
      </div>
    </div>
  );
}

function Score({ label, value, outOf, session, updated, url, everyCourse, missing }) {
  const old = ageNote(session);
  return (
    <div className="score">
      <div className="row-between"><span className="tiny muted">{label}</span>{value != null && <span className="score-num"><b>{value}</b> / {outOf}</span>}</div>
      {value == null ? <div className="tiny muted">{missing}</div> : (
        <>
          {old && <div className="tiny score-old">{old}</div>}
          {everyCourse && <div className="tiny muted">{W.everyCourse}</div>}
          <div className="tiny muted">{[!old && session, shortDate(updated) && `Last updated ${shortDate(updated)}`].filter(Boolean).join(' · ')}</div>
          {url && <a className="tiny" href={url} target="_blank" rel="noopener noreferrer">{W.link}<span className="sr"> ({label}, opens in a new tab)</span><span aria-hidden="true"> ↗</span></a>}
        </>
      )}
    </div>
  );
}

// Both scores for one university, always in the same order. A missing one says why, and is never guessed.
export function UniversityScores({ uni }) {
  return (
    <div className="scores">
      <Score label={W.jamb} value={uni.utme} outOf={400} session={uni.utmeSession} updated={uni.utmeUpdated} url={uni.utmeUrl}
        everyCourse={uni.utmeGeneral} missing={W[uni.utmeMissing] ?? W.others} />
      <Score label={W.total} value={uni.verified ? uni.score : null} outOf={100} session={uni.session} updated={uni.updated} url={uni.scoreUrl}
        missing={usesOnlyJamb(uni.name) ? W.jambOnly : W[uni.scoreMissing] ?? W.others} />
    </div>
  );
}
