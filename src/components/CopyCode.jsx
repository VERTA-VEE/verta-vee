import { useCopy } from '../hooks/useCopy.js';
import { Button } from './ui.jsx';

// A parent's code, large and easy to copy. Tapping the code selects all of it, for browsers that block the button.
export default function CopyCode({ code }) {
  const [note, copy] = useCopy();
  return (
    <div className="stack">
      <div className="code-box">{code}</div>
      <Button type="button" onClick={() => copy(code)}>{note === 'Copied' ? 'Copied ✓' : 'Copy code'}</Button>
      <p className="center tiny muted" role="status">{note !== 'Copied' && note}</p>
    </div>
  );
}
