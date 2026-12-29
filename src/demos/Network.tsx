import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { links, people } from '../data/gastech';
import { prefersStill } from '../hooks';

const N = people.length;

/** Settle the network into 3D once: linked people pull together, everyone else pushes apart. */
function layout() {
  const p = people.map((_, i) => {
    const z = 1 - (2 * (i + 0.5)) / N;
    const a = i * 2.39996;
    const r = Math.sqrt(1 - z * z);
    return [Math.cos(a) * r, Math.sin(a) * r, z];
  });
  for (let it = 0; it < 420; it++) {
    const k = 0.05 * (1 - it / 420);
    const f = p.map((q) => q.map((v) => -v * 0.25));
    for (let i = 0; i < N; i++)
      for (let j = i + 1; j < N; j++) {
        const d = [0, 1, 2].map((c) => p[i][c] - p[j][c]);
        const s = 0.035 / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2 + 0.01);
        for (let c = 0; c < 3; c++) { f[i][c] += d[c] * s; f[j][c] -= d[c] * s; }
      }
    for (const [a, b] of links)
      for (let c = 0; c < 3; c++) { const d = (p[a][c] - p[b][c]) * 0.55; f[a][c] -= d; f[b][c] += d; }
    for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) p[i][c] += f[i][c] * k * 3;
  }
  const m = Math.max(...p.map((q) => Math.hypot(...q)));
  return p.map((q) => q.map((v) => v / m));
}

/** Who holds the network together: Brandes' betweenness, on whoever is still in it. */
function analyse(gone: Set<number>) {
  const adj: number[][] = people.map(() => []);
  for (const [a, b] of links) if (!gone.has(a) && !gone.has(b)) { adj[a].push(b); adj[b].push(a); }
  const between = new Float64Array(N);
  for (let s = 0; s < N; s++) {
    if (gone.has(s)) continue;
    const order = [s];
    const dist = new Int32Array(N).fill(-1);
    const paths = new Float64Array(N);
    const pred: number[][] = people.map(() => []);
    dist[s] = 0;
    paths[s] = 1;
    for (let h = 0; h < order.length; h++)
      for (const v of adj[order[h]]) {
        if (dist[v] < 0) { dist[v] = dist[order[h]] + 1; order.push(v); }
        if (dist[v] === dist[order[h]] + 1) { paths[v] += paths[order[h]]; pred[v].push(order[h]); }
      }
    const dep = new Float64Array(N);
    for (let h = order.length - 1; h > 0; h--) {
      const w = order[h];
      for (const v of pred[w]) dep[v] += (paths[v] / paths[w]) * (1 + dep[w]);
      between[w] += dep[w];
    }
  }
  const group = new Int32Array(N).fill(-1);
  const sizes: number[] = [];
  for (let s = 0; s < N; s++) {
    if (gone.has(s) || group[s] >= 0) continue;
    const q = [s];
    group[s] = sizes.length;
    for (let h = 0; h < q.length; h++) for (const v of adj[q[h]]) if (group[v] < 0) { group[v] = sizes.length; q.push(v); }
    sizes.push(q.length);
  }
  const main = sizes.indexOf(Math.max(...sizes));
  const top = (score: (i: number) => number) => {
    let b = -1;
    for (let i = 0; i < N; i++) if (!gone.has(i) && (b < 0 || score(i) > score(b))) b = i;
    return b;
  };
  return {
    between, group, main,
    cut: N - gone.size - Math.max(...sizes),
    bridge: top((i) => between[i]),
    busiest: top((i) => adj[i].length),
  };
}

export default function Network() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [gone, setGone] = useState<Set<number>>(new Set());
  const [hover, setHover] = useState(-1);
  const info = useMemo(() => analyse(gone), [gone]);
  const base = useMemo(layout, []);
  const state = useRef({ gone, info, hover });
  const wake = useRef<() => void>(() => undefined);
  state.current = { gone, info, hover };
  useEffect(() => wake.current(), [gone, hover]);

  const toggle = useCallback((i: number) => {
    setGone((g) => {
      const n = new Set(g);
      if (!n.delete(i) && n.size < N - 4) n.add(i);
      return n;
    });
  }, []);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d')!;
    const still = prefersStill();
    const fade = new Float32Array(N).fill(1);
    const drift = new Float32Array(N);
    let yaw = 0.4, pitch = 0.25, spin = still ? 0 : 1;
    let raf = 0, last = 0, visible = false;
    let drag: { x: number; y: number; moved: boolean } | null = null;
    let screen: { x: number; y: number; z: number; r: number }[] = [];

    const draw = (t: number) => {
      raf = 0;
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      const { gone, info, hover } = state.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = el.clientWidth, h = el.clientHeight;
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (!drag && hover < 0) yaw += dt * 0.16 * spin;
      let busy = false;
      const peak = Math.max(...info.between, 1);
      const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
      const R = Math.min(w * 0.46, h * 0.47);
      screen = base.map((q, i) => {
        const ease = still ? 1 : Math.min(1, dt * 5);
        const goalFade = gone.has(i) ? 0 : 1;
        const goalDrift = !gone.has(i) && info.group[i] !== info.main ? 1 : 0; // cut-off people float away
        fade[i] += (goalFade - fade[i]) * ease;
        drift[i] += (goalDrift - drift[i]) * ease * 0.7;
        if (Math.abs(goalFade - fade[i]) + Math.abs(goalDrift - drift[i]) > 0.01) busy = true;
        const s = 1 + drift[i] * 0.28;
        const x = q[0] * cy + q[2] * sy, z0 = q[2] * cy - q[0] * sy;
        const y = q[1] * cp - z0 * sp, z = z0 * cp + q[1] * sp;
        const persp = 2.6 / (2.6 - z);
        return {
          x: w / 2 + x * s * R * 1.12 * persp, y: h / 2 + y * s * R * persp, z,
          r: (3.2 + 9 * Math.sqrt(info.between[i] / peak)) * persp,
        };
      });
      ctx.lineWidth = 1.2;
      for (const [a, b] of links) {
        const o = fade[a] * fade[b];
        if (o < 0.02) continue;
        const near = (screen[a].z + screen[b].z) / 4 + 0.5;
        const lit = hover === a || hover === b;
        ctx.globalAlpha = o * (lit ? 1 : 0.12 + 0.4 * near);
        ctx.strokeStyle = lit ? '#FFE14D' : '#A9D3C4';
        ctx.beginPath();
        ctx.moveTo(screen[a].x, screen[a].y);
        ctx.lineTo(screen[b].x, screen[b].y);
        ctx.stroke();
      }
      ctx.textAlign = 'center';
      for (const i of [...screen.keys()].sort((a, b) => screen[a].z - screen[b].z)) {
        const q = screen[i];
        const lead = i === info.bridge;
        ctx.globalAlpha = Math.max(fade[i] * (0.55 + 0.45 * (q.z * 0.5 + 0.5)), gone.has(i) ? 0.35 : 0);
        ctx.beginPath();
        ctx.arc(q.x, q.y, gone.has(i) ? 3 : q.r, 0, 7);
        if (gone.has(i)) {
          ctx.strokeStyle = '#A9D3C4';
          ctx.stroke();
        } else {
          ctx.fillStyle = lead || i === hover ? '#FFE14D' : info.group[i] === info.main ? '#FFFFFF' : '#FF7A6B';
          ctx.fill();
        }
        if ((lead || i === hover) && !gone.has(i)) {
          ctx.globalAlpha = 1;
          ctx.font = '700 15px Heros, Helvetica, Arial, sans-serif';
          const tw = ctx.measureText(people[i]).width / 2 + 6;
          const tx = Math.min(w - tw, Math.max(tw, q.x));
          ctx.fillStyle = '#0E3A30';
          ctx.globalAlpha = 0.8;
          ctx.fillRect(tx - tw, q.y - q.r - 25, tw * 2, 20);
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#FFE14D';
          ctx.fillText(people[i], tx, q.y - q.r - 10);
        }
      }
      ctx.globalAlpha = 1;
      if (visible && (busy || spin || drag)) raf = requestAnimationFrame(draw);
    };
    wake.current = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake.current(); });
    io.observe(el);

    const pick = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      let b = -1, bd = e.pointerType === 'touch' ? 26 : 15;
      screen.forEach((q, i) => { const d = Math.hypot(q.x - x, q.y - y) - q.r * 0.5; if (d < bd) { bd = d; b = i; } });
      return b;
    };
    const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, moved: false }; };
    const move = (e: PointerEvent) => {
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (drag.moved || Math.hypot(dx, dy) > 5) {
          if (!drag.moved && e.pointerType !== 'touch') el.setPointerCapture(e.pointerId);
          yaw += dx * 0.007;
          pitch = Math.max(-1, Math.min(1, pitch + (e.pointerType === 'touch' ? 0 : dy * 0.005)));
          drag = { x: e.clientX, y: e.clientY, moved: true };
          wake.current();
        }
      } else if (e.pointerType !== 'touch') setHover(pick(e));
    };
    const up = (e: PointerEvent) => {
      if (drag && !drag.moved) { const i = pick(e); if (i >= 0) toggle(i); }
      drag = null;
    };
    const off = () => { drag = null; setHover(-1); };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointerleave', off);
    el.addEventListener('pointercancel', off);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      spin = 0;
      for (const [n, f] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointerleave', off], ['pointercancel', off]] as const)
        el.removeEventListener(n, f as EventListener);
    };
  }, [base, toggle]);

  return (
    <div className="demo network-demo">
      <canvas ref={canvas} role="img" aria-label={`3D network of ${N} people joined by ${links.length} email links. ${gone.size} removed.`} />
      <div className="network-panel">
        <p className="network-status" aria-live="polite">
          {gone.size === 0
            ? `${people[info.bridge]} holds the most paths together. Take people out and see what breaks.`
            : `${gone.size} removed. ${info.cut} ${info.cut === 1 ? 'other is' : 'others are'} now cut off from the main group.`}
        </p>
        <div className="choices">
          <button type="button" onClick={() => toggle(info.bridge)}>Remove the best bridge</button>
          <button type="button" onClick={() => toggle(info.busiest)}>Remove the most connected</button>
          <button type="button" onClick={() => setGone(new Set())} disabled={!gone.size}>Put everyone back</button>
        </div>
      </div>
    </div>
  );
}
