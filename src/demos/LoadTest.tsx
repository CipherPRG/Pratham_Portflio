import { useEffect, useState } from 'react';
import { useProgress, useSeen } from '../hooks';

/** Measurements copied from the laptop_full recording in the OnboardIQ repository. */
const ATTEMPTS = [
  {
    object: 'ssCpuRawIdle', ok: false,
    base: [[6, 998.17], [9, 1995.34], [15, 997.34]],
    load: [[24, 2.66], [30.1, 1.33], [36.1, 0.83], [39.1, 2.99], [45.1, 1.16]],
    says: 'The model said this counter would rise under load.',
    verdict: 'It fell from 1,197 to 1.5 a second. Rejected, and the numbers go back to the model.',
  },
  {
    object: 'ssCpuRawUser', ok: true,
    base: [[3, 0.33], [9, 0.33], [15, 0.17]],
    load: [[24, 1990.04], [30.1, 993.37], [33.1, 1989.04], [39.1, 992.05], [45.1, 992.7]],
    says: 'The model read the manual again and picked a different counter.',
    verdict: 'It rose from 0.3 to 1,242 a second, as predicted. Proven on the device.',
  },
];

export default function LoadTest() {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const [n, setN] = useState(0);
  const [run, setRun] = useState(1);
  const [auto, setAuto] = useState(true);
  const p = useProgress(seen ? `${n}-${run}` : 0, 4200);
  const a = ATTEMPTS[n];
  const now = Math.min(46, p * 52);
  const done = p > 0.9;

  // Play straight on to the second attempt the first time round.
  useEffect(() => {
    if (!auto || p < 1 || n === 1) return;
    const t = setTimeout(() => setN(1), 2600);
    return () => clearTimeout(t);
  }, [auto, p, n]);

  const X = (s: number) => 16 + (s / 47) * 568;
  const Y = (v: number) => 262 - (v / 2100) * 226;
  return (
    <div className="demo load-demo" ref={ref}>
      <div className="choices" role="group" aria-label="Attempt">
        {ATTEMPTS.map((q, i) => (
          <button key={q.object} type="button" aria-pressed={i === n}
            onClick={() => { setAuto(false); setN(i); setRun((r) => r + 1); }}>
            {i ? 'Second pick' : 'First pick'}
          </button>
        ))}
      </div>
      <p className="load-object">{a.object}</p>
      <p className="demo-note">{a.says}</p>
      <svg viewBox="0 0 600 290" role="img" aria-label={`${a.object}: ${a.verdict}`}>
        <rect className="load-zone" x={X(18)} y="16" width={now > 18 ? X(now) - X(18) : 0} height="246" />
        <line className="axis" x1="16" x2="584" y1="262" y2="262" />
        {[...a.base, ...a.load].map(([s, v]) => {
          const on = now >= s;
          return (
            <g key={s} className={on ? 'bar on' : 'bar'}>
              <rect x={X(s) - 11} y={Y(v)} width="22" height={Math.max(3, 262 - Y(v))} />
            </g>
          );
        })}
        <text x={X(1)} y="284">at rest</text>
        <text x={X(18)} y="284" opacity={now > 18 ? 1 : 0}>every core busy</text>
      </svg>
      <p className={`verdict ${a.ok ? 'good' : 'bad'} ${done ? 'on' : ''}`}>{a.verdict}</p>
    </div>
  );
}
