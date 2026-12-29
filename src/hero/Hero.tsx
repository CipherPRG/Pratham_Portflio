import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { prefersStill } from '../hooks';
import { FieldView } from './field';
import { wordTarget } from './target';
import type { Frame, Job } from './trainer.worker';

const KANNADA = 'ಪ್ರಥಮ್';

export default function Hero() {
  const wrap = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const worker = useRef<Worker>(null);
  const job = useRef(0);
  const frames = useRef<Frame[]>([]);
  const pos = useRef(0); // playhead, in saved frames
  const following = useRef(true); // playhead follows training until someone scrubs
  const wake = useRef<() => void>(() => undefined);

  const [word, setWord] = useState('Pratham');
  const [draft, setDraft] = useState('');
  const [fallback, setFallback] = useState(false);
  const [view, setView] = useState({ at: 0, count: 1, step: 0, total: 520, loss: 1, parameters: 0, done: false });

  const train = useCallback(async (text: string) => {
    const el = canvas.current;
    if (!el || !worker.current) return;
    const id = ++job.current;
    const aspect = el.clientWidth / el.clientHeight;
    const { target, tw, th } = await wordTarget(text, aspect);
    if (id !== job.current) return;
    frames.current = [];
    pos.current = 0;
    following.current = true;
    const msg: Job = { id, target, tw, th, aspect };
    worker.current.postMessage(msg, [target.buffer]);
  }, []);

  useEffect(() => {
    const el = canvas.current!;
    let gl: FieldView;
    try {
      gl = new FieldView(el);
    } catch {
      setFallback(true);
      return;
    }
    const still = prefersStill();
    const w = new Worker(new URL('./trainer.worker.ts', import.meta.url), { type: 'module' });
    worker.current = w;
    w.onmessage = (e: MessageEvent<Frame>) => {
      if (e.data.id !== job.current) return;
      frames.current.push(e.data);
      wake.current();
    };

    const mouse = { x: 0.5, y: 0.4, s: 0, on: false };
    let raf = 0;
    let last = 0;
    let shown = '';
    const tick = (t: number) => {
      raf = 0;
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      const fs = frames.current;
      const box = wrap.current!.getBoundingClientRect();
      if (box.bottom < 0 || !fs.length) return;

      const end = fs.length - 1;
      let moving = false;
      if (following.current) {
        if (still) pos.current = end;
        else if (pos.current < end) {
          pos.current = Math.min(end, pos.current + dt * Math.max(9, (end - pos.current) * 2.2));
          moving = true;
        }
      }
      mouse.s += ((mouse.on && !still ? 1 : 0) - mouse.s) * Math.min(1, dt * 7);
      if (mouse.s > 0.004) moving = true;

      const track = box.height - window.innerHeight;
      const scrolled = track > 0 ? Math.min(1, Math.max(0, -box.top / track)) : 0;
      const flood = Math.max(0, scrolled - 0.04) * 2.6;
      if (copy.current) {
        copy.current.style.opacity = String(1 - Math.min(1, scrolled * 3.2));
        copy.current.style.visibility = scrolled > 0.32 ? 'hidden' : 'visible';
      }

      const i = Math.floor(pos.current);
      const a = fs[Math.min(i, end)];
      const b = fs[Math.min(i + 1, end)];
      gl.draw(a, b, pos.current - i, flood, (copy.current?.offsetTop ?? 0) / el.clientHeight, [mouse.x, mouse.y, mouse.s]);

      const key = `${a.id}/${i}/${fs.length}`;
      if (key !== shown) {
        shown = key;
        setView({ at: i, count: fs.length, step: a.step, total: a.total, loss: a.loss, parameters: a.parameters, done: fs[end].step === a.total });
      }
      if (moving) raf = requestAnimationFrame(tick);
    };
    wake.current = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) / r.width;
      mouse.y = (e.clientY - r.top) / r.height;
      mouse.on = !(e.target as Element).closest('.hero-copy');
      wake.current();
    };
    const leave = () => {
      mouse.on = false;
      wake.current();
    };
    const node = wrap.current!;
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerleave', leave);
    const onScroll = () => wake.current();
    window.addEventListener('scroll', onScroll, { passive: true });
    // Retrain only when the shape really changes, not when a phone hides its address bar.
    let width = window.innerWidth;
    let timer = 0;
    const onResize = () => {
      wake.current();
      if (Math.abs(window.innerWidth - width) < 40) return;
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        width = window.innerWidth;
        void train(wordNow.current);
      }, 300);
    };
    window.addEventListener('resize', onResize);
    void train(wordNow.current);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      w.terminate();
      job.current++;
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [train]);

  const wordNow = useRef(word);
  const teach = (text: string) => {
    wordNow.current = text;
    setWord(text);
    void train(text);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const t = draft.trim();
    if (t) teach(t);
  };
  const scrub = (v: number) => {
    following.current = v >= frames.current.length - 1;
    pos.current = v;
    wake.current();
  };

  return (
    <header className={fallback ? 'hero is-static' : 'hero'} ref={wrap} id="top">
      <div className="hero-stage">
        {fallback ? <p className="hero-word" aria-hidden="true">Pratham</p> : <canvas ref={canvas} aria-hidden="true" />}
        <div className="hero-copy" ref={copy}>
          <div className="hero-intro">
            <h1>Pratham Rampurmath builds backends and machine learning systems.</h1>
            <p>
              Third-year AI and ML student at NIE Mysuru, graduating 2028. Backend intern at SVNT. Looking for a summer
              2027 internship.
            </p>
            <p className="hero-links">
              <a className="button" href="#work">See the work</a>
              <a href="/Pratham_Rampurmath_Resume.pdf" target="_blank" rel="noreferrer">Resume (PDF)</a>
              <a href="mailto:prathamr428@gmail.com">Email me</a>
            </p>
          </div>
          {!fallback && (
            <div className="trainer">
              <p id="trainer-note">
                The big name isn’t a font. A small neural network is learning to draw it in your browser.
              </p>
              <label className="scrub">
                <span>
                  Step {view.step} of {view.total}
                </span>
                <span>error {view.loss.toFixed(4)}</span>
                <input
                  type="range"
                  min={0}
                  max={Math.max(1, view.count - 1)}
                  value={view.at}
                  onChange={(e) => scrub(Number(e.target.value))}
                  aria-label="Scrub through training"
                  aria-valuetext={`Step ${view.step} of ${view.total}`}
                />
              </label>
              <form onSubmit={submit}>
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={11}
                  placeholder="Your name"
                  aria-label="A word for the network to learn"
                  autoComplete="off"
                />
                <button type="submit">Teach it this</button>
                <button
                  type="button"
                  className="plain"
                  lang={word === KANNADA ? 'en' : 'kn'}
                  onClick={() => teach(word === KANNADA ? 'Pratham' : KANNADA)}
                  aria-label={word === KANNADA ? 'Teach it Pratham in English' : 'Teach it Pratham in Kannada'}
                >
                  {word === KANNADA ? 'Pratham' : KANNADA}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
