import { HELP_EMAIL } from '../config/settings.js';
import { useCopy } from '../hooks/useCopy.js';

// The link opens the mail app. Copy is for phones and laptops that do not have one set up.
export default function HelpEmail() {
  const [note, copy] = useCopy();
  return (
    <span className="help-email">
      <a href={`mailto:${HELP_EMAIL}`}>{HELP_EMAIL}</a>
      <button type="button" className="copy" aria-label="Copy the help email" onClick={() => copy(HELP_EMAIL)}>Copy</button>
      <span role="status">{note}</span>
    </span>
  );
}
