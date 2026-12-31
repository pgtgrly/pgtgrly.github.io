/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, who is the armourer here: enamelled orange over tin, a leather apron, a hammer that he doesn't put down. And Fetch, his
// dog, in a small cloth like the horses wear. He carries lances. Both are built once and move at their joints.
// Botch is one metre high, looks along z and stands on y = 0. So does Fetch.
import { sin, cos, PI, TAU, max, min, mix, hypot } from './paintbox.js';
import { axis, times, turned, unit, cross, between } from './eye.js';
import { MATT, METAL, LAMP, GLASS, CLOTH, PATTERNS } from './solids.js';
import { lance } from './riders.js';

export const LIMBS = ['botch', 'head', 'eyes', 'armL', 'foreL', 'armR', 'foreR', 'hammer', 'horn', 'fetch', 'nose', 'looks', 'ear', 'tail', 'legA', 'legB', 'stick', 'bird', 'lantern', 'rag', 'crest']; // prettier-ignore
export const L = Object.fromEntries(LIMBS.map((n, i) => [n, i]));
const ORANGE = '#f0701c',
  RUST = '#b8440f',
  CREAM = '#f7ecd6',
  TEAL = '#1d6f6c',
  DARK = '#2a2526',
  SCREEN = '#0b1116',
  LIGHT = '#d8fff4';
const ARM = 0.2; // each half of an arm

export function crew(g, { fine }) {
  const f = fine ? 14 : 8,
    s = fine ? 8 : 5,
    on = (joint, more) => g.look({ joint: L[joint], other: 0, share: 0, how: 0, kind: MATT, gloss: 0.8, b: CREAM, ...more }); // prettier-ignore
  g.at();
  g.group('botch');
  for (const x of [-1, 1]) {
    on('botch', { a: DARK, gloss: 0.3 });
    g.pipe([[0.1 * x, 0.24, 0], [0.105 * x, 0.08, 0.01]], 0.05, { round: s }); // prettier-ignore
    on('botch', { a: ORANGE });
    g.egg([0.11 * x, 0.045, 0.045], [0.085, 0.05, 0.115], { square: 0.75, fine: s });
  }
  g.egg([0, 0.36, 0], [0.19, 0.17, 0.155], { square: 0.72, fine: f });
  // the apron, with two pockets of nails
  on('botch', { a: '#6e3a1e', gloss: 0.35 });
  g.egg([0, 0.31, 0.035], [0.172, 0.165, 0.137], { square: 0.7, fine: f });
  g.egg([-0.07, 0.27, 0.165], [0.05, 0.045, 0.02], { square: 0.6, fine: s });
  g.egg([0.07, 0.27, 0.165], [0.05, 0.045, 0.02], { square: 0.6, fine: s });
  on('botch', { a: '#d8dbe0', kind: METAL });
  for (const [x, y] of [[-0.09, 0.33], [-0.07, 0.345], [-0.055, 0.33], [0.075, 0.34]]) g.pipe([[x, 0.27, 0.165], [x + 0.01, y, 0.172]], 0.007, { round: 4 }); // prettier-ignore
  on('botch', { a: DARK, gloss: 0.3 });
  g.pipe([[0, 0.5, 0], [0, 0.56, 0]], 0.07, { round: f }); // prettier-ignore
  // his head turns round his neck
  on('head', { a: ORANGE });
  g.egg([0, 0.76, 0], [0.29, 0.245, 0.25], { square: 0.7, fine: f + 4 });
  on('head', { a: SCREEN, kind: GLASS, gloss: 1 });
  g.egg([0, 0.76, 0.095], [0.238, 0.188, 0.17], { square: 0.66, fine: f + 4 });
  for (const x of [-1, 1]) {
    on('head', { a: CREAM });
    g.egg([0.297 * x, 0.76, -0.005], [0.04, 0.08, 0.08], { square: 0.7, fine: s });
    on('head', { a: '#d8dbe0', kind: METAL });
    g.egg([0.333 * x, 0.76, -0.005], [0.012, 0.03, 0.03], { fine: s });
    for (const y of [-1, 1]) g.egg([0.235 * x, 0.76 + 0.17 * y, 0.128], [0.014, 0.014, 0.014], { fine: 5 });
    on('eyes', { a: LIGHT, kind: LAMP, how: 34 });
    g.egg([0.088 * x, 0.765, 0.262], [0.042, 0.082, 0.012], { square: 0.75, fine: s });
  }
  on('head', { a: '#c4c8cd', kind: METAL });
  g.pipe([[0.06, 0.99, 0], [0.066, 1.08, 0], [0.1, 1.14, 0], [0.155, 1.17, 0], [0.2, 1.155, 0]], 0.013, { round: 6 }); // prettier-ignore
  on('head', { a: RUST, gloss: 1 });
  g.egg([0.215, 1.15, 0], [0.042, 0.042, 0.042], { fine: s });
  for (const n of ['L', 'R']) {
    on('arm' + n, { a: ORANGE });
    g.egg([0, 0, 0], [0.055, 0.055, 0.055], { fine: s });
    on('arm' + n, { a: DARK, gloss: 0.4 });
    g.pipe([[0, 0, 0], [0, ARM, 0]], 0.032, { round: s }); // prettier-ignore
    on('fore' + n, { a: DARK, gloss: 0.4 });
    g.pipe([[0, 0, 0], [0, ARM * 0.7, 0]], 0.034, { round: s }); // prettier-ignore
    on('fore' + n, { a: ORANGE });
    g.egg([0, ARM * 0.98, 0], [0.07, 0.078, 0.062], { square: 0.8, fine: s });
    g.egg([0.052, ARM * 0.92, 0.03], [0.03, 0.045, 0.03], { fine: 5 });
  }
  g.group('hammer');
  on('hammer', { a: '#a8713f', gloss: 0.5 });
  g.pipe([[0, -0.06, 0], [0, 0.32, 0]], 0.02, { round: s }); // prettier-ignore
  on('hammer', { a: '#c3c8d0', kind: METAL });
  g.pipe([[0, 0.31, -0.11], [0, 0.31, 0.1]], 0.05, { round: fine ? 12 : 8 }); // prettier-ignore
  g.pipe([[0, 0.31, 0.09], [0, 0.31, 0.12]], 0.06, { round: fine ? 12 : 8 }); // prettier-ignore

  g.group('fetch');
  on('fetch', { a: CREAM });
  g.egg([0, 0.4, -0.1], [0.165, 0.155, 0.28], { square: 0.78, fine: f });
  g.pipe([[0, 0.46, 0.08], [0, 0.57, 0.16]], 0.105, { round: f }); // prettier-ignore
  for (const [x, z, j] of [[-0.1, 0.09, 'legA'], [0.1, 0.09, 'legB'], [-0.1, -0.28, 'legB'], [0.1, -0.28, 'legA']]) {
    on(j, { a: CREAM });
    g.pipe([[x, 0.33, z], [x, 0.18, z + 0.01], [x, 0.07, z]], 0.054, { round: s });
    on(j, { a: TEAL });
    g.egg([x, 0.045, z + 0.025], [0.068, 0.048, 0.085], { square: 0.8, fine: s });
  } // prettier-ignore
  // his cloth, in teal and gold like a small horse
  on('fetch', { a: TEAL, b: '#f3c24a', kind: CLOTH, how: PATTERNS.stripes, gloss: 0.2 });
  g.net(fine ? 10 : 6, fine ? 22 : 12, (i, j) => {
    const a = (j * 1.36 - 0.68) * PI,
      z = -0.39 + 0.42 * i,
      r = 1 + 0.03 * sin(j * 60);
    return [[0.182 * sin(a) * r, 0.405 + 0.172 * max(-0.95, cos(a) * r - (Math.abs(j - 0.5) > 0.38 ? 0.35 : 0)), z], [sin(a), cos(a), 0]]; // prettier-ignore
  });
  on('fetch', { a: ORANGE, gloss: 0.7 });
  g.pipe(Array.from({ length: 13 }, (_, i) => [0.118 * sin((i / 12) * TAU), 0.55 - 0.05 * cos((i / 12) * TAU), 0.145 + 0.11 * cos((i / 12) * TAU)]), 0.024, { round: 6, ends: false }); // prettier-ignore
  on('nose', { a: CREAM });
  g.egg([0, 0.7, 0.24], [0.21, 0.175, 0.185], { square: 0.74, fine: f });
  g.egg([0, 0.61, 0.42], [0.092, 0.068, 0.12], { square: 0.85, fine: f });
  on('nose', { a: DARK, gloss: 1 });
  g.egg([0, 0.645, 0.53], [0.038, 0.03, 0.028], { fine: s });
  on('nose', { a: SCREEN, kind: GLASS, gloss: 1 });
  g.egg([0, 0.735, 0.325], [0.16, 0.11, 0.12], { square: 0.68, fine: f });
  on('looks', { a: LIGHT, kind: LAMP, how: 34 });
  for (const x of [-1, 1]) g.egg([0.062 * x, 0.74, 0.443], [0.03, 0.05, 0.01], { square: 0.8, fine: s });
  on('nose', { a: TEAL });
  g.egg([0.16, 0.8, 0.2], [0.05, 0.14, 0.075], { square: 0.85, fine: s, tilt: 0.75 });
  on('ear', { a: TEAL });
  g.egg([0, -0.12, 0], [0.042, 0.165, 0.08], { square: 0.85, fine: s });
  on('tail', { a: '#c4c8cd', kind: METAL });
  g.pipe([[0, 0, 0], [0, 0.07, -0.06], [0, 0.1, -0.13], [0, 0.17, -0.15], [0, 0.21, -0.21], [0, 0.29, -0.22]], 0.017, { round: 6 }); // prettier-ignore
  on('tail', { a: ORANGE });
  g.egg([0, 0.3, -0.22], [0.036, 0.036, 0.036], { fine: 5 });

  // a lance, for carrying in the mouth
  g.group('stick');
  lance(g, on, 'stick', ['#c0232f', '#f6e6c4'], [0, 0, 0], fine, 1.5);
  // a trumpet, long and straight, and what hangs from it
  g.group('horn');
  on('horn', { a: '#f2b93f', kind: METAL, gloss: 0.9 });
  g.pipe([[0, 0, 0], [0, 0, 0.04], [0, 0, 0.75], [0, 0, 0.95], [0, 0, 1.06], [0, 0, 1.12]], (t) => (t < 0.12 ? 0.035 : t > 0.95 ? 0.13 : t > 0.75 ? 0.075 : t > 0.55 ? 0.034 : 0.02), { round: fine ? 16 : 9, ends: false }); // prettier-ignore
  g.egg([0, 0, 0.42], [0.036, 0.036, 0.05], { fine: s });
  on('horn', { a: '#b01c2a', b: '#f3c24a', kind: CLOTH, how: PATTERNS.semy, gloss: 0.2 });
  g.net(fine ? 8 : 3, fine ? 10 : 5, (i, j) => [[0.02 * sin(j * 9 + i * 3) * i, -0.02 - 0.42 * i + (i > 0.9 ? 0.09 * Math.abs(j - 0.5) * 2 : 0), 0.14 + 0.56 * j], [1, 0, 0.2 * cos(j * 9)]]); // prettier-ignore

  g.group('lantern');
  on('lantern', { a: '#ffd27a', kind: LAMP, how: 120 });
  g.egg([0, 0, 0], [0.03, 0.045, 0.03], { fine: s });
  on('lantern', { a: '#3b2c22', kind: METAL });
  for (let i = 0; i < 4; i++) g.pipe([[0.05 * cos((i * PI) / 2), -0.07, 0.05 * sin((i * PI) / 2)], [0.05 * cos((i * PI) / 2), 0.07, 0.05 * sin((i * PI) / 2)]], 0.006, { round: 4 }); // prettier-ignore
  g.egg([0, 0.08, 0], [0.065, 0.025, 0.065], { fine: s });
  g.egg([0, -0.08, 0], [0.065, 0.014, 0.065], { fine: s });

  // what he wipes the slit with. Measured in helmets, like the lantern when it is in there
  g.group('rag');
  on('rag', { a: '#a9552e', b: '#e9cf9c', kind: CLOTH, how: PATTERNS.chequer, gloss: 0.1 });
  g.net(fine ? 14 : 7, fine ? 40 : 18, (i, j) => [[(j - 0.5) * 5.2, 0.75 - 1.5 * i + 0.1 * sin(j * 17) * i, 0.1 * sin(j * 31 + i * 3) + 0.06 * sin(j * 11 - i * 7)], [-0.6 * cos(j * 31 + i * 3), 0.2 * cos(j * 11 - i * 7), 1]]); // prettier-ignore

  // what a helmet wears on top
  g.group('crest');
  // a cloth that hangs down behind it, cut into tongues, gold underneath, and a wreath to hold it
  for (const [k, c] of [[0, '#f0b434'], [1, '#a81826']]) {
    on('crest', { a: c, b: c, kind: CLOTH, how: 0, gloss: 0.15 });
    g.net(fine ? 24 : 11, fine ? 48 : 20, (i, j) => {
      const w = (j * 2 - 1) * (0.62 - 0.05 * k),
        tongue = 1 - 0.26 * Math.abs(((j * 5 + 0.5 * k) % 1) * 2 - 1) - 0.34 * w * w,
        l = i * tongue * (1.05 - 0.09 * k),
        over = min(1, l * 3.2),
        down = max(0, l - 0.24),
        fold = (0.05 * sin(j * 30 + k) + 0.03 * sin(j * 53 + i * 3)) * i,
        r = 0.36 + 0.56 * sin(over * PI * 0.5) + 0.05 * k + fold + 0.3 * down;
      return [[(0.7 + 0.5 * down) * r * w * 1.5, 1.52 - 0.12 * (1 - cos(over * PI * 0.5)) - 1.6 * down + 0.03 * k, r * cos(w * 0.7)], [w + 1.2 * cos(j * 30 + k) * i * 0.4, 0.5 * (1 - i), 1]]; // prettier-ignore
    });
  } // prettier-ignore
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    on('crest', { a: i % 2 ? '#f0b434' : '#a81826', kind: MATT, gloss: 0.3 });
    g.egg([0.42 * cos(a), 1.53, 0.42 * sin(a)], [0.15, 0.085, 0.09], { fine: s, tilt: 0.4 });
  }
  // two horns, in bands, out to the sides and up
  for (const x of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const on1 = (t) => {
        const a = t * 1.9;
        return [x * (0.3 + 1.2 * sin(a * 0.86)), 1.55 + 0.26 * (1 - cos(a)), 0];
      };
      on('crest', { a: i % 2 ? '#a81826' : '#f3e3c0', kind: MATT, gloss: 0.5 });
      const from = i / 9,
        to = (i + 1) / 9;
      g.pipe([on1(from), on1(mix(from, to, 0.5)), on1(to)], (t) => 0.105 * (1 - 0.82 * mix(from, to, t) ** 1.4), { round: fine ? 14 : 7, ends: i === 8 }); // prettier-ignore
    }

  g.group('bird');
  on('bird', { a: '#2b3040', gloss: 1 });
  g.egg([0, 0.055, 0], [0.035, 0.038, 0.06], { fine: s, nod: -0.4 });
  g.egg([0, 0.105, 0.045], [0.026, 0.026, 0.029], { fine: s });
  g.pipe([[0, 0.05, -0.05], [0, 0.02, -0.13]], 0.014, { round: 5 }); // prettier-ignore
  on('bird', { a: '#eab044' });
  g.pipe([[0, 0.104, 0.07], [0, 0.098, 0.105]], (t) => 0.009 * (1 - t) + 0.002, { round: 5 }); // prettier-ignore
  for (const x of [-1, 1]) g.pipe([[0.012 * x, 0.025, 0], [0.014 * x, 0, 0.008]], 0.004, { round: 4 }); // prettier-ignore
  g.group('');
}

/* ---- how they stand ---- */
const X = (a) => axis([1, 0, 0], a),
  Y = (a) => axis([0, 1, 0], a),
  Z = (a) => axis([0, 0, 1], a),
  NONE = [0, 0, 0, 1];
export const turns = { X, Y, Z };
const add = (a, b) => a.map((v, i) => v + b[i]);
// the turn that brings straight up into this direction
export function upTo(way) {
  const [x, y, z] = unit(way);
  if (y < -0.9999) return X(PI);
  const q = [z, 0, -x, 1 + y],
    l = hypot(...q);
  return q.map((v) => v / l);
}
// turned round a place that stays
const round = (q, pivot, base) => ({ q: times(base.q, q), at: add(base.at, turned(base.q, pivot.map((v, i) => v - turned(q, pivot)[i]))) }); // prettier-ignore

// `set(limb, turn, place, size)`. at, yaw, size: where he stands. look: his head to the side and up. left, right: where his hands
// are, seen from him. hold: how the hammer lies in his right hand, or the trumpet at his mouth
export function botch(
  set,
  {
    at,
    q,
    yaw = 0,
    size = 1,
    look = [0, 0, 0],
    left,
    right,
    tool,
    blink = 0,
    wide = 1,
    lean = 0,
    squash = 1,
  },
) {
  const base = { q: times(q ?? Y(yaw), X(lean)), at };
  const place = (p) =>
    add(
      at,
      turned(
        base.q,
        p.map((v) => v * size),
      ),
    );
  set(L.botch, base.q, at, size);
  void squash;
  const turn = times(Y(look[0]), times(X(-look[1]), Z(look[2] ?? 0))),
    neck = [0, 0.56, 0];
  const h = {
    q: times(base.q, turn),
    at: place(
      add(
        neck,
        turned(turn, neck).map((v) => -v),
      ),
    ),
  };
  set(L.head, h.q, h.at, size);
  // eyes shut by going behind the glass
  set(L.eyes, h.q, add(h.at, turned(h.q, [0, 0, -0.03 * blink * size])), size * (0.9 + 0.1 * wide));
  const out = {};
  for (const [side, n] of [[-1, 'R'], [1, 'L']]) {
    const root = [0.2 * side, 0.43, 0.02],
      want = (side < 0 ? right : left) ?? [0.3 * side, 0.16, 0.08];
    let d = want.map((v, i) => v - root[i]),
      l = hypot(...d);
    const most = ARM * 1.98;
    if (l > most) [d, l] = [d.map((v) => (v * most) / l), most];
    // the elbow goes out and down
    const mid = l / 2,
      off = Math.sqrt(max(0, ARM * ARM - mid * mid)),
      w = unit(d),
      bow = unit(cross(cross(w, unit([side * 0.8, -0.7, -0.35])), w));
    const elbow = root.map((v, i) => v + w[i] * mid + bow[i] * off),
      hand = root.map((v, i) => v + d[i]);
    set(L['arm' + n], times(base.q, upTo(elbow.map((v, i) => v - root[i]))), place(root), size);
    const fore = times(base.q, upTo(hand.map((v, i) => v - elbow[i])));
    set(L['fore' + n], fore, place(elbow), size);
    out[n] = place(hand);
  } // prettier-ignore
  if (tool) set(L.hammer, times(base.q, tool), out.R, size);
  return { ...out, place, q: base.q, head: h };
}
export function fetch(
  set,
  { at, q, yaw = 0, size = 1, look = [0, 0, 0], step = 0, walk = 0, wag = 0, blink = 0, sit = 0, ear = 0 },
) {
  const base = { q: times(q ?? Y(yaw), X(-0.55 * sit)), at };
  const place = (p) =>
    add(
      at,
      turned(
        base.q,
        p.map((v) => v * size),
      ),
    );
  const joint = (name, pivot, turn, from = NONE, own = [0, 0, 0]) => {
    const k = times(from, turn);
    set(L[name], times(base.q, k), place(add(pivot, turned(k, own.map((v, i) => v - pivot[i])))), size); // prettier-ignore
  };
  set(L.fetch, base.q, at, size);
  const s = sin(step * TAU) * 0.55 * walk;
  joint('legA', [0, 0.36, -0.08], X(s));
  joint('legB', [0, 0.36, -0.08], X(-s));
  const turn = times(X(0.5 * sit), times(Y(look[0]), times(X(-look[1]), Z(look[2] ?? 0)))),
    neck = [0, 0.57, 0.16];
  const h = {
    q: times(base.q, turn),
    at: place(
      add(
        neck,
        turned(turn, neck).map((v) => -v),
      ),
    ),
  };
  set(L.nose, h.q, h.at, size);
  set(L.looks, h.q, add(h.at, turned(h.q, [0, 0, -0.03 * blink * size])), size);
  set(L.ear, times(h.q, Z(-0.3 - ear)), add(h.at, turned(h.q, [-0.2 * size, 0.83 * size, 0.2 * size])), size);
  set(L.tail, times(base.q, Z(0.5 * sin(wag * TAU))), place([0, 0.5, -0.36]), size);
  return { place, q: base.q, head: h };
}
export { round, between };
