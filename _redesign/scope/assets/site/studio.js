/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's channel is one line. It comes out of the bomb as a fuse, runs along as the ground, stands up as the robot, comes down,
// stands up as the dog, and ends in the tip of the tail, where the spark sits. Light it, and the spark eats the line all the way back.
import { TAU, clamp, mix } from './kit/shape.js';
import { apps } from './apps.js';
import { before, game, guest, list } from './speller.js';
import { loops } from './marks.js';
import { P } from './signal.js';
import { even, flow } from './curves.js';
import { CAP, bomb } from './bomb.js';
import { botch } from './botch.js';
import { fetch } from './fetch.js';
import { fizz } from './fizz.js';
import { letters, poke, row, shuffle } from './tiles.js';
import { chase, fist, poses, story } from './story.js';
import { swept } from './sweep.js';

const GAP = 0.13;
// the ground: from the bomb to the robot, from there to the dog. On a phone it turns back at the edge of the glass and runs home below
const WIDE = {
    size: [13.6, 6.15, 0],
    bomb: [-4.85, 1.12, 0.62],
    robot: { x: -1.24, y: -1.45, k: 1.08 },
    dog: { x: 4.62, y: -1.45, k: 0.88, way: 1 },
    third: { x: 1.3, y: -1.45, k: 0.9, high: 2.1 },
    tiles: { x: 1.6, y: -2.33, wide: 8.6, size: 1.24 },
    fuse: [
      [-3.72, 2.72],
      [-3.08, 2.3],
      [-2.98, 1.1],
      [-3.06, 0],
      [-3.6, -0.86],
      [-4.9, -1.06],
      [-6.1, -0.98],
      [-6.62, -1.22],
      [-6.2, -1.45],
      [-5.2, -1.45],
    ],
    far: (x) => Math.abs(x + 1.24),
  },
  TALL = {
    // Use the full width of the tube. Leave the tail a lane between
    // the coils and bring the wire back outside the right arm.
    size: [10.4, 7.62, 0.09],
    bomb: [-3.18, 2.08, 0.56],
    robot: { x: 2.38, y: 0.27, k: 1.02 },
    dog: { x: -1.23, y: -2.02, k: 0.72, way: -1 },
    third: { x: 2.63, y: -2.02, k: 0.78, high: 1.74 },
    tiles: { x: 0, y: -2.98, wide: 8.6, size: 1.15 },
    fuse: [
      [-1.98, 3.56],
      [-0.94, 3.45],
      [-0.5, 2.63],
      [-0.56, 1.46],
      [-0.83, 0.82],
      [-0.38, 0.27],
    ],
    turn: [
      [4.37, 0.27],
      [4.91, 0.1],
      [4.99, -0.87],
      [4.92, -1.72],
      [4.53, -2.02],
    ],
    far: (x) => 2.6 + 2.3 + (4.8 - x),
  };
export const frame = (tall) => (tall ? TALL : WIDE).size;

const line = (a, b) => even([a, b], GAP);
const onto =
  ({ x, y, k, way = 1 }) =>
  ([px, py]) => [x + px * k * way, y + py * k];

// the whole of it, piece by piece, in the order in which the beam draws it
function course(Q, robot, dog, joint) {
  const [bx, by, bk] = Q.bomb,
    him = robot.line.map(onto(Q.robot)),
    them = dog.line.map(onto(Q.dog)),
    fuse = flow([joint ?? [bx + CAP[0] * bk, by + CAP[1] * bk], ...Q.fuse], GAP),
    foot = [Q.dog.x + -1.2 * Q.dog.k * Q.dog.way, Q.dog.y],
    after = Q.turn ? flow([him.at(-1), ...Q.turn], GAP) : [him.at(-1)];
  return [
    { p: fuse, b: 0.95 },
    { p: line(fuse.at(-1), him[0]), b: 0.95 },
    { p: him, b: 1.35, who: 'robot' },
    { p: after, b: 0.95 },
    { p: line(after.at(-1), foot), b: 0.95 },
    { p: [foot, ...them], b: 1.3, who: 'dog' },
  ];
}
function spark(out, [x, y], w, big) {
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6 + (big ? w.t * 5 : Math.sin(w.t * 0.7) * 0.12),
      r = (0.32 + 0.06 * Math.sin(w.t * 17 + i * 2.1)) * (big ? 1.5 : 1),
      [c, s] = [Math.cos(a) * r, Math.sin(a) * r];
    out.push(
      P(
        [
          [x - c, y - s],
          [x + c, y + s],
        ],
        2.1,
      ),
    );
  }
  for (let i = 0; i < 5; i++) {
    const n = w.t * 1.7 + i * 0.37,
      q = n % 1,
      a = i * 2.4 + Math.floor(n) * 1.9,
      far = (d) => [x + Math.cos(a) * (0.4 + q * d), y + Math.sin(a) * (0.4 + q * d) - q * q * 0.3];
    out.push(P([far(0.45), far(0.52)], 1.2 * (1 - q)));
  }
}
// who stands between the two: the guest who comes with the word game, or else the picture of the app that is shown
function third(s, w, app, Q, bounce) {
  const { x, y, k, high } = Q.third;
  if (app && before && app === game && guest === 'fizz')
    return fizz({
      t: w.t,
      x,
      y: y + bounce,
      k,
      scared: s.state === 'lit' ? 1 : 0,
      flap: clamp(1 - s.jolt * 0.9) * (s.jolt > 0.15 ? 1 : 0),
    });
  // The two oscillators meet between the pair as a Lissajous figure.
  const f = app?.motion === 'orbit' ? 3 : app?.motion === 'attract' ? 2 : 1;
  const t = w.still ? 0.32 : 0.45 * Math.sin(w.t * 0.65);
  return [
    P(
      Array.from({ length: 97 }, (_, i) => {
        const a = (TAU * i) / 96;
        return [
          x + Math.sin(a) * high * 0.33,
          y + bounce + high * (0.48 + Math.sin(f * a + t + 0.38) * 0.38),
        ];
      }),
      1.05,
    ),
  ];
}

// A bright pass round the outline, with three little afterimages of
// the flying spot. A tap excites the line and both oscillators.
const traces = new WeakMap();
function signal(app, Q, s, w) {
  let shape = traces.get(app);
  if (!shape) {
    const outline = loops(app, 2.2).map((p) => [...p, p[0]]);
    // Solder the wire to the upper shoulder. The contact follows a
    // particular vertex as the picture swings round under voltage.
    let joint = [0, 0],
      best = -Infinity;
    for (const loop of outline)
      for (const point of loop) {
        const projection = point[0] * 0.58 + point[1] * 0.82;
        if (projection > best) {
          best = projection;
          joint = point;
        }
      }
    shape = { outline, joint };
    traces.set(app, shape);
  }
  const [x, y, r] = Q.bomb;
  const still = w.still;
  const t = still ? 0 : w.t;
  const hit = s.hit;
  const swing = app.motion === 'orbit' ? 0.15 : app.motion === 'attract' ? 0.042 : 0.078;
  const theta = swing * Math.sin(t * 0.92) + hit * 0.085 * Math.cos(t * 12 + (s.fold || 0));
  const size = r * (5.22 + hit * 0.26);
  const c = Math.cos(theta) * size,
    l = Math.sin(theta) * size;
  const out = [];
  const rotate = ([u, v]) => [x + u * c - v * l, y + v * c + u * l];
  for (const loop of shape.outline) {
    const p = loop.map(rotate);
    out.push(P(p, 1.6 + 0.45 * hit));
    const n = p.length - 1;
    const i = Math.floor(((t * 0.44) % 1) * n);
    for (let j = 0; j < 3; j++) {
      const k = (n + i - j) % n;
      out.push(P([p[k], p[k + 1]], 2.8 - j * 0.56));
    }
  }
  return { out, joint: rotate(shape.joint) };
}
function wave(app, Q, s, w) {
  const { x, y, wide } = Q.tiles;
  const t = (w.still ? 0 : w.t * 3) + (s.fold || 0);
  const path = Array.from({ length: 85 }, (_, i) => {
    const q = i / 84,
      a = TAU * q,
      phase = a * 4 - t;
    const v =
      app.motion === 'attract'
        ? Math.tanh(3.8 * Math.sin(phase))
        : app.motion === 'pour'
          ? 2 * Math.abs(Math.sin(phase * 0.5)) - 1
          : Math.sin(phase + 0.85 * Math.cos(a * 3 + t * 0.4));
    return [x + (q - 0.5) * wide, y + v * (0.25 + s.hit * 0.12) * Math.sin(Math.PI * q)];
  });
  return [P(path, 0.94)];
}

const nearTo = (s, w, Q) => {
  const [mx, my] = w.hand ?? [99, 99],
    { x, y, k, way } = Q.dog,
    u = ((mx - x) * way) / k,
    v = (my - y) / k,
    d = Math.hypot(u - 2.1, v - 2.2);
  s.near = (s.near || 0) + ((d < 1.7 ? 1 : 0) - (s.near || 0)) * Math.min(1, w.dt * 6);
  return s.near > 0.01
    ? [mix(2.1, clamp(u, 1.2, 3.4), 0.8), mix(2.2, clamp(v, 0.6, 3.4), 0.8), s.near]
    : null;
};
// the line jumps where the jolt is, and hums when nobody has thumped it for a while
const shaken = (pieces, s, w, hum) => {
  const from = pieces[0].p.length + pieces[1].p.length + pieces[2].p.length / 2,
    at = s.jolt * 190,
    big = 0.5 * Math.exp(-s.jolt * 1.5);
  if (!hum && !(big > 0.01)) return;
  let n = 0;
  for (const q of pieces) {
    q.p = q.p.map(([x, y]) => {
      n++;
      if (q.who) return hum ? [x + Math.sin(y * 7 + w.t * 41) * hum * 0.1, y] : [x, y];
      const e = big > 0.01 ? big * Math.exp(-(((Math.abs(n - from) - at) / 6) ** 2)) : 0;
      return [x, y + e + (hum ? Math.sin(n * 0.6 - w.t * 46) * hum * 0.11 : 0)];
    });
  }
};

export function studio(s, w) {
  const Q = (s.Q = w.stackStudio ? TALL : WIDE),
    app = list[apps.at] ?? null,
    quiet = s.state || s.drawn < 1;
  s.burn = 3;
  story(s, w, !quiet && !w.still);
  s.hit = (s.hit || 0) * Math.exp(-w.dt * 2.6);
  s.angle = (s.angle || 0) + w.dt * (0.5 + s.hit * 3);
  s.age = (s.age || 0) + (quiet || w.still ? 0 : w.dt);
  if (s.waited == null && s.age > 5) s.waited = true;
  s.pounce = Math.max(0, (s.pounce || 0) - w.dt * 1.6);
  const o = poses(s, w),
    reach = nearTo(s, w, Q),
    leap = (x) =>
      s.jolt < 1.4 ? Math.max(0, Math.sin(clamp((s.jolt - Q.far(x) / 24) * 3) * Math.PI)) * 0.42 : 0,
    robot = botch({
      ...o,
      t: w.still ? 0.1 : w.t,
      tap: !o.hum && !s.state,
      look: [w.hand ? Math.sign(w.hand[0] - Q.robot.x) : 1, o.down],
    }),
    dog = fetch({
      ...o,
      t: w.still ? 0.4 : w.t,
      curl: o.curl * 0.9,
      tilt: w.hand && !o.run ? clamp((w.hand[1] - Q.dog.y - 1.6) * -0.12, -0.3, 0.3) : 0,
      hop: leap(Q.dog.x) + Math.sin(clamp(s.pounce) * Math.PI) * 0.5,
      reach,
    }),
    // the large picture: the bomb, or the outline of another app, with the point where the wire is soldered to it
    mark = (a) => (a && a !== game ? signal(a, Q, s, w) : { out: a ? bomb(Q.bomb, s.angle) : [] }),
    [bx, by] = Q.bomb,
    icon = mark(app),
    was = w.front == null ? null : mark(s.was),
    pieces = course(Q, robot, dog, (was && w.front < bx ? was : icon).joint),
    out = was
      ? [
          ...swept(was.out, w.front, true, by),
          ...swept(icon.out, w.front, false, by),
          P(ringAt(w.front, by), 3),
        ]
      : icon.out;
  shaken(pieces, s, w, o.hum);
  s.pieces = pieces;
  s.heard = (n, who) => heard(s, app, n, who);
  // how much of the line there is: all of it, or as far as the spark has eaten, or as far as the beam has got in drawing it again
  const total = pieces.reduce((a, q) => a + q.p.length, 0),
    lit = s.state === 'lit' ? clamp(s.when / s.burn) : 0,
    part = s.state === 'gone' ? 0 : lit ? 1 - lit ** 1.25 : (s.drawn ?? 1),
    cut = Math.max(2, Math.round(total * part));
  let n = 0,
    end = pieces[0].p[1];
  for (const q of pieces) {
    const here = q.p.slice(0, Math.max(0, cut - n));
    if (here.length > 1) out.push(P(here, q.b * (1 + 0.6 * (w.lit[q.who] ?? 0))));
    if (here.length) end = here.at(-1);
    const more = q.who === 'robot' ? robot.more : q.who === 'dog' ? dog.more : null;
    if (more && here.length > q.p.length * 0.45)
      out.push(...more.map((k) => P(k.p.map(onto(Q[q.who])), k.b)));
    n += q.p.length;
  }
  if (before && app === game) spark(out, end, w, lit || part < 1);
  // the letters and whoever is between the two, and the way from one app to the next
  if (part > 0.6 || lit) {
    const bounce = leap(Q.third.x),
      jump = (x) => s.jolt > 0 && s.jolt < 1.2 && Math.abs(s.jolt - Q.far(x) / 24) < w.dt,
      set = (a) => [
        ...third(s, w, a, Q, bounce),
        ...(a ? (a === game && before ? row(s, w, Q.tiles, jump) : wave(a, Q, s, w)) : []),
      ];
    if (w.front == null) out.push(...set(app));
    else {
      const flat = Q.third.y;
      out.push(...swept(set(s.was), w.front, true, flat), ...swept(set(app), w.front, false, flat));
      out.push(P(ringAt(w.front, flat), 3));
      if (Math.abs(w.front - Q.dog.x) < 0.8 && !s.pounce) s.pounce = 1;
    }
  }
  return out;
}
const ringAt = (x, y) =>
  Array.from({ length: 9 }, (_, i) => [
    x + Math.cos((i * TAU) / 8) * 0.07,
    y + Math.sin((i * TAU) / 8) * 0.07,
  ]);

// what the tune plays: the robot in his bars, the dog in the dog's, and otherwise one after the other, with the letters
function heard(s, app, n, who) {
  const all = { robot: s.pieces[2].p, dog: s.pieces[5].p },
    names = Object.keys(all),
    spelt = app && app === game && before ? letters(s) : [];
  if (who) return { lines: [all[who]], what: who };
  const i = n % (names.length + spelt.length),
    q = spelt[i - names.length];
  return q
    ? { lines: q.lines ?? [all.dog], what: `letter ${q.i}` }
    : { lines: [all[names[i]]], what: names[i] };
}
// the height of the line from its beginning to its end, as notes. FALL is the way the spark goes: back, and faster and faster
export const FALL = (v) => 1 - v ** 1.25;
export function heights(s, way = (v) => v) {
  const all = s.pieces.flatMap((q) => q.p),
    low = Math.min(...all.map((p) => p[1])),
    out = [];
  for (let i = 0; i < 180; i++) {
    const [, y] = all[Math.min(all.length - 1, Math.floor(way(i / 179) * all.length))];
    out.push(130 * 2 ** ((y - low) * 0.5));
  }
  return out;
}
export { shuffle };
export function pulse(s, w) {
  s.jolt = 0.04;
  s.hit = 1;
  s.fold = s.fold ? 0 : Math.PI;
  fist(s);
  if (s.pieces) w.noise('draw', { path: heights(s), len: 0.38 });
}
export function touch(s, w, x, y) {
  const Q = w.stackStudio ? TALL : WIDE,
    [bx, by, k] = Q.bomb;
  if (Math.hypot(x - bx, y - by) < 3.1 * k) {
    if (before && apps.app === game) return 'light';
    pulse(s, w);
    return 'hop';
  }
  const on = (o, half, high) => Math.abs(x - o.x) < half * o.k && y > o.y - 0.2 && y < o.y + high * o.k;
  if (on(Q.robot, 1.5, 3.4)) return (fist(s), 'fist');
  if (on(Q.dog, 2.6, 2.8)) return (chase(s, w), 'chase');
  if (before && apps.app === game) {
    const q = poke(s, x, y, Q.tiles);
    if (q) w.noise('letter', { lines: q.lines, pitch: 1 + q.i * 0.125 });
    if (q) return 'hop';
  }
  if (on(Q.third, 1.1, 2.4)) s.jolt = 0.05;
  return '';
}
