/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The learning is real and small: try many ways to use the muscles, keep the best few, change them a little, try again.
import { Body, STEP } from './body.js';
export const rng = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const first = (p, r, amp = 0.12) => {
  const g = new Float32Array(p.genes);
  g[0] = 1 + r() * 1.4;
  for (let i = 1; i < g.length; i += 4) {
    g[i] = (r() * 2 - 1) * amp;
    g[i + 1] = r() * 6.2832;
    g[i + 2] = (r() * 2 - 1) * amp;
    g[i + 3] = (r() * 2 - 1) * amp;
  }
  return g;
};
const bell = (r) => (r() + r() + r() + r() - 2) * 0.9;
export const child = (a, b, r, k) => {
  const g = new Float32Array(a);
  if (b && r() < 0.45)
    for (let i = 1; i < g.length; i += 4) if (r() < 0.5) for (let j = 0; j < 4; j++) g[i + j] = b[i + j];
  if (r() < 0.35) g[0] = Math.min(3.2, Math.max(0.6, g[0] + bell(r) * 0.3 * k));
  const often = 0.1 + r() * 0.35;
  for (let i = 1; i < g.length; i += 4) {
    if (r() < often) g[i] = Math.max(-0.34, Math.min(0.34, g[i] + bell(r) * 0.1 * k));
    if (r() < often) g[i + 1] += bell(r) * 1.1 * k;
    if (r() < often) g[i + 2] = Math.max(-1.2, Math.min(1.2, g[i + 2] + bell(r) * 0.3 * k));
    if (r() < often) g[i + 3] = Math.max(-1.2, Math.min(1.2, g[i + 3] + bell(r) * 0.3 * k));
  }
  return g;
};
// How far it got standing up. Falling over ends the try. Every try starts a little differently and gets one small shove, so that luck doesn't count for much.
export function attempt(p, g, secs = 6, how, r) {
  const b = new Body(p, g),
    n = Math.round(secs / STEP),
    hit = r ? Math.round(n * (0.2 + 0.5 * r())) : -1,
    shove = r ? (r() * 2 - 1) * 0.55 : 0;
  let wob = 0;
  if (r) b.t = r() * 2;
  for (let i = 0; i < 40; i++) b.step({ ...how, go: 0 });
  const from = b.mid;
  for (let i = 0; i < n; i++) {
    if (i === hit) for (let k = 0; k < p.n; k++) b.u[k] += shove * b.y[k] * 1.2;
    b.step(how);
    if (Math.abs(b.lean) > 0.8 || !(b.high < 3)) {
      const far = b.mid - from;
      return { far, score: Math.max(-0.2, Math.min(far, 2)) * 0.4 + i / n - 1, up: i * STEP, fell: true };
    }
    wob += b.lean * b.lean;
  }
  const far = b.mid - from,
    want = how?.pace ? how.pace * secs : 0;
  return {
    far,
    score: (want ? want - Math.abs(far - want) : far) - Math.sqrt(wob / n) * 0.9 + 0.1,
    up: secs,
    fell: false,
  };
}
export class School {
  constructor(p, seed, saved, size = 24) {
    this.p = p;
    this.r = rng(seed);
    this.gen = saved?.gen || 0;
    this.size = size;
    this.best = saved?.best?.map((b) => ({ ...b, g: Float32Array.from(b.g) })) || [];
    this.stuck = 0;
    this.top = -9;
  }
  next(how, secs = 6) {
    const r = this.r,
      k = this.stuck > 14 ? 1.7 : this.stuck > 6 ? 1.1 : 0.7,
      B = this.best,
      tries = [];
    for (const b of B) {
      const t = attempt(this.p, b.g, secs, how, r);
      b.score = b.score * 0.5 + t.score * 0.5;
      if (!t.fell || b.fell) {
        b.far = t.far;
        b.fell = t.fell;
      }
      tries.push({ g: b.g, ...t, old: true });
    } // the good ones have to do it again
    while (tries.length < this.size) {
      const g =
        !B.length || r() < 0.06
          ? first(this.p, r, 0.22)
          : child(B[Math.floor(r() * r() * B.length)].g, B[Math.floor(r() * B.length)].g, r, k);
      tries.push({ g, ...attempt(this.p, g, secs, how, r) });
    }
    this.best = tries
      .filter((t) => !t.old)
      .map((t) => ({ g: t.g, score: t.score - 0.05, far: t.far, fell: t.fell }))
      .concat(B)
      .sort((a, b) => b.score - a.score)
      .slice(0, 7);
    this.gen++;
    if (this.best[0].score > this.top + 0.02) {
      this.top = this.best[0].score;
      this.stuck = 0;
    } else {
      this.stuck++;
      this.top -= 0.004;
    }
    return tries;
  }
}
