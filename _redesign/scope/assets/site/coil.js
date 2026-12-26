/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name, wound like springs, with a ripple that runs through the wire. One letter after another swells: it is the one the tune
// is playing. Where the glass leaves room, the two voltages that draw it stand above the name, one for across and one for up.
import { TAU, clamp, mix } from './kit/shape.js';
import { line, wide, wound } from './signal.js';
import { wave } from './tune.js';

const SIZE = 200, // points in one swing of a letter
  EACH = 1.2; // seconds for each letter when there is no tune to follow
const strokes = (f, letter) => f.S.filter((q) => q.letter === letter);
// which letter is under a finger
export const letterAt = (s, x, y) => {
  let best = null,
    near = 1e9;
  for (const q of s.f?.S ?? []) {
    const d = Math.hypot(x - q.x, (y - q.y) * 0.7);
    if (d < near) [near, best] = [d, q.letter];
  }
  return best;
};
function waves(s, f, w, loop, place, letter) {
  const two = (s.two ||= [new Float32Array(SIZE), new Float32Array(SIZE)]);
  if (s.shows !== letter) {
    s.shows = letter;
    s.next = [new Float32Array(SIZE), new Float32Array(SIZE)];
    wave(
      strokes(f, letter).map((q) => q.p),
      SIZE,
      ...s.next,
    );
  }
  const { wide: W, at, high } = place.waves,
    ease = w.still ? 1 : Math.min(1, w.dt * 7);
  two.forEach((v, k) => {
    for (let i = 0; i < SIZE; i++) v[i] += (s.next[k][i] - v[i]) * ease;
    const y = at[k],
      p = [];
    for (let i = 0; i <= SIZE * 2; i++)
      p.push([
        (i / SIZE - 1) * (W / 2),
        y + v[(i + Math.floor(w.t * 24)) % SIZE] * high * (1 + w.level * 0.4),
      ]);
    loop.trace(p, 0.07, 0.035, 0.0006);
    const word = k ? 'up' : 'across';
    for (const q of line(word, W / 2 - wide(word, 0.24), y + high * 0.95, 0.24))
      loop.trace(q.p, 0.03, 0.03, 0.0004);
  });
}

export function name(s, w, loop, budget, place) {
  const f = (s.f ||= wound(w.lines, w.wound)),
    amp = (0.25 + w.level * 1.2) * (1 + s.hit * 5),
    many = f.S.at(-1).letter + 1,
    all = f.S.reduce((a, q) => a + q.len / q.turn, 0),
    spare = place.waves ? 900 : 0,
    per = Math.min(16, Math.max(5, (budget - spare - f.S.length * 14) / all));
  s.hit *= Math.exp(-w.dt * 2.2);
  // the tune goes through the name letter by letter. Without it they swell by themselves, and a finger has the first word
  s.heard = (n) => ({ lines: strokes(f, n % many).map((q) => q.p), what: n % many });
  const lit = { ...w.lit };
  let now = Object.keys(lit).sort((a, b) => lit[b] - lit[a])[0];
  if (s.said && w.t - s.said.at < 1) lit[(now = s.said.letter)] = 1 - (w.t - s.said.at);
  now ??= w.level || w.still ? (s.shows ?? 0) : Math.floor(w.t / EACH) % many;
  if (!w.level && !w.still) lit[now] ??= 0.75 * Math.sin(clamp((w.t % EACH) / EACH) * Math.PI);
  if (place.waves) waves(s, f, w, loop, place, +now);
  const any = Object.keys(lit).length > 0;
  for (const q of f.S) {
    const on = lit[q.letter] ?? 0;
    const turns = Math.max(3, Math.round(q.len / q.turn)),
      n = Math.round(turns * per);
    let j = 1;
    for (let i = 0; i <= n; i++) {
      const d = (q.len * i) / n;
      while (j < q.p.length - 1 && q.L[j] < d) j++;
      const a = q.p[j - 1],
        b = q.p[j],
        g = q.L[j] - q.L[j - 1] || 1,
        t = (d - q.L[j - 1]) / g;
      let tx = (b[0] - a[0]) / g,
        ty = (b[1] - a[1]) / g;
      // round the corners so the coil turns with the stroke instead of snapping
      const e = q.w * 0.9;
      if (j < q.p.length - 1 && q.L[j] - d < e) {
        const c = q.p[j + 1],
          h = q.L[j + 1] - q.L[j] || 1,
          k = 0.5 * (1 - (q.L[j] - d) / e);
        tx = mix(tx, (c[0] - b[0]) / h, k);
        ty = mix(ty, (c[1] - b[1]) / h, k);
      }
      if (j > 1 && d - q.L[j - 1] < e) {
        const c = q.p[j - 2],
          h = q.L[j - 1] - q.L[j - 2] || 1,
          k = 0.5 * (1 - (d - q.L[j - 1]) / e);
        tx = mix(tx, (a[0] - c[0]) / h, k);
        ty = mix(ty, (a[1] - c[1]) / h, k);
      }
      const l = Math.hypot(tx, ty) || 1;
      tx /= l;
      ty /= l;
      const th = (i / n) * turns * TAU + w.t * 2.4,
        x = a[0] + (b[0] - a[0]) * t,
        y = a[1] + (b[1] - a[1]) * t,
        z = Math.sin(x * 1.3 - w.t * 2.1 + y * 0.8) * Math.sin(x * 0.37 + w.t * 0.6),
        W = q.w * (1 + 0.1 * amp * z + on * (0.3 + 0.22 * Math.sin(th * 0.21 - w.t * 19))),
        S = Math.sin(th) * W,
        C = Math.cos(th) * W * 0.34,
        up = 0.045 * amp * Math.sin(x * 1.1 - w.t * 2.6),
        X = place.x + (x - ty * S + tx * C) * place.k,
        Y = place.y + (y + tx * S + ty * C + up) * place.k;
      if (!i) loop.jump(X, Y, 0.1);
      loop.put(X, Y, w.nameGlow * (any ? 0.82 + on * 1.7 : 1) * ((4 * q.w * turns) / n) * place.k);
    }
  }
}
