/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The walk over the map from one level to the next, and the way that is not on any map.
import { ramp, clamp, mix, smooth } from './px/px.js';
import { cloud } from './px/sky.js';
import { dark } from './px/light.js';
import { kite, whale } from './px/things.js';
import * as World from './px/world.js';

// what hides the places further on: [the stop it hides, x, y, w, h, seed]. It slides away when Fetch comes near
const COVER = [
  [1, 40, 60, 230, 90, 3],
  [2, 262, 50, 230, 96, 8],
  [3, 500, 60, 220, 92, 12],
  [4, 286, 236, 230, 92, 21],
  [5, 500, 262, 220, 96, 30],
];
const TONES = ramp('b4bff0 dfe8fc ffffff'),
  WHALE = [282, 398],
  RISE = 34; // where the whale lies, by its middle; how high Fetch flies
const TRIP = { dive: 0.7, fly: 1.6, swim: 5, walk: 6, dig: 7.6, show: 8.8, home: 9.8 }; // seconds after the visitor pokes the whale
const NIGHT = 4,
  DAY = 3.4,
  DARK = 1.05; // the walk on which it gets dark, and how much of the map can be seen before and after
const LAMPS = [
  [640, 318, 52],
  [606, 344, 26],
  [388, 290, 34],
  [370, 150, 40],
  [354, 128, 30],
  [128, 140, 40],
  [600, 116, 40],
  [566, 170, 30],
  [66, 366, 30],
  [218, 362, 26],
  [390, 262, 26],
];

let world = null,
  clouds = [],
  trip = null,
  say = () => {},
  eye = null;
export const map = () => {
  if (!world) {
    world = World.get();
    clouds = COVER.map(([n, x, y, w, h, seed]) => ({ n, x, y, pic: soft(cloud(w, h, TONES, seed)) }));
  }
  return world;
};
// seen from above a cloud has no hard foot: the last rows are drawn in at the sides and go up and down a little
function soft(p) {
  for (let x = 0; x < p.w; x++) {
    const side = Math.min(x, p.w - 1 - x),
      up = Math.round(3.4 * Math.abs(Math.sin(x * 0.13)) + Math.max(0, 9 - side / 4));
    for (let y = p.h - 1; y >= p.h - up; y--) p.d[y * p.w + x] = 0;
    for (let y = p.h - up - 1; y > p.h - up - 6 && y >= 0; y--)
      if (p.d[y * p.w + x]) p.d[y * p.w + x] = TONES[0];
  }
  return p;
}
export const found = { secret: 0, kite: false };
export const speak = (f) => {
  say = f;
};
export const warm = () => World.warm();
export const ruin = () => World.ruin(map());

const along = (way, k) => {
  const p = way[Math.min(way.length - 1, Math.floor(clamp(k) * (way.length - 1)))],
    q = way[Math.min(way.length - 1, Math.floor(clamp(k) * (way.length - 1)) + 6)];
  return { x: p[0], y: p[1], wet: p[2] === 'w', flip: q[0] < p[0] - 1 };
};
const arc = (a, b, k) => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k) - Math.sin(k * Math.PI) * RISE,
  flip: b.x < a.x,
  up: true,
});

/* the whale takes Fetch to the small island. Where he is, and what else is to be drawn, t seconds after the poke */
function outing(W, t, home) {
  const S = W.secret,
    wet = S.findIndex((p) => p[2] === 'w'),
    dry = S.length - 1 - [...S].reverse().findIndex((p) => p[2] === 'w'),
    from = wet / S.length,
    to = dry / S.length,
    sea = along(S, from),
    end = along(S, 1),
    more = [];
  const whaleAt = (x, y, h = 13) => more.push([whale, x, y, true, h]);
  let dog = home;
  if (t < TRIP.dive)
    whaleAt(WHALE[0] + World.OX, WHALE[1] + World.OY, Math.max(1, 13 - Math.round((t / TRIP.dive) * 13)));
  else if (t < TRIP.fly) {
    const k = (t - TRIP.dive) / (TRIP.fly - TRIP.dive);
    whaleAt(sea.x, sea.y + 4, Math.min(13, Math.round(k * 26)));
    dog = arc(home, { x: sea.x, y: sea.y - 8 }, k);
  } else if (t < TRIP.swim) {
    const k = mix(from, to, (t - TRIP.fly) / (TRIP.swim - TRIP.fly)),
      p = along(S, k);
    found.secret = Math.max(found.secret, k);
    whaleAt(p.x, p.y + 4);
    dog = { x: p.x, y: p.y - 8 + Math.round(Math.sin(t * 5)) };
  } else {
    found.secret = 1;
    const p = along(S, to);
    whaleAt(p.x - 12, p.y + 6);
    if (t < TRIP.walk) dog = along(S, mix(to, 1, (t - TRIP.swim) / (TRIP.walk - TRIP.swim)));
    else if (t < TRIP.dig) dog = { ...end, dig: true };
    else if (t < TRIP.show) {
      found.kite = true;
      more.push([kite, end.x + 3, end.y - 14 - Math.round(smooth(TRIP.dig, TRIP.show, t) * 16)]);
      dog = { ...end, flip: false };
    } else dog = arc(end, home, (t - TRIP.show) / (TRIP.home - TRIP.show));
  }
  return { dog, more };
}

/* a poke at the picture. x and y are pixels of the map */
export function press(x, y) {
  const [a, b] = eye ?? [0, 0];
  x += a - World.OX;
  y += b - World.OY;
  if (!trip && Math.abs(x - WHALE[0]) < 26 && Math.abs(y - WHALE[1]) < 16) {
    trip = { t: 0 };
    say('whale');
    return true;
  }
  return false;
}
export function tick(dt) {
  if (!trip) return;
  const was = trip.t;
  trip.t += dt;
  const past = (s) => was < s && trip.t >= s;
  if (past(TRIP.dive)) say('jump');
  if (past(TRIP.fly)) say('splash');
  if (past(TRIP.dig)) say('find');
  if (past(TRIP.show)) say('jump');
  if (trip.t > TRIP.walk && trip.t < TRIP.dig && Math.floor(was * 6) !== Math.floor(trip.t * 6)) say('dig');
  if (trip.t >= TRIP.home) trip = null;
}
export const leave = () => {
  if (trip) found.secret = Math.round(found.secret);
  trip = null;
};

/* n: the walk, 0 for the first. go: how far, 0 to 1. Gives back where Fetch is in the picture */
export function draw(p, t, n, go, { all = false } = {}) {
  const W = map(),
    home = along(W.ways[n], go),
    { dog, more } = trip ? outing(W, trip.t, home) : { dog: home, more: [] },
    want = [clamp(dog.x - p.w / 2, 0, World.W - p.w), clamp(dog.y - p.h / 2, 0, World.H - p.h)];
  eye = trip && eye ? [mix(eye[0], want[0], 0.12), mix(eye[1], want[1], 0.12)] : want;
  const [cx, cy] = eye.map(Math.round),
    done = all ? 9 : n + go;
  World.draw(p, W, t, {
    cx,
    cy,
    done,
    dog: all ? null : dog,
    more,
    secret: all ? 1 : found.secret,
    whale: !trip,
    clouds: clouds
      .map((c) => {
        const gone = smooth(c.n - 1.05, c.n - 0.4, done);
        return gone >= 1 ? null : [c.pic, Math.round(c.x + gone * 420 * (c.x > 200 ? 1 : -1)), c.y];
      })
      .filter(Boolean),
  });
  if (n === NIGHT && !all) {
    const k = smooth(0.12, 0.8, go);
    if (k > 0)
      dark(
        p,
        [
          ...LAMPS.map(([x, y, r]) => [x + World.OX - cx, y + World.OY - cy, r * Math.min(1, k * 1.6)]),
          [dog.x - cx, dog.y - cy - 8, 46 * k],
        ],
        { floor: mix(DAY, DARK, k), deep: [20, 16, 72] },
      );
  }
  return [dog.x - cx, dog.y - cy - 8];
}
