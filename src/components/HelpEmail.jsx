import { useState } from 'react';
import { HELP_EMAIL } from '../config/settings.js';

// The link opens the mail app. Copy is for phones and laptops that do not have one set up.
export default function HelpEmail() {
  const [note, setNote] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(HELP_EMAIL);
      setNote('Copied');
    } catch { // some browsers inside other apps do not allow copying
      setNote('Press and hold the email to copy it');
    }
  };
  return (
    <span className="help-email">
      <a href={`mailto:${HELP_EMAIL}`}>{HELP_EMAIL}</a>
      <button type="button" className="copy" aria-label="Copy the help email" onClick={copy}>Copy</button>
      <span role="status">{note}</span>
    </span>
  );
}
