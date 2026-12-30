/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two horses and the knight on one of them. They look along z and stand on y = 0; the second one is yours, so nobody sees who
// sits on it. The bodies are sculpted once, and bend at their joints when they run.
import { sin, cos, PI, TAU, max, min, ease, mix } from './paintbox.js';
import { axis, times, turned } from './eye.js';
import { rod, form, sculpt } from './sculpt.js';
import { CLOTH, METAL, MATT, HAIR, GLASS, PATTERNS, shareOf } from './solids.js';

export const PARTS = ['body', 'neck', 'head', 'tail', 'fl1', 'fl2', 'fl3', 'fr1', 'fr2', 'fr3', 'hl1', 'hl2', 'hl3', 'hr1', 'hr2', 'hr3', 'torso', 'helm', 'armR', 'foreR', 'lance', 'shield']; // prettier-ignore
const J = Object.fromEntries(PARTS.map((n, i) => [n, i]));
// where each of them turns, and what it hangs on
const PIVOT = {
  body: [[0, 1.2, -0.1]],
  neck: [[0, 1.36, 0.56], 'body'],
  head: [[0, 2.0, 1.04], 'neck'],
  tail: [[0, 1.42, -0.98], 'body'],
  fl1: [[0.19, 1.12, 0.5], 'body'],
  fl2: [[0.19, 0.66, 0.5], 'fl1'],
  fl3: [[0.19, 0.25, 0.48], 'fl2'],
  fr1: [[-0.19, 1.12, 0.5], 'body'],
  fr2: [[-0.19, 0.66, 0.5], 'fr1'],
  fr3: [[-0.19, 0.25, 0.48], 'fr2'],
  hl1: [[0.2, 1.2, -0.66], 'body'],
  hl2: [[0.21, 0.8, -0.54], 'hl1'],
  hl3: [[0.21, 0.56, -0.82], 'hl2'],
  hr1: [[-0.2, 1.2, -0.66], 'body'],
  hr2: [[-0.21, 0.8, -0.54], 'hr1'],
  hr3: [[-0.21, 0.56, -0.82], 'hr2'],
  torso: [[0, 1.7, -0.08], 'body'],
  helm: [[0, 2.36, -0.04], 'torso'],
  armR: [[-0.3, 2.24, -0.04], 'torso'],
  foreR: [[-0.47, 1.98, 0.0], 'armR'],
  lance: [[-0.36, 2.0, 0.28], 'foreR'],
  shield: [[0.26, 2.06, 0.2], 'torso'],
};

const leg = (n, x, front) =>
  front
    ? [
        rod([x, 1.12, 0.5], 0.17, [x, 0.68, 0.5], 0.09, { joint: J[n + 1] }),
        rod([x, 0.66, 0.5], 0.085, [x, 0.27, 0.48], 0.058, { joint: J[n + 2], soft: 0.05 }),
        rod([x, 0.24, 0.47], 0.075, [x, 0.08, 0.54], 0.105, { joint: J[n + 3], soft: 0.05 }),
      ]
    : [
        rod([x, 1.18, -0.66], 0.24, [x, 0.82, -0.54], 0.15, { joint: J[n + 1] }),
        rod([x, 0.8, -0.55], 0.13, [x, 0.57, -0.81], 0.078, { joint: J[n + 2], soft: 0.06 }),
        rod([x, 0.56, -0.82], 0.075, [x, 0.26, -0.76], 0.06, { joint: J[n + 3], soft: 0.05 }),
        rod([x, 0.24, -0.76], 0.072, [x, 0.08, -0.68], 0.105, { joint: J[n + 3], soft: 0.05 }),
      ];
const HEAD = [
  rod([0, 1.86, 0.98], 0.18, [0, 2.06, 1.1], 0.15, { wide: 0.74, joint: J.head }),
  rod([0, 2.07, 1.14], 0.15, [0, 1.82, 1.42], 0.108, { wide: 0.78, joint: J.head }),
  rod([0, 1.82, 1.42], 0.105, [0, 1.7, 1.55], 0.104, { wide: 0.86, joint: J.head }),
  rod([0, 1.93, 1.14], 0.115, [0, 1.8, 1.28], 0.09, { wide: 0.72, joint: J.head }),
  ...[-1, 1].map((x) => rod([0.075 * x, 2.18, 1.08], 0.045, [0.1 * x, 2.4, 1.1], 0.012, { joint: J.head, soft: 0.04 })), // prettier-ignore
];
const NECK = [rod([0, 1.4, 0.6], 0.29, [0, 1.88, 0.98], 0.185, { wide: 0.7, joint: J.neck })];
const TRUNK = [
  rod([0, 1.18, 0.46], 0.34, [0, 1.2, -0.1], 0.35, { wide: 0.94, joint: J.body }),
  rod([0, 1.2, -0.1], 0.35, [0, 1.26, -0.62], 0.38, { wide: 0.94, joint: J.body }),
];
const LEGS = [...leg('fl', 0.19, 1), ...leg('fr', -0.19, 1), ...leg('hl', 0.21), ...leg('hr', -0.21)];
// the cloth over him: close on the back and the neck, in folds down to his knees
const wider = (p, by) => ({ ...p, ra: p.ra + by, rb: p.rb + by });
const SKIRT = form(
  (x, y, z) => {
    const t = max(0, min(1, (1.32 - y) / 0.86)),
      w = 0.36 + 0.15 * t,
      l = 0.95 + 0.1 * t,
      a = Math.atan2(x / w, (z + 0.06) / l);
    const q = (Math.abs(x / w) ** 2.7 + Math.abs((z + 0.06) / l) ** 2.7) ** (1 / 2.7),
      folds = 0.034 * t * sin(a * 19 + 2.2 * sin(a * 3)) + 0.02 * t * sin(a * 41);
    return max((q - 1) * 0.42 + folds, 0.47 + 0.04 * sin(a * 9) - y, y - 1.32);
  },
  [-0.62, 0.42, -1.22],
  [0.62, 1.36, 1.1],
  { joint: J.body, soft: 0.12 },
);

export function* riders(g, { fine }) {
  const cell = fine ? 0.032 : 0.058,
    yours = PARTS.length;
  const bare = yield* sculpt([...TRUNK, ...NECK, ...HEAD, ...LEGS], { cell, soft: 0.11 });
  const cape = yield* sculpt(
    [SKIRT, ...TRUNK.map((p) => wider(p, 0.05)), wider(NECK[0], 0.045), { ...wider(HEAD[0], 0.035) }],
    { cell, soft: 0.12 },
  );
  // the hem follows the legs under it
  const kicked = (p, from) => {
    const n = cape.near(p),
      low = ease((1.05 - p[1]) / 0.6) * 0.75;
    if (n.joint !== J.body || low <= 0) return { joint: from + n.joint, other: from + n.other, share: shareOf(n.share) };
    const l = (p[2] > -0.1 ? 'f' : 'h') + (p[0] > 0 ? 'l' : 'r') + '1';
    return { joint: from + J.body, other: from + J[l], share: shareOf(low * 0.62 * min(1, Math.abs(p[2] + 0.1) / 0.45)) };
  }; // prettier-ignore

  for (const [name, from, of] of [
    ['foe', 0, { coat: '#2a1d1e', legs: '#3a2a28', hair: '#1c1416', cape: ['#b01c2a', '#f2dfb6'], how: PATTERNS.lozenge, trim: '#e6a92e', saddle: '#5b1f1c' }], // prettier-ignore
    ['mount', yours, { coat: '#b4835a', legs: '#efe2cd', hair: '#f4e2bd', cape: ['#1d4f96', '#f3c24a'], how: PATTERNS.semy, trim: '#f3c24a', saddle: '#7a2d22' }], // prettier-ignore
  ]) {
    const to = (joint, more) => g.look({ joint: from + J[joint], other: 0, share: 0, how: 0, ...more });
    g.at();
    g.group(name);
    to('body', { a: of.coat, b: of.legs, kind: MATT, gloss: 0.32 });
    const coat = g.look({}),
      sock = g.look({ a: of.legs }),
      hoof = g.look({ a: '#2b2422' });
    g.shape(bare, (p) => {
      const n = bare.near(p),
        k = ease((0.75 - p[1]) / 0.3);
      const c = p[1] < 0.075 ? hoof.a : coat.a.map((v, i) => mix(v, sock.a[i], k));
      return { a: c, joint: from + n.joint, other: from + n.other, share: shareOf(n.share) };
    });
    yield;
    to('body', { a: of.cape[0], b: of.cape[1], kind: CLOTH, how: of.how + 16, gloss: 0.25 });
    g.shape(cape, (p) => kicked(p, from));
    yield;
    // his face: steel on his forehead, a bridle, and an eye that shines
    to('head', { a: '#c9cdd2', b: '#f0c45a', kind: METAL, gloss: 0.8 });
    g.egg([0, 2.05, 1.25], [0.085, 0.24, 0.05], { square: 0.8, nod: 0.82, fine: fine ? 10 : 6 });
    g.look({ a: '#e9b544' });
    g.egg([0, 2.17, 1.27], [0.034, 0.034, 0.034], { fine: 6 });
    g.pipe([[0, 2.17, 1.27], [0, 2.3, 1.43]], (t) => 0.02 * (1 - t) + 0.003, { round: 6 }); // prettier-ignore
    for (const x of [-1, 1]) {
      g.egg([0.115 * x, 1.82, 1.42], [0.02, 0.04, 0.04], { fine: 6 });
      g.look({ a: '#120c0c', kind: GLASS, gloss: 1 });
      g.egg([0.108 * x, 2.05, 1.21], [0.022, 0.036, 0.04], { fine: 6 });
      g.look({ a: '#e9b544', kind: METAL, gloss: 0.8 });
    }
    g.look({ a: of.trim, kind: CLOTH, how: 0 });
    g.pipe(Array.from({ length: 13 }, (_, i) => [0.106 * sin((i / 12) * TAU), 1.8 + 0.09 * cos((i / 12) * TAU), 1.42 + 0.075 * cos((i / 12) * TAU)]), 0.012, { round: 5, ends: false }); // prettier-ignore
    // mane and tail: locks that hang on their root
    to('neck', { a: of.hair, b: of.hair, kind: HAIR, gloss: 0.4 });
    const locks = fine ? 15 : 9;
    for (let i = 0; i < locks; i++) {
      const k = i / (locks - 1),
        root = [0, mix(1.72, 2.24, k), mix(0.42, 1.04, k)],
        side = i % 2 ? 1 : -1,
        l = 0.3 + 0.1 * sin(i * 7.1);
      if (k > 0.72) to('head', {});
      g.pipe([root, [0.07 * side, root[1] + 0.03, root[2] - 0.05], [0.15 * side, root[1] - l * 0.42, root[2] - 0.09], [0.19 * side, root[1] - l, root[2] - 0.13]], (t) => 0.052 * (1 - t * 0.8), { round: 5 }); // prettier-ignore
    }
    to('tail', {});
    for (const [x, d] of [[0, 0], [0.07, 0.1], [-0.07, 0.07], [0.02, -0.06]]) // prettier-ignore
      g.pipe([[0, 1.45, -1.0], [x, 1.42, -1.16 - d], [x * 1.6, 1.12, -1.28 - d], [x * 1.4, 0.74, -1.24 - d]], (t) => 0.075 * (1 - t * 0.75), { round: 6 }); // prettier-ignore
    yield;
    // the saddle, high in front and behind
    to('body', { a: of.saddle, b: of.trim, kind: MATT, gloss: 0.45 });
    g.egg([0, 1.62, -0.08], [0.25, 0.1, 0.34], { square: 0.8, fine: fine ? 10 : 6 });
    g.egg([0, 1.78, 0.24], [0.24, 0.2, 0.06], { square: 0.75, fine: fine ? 10 : 6, nod: -0.25 });
    g.egg([0, 1.82, -0.42], [0.27, 0.24, 0.06], { square: 0.75, fine: fine ? 10 : 6, nod: 0.25 });
    if (from) continue;
    knight(g, to, of, fine);
    yield;
  }
  g.group('');
}

function knight(g, to, of, fine) {
  const f = fine ? 12 : 7,
    r = fine ? 12 : 8,
    steel = { a: '#c4c9d1', b: '#f0c45a', kind: METAL, gloss: 0.75, how: 0 },
    gold = { ...steel, a: '#eab33c' };
  to('body', steel);
  for (const x of [-1, 1]) {
    g.pipe([[0.18 * x, 1.74, -0.04], [0.42 * x, 1.52, 0.26], [0.47 * x, 1.42, 0.34]], (t) => 0.115 - 0.03 * t, { round: r }); // prettier-ignore
    g.egg([0.47 * x, 1.42, 0.36], [0.085, 0.1, 0.1], { fine: f });
    g.pipe([[0.47 * x, 1.4, 0.34], [0.48 * x, 1.16, 0.26], [0.47 * x, 0.94, 0.2]], (t) => 0.088 - 0.03 * t, { round: r }); // prettier-ignore
    g.egg([0.47 * x, 0.88, 0.28], [0.055, 0.045, 0.15], { fine: f, nod: 0.2 });
  }
  to('torso', { a: of.cape[0], b: of.cape[1], kind: CLOTH, how: PATTERNS.quarter, gloss: 0.25 });
  g.egg([0, 2.02, -0.08], [0.265, 0.38, 0.215], { square: 0.86, fine: f + 4 });
  to('torso', { how: PATTERNS.lozenge });
  g.at([0, 0, -0.08]);
  g.lathe([[0.2, 1.86], [0.27, 1.76], [0.36, 1.62], [0.42, 1.5]], { round: r * 3, sag: 0 }); // prettier-ignore
  g.at();
  to('torso', { ...gold });
  g.pipe(Array.from({ length: 17 }, (_, i) => [0.262 * sin((i / 16) * TAU), 1.84, -0.08 + 0.215 * cos((i / 16) * TAU)]), 0.028, { round: 6, ends: false }); // prettier-ignore
  to('torso', steel);
  for (const x of [-1, 1]) {
    g.egg([0.29 * x, 2.26, -0.05], [0.135, 0.125, 0.15], { fine: f });
    g.look({ a: of.trim });
    g.egg([0.31 * x, 2.32, -0.05], [0.1, 0.07, 0.12], { fine: f });
    g.look(steel);
  }
  // the left arm is behind the shield
  g.pipe([[0.32, 2.22, -0.04], [0.42, 2.0, 0.02], [0.3, 1.98, 0.2]], 0.07, { round: r }); // prettier-ignore
  // the helmet. From outside it is the same as the one you are in
  to('helm', steel);
  const helm = [[0.02, 0.385], [0.09, 0.372], [0.15, 0.31], [0.168, 0.2], [0.172, 0.06], [0.168, -0.06], [0.15, -0.15], [0.13, -0.18]]; // prettier-ignore
  g.at([0, 2.4, 0.0]);
  g.lathe(helm, { round: fine ? 28 : 14 });
  g.look({ ...gold });
  g.box([-0.018, -0.16, 0.158], [0.018, 0.33, 0.19]);
  g.pipe(Array.from({ length: 11 }, (_, i) => [0.178 * sin(-1.25 + i * 0.25), 0.095, 0.178 * cos(-1.25 + i * 0.25)]), 0.016, { round: 5 }); // prettier-ignore
  g.look({ a: '#0b0809', kind: MATT, gloss: 0.1 });
  g.pipe(Array.from({ length: 9 }, (_, i) => [0.172 * sin(-1 + i * 0.25), 0.14, 0.172 * cos(-1 + i * 0.25)]), 0.014, { round: 5 }); // prettier-ignore
  // on top a wreath, two horns with bands, and between them a fan of feathers
  g.look({ a: of.cape[0], kind: CLOTH });
  for (let i = 0; i < 12; i++) {
    g.look({ a: i % 2 ? of.cape[0] : of.cape[1] });
    const a = (i / 12) * TAU;
    g.egg([0.115 * sin(a), 0.365, 0.115 * cos(a)], [0.04, 0.032, 0.04], { fine: 6 });
  }
  for (const x of [-1, 1]) {
    const at = (t) => [
        x * (0.07 + 0.36 * sin(t * 2.1) * (1 - 0.35 * t)),
        0.36 + 0.78 * t,
        -0.02 - 0.05 * sin(t * 3),
      ],
      bands = 7;
    for (let i = 0; i < bands; i++) {
      g.look({ a: i % 2 ? of.cape[1] : of.cape[0], kind: MATT, gloss: 0.7 });
      const thick = (t) => 0.052 * (1 - t * 0.62) + 0.012 * (t > 0.92 ? 1 : 0);
      g.pipe([0, 0.5, 1].map((k) => at((i + k) / bands)), (k) => thick((i + k) / bands), { round: r, ends: i === bands - 1 }); // prettier-ignore
    }
  }
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * 0.17,
      l = 0.62 - 0.05 * Math.abs(i - 3);
    g.look({ a: i % 2 ? '#fff3d6' : of.trim, kind: HAIR, gloss: 0.3 });
    g.pipe([[0.02 * (i - 3), 0.36, -0.05], [sin(a) * l * 0.55, 0.36 + cos(a) * l * 0.55, -0.07], [sin(a * 1.2) * l, 0.36 + cos(a) * l * 0.96, -0.16], [sin(a * 1.4) * l * 1.12, 0.36 + cos(a) * l * 0.94, -0.3]], (t) => 0.02 + 0.045 * sin(t * PI) , { round: 6 }); // prettier-ignore
  }
  g.at();
  // the arm with the lance
  to('armR', steel);
  g.pipe([[-0.3, 2.24, -0.04], [-0.47, 1.98, 0.0]], 0.075, { round: r }); // prettier-ignore
  to('foreR', steel);
  g.egg([-0.47, 1.98, 0.0], [0.085, 0.085, 0.085], { fine: f });
  g.pipe([[-0.47, 1.98, 0.0], [-0.36, 2.0, 0.24]], 0.07, { round: r }); // prettier-ignore
  g.egg([-0.36, 2.0, 0.28], [0.07, 0.075, 0.08], { fine: f });
  lance(g, to, 'lance', of.cape, [-0.36, 2.0, 0.28], fine);
  shield(g, to, of, fine);
}

// a pole in two colours that wind round it, a cone of steel before the hand, and three blunt prongs
export function lance(g, to, joint, colours, at, fine, long = 3.1, tilt) {
  const bands = 22,
    r = fine ? 10 : 6;
  g.at(at, 0, 1, tilt);
  for (let i = 0; i < bands; i++) {
    const a = -0.75 + ((long + 0.75) * i) / bands,
      b = -0.75 + ((long + 0.75) * (i + 1)) / bands;
    to(joint, { a: i % 2 ? colours[1] : colours[0], kind: MATT, gloss: 0.55, how: 0 });
    const thick = (z) => (z < 0.1 ? 0.034 : 0.05 - 0.0085 * z);
    g.pipe([[0, 0, a], [0, 0, b]], (k) => thick(a + (b - a) * k), { round: r, ends: false }); // prettier-ignore
  }
  to(joint, { a: '#d5d9de', kind: METAL, gloss: 0.85 });
  g.pipe([[0, 0, 0.02], [0, 0, 0.1], [0, 0, 0.2], [0, 0, 0.3]], (t) => (t < 0.05 ? 0.15 : 0.15 - 0.1 * t), { round: r * 2, ends: false }); // prettier-ignore
  g.look({ a: '#eab33c' });
  g.pipe([[0, 0, long - 0.02], [0, 0, long + 0.06]], 0.034, { round: r }); // prettier-ignore
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU;
    g.pipe([[0.02 * cos(a), 0.02 * sin(a), long + 0.04], [0.042 * cos(a), 0.042 * sin(a), long + 0.13]], 0.013, { round: 5 }); // prettier-ignore
  }
  g.at();
}

// bent round the arm that holds it, straight on top and pointed below. x and y of a place on it say what is painted there
function shield(g, to, of, fine) {
  const n = fine ? 16 : 8,
    [cx, cy, cz] = [0.26, 2.06, 0.3];
  const half = (v) => 0.3 * (v < 0.42 ? 1 : Math.sqrt(max(0, 1 - ((v - 0.42) / 0.58) ** 2)) ** 0.9),
    at = (i, j, k = 0) => {
      const w = half(i) * (j * 2 - 1);
      return [cx + w, cy + 0.36 - 0.8 * i, cz - w * w * 0.9 + k];
    };
  to('shield', { a: of.cape[0], b: of.cape[1], kind: MATT, how: PATTERNS.quarter + 32, gloss: 0.6 });
  g.net(n, n, (i, j) => {
    const w = half(i) * (j * 2 - 1);
    return [at(i, j), [w * 1.8, 0, 1]];
  });
  g.look({ a: '#4a2c1c', how: 0, gloss: 0.2 });
  g.net(n, n, (i, j) => [at(i, 1 - j, -0.018), [0, 0, -1]]);
  g.look({ a: '#e3ac36', kind: METAL, gloss: 0.8 });
  const rim = [];
  for (let i = 0; i <= n; i++) rim.push(at((i / n) * 0.997, 0, 0));
  for (let i = n; i >= 0; i--) rim.push(at((i / n) * 0.997, 1, 0));
  for (let i = n - 1; i >= 0; i--) rim.push(at(0, i / n, 0));
  g.pipe(rim, 0.014, { round: 6, ends: false });
}

/* ---- how they move ---- */
const wave = (x) => sin(x * TAU);
// `run` 0 stands, 1 gallops. `beat` counts his leaps. Everything here is a turn at a joint
export function pose({
  at,
  yaw = 0,
  beat = 0,
  run = 0,
  t = 0,
  paw = 0,
  rear = 0,
  lower = 0,
  struck = 0,
  look = 0,
  lean = 0,
}) {
  const X = (a) => axis([1, 0, 0], a),
    Y = (a) => axis([0, 1, 0], a),
    Z = (a) => axis([0, 0, 1], a);
  const turns = {},
    leg = (n, off, front) => {
      const b = beat + off,
        s = wave(b),
        lift = max(0, wave(b + 0.22));
      if (front) {
        turns[n + 1] = X(run * (0.12 - 0.85 * s));
        turns[n + 2] = X(run * (0.1 + 1.55 * lift));
        turns[n + 3] = X(run * (0.5 * lift));
      } else {
        turns[n + 1] = X(run * (0.05 - 0.62 * s));
        turns[n + 2] = X(run * (-0.15 + 0.5 * s + 0.3 * lift));
        turns[n + 3] = X(run * (0.25 - 0.95 * lift + 0.2 * s));
      }
    };
  leg('hl', 0.02);
  leg('hr', 0.12);
  leg('fl', 0.52, 1);
  leg('fr', 0.64, 1);
  // he can't wait: one hoof goes over the sand
  if (paw > 0) {
    const s = wave(t * 0.9);
    turns.fr1 = X(paw * (-0.5 - 0.35 * s));
    turns.fr2 = X(paw * (0.95 + 0.5 * wave(t * 0.9 + 0.2)));
  }
  if (rear > 0) {
    for (const [n, k] of [['fl', 0], ['fr', 0.35]]) {
      turns[n + 1] = X(-rear * (1.0 + 0.3 * wave(t * 1.3 + k)));
      turns[n + 2] = X(rear * (1.6 + 0.35 * wave(t * 1.3 + k + 0.2)));
    } // prettier-ignore
    turns.hl1 = turns.hr1 = X(rear * 0.55);
    turns.hl2 = turns.hr2 = X(rear * 0.3);
  }
  const bound = wave(beat + 0.3);
  turns.body = X(run * 0.075 * bound - rear * 0.72);
  turns.neck = X(run * (0.26 - 0.13 * wave(beat + 0.42)) + 0.05 * sin(t * 0.7) + rear * 0.3);
  turns.head = times(
    Y(look),
    X(run * (-0.34 + 0.08 * wave(beat + 0.5)) + 0.07 * sin(t * 0.53 + 1) + rear * 0.25),
  );
  turns.tail = times(X(-0.62 * run + 0.1 * wave(beat)), Z(0.16 * sin(t * 1.4)));
  turns.torso = times(X(0.1 * run - run * 0.07 * bound + rear * 0.55 - 0.6 * struck), times(Y(0.2 * lower + 0.5 * struck), Z(lean))); // prettier-ignore
  turns.helm = X(0.06 * lower + 0.3 * struck);
  turns.armR = times(Z(-0.1 * lower), X(0.16 * lower));
  turns.foreR = X(-0.16 * lower);
  // upright while he waits, then level, and across the barrier
  turns.lance = times(
    Y(0.34 * lower),
    X(-1.36 * (1 - ease(lower)) + 0.035 * lower * bound - 0.13 * lower + 0.02),
  );
  turns.shield = Y(-0.35);
  const lift = run * (0.09 + 0.09 * wave(beat + 0.05)) + rear * 0.12,
    base = { q: Y(yaw), t: [at[0], at[1] + lift, at[2]] };
  const done = {};
  for (const name of PARTS) {
    const [pivot, on] = PIVOT[name],
      up = on ? done[on] : base,
      q = times(up.q, turns[name] ?? [0, 0, 0, 1]);
    const a = turned(up.q, pivot),
      b = turned(q, pivot);
    done[name] = { q, t: up.t.map((v, i) => v + a[i] - b[i]) };
  }
  return done;
}
// where a place on a joint is now
export const placeOn = (pose, name, p) => {
  const { q, t } = pose[name];
  return turned(q, p).map((v, i) => v + t[i]);
};
