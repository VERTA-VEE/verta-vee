import { useInstall } from '../hooks/useInstall.js';
import { Button, Card } from './ui.jsx';

const icon = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

// "Add Verta to your phone", on Home. Shows nothing if this phone can't add it or already has.
export default function InstallCard() {
  const { way, install, close } = useInstall();
  if (!way) return null;
  return (
    <Card className="pad stack install">
      <button type="button" className="install-close" aria-label="Close" onClick={close}>
        <svg width="18" height="18" {...icon}><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
      <div className="install-top">
        <img src="/favicon.svg" alt="" width="52" height="52" />
        <div>
          <h2>Add Verta to your phone</h2>
          <p className="muted">Open it from your home screen, like an app.</p>
        </div>
      </div>
      {way === 'button' ? <Button onClick={install}>Add Verta</Button> : (
        <ol className="install-steps">
          <li>Tap <b>Share</b><svg width="19" height="19" {...icon}><path d="M12 15V3M8 6.5 12 3l4 3.5M8 10H5.5v11h13V10H16" /></svg>
            <small>Can’t see it? Open the browser menu first (three dots or three lines).</small></li>
          <li>Tap <b>Add to Home Screen</b><small>Can’t see it? Tap View More.</small></li>
          <li>Tap <b>Add</b></li>
        </ol>
      )}
    </Card>
  );
}
