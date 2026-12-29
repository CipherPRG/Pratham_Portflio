import { useMemo, useState } from 'react';
import { clean, similarity, skeleton } from './names';

const BOOK = [
  'Mysuru Silk House Pvt Ltd',
  'Mysuru Milk House Pvt Ltd',
  'Chamundi Coffee Works LLP',
  'Chamundi Coffee Roasters',
  'Kaveri Steel and Tubes Ltd',
  'Lakshmi Printers and Co',
];
const TRY = ['MYSORE SILK HOUSE PRIVATE LIMITED', 'ಮೈಸೂರು ಸಿಲ್ಕ್ ಹೌಸ್', 'Chamundy Cofee Wrks', 'Laxmi Printers', 'Chamundi Coffee'];

export default function Match() {
  const [text, setText] = useState(TRY[0]);
  const { core, rows, best } = useMemo(() => {
    const core = clean(text);
    const rows = BOOK.map((name) => ({ name, score: similarity(core, clean(name)) }));
    const [a, b] = [...rows].sort((p, q) => q.score - p.score);
    // Same rule as the real decoder: clear the bar, and beat the runner-up by a margin.
    const best = a.score > 0.62 && a.score - b.score > 0.08 ? a.name : null;
    return { core, rows, best };
  }, [text]);

  return (
    <div className="demo match-demo">
      <label className="match-input">
        <span>Type a messy business name</span>
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={44} spellCheck={false} autoComplete="off" />
      </label>
      <div className="choices tries" role="group" aria-label="Examples">
        {TRY.map((t) => (
          <button key={t} type="button" aria-pressed={t === text} onClick={() => setText(t)}>{t}</button>
        ))}
      </div>
      <dl className="match-steps">
        <div><dt>Cleaned</dt><dd>{core.join(' ') || 'nothing left'}</dd></div>
        <div><dt>Sounds like</dt><dd>{core.map(skeleton).join(' ') || 'nothing left'}</dd></div>
      </dl>
      <ul className="match-rows">
        {rows.map((r) => (
          <li key={r.name} className={r.name === best ? 'hit' : ''}>
            <span>{r.name}</span>
            <b>{Math.round(r.score * 100)}</b>
            <i style={{ transform: `scaleX(${r.score})` }} />
          </li>
        ))}
      </ul>
      <p className="demo-note" aria-live="polite">
        {best ? `Same business as ${best}.` : 'No match: nothing is close enough, or two names are too close to call.'}
      </p>
    </div>
  );
}
