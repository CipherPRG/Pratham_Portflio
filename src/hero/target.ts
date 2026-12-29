/** Turns a word into the picture the network has to learn: signed distance to the letter outlines. */

const INF = 1e12;

// Exact squared distance transform, one row or column at a time (Felzenszwalb and Huttenlocher).
function edt1d(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array) {
  let k = 0;
  v[0] = 0;
  z[0] = -INF;
  z[1] = INF;
  for (let q = 1; q < n; q++) {
    let s: number;
    do {
      const r = v[k];
      s = (f[q] - f[r] + q * q - r * r) / (2 * (q - r));
    } while (s <= z[k] && --k > -1);
    v[++k] = q;
    z[k] = s;
    z[k + 1] = INF;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = (q - v[k]) ** 2 + f[v[k]];
  }
}

function edt(grid: Float64Array, w: number, h: number) {
  const m = Math.max(w, h);
  const f = new Float64Array(m);
  const d = new Float64Array(m);
  const v = new Int32Array(m);
  const z = new Float64Array(m + 1);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = grid[y * w + x];
    edt1d(f, h, d, v, z);
    for (let y = 0; y < h; y++) grid[y * w + x] = d[y];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = grid[y * w + x];
    edt1d(f, w, d, v, z);
    for (let x = 0; x < w; x++) grid[y * w + x] = d[x];
  }
}

export async function wordTarget(word: string, aspect: number) {
  const h = Math.round(Math.sqrt(150_000 / aspect));
  const w = Math.round(h * aspect);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const wide = aspect > 1.1;
  const font = (px: number) =>
    `${wide ? 700 : 600} ${wide ? 'expanded' : 'condensed'} ${px}px "Anek Latin Variable", "Anek Kannada Variable", sans-serif`;
  await document.fonts.load(font(100), word).catch(() => undefined);

  ctx.font = font(100);
  const m = ctx.measureText(word);
  const inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const inkH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const size = 100 * Math.min((w * 0.9) / inkW, (h * (wide ? 0.37 : 0.28)) / inkH);
  const k = size / 100;
  ctx.font = font(size);
  // On phones the word is narrow, so stretch it upwards to hold the screen.
  const tall = wide ? 1 : Math.min(1.45, (h * 0.3) / (inkH * k));
  const cy = h * (wide ? 0.34 : 0.3);
  ctx.setTransform(1, 0, 0, tall, 0, cy);
  ctx.fillText(
    word,
    (w - inkW * k) / 2 + m.actualBoundingBoxLeft * k,
    ((m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * k) / 2,
  );

  const px = ctx.getImageData(0, 0, w, h).data;
  const out = new Float64Array(w * h);
  const inn = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const a = px[4 * i + 3] / 255;
    out[i] = a === 1 ? 0 : a === 0 ? INF : Math.max(0, 0.5 - a) ** 2;
    inn[i] = a === 1 ? INF : a === 0 ? 0 : Math.max(0, a - 0.5) ** 2;
  }
  edt(out, w, h);
  edt(inn, w, h);
  const soft = Math.min(w, h) * 0.075;
  const target = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) target[i] = Math.tanh((Math.sqrt(inn[i]) - Math.sqrt(out[i])) / soft);
  return { target, tw: w, th: h };
}
