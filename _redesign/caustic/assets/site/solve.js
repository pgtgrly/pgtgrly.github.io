/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Which surface sends the light there? Finds the height f of a sheet of glass, on a grid, so that every photon that comes in at x
// leaves for x + grad f and together they land as bright as the picture asks: det(1 + D2 f) times picture(x + grad f) must be 1 everywhere.
// Each step measures how far off that is, and lets a Poisson equation say how the glass should give.
import { paint } from './paint.js';
export const NX = 256,
  NY = 128;
const N = NX,
  BITS = Math.log2(N),
  rev = new Uint16Array(N),
  wr = new Float64Array(N / 2),
  wi = new Float64Array(N / 2),
  tr = new Float64Array(N + 1),
  ti = new Float64Array(N + 1);
for (let i = 0; i < N; i++) {
  let r = 0;
  for (let b = 0; b < BITS; b++) if ((i >> b) & 1) r |= 1 << (BITS - 1 - b);
  rev[i] = r;
}
for (let i = 0; i < N / 2; i++) {
  wr[i] = Math.cos((2 * Math.PI * i) / N);
  wi[i] = -Math.sin((2 * Math.PI * i) / N);
}
for (let i = 0; i <= N; i++) {
  tr[i] = Math.cos((Math.PI * i) / 2 / N);
  ti[i] = Math.sin((Math.PI * i) / 2 / N);
}
const ar = new Float64Array(N),
  ai = new Float64Array(N),
  br = new Float64Array(N),
  bi = new Float64Array(N);
function fft(re, im, s) {
  for (let i = 0; i < N; i++) {
    const j = rev[i];
    if (j > i) {
      let q = re[i];
      re[i] = re[j];
      re[j] = q;
      q = im[i];
      im[i] = im[j];
      im[j] = q;
    }
  }
  for (let h = 1; h < N; h <<= 1) {
    const st = N / (h * 2);
    for (let i = 0; i < N; i += h * 2)
      for (let k = 0, m = 0; k < h; k++, m += st) {
        const a = i + k,
          b = a + h,
          cr = wr[m],
          ci = s * wi[m],
          xr = re[b] * cr - im[b] * ci,
          xi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - xr;
        im[b] = im[a] - xi;
        re[a] += xr;
        im[a] += xi;
      }
  }
}
// cosine transform of two rows at once, one in the real part and one in the imaginary
function there(v, a, b) {
  for (let i = 0; i < N / 2; i++) {
    ar[i] = v[a + 2 * i];
    ai[i] = v[b + 2 * i];
    ar[N - 1 - i] = v[a + 2 * i + 1];
    ai[N - 1 - i] = v[b + 2 * i + 1];
  }
  fft(ar, ai, 1);
  for (let k = 0; k < N; k++) {
    const j = (N - k) % N,
      c = tr[k],
      s = ti[k];
    v[a + k] = 0.5 * (ar[k] * c + ai[k] * s + ar[j] * c - ai[j] * s);
    v[b + k] = 0.5 * (ai[k] * c - ar[k] * s + ai[j] * c + ar[j] * s);
  }
}
function back(v, a, b) {
  for (let k = 0; k < N; k++) {
    const x = v[a + k],
      y = v[b + k],
      x2 = k ? v[a + N - k] : 0,
      y2 = k ? v[b + N - k] : 0,
      pr = x + y2,
      pi = y - x2,
      c = tr[k],
      s = ti[k];
    br[k] = pr * c - pi * s;
    bi[k] = pr * s + pi * c;
  }
  fft(br, bi, -1);
  for (let i = 0; i < N / 2; i++) {
    v[a + 2 * i] = br[i] / N;
    v[b + 2 * i] = bi[i] / N;
    v[a + 2 * i + 1] = br[N - 1 - i] / N;
    v[b + 2 * i + 1] = bi[N - 1 - i] / N;
  }
}
export function poisson(v, hx, hy) {
  // v becomes the f whose Laplacian was v, flat at the edges
  for (let y = 0; y < NY; y += 2) there(v, y * N, y * N + N);
  const cp = new Float64Array(NY),
    g = 1 / (hy * hy);
  for (let k = 0; k < N; k++) {
    const l = (2 * Math.cos((Math.PI * k) / N) - 2) / (hx * hx) - (k ? 0 : 1e-7);
    let q = -g + l;
    cp[0] = g / q;
    v[k] /= q;
    for (let y = 1; y < NY; y++) {
      q = (y === NY - 1 ? -g : -2 * g) + l - g * cp[y - 1];
      cp[y] = g / q;
      v[y * N + k] = (v[y * N + k] - g * v[(y - 1) * N + k]) / q;
    }
    for (let y = NY - 2; y >= 0; y--) v[y * N + k] -= cp[y] * v[(y + 1) * N + k];
  }
  for (let y = 0; y < NY; y += 2) back(v, y * N, y * N + N);
}
function blur(a, w, h, r) {
  const out = new Float32Array(a.length),
    k = 2 * r + 1;
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) {
      let s = 0;
      const at = (x) => a[y * w + Math.min(w - 1, Math.max(0, x))];
      for (let x = -r; x <= r; x++) s += at(x);
      for (let x = 0; x < w; x++) {
        out[y * w + x] = s / k;
        s += at(x + r + 1) - at(x - r);
      }
    }
    for (let x = 0; x < w; x++) {
      let s = 0;
      const at = (y) => out[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = -r; y <= r; y++) s += at(y);
      for (let y = 0; y < h; y++) {
        a[y * w + x] = s / k;
        s += at(y + r + 1) - at(y - r);
      }
    }
  }
  return a;
}

export function solve(
  what,
  w,
  tell = () => {},
  steps = 130,
  over = what.lines ? [30, 0.45, 1] : [5, 0.3, 0.6],
) {
  const GX = 512,
    GY = 256,
    { d, c, mean } = paint(what, w, GX, GY),
    f = new Float64Array(NX * NY),
    hx = w / NX,
    hy = 1 / NY,
    v = new Float64Array(NX * NY),
    stages = [
      [16, 0.16],
      [7, 0.24],
      [3, 0.3],
      [1, 0.3],
      [0, 0.24],
      [0, 0],
    ];
  let exact = f;
  stages.forEach(([r, part], st) => {
    const g = new Float32Array(d);
    if (r) blur(g, GX, GY, r);
    const lg = g.map((x) => Math.log(x)),
      last = st === 5,
      n = last ? over[0] : Math.round(steps * part),
      tau = last ? over[1] : st < 2 ? 0.7 : 0.4,
      cap = last ? over[2] : 0.7; // the last few steps are too bold on purpose: the light folds over itself inside each stroke, as real light does
    for (let it = 0; it < n; it++) {
      let mean = 0;
      for (let y = 0; y < NY; y++) {
        const u = y ? -NX : 0,
          o = y < NY - 1 ? NX : 0;
        for (let x = 0; x < NX; x++) {
          const i = y * NX + x,
            l = x ? -1 : 0,
            e = x < NX - 1 ? 1 : 0,
            m = f[i],
            xx = (f[i + e] + f[i + l] - 2 * m) / (hx * hx),
            yy = (f[i + o] + f[i + u] - 2 * m) / (hy * hy),
            xy = (f[i + o + e] - f[i + o + l] - f[i + u + e] + f[i + u + l]) / (4 * hx * hy),
            det = Math.max(0.02, (1 + xx) * (1 + yy) - xy * xy);
          const X = clamp(((x + 0.5 + (f[i + e] - f[i + l]) / (2 * hx * hx)) / NX) * GX - 0.5, 0, GX - 1.001),
            Y = clamp(((y + 0.5 + (f[i + o] - f[i + u]) / (2 * hy * hy)) / NY) * GY - 0.5, 0, GY - 1.001),
            a = X | 0,
            b = Y | 0,
            p = X - a,
            q = Y - b,
            j = b * GX + a,
            s = (lg[j] * (1 - p) + lg[j + 1] * p) * (1 - q) + (lg[j + GX] * (1 - p) + lg[j + GX + 1] * p) * q,
            k = Math.log(det) + s;
          v[i] = k;
          mean += k;
        }
      }
      mean /= v.length;
      for (let i = 0; i < v.length; i++) v[i] = -tau * Math.max(-cap, Math.min(cap, v[i] - mean));
      poisson(v, hx, hy);
      let m = 0;
      for (let i = 0; i < f.length; i++) m += v[i];
      m /= f.length;
      for (let i = 0; i < f.length; i++) f[i] += v[i] - m;
    }
    if (st === 4) exact = f.slice();
    tell(f, c, st, exact, mean);
  });
  return { f, c, exact, mean };
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// both surfaces side by side: the one that is right, and the bold one
export const pair = (a, b) => {
  const o = new Float32Array(a.length * 2);
  for (let i = 0; i < a.length; i++) {
    o[i * 2] = a[i];
    o[i * 2 + 1] = b[i];
  }
  return o;
};
if (typeof WorkerGlobalScope !== 'undefined')
  onmessage = (e) => {
    for (const j of e.data)
      solve(j.what, j.w, (f, c, st, exact, mean) => {
        if (st === 5 || (j.show && st < 4)) {
          const h = pair(st === 5 ? exact : f, f),
            k = new Uint8Array(c);
          postMessage({ key: j.key, f: h, c: k, st, mean }, [h.buffer, k.buffer]);
        }
      });
  };
