import { useState } from 'react';
import { BackBar, Banner, Button, Card } from '../components/ui.jsx';

const PERKS = ['Unlimited chats with Olu', 'Soft Skills Hub', 'Tech roadmaps and streaks'];
const PLANS = [{ key: 'month', price: '₦500', label: 'per month' }, { key: 'term', price: '₦1,200', label: 'per term' }];

// Scholar and payment are designed but switched off: everything here shows "Coming soon".
export default function Scholar() {
  const [plan, setPlan] = useState('month');
  const chosen = PLANS.find((p) => p.key === plan);
  return (
    <div className="stack">
      <BackBar title="Go Scholar" />
      <Banner tone="info">Scholar is coming soon. Payments will open when it launches.</Banner>
      <h1 className="title">Get more from Verta</h1>
      <div className="plan-pick">
        {PLANS.map((p) => (
          <button key={p.key} aria-pressed={plan === p.key} className={`option${plan === p.key ? ' on' : ''}`} onClick={() => setPlan(p.key)}>
            <b>{p.price}</b><small>{p.label}</small>
          </button>
        ))}
      </div>
      <Card className="pad stack">
        {PERKS.map((p) => <div key={p} className="tick-row"><span className="tick-dot" aria-hidden="true">✓</span>{p}</div>)}
      </Card>
      <p className="tiny muted">Free students get 3 Olu messages a day.</p>
      <h2>Payment</h2>
      <div className="pay-card" aria-hidden="true"><b>Verta Scholar</b><span>0000 0000 0000 0000</span></div>
      <div className="field"><label htmlFor="cn">Card number</label><input id="cn" disabled placeholder="0000 0000 0000 0000" /></div>
      <div className="row-gap">
        <div className="field" style={{ flex: 1 }}><label htmlFor="ce">Expiry</label><input id="ce" disabled placeholder="MM/YY" /></div>
        <div className="field" style={{ flex: 1 }}><label htmlFor="cc">CVC</label><input id="cc" disabled placeholder="000" /></div>
      </div>
      <Button disabled>Coming soon · {chosen.price}</Button>
    </div>
  );
}
