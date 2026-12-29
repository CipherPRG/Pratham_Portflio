import { useEffect, useRef, useState } from 'react';
import { prefersStill } from '../hooks';

/** Five real captures of the MLingo neural network lab, from the first step to the last. */
const STEPS: [number, string][] = [[1, '0.7198'], [11, '0.5158'], [21, '0.3864'], [36, '0.2598'], [81, '0.1097']];

export default function Training() {
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Plays through once when it is first seen, then leaves the reader in control.
  useEffect(() => {
    if (prefersStill()) { setAt(STEPS.length - 1); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setPlaying(true); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    if (at === STEPS.length - 1) { setPlaying(false); return; }
    const t = setTimeout(() => setAt(at + 1), 1100);
    return () => clearTimeout(t);
  }, [playing, at]);

  return (
    <div className="training" ref={ref}>
      <div className="frames">
        {STEPS.map(([step, loss], i) => (
          <img
            key={step} src={`/media/mlingo-${i}.webp`} width={1447} height={830}
            className={i <= at ? 'on' : ''} aria-hidden={i !== at}
            alt={`MLingo neural network lab at step ${step} of 81, loss ${loss}`}
          />
        ))}
      </div>
      <div className="steps" role="group" aria-label="Training step">
        {STEPS.map(([step], i) => (
          <button key={step} type="button" aria-pressed={i === at} onClick={() => { setPlaying(false); setAt(i); }}>
            Step {step}
          </button>
        ))}
      </div>
    </div>
  );
}
