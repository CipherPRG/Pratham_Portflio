/**
 * A small neural network, written from scratch, that learns a picture as a function:
 * give it a position (x, y) and it answers "how far inside the letters is this point?".
 *
 * (x, y) -> random Fourier features -> 56 sine units -> 56 sine units -> 1 number
 */
const F = 48; // Fourier frequencies, so 2F inputs
const H = 56;

export class Net {
  readonly B = new Float32Array(F * 2);
  private readonly sizes = [2 * F, H, H, 1];
  private readonly W: Float32Array[] = [];
  private readonly b: Float32Array[] = [];
  private readonly mW: Float32Array[] = [];
  private readonly vW: Float32Array[] = [];
  private readonly mb: Float32Array[] = [];
  private readonly vb: Float32Array[] = [];
  private t = 0;

  constructor(sigma: number, rand: () => number) {
    const g = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
    for (let i = 0; i < this.B.length; i++) this.B[i] = g() * sigma;
    for (let l = 0; l < 3; l++) {
      const [n, m] = [this.sizes[l], this.sizes[l + 1]];
      const s = Math.sqrt(2 / n) * (l === 2 ? 0.3 : 1);
      this.W.push(Float32Array.from({ length: n * m }, () => g() * s));
      this.b.push(new Float32Array(m));
      this.mW.push(new Float32Array(n * m));
      this.vW.push(new Float32Array(n * m));
      this.mb.push(new Float32Array(m));
      this.vb.push(new Float32Array(m));
    }
  }

  get parameters() {
    return this.W.reduce((n, w) => n + w.length, 0) + this.b.reduce((n, w) => n + w.length, 0);
  }

  features(xy: Float32Array): Float32Array {
    const n = xy.length / 2;
    const out = new Float32Array(n * 2 * F);
    for (let i = 0; i < n; i++)
      for (let f = 0; f < F; f++) {
        const a = xy[2 * i] * this.B[2 * f] + xy[2 * i + 1] * this.B[2 * f + 1];
        out[i * 2 * F + f] = Math.sin(a);
        out[i * 2 * F + F + f] = Math.cos(a);
      }
    return out;
  }

  private dense(x: Float32Array, n: number, l: number): Float32Array {
    const [I, O] = [this.sizes[l], this.sizes[l + 1]];
    const w = this.W[l];
    const b = this.b[l];
    const out = new Float32Array(n * O);
    for (let i = 0; i < n; i++) {
      const o = i * O;
      for (let j = 0; j < O; j++) out[o + j] = b[j];
      for (let k = 0; k < I; k++) {
        const v = x[i * I + k];
        const r = k * O;
        for (let j = 0; j < O; j++) out[o + j] += v * w[r + j];
      }
    }
    return out;
  }

  predict(feat: Float32Array): Float32Array {
    const n = feat.length / (2 * F);
    let a = feat;
    for (let l = 0; l < 3; l++) {
      a = this.dense(a, n, l);
      if (l < 2) for (let i = 0; i < a.length; i++) a[i] = Math.sin(a[i]);
    }
    return a;
  }

  /** One gradient step (Adam). Returns the mean squared error on the batch. */
  step(feat: Float32Array, y: Float32Array, lr: number): number {
    const n = y.length;
    const z1 = this.dense(feat, n, 0);
    const a1 = z1.map(Math.sin);
    const z2 = this.dense(a1, n, 1);
    const a2 = z2.map(Math.sin);
    const out = this.dense(a2, n, 2);

    let loss = 0;
    let d: Float32Array = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const e = out[i] - y[i];
      loss += e * e;
      d[i] = (2 * e) / n;
    }
    this.t++;
    const inputs = [feat, a1, a2];
    const zs = [null, z1, z2];
    for (let l = 2; l >= 0; l--) {
      const [I, O] = [this.sizes[l], this.sizes[l + 1]];
      const x = inputs[l];
      const w = this.W[l];
      const gw = new Float32Array(I * O);
      const gb = new Float32Array(O);
      const back = l > 0 ? new Float32Array(n * I) : null;
      for (let i = 0; i < n; i++) {
        const o = i * O;
        for (let j = 0; j < O; j++) gb[j] += d[o + j];
        for (let k = 0; k < I; k++) {
          const v = x[i * I + k];
          const r = k * O;
          let s = 0;
          for (let j = 0; j < O; j++) {
            const dj = d[o + j];
            gw[r + j] += v * dj;
            s += dj * w[r + j];
          }
          if (back) back[i * I + k] = s * Math.cos(zs[l]![i * I + k]);
        }
      }
      this.adam(w, gw, this.mW[l], this.vW[l], lr);
      this.adam(this.b[l], gb, this.mb[l], this.vb[l], lr);
      if (back) d = back;
    }
    return loss / n;
  }

  private adam(p: Float32Array, g: Float32Array, m: Float32Array, v: Float32Array, lr: number) {
    const c1 = 1 - Math.pow(0.9, this.t);
    const c2 = 1 - Math.pow(0.99, this.t);
    for (let i = 0; i < p.length; i++) {
      m[i] = 0.9 * m[i] + 0.1 * g[i];
      v[i] = 0.99 * v[i] + 0.01 * g[i] * g[i];
      p[i] -= (lr * (m[i] / c1)) / (Math.sqrt(v[i] / c2) + 1e-8);
    }
  }
}
