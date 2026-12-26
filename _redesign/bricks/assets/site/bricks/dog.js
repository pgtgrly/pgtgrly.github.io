/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch. He is the one who never gets taken apart to become something else: he trots from build to build, and what he finds lying about he brings back.
import { clamp, mix } from '../kit/shape.js';
import { TYPES, mulq, qy } from './pieces.js';
import { LAST, NAME, STUDIO, arrived, now, state, stop, time } from './now.js';
import { P, box, current, sets } from './set.js';
import { carried, hop, spun } from './flight.js';
import { goHome, homeOf, leave, loose } from './loose.js';
import { onPlate } from './room.js';
import { sound } from './sounds.js';

const d = state.dog,
  LANE = 20; // where he runs, in front of all the builds
// where he sits at each stop: across, towards the visitor, and which way he faces
const seats = () =>
  now.tall
    ? [
        [20, 17, -0.35],
        [-14, 19, 0.4],
        [22, 18, -0.5],
        [30, 19, -0.5],
        [27, 14, -0.5],
        [-26, 17, 0.45],
      ]
    : [
        [30, 17, -0.45],
        [8, 19, -0.3],
        [26, 18, -0.5],
        [33, 19, -0.5],
        [27, 14, -0.5],
        [30, 17, -0.4],
      ];
const seat = () => seats()[now.alt ? LAST : stop()];
// what he is working towards; he eases into it
const aim = { pace: 0, sit: 1, bow: 0, ear: 0, wag: 0.3, hx: 0, hy: 0, tilt: 0 };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
let job = null,
  gifts = 0,
  since = 0,
  has = -1; // the brick in his mouth

/* one thing after another: each step gives way until the next moment, and is told how long that took */
function* wait(s) {
  while (s > 0) s -= yield;
}
function* go(x, z, { speed = 30, near = 0.5 } = {}) {
  aim.sit = aim.bow = 0;
  aim.wag = 0.5;
  for (;;) {
    const dx = x - d.x,
      dz = z - d.z,
      l = Math.hypot(dx, dz);
    if (l < near) break;
    const dt = yield,
      to = wrap(Math.atan2(dx, dz) - d.ry);
    d.ry += to * (1 - Math.exp(-dt * 11));
    const v = Math.min(speed, l * 5 + 5) * clamp(Math.cos(to), 0.12, 1),
      s = Math.min(l, v * dt);
    d.x += (dx / l) * s;
    d.z += (dz / l) * s;
    d.step += s * 0.42;
    aim.pace = clamp(v / 14, 0.35, 1.15);
    aim.hy = clamp(wrap(-d.ry) * 0.3, -0.5, 0.5); // half an eye on the visitor
  }
  aim.pace = 0;
}
function* face(ry) {
  for (;;) {
    const to = wrap(ry - d.ry);
    if (Math.abs(to) < 0.05) return;
    const dt = yield;
    d.ry += clamp(to * (1 - Math.exp(-dt * 9)), -dt * 7, dt * 7);
    d.step += dt * 5;
    aim.pace = 0.4;
  }
}
function* settle() {
  const [x, z, ry] = seat();
  yield* go(x, z);
  yield* face(ry);
  aim.pace = 0;
  aim.sit = 1;
}
// the place in front of his mouth, and how a brick lies in it
const mouth = () => {
  const L = box.dog.now[box.dog.head],
    v = spun(L.q, [0, 0.4, 4.9]);
  return [L.p.map((p, n) => p + v[n]), L.q];
};
function take(b) {
  has = b;
  carried.set(b, mouth);
  sound.pull(0.6);
}
function drop() {
  carried.delete(has);
  has = -1;
}
// a good swing of the head, and the brick flies home
function* toss(S, b) {
  aim.bow = 0.7;
  aim.hx = 0.3;
  yield* wait(0.32);
  aim.bow = 0;
  aim.hx = -0.75;
  d.vy = 15;
  yield* wait(0.1);
  const h = homeOf(S, b)?.p[1] ?? S.P[b * 3 + 1];
  drop();
  sound.throw(0.8);
  const how = { dur: 0.75 + h / 90, high: 5 + h * 0.12, done: () => landed(b) };
  homeOf(S, b) ? goHome(S, b, how) : hop(b, how);
  yield* wait(1 + h / 90);
  aim.hx = 0;
}
const landed = (b) => {
  sound.click(1);
  now.land = { b, y: 0.5, v: 0 };
  state.jump = Math.max(state.jump, 0.55);
  state.glad = 2.4;
  aim.wag = 1;
};
// the page has just opened, and the name is one brick short
function* opening(b) {
  const S = sets[NAME],
    x = S.P[b * 3];
  yield* go(x, LANE, { speed: 62 });
  yield* face(Math.PI);
  aim.pace = 0;
  yield* toss(S, b);
  sound.bark();
  state.opened = true;
  yield* settle();
}
function* bring({ S, b }) {
  const x = P[b * 4],
    z = P[b * 4 + 2],
    from = Math.atan2(x - d.x, z - d.z);
  yield* go(x - Math.sin(from) * 6.6, z - Math.cos(from) * 6.6, { speed: 34 });
  yield* face(from);
  if (S !== current() || !homeOf(S, b) || now.held?.b === b) return;
  aim.bow = 1;
  aim.hx = 0.5;
  yield* wait(0.3);
  take(b);
  aim.bow = aim.hx = 0;
  yield* wait(0.18);
  const h = homeOf(S, b).p;
  yield* go(clamp(h[0], -50, 50), Math.max(LANE, h[2] + 12), { speed: 34 });
  yield* face(Math.atan2(h[0] - d.x, h[2] - d.z));
  yield* toss(S, b);
}
// too many to carry: he barks at them, and they go by themselves
function* herd(S) {
  yield* go(clamp(P[loose[0].b * 4], -30, 30) + 9, LANE + 2, { speed: 44 });
  yield* face(Math.atan2(P[loose[0].b * 4] - d.x, -14));
  for (let n = 0; n < 2; n++) {
    aim.bow = 0.8;
    yield* wait(0.16);
    aim.bow = 0;
    d.vy = 9;
    sound.bark();
    yield* wait(0.3);
  }
  const list = loose.filter((l) => l.S === S).sort((a, b) => homeOf(S, a.b).p[1] - homeOf(S, b.b).p[1]);
  list.forEach(({ b }, i) =>
    goHome(S, b, { wait: (i / list.length) * 1.4, dur: 0.8, high: 7, done: () => sound.click(0.6) }),
  );
  yield* wait(2.3);
  aim.wag = 1;
}
// the last stop: everything has its place, so he brings you a brick of your own
function* present() {
  const S = sets[LAST],
    side = now.tall ? 15 : 22,
    can = [...Array(S.up.length).keys()].filter(
      (i) =>
        !box.mine[i] &&
        box.T[i] < 3 &&
        S.up[i] > 6 &&
        S.up[i] < 13 &&
        S.P[i * 3] > side &&
        S.P[i * 3 + 2] > -6 &&
        !homeOf(S, i),
    ),
    b = can[Math.floor(Math.random() * can.length)];
  if (b == null) return void (gifts = 9);
  yield* go(S.P[b * 3], 13, { speed: 34 });
  yield* face(Math.PI);
  d.vy = 17;
  yield* wait(0.22);
  take(b);
  yield* wait(0.4);
  const n = gifts++,
    x = (now.tall ? 4 : 24) + (n % 3) * 5.5,
    z = 26 + (n % 2) * 1.5;
  yield* go(x, z - 6.5, { speed: 30 });
  yield* face(0);
  aim.bow = 1;
  aim.hx = 0.4;
  yield* wait(0.3);
  const [p] = mouth();
  drop();
  leave(S, b, [p[0], (onPlate(p[0], p[2]) ? 0 : -0.34) + TYPES[box.T[b]][2] / 2, p[2]], qy((n - 2) * 0.2));
  loose.pop(); // this one is yours
  sound.click(0.8);
  aim.bow = aim.hx = 0;
  aim.wag = 1;
  yield* wait(0.5);
  sound.bark(0.7);
  aim.sit = 1;
  aim.hx = -0.25;
  yield* wait(3.2);
}
// it is all coming down towards him
export function flee(S) {
  const side = d.x < 0 ? -1 : 1;
  job = (function* () {
    d.vy = 10;
    yield* go(Math.max(S.box[1], 40) * side + 14 * side, 6, { speed: 80 });
    yield* face(-side * 0.9);
    aim.bow = 0.6;
    yield* wait(4.5);
    aim.bow = 0;
    yield* settle();
  })();
}
export const patted = () => {
  if (d.vy || d.y > 0.1) return;
  d.vy = 13;
  aim.wag = 1;
  state.happy = 2;
  sound.bark();
};

/* the start: he runs in from the side with the brick that is missing */
export function enter(b) {
  d.x = now.tall ? 62 : 92;
  d.z = LANE;
  d.ry = -Math.PI / 2;
  d.sit = 0;
  take(b);
  job = opening(b);
}
// he is simply there: for a picture, and for whoever has asked for less movement
export function there() {
  [d.x, d.z, d.ry] = seat();
  Object.assign(d, { sit: 1, pace: 0, bow: 0, y: 0, hx: 0, hy: 0 });
  Object.assign(aim, { sit: 1, pace: 0, bow: 0 });
}
let was = 0;
export function mind(dt) {
  const at = now.alt ? LAST : stop();
  since += dt;
  if (at !== was) {
    // the visitor has gone on. Whatever he was carrying goes home by itself
    if (has >= 0) {
      const b = has,
        S = sets[was];
      drop();
      if (homeOf(S, b)) goHome(S, b);
    }
    was = at;
    since = 0;
    gifts = 0;
    job = null;
    aim.hx = aim.bow = 0;
    state.opened = true;
  }
  if (now.held && job?.brings === now.held.b) job = null;
  if (!job) {
    const [x, z] = seat(),
      mine = loose.filter((l) => l.S === current() && now.held?.b !== l.b);
    aim.wag = mix(aim.wag, 0.25, Math.min(1, dt));
    if (now.fall || now.trip) {
      // he waits until it is quiet
    } else if (mine.length && arrived() && time.value - mine[0].at > (mine.length > 3 ? 1.2 : 2.4)) {
      job = mine.length > 3 ? herd(current()) : bring(mine[0]);
      job.brings = mine[0].b;
    } else if (Math.hypot(x - d.x, z - d.z) > 2) job = settle();
    else if (at === LAST && arrived() && since > 3 && gifts < 5 && !now.alt && !now.held) job = present();
    else {
      // he sits and looks at what the visitor is doing
      aim.hy = clamp(wrap(Math.atan2(state.look[0], 1) * 0.9 - d.ry), -0.9, 0.9);
      aim.hx = clamp(state.look[1] * 0.35, -0.35, 0.3);
      aim.tilt = Math.sin(time.value * 0.4) > 0.8 ? 0.22 : 0;
    }
  }
  if (state.dog.scared) {
    aim.sit = 0;
    aim.bow = 1;
    aim.hx = 0.6;
    aim.wag = 0;
  } else if (aim.bow === 1 && !job) {
    aim.bow = 0;
    aim.sit = 1;
  }
  const step = job?.next(dt);
  if (step?.done) job = null;
  const k = 1 - Math.exp(-dt * 10);
  for (const n of ['pace', 'sit', 'bow', 'ear', 'wag', 'hx', 'hy', 'tilt']) d[n] += (aim[n] - d[n]) * k;
  // jumps, the edge of the plate, and an ear that lags behind
  const ground = onPlate(d.x, d.z) ? 0 : -0.34;
  if (d.vy || d.y > ground + 0.01) {
    d.vy = (d.vy || 0) - 62 * dt;
    d.y += d.vy * dt;
    if (d.y <= ground) {
      d.y = ground;
      d.vy = 0;
    }
  } else d.y += (ground - d.y) * k;
  aim.ear = clamp((d.vy || 0) * 0.05 + d.pace * 0.25 * (1 + Math.sin(d.step * 4)), -0.3, 1.1);
  // whose head is where, once Botch has mixed them up
  const S = sets[STUDIO];
  if (state.swap) {
    const L = box.dog.now;
    d.headAt = S.fizz
      ? { p: [S.fizz.seat.p[0], S.fizz.seat.p[1] + 0.2, S.fizz.seat.p[2] - 1.6], q: qy(0.1) }
      : L && { p: spun(L[1].q, [0, 5, -5]).map((v, n) => v + L[1].p[n]), q: mulq(L[1].q, qy(Math.PI)) };
  } else d.headAt = null;
}
export const busy = () => !!job;
export const carries = () => has;
