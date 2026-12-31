import { useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';
import { Banner, Button } from '../components/ui.jsx';

const HELLO = { role: 'assistant', text: 'Hi, I’m Olu, an AI helper. I don’t replace your school counselor. Ask me about courses and universities.' };
const IDEAS = ['Which courses need Biology?', 'What can I study with Maths?', 'How do cutoffs work?'];

export default function Olu() {
  const [messages, setMessages] = useState([HELLO]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(null); // the text that failed to send
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, busy]);

  const send = async (t) => {
    const msg = t.trim();
    if (!msg || busy) return;
    const next = failed ? messages : [...messages, { role: 'user', text: msg }];
    setMessages(next);
    setText('');
    setFailed(null);
    setBusy(true);
    try {
      const { reply } = await api.chat(next);
      setMessages([...next, { role: 'assistant', text: reply }]);
    } catch {
      setFailed(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="chat">
      <h1 className="title">Olu <span className="badge">AI helper</span></h1>
      <div className="bubbles" aria-live="polite">
        {messages.map((m, i) => <div key={i} className={`bubble ${m.role === 'user' ? 'me' : ''}`}>{m.text}</div>)}
        {busy && <div className="bubble typing" aria-label="Olu is typing"><i /><i /><i /></div>}
        <div ref={end} />
      </div>
      {failed && (
        <Banner>
          Olu couldn’t reply this time. Please try again.
          <div style={{ marginTop: 10 }}><Button variant="ghost" onClick={() => send(failed)}>Send again</Button></div>
        </Banner>
      )}
      {messages.length === 1 && (
        <div className="pills">{IDEAS.map((i) => <button key={i} className="pill pink" onClick={() => send(i)}>{i}</button>)}</div>
      )}
      <p className="tiny muted">Chats disappear when you leave.</p>
      <form className="composer" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <label htmlFor="olu-input" className="sr">Ask Olu anything</label>
        <input id="olu-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask Olu anything" disabled={busy} />
        <button className="send" aria-label="Send" disabled={busy || !text.trim()}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
      </form>
    </div>
  );
}
