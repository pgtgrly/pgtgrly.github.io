/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Writing: the title you point at, as a wave. Each letter adds its own tone.
import { TAU, clamp } from './kit/shape.js';
import { P } from './signal.js';

const PI = Math.PI;

export function wave(s, w) {
  const n0 = 900,
    out = [],
    str = (w.titles[w.pick ?? Math.floor(w.t / 6) % (w.titles.length || 1)] || 'writing').toLowerCase(),
    n = n0;
  if (s.str !== str) {
    s.str = str;
    s.born = w.t;
  }
  const sh = (s.shape ||= new Float32Array(n + 1)),
    W = w.wide,
    slow = clamp((W * 2.6) / str.length, 0.35, 1); // a long title on narrow glass: fewer swings to a letter, and less light
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      k = u * str.length,
      j = Math.min(str.length - 1, Math.floor(k)),
      c = str.charCodeAt(j),
      v = c > 96 && c < 123 ? c - 96 : 0,
      e = Math.sin(PI * (k - j)) ** 0.6,
      y = v
        ? e *
          (Math.sin(k * TAU * (0.5 + (v % 3) * 0.5) * slow - w.t * 5) * (0.5 + (v % 7) / 10) +
            0.3 * Math.sin(k * TAU * (1 + (v % 2)) * slow + w.t * 3))
        : 0.02 * Math.sin(i * 2.1 + w.t * 40);
    sh[i] += (y - sh[i]) * Math.min(1, w.dt * 9);
  }
  // a letter of the title at a time
  s.heard = (n) => {
    const j = n % str.length,
      p = [];
    for (let i = Math.floor((j / str.length) * n0); i <= ((j + 1) / str.length) * n0; i++)
      p.push([i / 60, sh[i]]);
    return { lines: [p], what: j };
  };
  const p = [];
  for (let i = 0; i <= n; i++)
    p.push([
      (i / n - 0.5) * W,
      sh[i] * 1.15 * (1 + w.level * 0.4 + 1.1 * (w.lit[Math.floor((i / n) * str.length)] ?? 0)),
    ]);
  out.push(
    P(p, 0.4 + 0.6 * slow),
    P(
      [
        [-W / 2, -1.75],
        [-W / 2, 1.75],
      ],
      0.22,
    ),
    P(
      [
        [W / 2, -1.75],
        [W / 2, 1.75],
      ],
      0.22,
    ),
  );
  return out;
}
