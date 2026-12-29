import { Net } from './net';

export type Job = { id: number; target: Float32Array; tw: number; th: number; aspect: number };
export type Frame = { id: number; step: number; total: number; loss: number; field: Float32Array; gw: number; gh: number; parameters: number };

const STEPS = 520;
const BATCH = 512;

function mulberry(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Save often at the start, when the picture changes fastest. */
const saveAt = new Set<number>([STEPS]);
for (let s = 0, gap = 1; s < STEPS; gap = Math.min(36, 1 + s * 0.1)) {
  saveAt.add(Math.round(s));
  s += gap;
}

let current = 0;

self.onmessage = async (e: MessageEvent<Job>) => {
  const { id, target, tw, th, aspect } = e.data;
  current = id;
  const rand = mulberry(7);
  const net = new Net(aspect < 1.1 ? 15 * Math.min(2.4, 1.1 / aspect) : 15, rand);

  // Where to ask the network for its answer. Early blobs need few points, finished letters need many.
  const makeGrid = (points: number) => {
    const gh = Math.round(Math.sqrt(points / aspect));
    const gw = Math.round(gh * aspect);
    const at = new Float32Array(gw * gh * 2);
    for (let y = 0, i = 0; y < gh; y++)
      for (let x = 0; x < gw; x++) {
        at[i++] = ((x + 0.5) / gw - 0.5) * aspect;
        at[i++] = (y + 0.5) / gh - 0.5;
      }
    return { gw, gh, feat: net.features(at) };
  };
  const coarse = makeGrid(7_000);
  let fine: ReturnType<typeof makeGrid> | null = null;

  // Points close to an outline are the hard ones, so half of every batch comes from there.
  const edge: number[] = [];
  for (let i = 0; i < target.length; i++) if (Math.abs(target[i]) < 0.6) edge.push(i);

  const xy = new Float32Array(BATCH * 2);
  const y = new Float32Array(BATCH);
  let loss = 1;
  for (let step = 0; step <= STEPS; step++) {
    if (current !== id) return;
    if (saveAt.has(step)) {
      const g = step < 60 ? coarse : (fine ??= makeGrid(26_000));
      const field = net.predict(g.feat);
      const msg: Frame = { id, step, total: STEPS, loss, field, gw: g.gw, gh: g.gh, parameters: net.parameters };
      self.postMessage(msg, { transfer: [field.buffer] });
      await new Promise((r) => setTimeout(r)); // let a newer job interrupt this one
    }
    for (let i = 0; i < BATCH; i++) {
      const k = i % 2 && edge.length ? edge[(rand() * edge.length) | 0] : (rand() * target.length) | 0;
      xy[2 * i] = (((k % tw) + 0.5) / tw - 0.5) * aspect;
      xy[2 * i + 1] = (((k / tw) | 0) + 0.5) / th - 0.5;
      y[i] = target[k];
    }
    const lr = 0.007 * (0.06 + 0.94 * 0.5 * (1 + Math.cos((Math.PI * step) / STEPS)));
    const l = net.step(net.features(xy), y, lr);
    loss = step === 0 ? l : loss * 0.9 + l * 0.1;
  }
};
