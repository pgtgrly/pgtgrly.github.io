/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How they move. A pose is one small turn or shift for each part; everything hangs from its pin, so an ear goes where the head goes.
import { TAU } from './pen.js';
const { sin, cos, max, abs } = Math;
export function pose(R, p, out) {
  const got = {},
    by = R.by || (R.by = Object.fromEntries(R.parts.map((q) => [q[0], q])));
  const T = (n) => {
    if (got[n]) return got[n];
    const [, , pin, , up] = by[n],
      q = p[n] || {};
    let x = pin[0] - R.w / 2,
      y = R.h - pin[1],
      a = 0;
    if (up) {
      const g = T(up),
        o = by[up][2],
        dx = pin[0] - o[0],
        dy = o[1] - pin[1],
        c = cos(g.a),
        s = sin(g.a);
      x = g.x + dx * c - dy * s;
      y = g.y + dx * s + dy * c;
      a = g.a;
    }
    return (got[n] = {
      x: x + (q.x || 0),
      y: y + (q.y || 0),
      a: a + (q.r || 0),
      kx: q.kx || 1,
      ky: q.ky || 1,
    });
  };
  for (const q of R.parts) {
    const n = q[0];
    if (n === 'lid' && !p.lid) continue;
    if (p[n]?.off) continue;
    out(q, T(n));
  }
}
// everybody blinks, but never together
const blink = (t, k, seed) => {
  const u = (t + seed * 7.3) % (3.1 + ((seed * 13.7) % 2.3));
  return u < 0.13 || (u > 0.3 && u < 0.38 && seed % 1 > 0.6) ? { lid: {} } : {};
};
const wob = (t, f, a, s = 0) => a * sin(t * f + s);
// o.go: how far it has walked, in its own steps; o.seed keeps two of the same kind out of step
export const MOVE = {
  snail: (t, o) => ({
    ...(o.go !== undefined ? { body: { kx: 1 + 0.035 * sin(o.go * TAU) } } : {}),
    shell: { r: wob(t, 1.1, 0.035, o.seed) },
    stalk1: { r: wob(t, 1.7, 0.22, o.seed) - (o.fierce || 0) * 0.3 },
    stalk2: { r: wob(t, 1.3, 0.2, o.seed + 1) - (o.fierce || 0) * 0.2 },
  }),
  mog: (t, o) => ({
    shell: { r: wob(t, 1.0, 0.04, o.seed) },
    head: { r: wob(t, 0.8, 0.1, o.seed), y: wob(t, 2, 2) },
  }),
  bunny: (t, o) => {
    const g = (o.go || 0) * TAU,
      w = o.go === undefined ? 0 : 1,
      twitch = max(0, sin(t * 1.3 + o.seed * 5)) ** 14 * 0.5,
      c = o.cover || 0;
    return {
      legF: { r: w * 0.42 * sin(g) },
      legB: { r: -w * 0.42 * sin(g) },
      body: { y: w * 5 * abs(cos(g)), r: (o.lean || 0) + wob(t, 1.6, 0.015, o.seed) },
      head: { r: wob(t, 0.9, 0.06, o.seed * 3) + (o.nod || 0) - c * 0.12, y: wob(t, 2.1, 1.2) },
      earF: { r: wob(t, 1.1, 0.05, o.seed) + twitch + c * 1.35 + (o.fly || 0) * 0.8 },
      earB: { r: wob(t, 1.2, 0.06, o.seed + 2) + twitch * 0.5 - c * 1.75 + (o.fly || 0) * 0.6 },
      armF: { r: (o.armF ?? wob(t, 1.2, 0.07, o.seed)) + c * 1.05, x: -c * 2 },
      armB: { r: (o.armB ?? wob(t, 1.0, 0.07, o.seed)) + c * 1.3 },
      ...blink(t, 1, o.seed),
      ...(c > 0.5 || o.shut ? { lid: {} } : {}),
    };
  },
  hedgehog: (t, o) => {
    const g = (o.go || 0) * TAU;
    return {
      footA: { r: 0.5 * sin(g), y: max(0, sin(g)) * 3 },
      footB: { r: -0.5 * sin(g), y: max(0, -sin(g)) * 3 },
      body: { y: abs(sin(g)) * 2, r: wob(t, 1.4, 0.012) },
      head: {
        r: wob(t, 0.8, 0.08, o.seed) + 0.03 * sin(t * 17) * max(0, sin(t * 0.9 + o.seed)),
        x: wob(t, 2.2, 1.6),
      },
    };
  },
  cat: (t, o) => {
    const b = o.blow ?? 1,
      p = sin(t * 2.1 + o.seed);
    return {
      tail: { r: wob(t, 1.5, 0.16) },
      bag: { kx: 1 + 0.055 * p * b, ky: 1 + 0.075 * p * b },
      pipes: { r: -0.05 * p * b + wob(t, 7, 0.008 * b) },
      head: { r: wob(t, 2.1, 0.05 * b, 1), y: 2 * p * b },
      blow: { y: 2 * p * b, off: 1 },
      blow2: { y: 2 * p * b, r: wob(t, 2.1, 0.04 * b, 1) },
      paw: { r: wob(t, 8.4, 0.09 * b) },
      chanter: { r: wob(t, 2.1, 0.02 * b) },
    };
  },
  mouse: (t, o) => {
    const g = (o.go || 0) * TAU,
      w = o.go === undefined ? 0 : 1;
    return {
      tail: { r: wob(t, w ? 9 : 1.6, 0.22, o.seed) },
      footA: { r: w * 0.9 * sin(g) },
      footB: { r: -w * 0.9 * sin(g) },
      body: { y: w * 3 * abs(sin(g)), r: w * 0.05 * sin(g) + (w ? 0 : wob(t, 11, 0.008)) },
      ear: { r: wob(t, 1.7, 0.1, o.seed), y: w * 3 * abs(sin(g)) },
    };
  },
  goose: (t, o) => {
    const g = (o.go || 0) * TAU,
      w = o.go === undefined ? 0 : 1,
      h = o.honk || 0;
    return {
      legA: { r: w * 0.4 * sin(g) },
      legB: { r: -w * 0.4 * sin(g) },
      body: { r: wob(t, 0.9, 0.012) + w * 0.04 * sin(g) },
      neck: { r: (o.neck ?? -0.1) + wob(t, 0.7, 0.05, o.seed) + h * 0.3 },
      head: { r: (o.look ?? -0.35) + wob(t, 0.7, 0.1, o.seed + 1.5) + h * 0.55 },
      wing: { r: wob(t, 1.1, 0.03) - h * (0.7 + 0.5 * sin(t * 22)), ky: 1 - h * 0.1 },
    };
  },
  gosling: (t, o) => {
    const g = (o.go ?? t * 0.6 + o.seed) * TAU;
    return {
      body: { r: 0.07 * sin(g), y: abs(sin(g)) * 2 },
      head: { r: -0.05 * sin(g) + wob(t, 1.3, 0.12, o.seed * 4), y: abs(sin(g)) * 2 },
    };
  },
  penguin: (t, o) => {
    const g = (o.go || 0) * TAU,
      w = o.go === undefined ? 0 : 1,
      c = o.duck || 0;
    return {
      body: { r: w * 0.09 * sin(g) + wob(t, 1.2, 0.015, o.seed) },
      head: { r: wob(t, 0.8, 0.09, o.seed * 3) + (o.nod || 0), y: -c * 10 + wob(t, 2.0, 1, o.seed) },
      flipF: { r: (o.flipF ?? wob(t, 1.3, 0.06, o.seed) - 0.05) - c * 2.25, x: c * 4 },
      flipB: { r: (o.flipB ?? wob(t, 1.5, 0.06, o.seed) + 0.05) + c * 2.25, x: -c * 4 },
      ...blink(t, 1, o.seed),
      ...(c > 0.5 || o.shut ? { lid: {} } : {}),
    };
  },
  fetch: (t, o) => {
    const c = o.duck || 0;
    return {
      tail: { r: (o.glad ? 0.55 : 0.2) * sin(t * (o.glad ? 15 : 5.5)) - c * 0.6 },
      body: { r: wob(t, 1.1, 0.012, o.seed) },
      head: { r: wob(t, 0.6, 0.12, o.seed * 3) - c * 0.25, y: -c * 14 + wob(t, 1.9, 1.2, o.seed) },
      ...blink(t, 1, o.seed),
      ...(c > 0.5 ? { lid: {} } : {}),
    };
  },
  moth: (t, o) => {
    const f = abs(cos(t * (o.rest ? 1.3 : 9) + o.seed * 9));
    return { wingL: { kx: 0.12 + 0.88 * f }, wingR: { kx: 0.12 + 0.88 * f } };
  },
  jay: (t, o) => {
    const f = o.sit ? 0 : sin(t * 11 + o.seed * 9);
    return {
      wingF: { r: -0.25 + f * 0.75, ky: 0.55 + 0.45 * abs(f + 0.2) },
      wingB: { r: 0.1 + f * 0.7, ky: 0.5 + 0.5 * abs(f) },
      tail: { r: wob(t, 2, 0.08) },
      body: { r: 0.04 * f, y: -4 * f },
      ...(o.sit ? { wingF: { r: 0.25, ky: 0.5 }, wingB: { off: 1 } } : {}),
    };
  },
};
for (const [a, b] of [
  ['knight', 'bunny'],
  ['mason', 'bunny'],
  ['hare', 'bunny'],
  ['scribe', 'penguin'],
  ['botch', 'penguin'],
])
  MOVE[a] = MOVE[b];
