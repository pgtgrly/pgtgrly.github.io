/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bomb sewn inside: its fuse, and the picture it leaves.
import { state } from './state.js';
import { unit, cross, sub } from './stage.js';
import { PI, sin, cos, min, max, hypot, sqrt, $, CLOTHS, BOOM, LINING, hex } from './insideout.js';
import { S, leaves, sewn } from './ball.js';

export const setBlown = (v) => {
  state.blown = v;
  leaves[2].classList.toggle('blown', v);
  $('[data-bang]').textContent = v ? 'Put it back' : sewn() ? 'Flip it' : 'Set it off';
};
export const clothOf = (i) => (i === 2 && state.blown ? 'boom' : i),
  C = (k) => {
    if (k === 2 || k === 'boom') {
      const app = sewn();
      if (app) {
        const silk = { attract: '#172b64', orbit: '#24133f', pour: '#052f41' }[app.motion] ?? '#3c2044';
        const reverse = k === 'boom';
        return {
          ...(reverse ? BOOM : CLOTHS[2]),
          kind: 0,
          col: hex(reverse ? '#ffedc9' : silk),
          disc: 0,
        };
      }
    }
    return k === 'boom' ? BOOM : k === 'lining' ? LINING : CLOTHS[k];
  };
/* fuse */
export const fuseN = 40,
  fuseR = 9,
  path = (f) => [
    0.1 + 0.3 * f + 0.1 * sin(f * 4),
    0.985 + 0.3 * sin(f * 2.3) * (1 - 0.25 * f),
    0.02 + 0.1 * sin(f * 5),
  ],
  rope = (() => {
    const p = [],
      n = [],
      ix = [];
    for (let i = 0; i <= fuseN; i++) {
      const f = i / fuseN,
        c = path(f),
        d = unit(sub(path(f + 0.01), path(f - 0.01))),
        a = unit(cross(d, [0, 0, 1])),
        b = cross(d, a);
      for (let j = 0; j <= fuseR; j++) {
        const g = (j / fuseR) * 2 * PI,
          v = a.map((x, k) => x * cos(g) + b[k] * sin(g));
        p.push(...c.map((x, k) => x + v[k] * 0.03));
        n.push(...v);
      }
    }
    for (let i = 0; i < fuseN; i++)
      for (let j = 0; j < fuseR; j++) {
        const a = i * (fuseR + 1) + j,
          b = a + fuseR + 1;
        ix.push(a, a + 1, b, b, a + 1, b + 1);
      }
    return S.solid(p, n, ix);
  })();
const lathe = (prof) => {
  const p = [],
    n = [],
    ix = [],
    M = 28;
  prof.forEach(([r, y], i) => {
    const a = prof[max(0, i - 1)],
      b = prof[min(prof.length - 1, i + 1)],
      l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
    for (let j = 0; j <= M; j++) {
      const g = (j / M) * 2 * PI;
      p.push(r * cos(g), y, r * sin(g));
      n.push((cos(g) * (b[1] - a[1])) / l, -(b[0] - a[0]) / l, (sin(g) * (b[1] - a[1])) / l);
    }
  });
  for (let i = 0; i < prof.length - 1; i++)
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j,
        b = a + M + 1;
      ix.push(a, b, a + 1, b, b + 1, a + 1);
    }
  return S.solid(p, n, ix);
};
export const cap = lathe([
    [0, 0.97],
    [0.17, 0.97],
    [0.19, 0.985],
    [0.19, 1.055],
    [0.175, 1.075],
    [0.05, 1.08],
    [0, 1.08],
  ]),
  needle = lathe([
    [0, 0],
    [0.004, 0.02],
    [0.011, 0.12],
    [0.013, 0.3],
    [0.011, 0.34],
    [0, 0.345],
  ]);
export const star = (() => {
  const p = [],
    n = [],
    ix = [];
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * PI,
      dx = cos(a),
      dy = sin(a),
      o = p.length / 3;
    for (const [s, w, z] of [
      [-1, -1, 1],
      [1, -1, 1],
      [1, 1, 1],
      [-1, 1, 1],
    ]) {
      p.push(dx * s * 0.15 - dy * w * 0.032, dy * s * 0.15 + dx * w * 0.032, 0.012 * z + k * 0.002);
      n.push(0, 0, 1);
    }
    ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  return S.solid(p, n, ix);
})();
export const sparks = [];
export let sparkInk = [1, 0.6, 0.2];
export const burst = (n, at, sp, ink) => {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 2 * PI,
      b = Math.random() * 2 - 1,
      r = sqrt(1 - b * b),
      v = sp * (0.4 + Math.random());
    sparks.push({ p: [...at], v: [r * cos(a) * v, b * v, r * sin(a) * v], a: 1, d: 0.8 + Math.random() });
  }
  if (ink) sparkInk = ink;
};
