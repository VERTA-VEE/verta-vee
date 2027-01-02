import { useEffect, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { api } from '../api/client.js';
import { Banner, Button, ErrorView, LoadingView } from '../components/ui.jsx';
import NotFound from './NotFound.jsx';

const HELLO = { role: 'assistant', text: 'Hi, I’m Olu, an AI helper. Ask me about courses and universities. I can make mistakes, so check anything important with your school.' };
const IDEAS = ['Which courses need Biology?', 'What can I study with Maths?', 'How do cutoffs work?'];
const ENDED = ['OLU_LIMIT', 'OLU_FULL']; // no more messages today

function Chat() {
  const [messages, setMessages] = useState([]); // the student's messages and Olu's answers, without the hello
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [left, setLeft] = useState(null); // known after the first answer
  const end = useRef(null);
  useEffect(() => { if (messages.length) end.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' }); }, [messages, busy]);

  const ask = async (chat) => {
    setMessages(chat);
    setError(null);
    setBusy(true);
    try {
      const answer = await api.chat(chat);
      setMessages([...chat, { role: 'assistant', text: answer.reply }]);
      setLeft(answer.left);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };
  const send = (words) => {
    const message = words.trim();
    if (!message || busy) return;
    setText('');
    ask([...messages, { role: 'user', text: message }]);
  };

  const ended = left === 0 || ENDED.includes(error?.code);
  const closed = busy || ended || !!error; // after an error, "Send again" comes first
  return (
    <div className="chat">
      <h1 className="title">Olu <span className="badge">AI helper</span></h1>
      <div className="bubbles" aria-live="polite">
        {[HELLO, ...messages].map((m, i) => <div key={i} className={`bubble ${m.role === 'user' ? 'me' : ''}`}>{m.text}</div>)}
        {busy && <div className="bubble typing" role="status" aria-label="Olu is typing"><i /><i /><i /></div>}
        <div ref={end} />
      </div>
      {error && (
        <Banner>
          {ENDED.includes(error.code) ? `${error.message}.` : 'Olu couldn’t answer this time. This didn’t use up a message.'}
          {!ENDED.includes(error.code) && <div style={{ marginTop: 10 }}><Button variant="ghost" onClick={() => ask(messages)}>Send again</Button></div>}
        </Banner>
      )}
      {left === 0 && <Banner tone="info">That was your last message for today. Come back tomorrow for more.</Banner>}
      {messages.length === 0 && (
        <div className="pills">{IDEAS.map((i) => <button key={i} type="button" className="pill pink" onClick={() => send(i)}>{i}</button>)}</div>
      )}
      <p className="tiny muted">
        {left === null ? 'You can send 5 messages a day.' : left > 0 && `${left} ${left === 1 ? 'message' : 'messages'} left today.`} Your messages go to Anthropic, an AI company, so don’t type private details. Chats disappear when you leave. <Link to="/privacy">Privacy</Link>
      </p>
      <form className="composer" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <label htmlFor="olu-input" className="sr">Ask Olu a question</label>
        <input id="olu-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask Olu a question" maxLength={500} autoComplete="off" disabled={closed} />
        <button className="send" aria-label="Send" disabled={closed || !text.trim()}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
      </form>
    </div>
  );
}

// While Olu is switched off, this address looks like any other page that does not exist.
export default function Olu() {
  const { data: me, loading, error, retry, slow } = useOutletContext();
  if (loading) return <LoadingView slow={slow} />;
  if (error) return <ErrorView error={error} retry={retry} />;
  return me?.olu ? <Chat /> : <NotFound />;
}
