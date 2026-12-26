/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's channel is one line. It comes out of the bomb as a fuse, runs along as the ground, stands up as the robot, comes down,
// stands up as the dog, and ends in the tip of the tail, where the spark sits. Light it, and the spark eats the line all the way back.
import { TAU, clamp, mix } from './kit/shape.js';
import { apps } from './apps.js';
import { game, guest, list } from './words.js';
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
    size: [7.2, 7.4, 0.08],
    bomb: [-1.95, 2.12, 0.53],
    robot: { x: 1.86, y: 0.33, k: 1.0 },
    dog: { x: -0.86, y: -2.05, k: 0.88, way: -1 },
    third: { x: 2.4, y: -2.05, k: 0.82, high: 1.8 },
    tiles: { x: 0, y: -2.84, wide: 6.9, size: 1.06 },
    fuse: [
      [-0.98, 3.56],
      [-0.32, 3.42],
      [-0.06, 2.6],
      [-0.12, 1.4],
      [-0.3, 0.7],
      [-0.02, 0.33],
    ],
    turn: [
      [3.2, 0.33],
      [3.56, 0.18],
      [3.62, -0.8],
      [3.6, -1.7],
      [3.3, -2.05],
    ],
    far: (x) => 1.7 + 2.4 + (3.5 - x),
  };
export const frame = (tall) => (tall ? TALL : WIDE).size;

const line = (a, b) => even([a, b], GAP);
const onto =
  ({ x, y, k, way = 1 }) =>
  ([px, py]) => [x + px * k * way, y + py * k];

// the whole of it, piece by piece, in the order in which the beam draws it
function course(Q, robot, dog) {
  const [bx, by, bk] = Q.bomb,
    him = robot.line.map(onto(Q.robot)),
    them = dog.line.map(onto(Q.dog)),
    fuse = flow([[bx + CAP[0] * bk, by + CAP[1] * bk], ...Q.fuse], GAP),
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
// who stands between the two: the guest who comes with the featured game, or else the picture of the app that is shown
function third(s, w, app, Q, bounce) {
  const { x, y, k, high } = Q.third;
  if (app && app === game && guest === 'fizz')
    return fizz({
      t: w.t,
      x,
      y: y + bounce,
      k,
      scared: s.state === 'lit' ? 1 : 0,
      flap: clamp(1 - s.jolt * 0.9) * (s.jolt > 0.15 ? 1 : 0),
    });
  if (!app) return [];
  const all = loops(app, 2.5),
    low = Math.min(...all.flat().map((q) => q[1]));
  return all.map((p) =>
    P(
      [...p, p[0]].map(([a, b]) => [x + a * high, y + bounce + (b - low) * high + 0.02]),
      1.35,
    ),
  );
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
  const Q = (s.Q = w.tall ? TALL : WIDE),
    app = list[apps.at] ?? null,
    quiet = s.state || s.drawn < 1;
  s.burn = 3;
  story(s, w, !quiet && !w.still);
  s.hit *= Math.exp(-w.dt * 1.5);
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
    pieces = course(Q, robot, dog),
    out = bomb(Q.bomb, s.angle);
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
  spark(out, end, w, lit || part < 1);
  // the letters and whoever is between the two, and the way from one app to the next
  if (part > 0.6 || lit) {
    const bounce = leap(Q.third.x),
      jump = (x) => s.jolt > 0 && s.jolt < 1.2 && Math.abs(s.jolt - Q.far(x) / 24) < w.dt,
      set = (a) => [...third(s, w, a, Q, bounce), ...(a && a === game ? row(s, w, Q.tiles, jump) : [])];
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
    spelt = app && app === game ? letters(s) : [];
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
export function touch(s, w, x, y) {
  const Q = w.tall ? TALL : WIDE,
    [bx, by, k] = Q.bomb;
  if (Math.hypot(x - bx, y - by) < 3.1 * k) return 'light';
  const on = (o, half, high) => Math.abs(x - o.x) < half * o.k && y > o.y - 0.2 && y < o.y + high * o.k;
  if (on(Q.robot, 1.5, 3.4)) return (fist(s), 'fist');
  if (on(Q.dog, 2.6, 2.8)) return (chase(s, w), 'chase');
  if (!apps.at) {
    const q = poke(s, x, y, Q.tiles);
    if (q) w.noise('letter', { lines: q.lines, pitch: 1 + q.i * 0.125 });
    if (q) return 'hop';
  }
  if (on(Q.third, 1.1, 2.4)) s.jolt = 0.05;
  return '';
}
