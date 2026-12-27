/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Tennis on a scope, seen from the side. The robot plays against you, and the dog brings back every ball that is lost.
import { TAU, clamp } from './kit/shape.js';
import { line, ring, P } from './signal.js';
import { botch } from './botch.js';
import { fetch } from './fetch.js';

const PI = Math.PI,
  G = 8.5, // how fast a ball falls
  W = 4.6, // half the court
  FLOOR = -1.7,
  NET = 0.85,
  DOG = 0.52, // the size of the dog, and of the robot
  ROBOT = 0.56,
  RUN = 5.6;

const start = () => ({ x: -3, y: 1, vx: 4.4, vy: 3.2, bounce: 0 });
function fly(s, w) {
  const b = s.b;
  for (let i = 0; i < 3; i++) {
    const dt = w.dt / 3,
      from = b.x;
    b.vy -= G * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y < 0) {
      b.y = 0;
      b.vy = Math.abs(b.vy) * 0.78;
      b.bounce++;
      w.blip(0);
    }
    if (from * b.x < 0 && b.y < NET) {
      b.x = from;
      b.vx *= -0.25;
      b.net = true;
      w.blip(1);
    }
  }
}
// the robot never tires, but now and then he hits it too hard
function answer(s, w) {
  const b = s.b;
  if (b.vx < 0 || b.x < 2.6 || b.x > 4.2 || !b.bounce || b.net) return;
  s.rally = (s.rally || 0) + 1;
  b.vx = -(4.2 + Math.sin(w.t * 3) * 0.5) * (s.rally % 6 === 5 ? 1.5 : 1);
  b.vy = 4.6 + Math.sin(w.t * 5) * 0.6;
  b.bounce = 0;
  s.his = 1;
  w.blip(2);
}
function lost(s, w) {
  const b = s.b,
    stuck = b.bounce > 1 || (b.net && Math.abs(b.vy) < 1),
    left = b.x < -W - 0.6 || (b.x < 0 && stuck),
    right = b.x > W + 0.6 || (b.x > 0 && stuck);
  if (!left && !right) return;
  if (left) s.me++;
  else s.you++;
  if (s.me > 9 || s.you > 9) s.me = s.you = 0;
  s.rally = 0;
  s.dog = { x: left ? -W - 1.8 : W + 1.8, y: 0, way: left ? 1 : -1, ball: true };
  w.noise('bark', { gain: 0.6 });
}
// in from the side where the ball went, over the net, and out again on the other side
function run(s, w) {
  const d = s.dog,
    b = s.b,
    mouth = 2.5 * DOG;
  d.x += d.way * RUN * w.dt;
  d.y = Math.max(0, 1.25 * (1 - (d.x / 1.7) ** 2));
  if (d.ball) {
    Object.assign(b, { x: d.x + d.way * mouth, y: d.y + 1.92 * DOG, vx: 0, vy: 0 });
    if (b.x * d.way > 3) {
      d.ball = false;
      Object.assign(b, { x: 3 * d.way, vx: d.way > 0 ? -4.2 : 4.4, vy: 3.4, bounce: 0, net: false });
      w.blip(3);
    }
  }
  if (Math.abs(d.x) > W + 2.4) s.dog = null;
}
// a racket: where it is held, and which way it points
const racket = (x, y, a) => {
  const at = (r) => [x + Math.cos(a) * r, FLOOR + y + Math.sin(a) * r];
  return [P([at(0), at(0.42)], 1), P(ring(...at(0.68), 0.27, a, a + TAU, 18), 1.1)];
};

export function tennis(s, w) {
  const b = (s.b ||= start()),
    out = [];
  s.you ??= 0;
  s.me ??= 0;
  s.yours = Math.max(0, (s.yours || 0) - w.dt * 4);
  s.his = Math.max(0, (s.his || 0) - w.dt * 4);
  if (s.dog) run(s, w);
  if (!s.dog?.ball) {
    fly(s, w);
    answer(s, w);
    if (s.auto && b.vx < 0 && b.x < -2.9 && b.bounce && !b.net) hit(s, w, 0.5);
    lost(s, w);
  }
  const put = (figure, x, y, k, way = 1) => {
    for (const q of [{ p: figure.line, b: 1.1 }, ...figure.more])
      out.push(
        P(
          q.p.map(([px, py]) => [x + px * k * way, y + py * k]),
          q.b,
        ),
      );
  };
  out.push(
    P(
      [
        [-W, FLOOR],
        [W, FLOOR],
      ],
      1,
    ),
    P(
      [
        [0, FLOOR],
        [0, FLOOR + NET],
      ],
      1.2,
    ),
    P(ring(b.x, FLOOR + b.y + 0.08, 0.085, 0, TAU, 12), 3),
    P(ring(b.x, FLOOR + b.y + 0.08, 0.04, 0, TAU, 8), 3),
    ...racket(-3.75, 0.75, PI / 2 + 0.7 - s.yours * 1.7),
    ...racket(4.02, 0.98 + 0.2 * s.his, PI / 2 + 0.55 + s.his * 1.1),
  );
  put(
    botch({
      t: w.t,
      left: 0.5 + 0.25 * s.his,
      look: [-1, clamp(b.y - 1, -1, 1)],
      face: s.dog ? 'glad' : s.his > 0.3 ? 'wide' : 'calm',
      tap: !s.dog,
    }),
    4.84,
    FLOOR,
    ROBOT,
  );
  if (s.dog) put(fetch({ t: w.t, run: 1, wag: 1 }), s.dog.x, FLOOR + s.dog.y, DOG, -s.dog.way);
  // the whole of the game, once round
  s.heard = () => ({ lines: out.map((q) => q.p) });
  out.push(...line(String(s.you), -1.1, 1.35, 0.75), ...line(String(s.me), 0.7, 1.35, 0.75));
  return out;
}
export function hit(s, w, k) {
  const b = s.b;
  if (!b) return;
  s.yours = 1;
  if (b.vx < 0 && b.x < -0.4 && !b.net && !s.dog?.ball) {
    b.vx = 4 + k * 1.6;
    b.vy = 3.6 + (1 - k) * 1.8;
    b.bounce = 0;
    w.blip(3);
    s.rally = (s.rally || 0) + 1;
  }
}
