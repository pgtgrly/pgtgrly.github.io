/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way across, at the mould's own height. Scrolling is walking; the tide of slime comes by itself, and faster when we do.
import { mix, rng, smooth } from '../../kit/shape.js';
import { calm, lowPower, pinned, small, still } from '../page.js';
import { land } from '../land/land.js';
import { NEVER, grid } from '../mould/grid.js';
import { beat as grow } from '../mould/mould.js';
import { feed, smell, starve } from '../mould/food.js';
import { fresh, spine, wash } from '../mould/ground.js';
import { trip, drift, toNet, fromNet, WIDTH } from './trip.js';
import { way, wide, whose, measure, at, road, dive, over, dimmed, stops, FOREST, END, LONG } from './road.js';
import { look, see } from './lens.js';
import { standing, talked, props, miles, stir, asList as oats, piles } from './oats.js';
import { draw } from './veins.js';
import * as wood from './wood.js';
import * as bugs from './bugs.js';
import * as guide from './guide.js';
import { cords } from './strung.js';
import { give, melt, heaps, grains } from './hands.js';
import { say, quiet, nothing } from './labels.js';

const BEAT = 0.075,
  TIDE = 1500, // where the two of them are before we come
  RED = 3300,
  READY = 70; // beats before anybody sees it

export { give, stops, over, dive, FOREST, END };

let view = null,
  due = 0,
  turn = 0,
  warmed = 0,
  dim = 1,
  lamp = [0, 0];

// food all along the way, so that there are veins everywhere
const sow = () => {
  const R = rng(29),
    net = grid(WIDTH, LONG, small ? 24 : 31, 29);
  trip.net = net;
  for (const o of [...talked, ...miles])
    o.f = feed(net, { x: toNet(o.x), y: o.d, far: 380, kin: o.kin, weight: 1.2 }, true);
  for (let y = 420; y < FOREST + 260; y += small ? 150 : 210)
    for (let i = 0; i < (small ? 3 : 6); i++) {
      const x = (R() - 0.5) * WIDTH * 0.94,
        d = y + R() * 190,
        red = d > 1480 && x > way(d) + 120 * wide;
      if (Math.abs(x - way(d)) < 46 && d > 900) continue;
      feed(net, { x: toNet(x), y: d, far: 420, kin: red ? 1 : 0, weight: 0.55 + 0.5 * R() }, true);
    }
  for (let y = FOREST + 260; y < LONG - 200; y += 420)
    for (const side of [-1, 1])
      feed(
        net,
        {
          x: toNet(way(y) + side * (120 + 300 * R()) * wide),
          y: y + R() * 200,
          far: 420,
          kin: 0,
          weight: 0.5,
        },
        true,
      );
  spine(net, (y) => toNet(way(y)), 1080, LONG - 80, 2.3);
  smell(net);
};
export const open = (gl, soft) => {
  // A still picture still has to fit into a small graphics budget.
  view = land(gl, { small, soft, full: calm && !lowPower });
  sow();
};
export const size = (w, h, pw, ph) => {
  Object.assign(trip, { W: w, H: h });
  view.size(pw, ph);
  measure(h);
};
export const point = (x, y) => (trip.ptr = { x, y, t: trip.t });
// where everything has got to, at this scroll position
const place = (s, dt) => {
  const { t, tide } = trip,
    q = (trip.q = dive(s)),
    d = (trip.d = road(s)),
    p = Math.min(1, Math.max(0, (s - at.talk) / (at.talked - at.talk))),
    want = d > 260 ? d - 240 : mix(1560, d + 190, Math.pow(p, 0.8));
  dim = dimmed(q);
  if (calm) trip.tide = want;
  else {
    const speed = q > 0.8 ? 16 + 12 * Math.sin(t * 0.7) : 0,
      creep = Math.min(tide, Math.max(d + 190, tide - dt * speed));
    trip.tide = Math.min(tide, mix(tide, Math.min(want, creep), 1 - Math.exp(-dt * 2.2)));
  }
  trip.red = Math.min(trip.red, Math.max(1180, mix(RED, 1180, smooth(560, 1500, d))));
};
const beat = (dt, fast) => {
  const { d, net, tide, red, given } = trip,
    y0 = Math.max(0, d - 160),
    y1 = d + 2700;
  melt();
  wash(net, y0, y1, (a, D) => {
    if (D < tide + 120) return -1;
    if (!whose(fromNet(a), D)) return 0;
    return D > red + 120 ? 1 : -1;
  });
  grow(net, dt, y0, y1, fast ? 40 : 15);
  const flooded = (o, back) =>
    (o.cov = Math.max(o.cov, smooth(o.d + o.r * back[0], o.d - o.r * back[1], tide)));
  for (const o of talked) flooded(o, [0.9, 1.5]);
  for (const o of props) flooded(o, [1, 1.7]);
  for (const o of miles.concat(given))
    if (o.f && o.f.eaten < NEVER) o.cov = Math.max(o.cov, smooth(0, 4.5, net.t - o.f.eaten));
};
const bake = (which) => {
  const { cam, d, t, tide, red } = trip,
    ahead = [cam.F[0], cam.F[1] < -0.3 ? -1 : cam.F[1]];
  view.bake(
    [cam.E[0], cam.E[1]],
    ahead,
    {
      uX: wide,
      uTime: still ? 3 : t,
      uLane: [cam.E[0], d, 1, small ? 70 : 88],
      uFy: [tide, 1100, d < 2600 ? 1 : 0, 150],
      uFr: [red, 70 * wide, smooth(FOREST + 100, FOREST - 900, d), 0],
      uOat: piles(),
      uSalt: heaps(),
    },
    which,
  );
};
// get ready a little at a time while nobody is looking yet
export const warm = () => {
  if (warmed > READY) return;
  if (!trip.cam) {
    place(at.dive + 1, 0);
    look();
  }
  for (let i = 0; i < 4; i++) beat(0.09, true);
  warmed += 4;
  if (warmed <= READY) return;
  draw(view);
  bake();
};
// back at the top, it has all still to happen
export const again = () => {
  if (trip.tide === TIDE) return;
  for (const o of standing) o.cov = 0;
  for (const o of trip.given) starve(trip.net, o.f);
  Object.assign(trip, { tide: TIDE, red: RED, given: [], dust: [], cam: null });
  fresh(trip.net);
  bugs.again();
  guide.again();
  warmed = 0;
};
export const settle = (s, beats = 70) => {
  place(s, 0);
  look();
  for (let i = 0; i < beats; i++) beat(0.09, true);
  guide.lead(0);
  draw(view);
  bake();
};
// all four maps for a picture; otherwise the small ones often and the large ones now and then
const turns = (light) => {
  if (pinned) return undefined;
  return light ? [turn % 4] : [[0, 1], [0, 2], [1], [0, 3]][turn % 4];
};
export const tick = (s, dt, real = dt, light = false) => {
  trip.t += dt;
  place(s, dt);
  look();
  due -= real;
  let n = 0;
  for (; due <= 0 && n < 4; n++) {
    due += BEAT;
    beat(BEAT);
  }
  if (n) draw(view);
  bake(turns(light));
  turn++;
  stir(dt);
  bugs.creep(dt);
  guide.lead(dt);
  wood.breathe(dt);
  drift(dt);
};
const sun = () => {
  const { cam, W, H, q, d } = trip,
    [x, y, z] = see([cam.E[0] + 1000, cam.E[1] - 1e4, cam.E[2] + 420]);
  return [
    x / W,
    1 - y / H,
    z > 0 ? 0.45 * smooth(0.6, 0.95, q) * (1 - 0.4 * smooth(FOREST - 500, END, d)) : 0,
    0,
  ];
};
// mixed: how much of the plate seen from above has given way to this
export const show = (s, mixed, dpr, dt) => {
  if (!trip.cam) settle(s);
  if (mixed <= 0) {
    place(s, 0);
    look();
  }
  const { cam, t, d, q, ptr, W } = trip,
    [x, y, z] = cam.E,
    aim = ptr && t - ptr.t < 6 ? [(ptr.x / W - 0.5) * 420, 300] : [60 * Math.sin(t * 0.21) - 190, 260],
    k = dt ? 1 - Math.exp(-dt * 4) : 1,
    all = { cam, time: still ? 3 : t, mixed, dpr, cords: cords(), slide: x * 0.0012 };
  lamp = [mix(lamp[0], aim[0], k), mix(lamp[1], aim[1], k)];
  if (mixed <= 0)
    return view.show({
      ...all,
      light: [x - 190, y + 40, z + 260],
      dim: 1,
      row: 0,
      dust: [],
      focus: 560,
      words: nothing,
      sun: [0, 0, 0, 0],
      wide: 1.6,
    });
  say();
  view.show({
    ...all,
    ...oats(),
    ...wood.asList(),
    light: [x + lamp[0], y - lamp[1] + 210, 360],
    dim,
    row: smooth(FOREST - 900, FOREST, d),
    blobs: bugs.bars().concat(guide.bars()),
    cubes: grains(),
    sun: sun(),
    wide: 1 + 0.6 * (1 - smooth(0.6, 0.95, q)),
    dust: trip.dust.flatMap((p) => [p.x, p.y, p.z, p.s, ...p.c, p.a]),
    focus: mix(d < 700 ? 560 : 360, 430, smooth(FOREST - 400, END, d)),
    words: quiet(),
  });
};
export const from = () => at.dive - trip.H * 0.1;
export const where = () => trip.d;
export { drift };
