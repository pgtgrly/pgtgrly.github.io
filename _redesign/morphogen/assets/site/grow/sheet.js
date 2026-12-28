/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same reaction on a flat sheet, for the other pages and for the dial. C can differ from place to place.
import { dial } from '../dial.js';
import { clamp, rng, noise } from '../kit/shape.js';
import { write, distance } from '../kit/strokes.js';

// The dial is generated offline. The article uses the same solution but asks
// for another step only when it has finished with the previous pixels.
export function flat(m) {
  const advance = sheet(m);
  function go() {
    const data = advance(m.still);
    postMessage(data, [data.a.buffer]);
    if (!data.done) setTimeout(go, 16);
  }
  go();
}
export function sheet({ w, h, wave, C, word, steps, id }) {
  const n = w * h;
  let a = new Float32Array(n),
    b = new Float32Array(n),
    A = new Float32Array(n),
    B = new Float32Array(n);
  const R = rng(21),
    s0 = 4 * (wave / 8.5) ** 2,
    d = 0.8 / s0,
    Cs = new Float32Array(n),
    to = new Float32Array(n).fill(9),
    g = new Float32Array(n),
    out = (o = new Uint8Array(n)) => {
      for (let i = 0; i < n; i++) o[i] = clamp((a[i] * 0.52 + 0.5) * g[i]) * 255;
      return { t: 'flat', id, w, h, a: o, done: k >= steps };
    };
  for (let i = 0; i < n; i++) {
    const x = i % w,
      y = (i / w) | 0;
    if (id === 'wheel') {
      const v = (Math.atan2(y - h / 2 + 0.5, x - w / 2 + 0.5) / Math.PI / 2 + 1.25) % 1;
      const V = v < 0.125 ? 0 : v > 0.875 ? 1 : (v - 0.125) / 0.75,
        M = dial(V),
        p = Math.sin(Math.atan2(y - h / 2, x - w / 2) * 46) * M.lines * 1.3;
      Cs[i] = M.C;
      a[i] = (R() - 0.5) * 0.5 + p;
      b[i] = (R() - 0.5) * 0.5 - p * 0.7;
    } else {
      const p = C.lines
        ? Math.sin(((x + 9 * noise(x * 0.02, y * 0.05, 1) + y * 0.35) * 2 * Math.PI) / wave) * C.lines
        : 0;
      Cs[i] = C.C;
      a[i] = (R() - 0.5) * 0.5 + p;
      b[i] = (R() - 0.5) * 0.5 - p * 0.7;
    }
  }
  if (word) {
    const t = write(word, { height: 1, gap: 0.26 }),
      D = distance(t.strokes),
      H = Math.min(h * 0.72, (w * 0.9) / t.box.w);
    for (let i = 0; i < n; i++) {
      const q = D(((i % w) - w / 2) / H, (h / 2 - ((i / w) | 0)) / H);
      if (q < 0.12) to[i] = 0.5;
      else if (q < 0.26) to[i] = -0.75;
    }
  }
  let k = 0;
  const one = () => {
    k++;
    for (let y = 0, i = 0; y < h; y++) {
      const U = (y ? y - 1 : h - 1) * w,
        V = (y < h - 1 ? y + 1 : 0) * w,
        Y = y * w;
      for (let x = 0; x < w; x++, i++) {
        const l = Y + (x ? x - 1 : w - 1),
          r = Y + (x < w - 1 ? x + 1 : 0),
          p = a[i],
          q = b[i],
          N = Cs[i] * p * q + p * q * q;
        A[i] = p + d * (0.516 * s0 * ((a[l] + a[r] + a[U + x] + a[V + x]) * 0.25 - p) + 0.899 * (p + q - N));
        B[i] = q + d * (s0 * ((b[l] + b[r] + b[U + x] + b[V + x]) * 0.25 - q) - 0.818 * q - 0.899 * (p - N));
        if (to[i] < 9) A[i] += (to[i] - A[i]) * 0.02;
        g[i] += (1 - g[i]) * d * 0.035;
      }
    }
    let t = a;
    a = A;
    A = t;
    t = b;
    b = B;
    B = t;
  };
  return (whole, finalOnly, reuse) => {
    const t0 = performance.now();
    do {
      one();
    } while (k < steps && (whole || performance.now() - t0 < 14));
    return finalOnly && k < steps ? null : out(reuse);
  };
}
