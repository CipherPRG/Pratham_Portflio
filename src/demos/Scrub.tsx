import { useMemo, useState } from 'react';
import { useProgress, useSeen } from '../hooks';

/** Linear regression by gradient descent, with every step kept so it can be scrubbed. */
const N = 60;
const pts = Array.from({ length: 26 }, (_, i) => {
  const x = (i + 0.5) / 26;
  const wobble = Math.sin(i * 12.9898) * 43758.5453;
  return { x, y: 0.22 + 0.55 * x + (wobble - Math.floor(wobble) - 0.5) * 0.24 };
});

function descend(lr: number) {
  let w = -0.9;
  let b = 0.95;
  return Array.from({ length: N + 1 }, () => {
    let gw = 0;
    let gb = 0;
    let loss = 0;
    for (const p of pts) {
      const e = w * p.x + b - p.y;
      loss += e * e;
      gw += 2 * e * p.x;
      gb += 2 * e;
    }
    const s = { w, b, loss: loss / pts.length };
    w -= (lr * gw) / pts.length;
    b -= (lr * gb) / pts.length;
    return s;
  });
}

const RATES = [
  { lr: 0.03, name: 'Too small', note: 'It learns, but it crawls. Sixty steps are not enough.' },
  { lr: 0.45, name: 'About right', note: 'Big moves first, then small corrections.' },
  { lr: 0.815, name: 'Too big', note: 'Every step jumps past the answer, so the error grows.' },
];

export default function Scrub() {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const [rate, setRate] = useState(1);
  const [run, setRun] = useState(1);
  const [held, setHeld] = useState<number | null>(null);
  const p = useProgress(seen ? `${run}` : 0, 3600);
  const steps = useMemo(() => descend(RATES[rate].lr), [rate]);
  const t = held ?? Math.round(p * N);
  const s = steps[t];

  const X = (x: number) => 20 + x * 460;
  const Y = (y: number) => 300 - y * 280;
  const top = Math.max(...steps.map((q) => q.loss));
  const L = (i: number) => `${(20 + (i / N) * 460).toFixed(1)},${(92 - (steps[i].loss / top) * 80).toFixed(1)}`;

  return (
    <div className="demo scrub-demo" ref={ref}>
      <svg viewBox="0 0 500 320" role="img" aria-label={`A line being fitted to points, at step ${t} of ${N}`}>
        <defs>
          <clipPath id="plot"><rect x="0" y="0" width="500" height="320" /></clipPath>
        </defs>
        <g clipPath="url(#plot)">
          {pts.map((q, i) => (
            <line key={i} className="miss" x1={X(q.x)} x2={X(q.x)} y1={Y(q.y)} y2={Y(s.w * q.x + s.b)} />
          ))}
          {pts.map((q, i) => (
            <circle key={i} className="dot" cx={X(q.x)} cy={Y(q.y)} r="5" />
          ))}
          <line className="fit" x1={X(0)} x2={X(1)} y1={Y(s.b)} y2={Y(s.w + s.b)} />
        </g>
      </svg>
      <div className="scrub-panel">
        <svg viewBox="0 0 500 100" aria-hidden="true">
          <polyline className="loss-all" points={steps.map((_, i) => L(i)).join(' ')} />
          <polyline className="loss-now" points={steps.slice(0, t + 1).map((_, i) => L(i)).join(' ')} />
          <circle className="loss-dot" cx={L(t).split(',')[0]} cy={L(t).split(',')[1]} r="6" />
        </svg>
        <label className="scrub">
          <span>Step {t} of {N}</span>
          <span>error {s.loss.toFixed(4)}</span>
          <input
            type="range" min={0} max={N} value={t}
            onChange={(e) => setHeld(Number(e.target.value))}
            aria-label="Scrub through the training steps"
          />
        </label>
        <div className="choices" role="group" aria-label="Learning rate">
          {RATES.map((r, i) => (
            <button
              key={r.name} type="button" aria-pressed={i === rate}
              onClick={() => { setRate(i); setHeld(null); setRun((n) => n + 1); }}
            >
              {r.name}
            </button>
          ))}
        </div>
        <p className="demo-note">{RATES[rate].note}</p>
      </div>
    </div>
  );
}
