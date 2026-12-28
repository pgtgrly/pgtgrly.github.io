/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The workshop: a wall of globes, a bench under a lamp, and evening outside. What happens at each stop has a file of its own in stops/.
import { start } from './kit/world.js';
import { smooth } from './kit/shape.js';
import { materials } from './room/stuffs.js';
import { drawers, house } from './room/house.js';
import { Hanging, Lamp } from './room/lamp.js';
import { nameOnTheWall } from './room/name.js';
import { notches } from './room/notches.js';
import { BENCH, LAMP, SHELF, TABLE, WINDOW } from './room/plan.js';
import { clutter, solid } from './room/props.js';
import { Crew } from './room/crew.js';
import { Collection } from './room/collection.js';
import { Table } from './stops/table.js';
import { Row } from './stops/row.js';
import { Store } from './stops/store.js';
import { Last } from './stops/last.js';
import { Outside } from './room/outside.js';
import { forPlace, forPost } from './tiny/scenes.js';
import { light, routes } from './room/views.js';
import { all } from './tiny/all.js';
import { light as glass } from './glass/mini.js';
import { Snow } from './room/snow.js';
import { words, place, pageFor, rest, unfold } from './room/words.js';
import { Hand } from './room/hand.js';
import { Way } from './room/way.js';
import { Touch } from './room/touch.js';
import * as page from './room/page.js';

const worlds = page.worlds.length
  ? page.worlds
  : Object.keys(all).map((name) => ({ name, title: '', says: '' }));
const photograph = new URLSearchParams(location.search).has('u');

// the newest in front in the middle, the older ones behind it to both sides
function posts(w, M) {
  const n = page.posts.length;
  const place = (i) => {
    const side = i % 2 ? -1 : 1;
    const k = Math.ceil(i / 2) * side;
    return {
      x: SHELF.x + k * SHELF.gap * (n > 5 ? 0.88 : 1),
      y: BENCH.y,
      z: SHELF.z - Math.abs(k) * 0.75,
      r: SHELF.size * Math.max(0.6, 1.02 - i * 0.055),
    };
  };
  return new Row(
    w,
    M,
    page.posts.map((title, i) => forPost(title, n > 1 ? i / (n - 1) : 0)),
    place,
    { from: -1, to: 9, seed: 40, links: page.links.posts },
  );
}
// along the sill, with the evening behind them
function talks(w, M) {
  const n = page.places.length;
  const gap = Math.min(2.7, 10 / Math.max(1, n));
  const place = (i) => ({
    x: 17.8 - (i % 2) * 0.3,
    y: WINDOW.y - WINDOW.h - 0.05,
    z: WINDOW.z + 0.3 + (i - (n - 1) / 2) * gap,
    r: Math.min(1.12, gap * 0.415),
    face: -1.15,
  });
  return new Row(w, M, page.places.map(forPlace), place, {
    from: 2.2,
    to: 3.9,
    seed: 60,
    links: page.links.talks,
  });
}

function* build(w) {
  w.spare = document.documentElement.hasAttribute('data-low-power');
  const M = yield* materials(w.look, w.phone, w.spare);
  yield;
  house(w, M);
  w.scene.add(drawers(M, w.rand));
  w.hanging = new Hanging(w);
  w.lamp = new Lamp(w, M, LAMP);
  w.scene.add(solid(clutter(w.narrow), M.small));
  yield;
  w.crew = new Crew(w);
  w.outside = new Outside(w);
  w.last = new Last(w, M);
  w.snow = new Snow(w);
  w.pre.push(() => w.last.draw());
  yield;
  w.name = nameOnTheWall(w, M, page.name, worlds.length, notches);
  yield;
  w.all = new Collection(w, worlds, w.name.globes);
  w.table = new Table(w, M);
  w.store = new Store(w, M, w.all.crowd.sheet, worlds.length);
  const lightWall = w.all.ready.then(() => {
    w.store.painted();
    if (!photograph && w.still && !document.hidden && document.documentElement.classList.contains('drawn'))
      w.run(0);
  });
  yield;
  w.posts = posts(w, M);
  w.talks = talks(w, M);
  w.hand = new Hand(w, worlds, { spot: (i) => w.all.spots[i], empty: (i, yes) => w.all.empty(i, yes) });
  w.way = new Way(w);
  w.touch = new Touch(w);
  yield 'open';
  yield* w.table.fill();
  // Hand over the whole turntable as soon as its glass has arrived.
  // The shelves behind it can fill in at their own pace.
  yield 1;
  // Only a requested photograph waits for the separate light archive.
  if (photograph) yield lightWall;
  yield 2;
  yield* w.talks.fill();
  yield 3;
  yield* w.posts.fill();
  yield 5;
}

const NAME = { w: 29, h: 13 };
start({
  routes,
  light,
  build,
  sky: false,
  near: 0.4,
  far: 160,
  seed: 5,
  sway: 0,
  settle: 6,
  place,
  unfold,
  page: pageFor,
  at: rest,
  shift: 0.17,
  title: (w) =>
    w.name
      ? {
          w: w.name.box.w + (w.narrow ? 1.6 : 5),
          h:
            w.name.box.h +
            2 +
            (w.narrow ? 0 : 3.2 * smooth(840, 640, innerHeight)) +
            8 * smooth(560, 380, innerHeight),
        }
      : NAME,
  camera(w, P, A, u, dt, pose) {
    // Focus on the carving in front. Leave enough room for the two
    // to stand beside the glass, including after a quarter-turn.
    const stage = smooth(0.56, 0.94, u) * smooth(1.49, 1.09, u);
    if (stage && w.table) {
      const { ring, r } = w.table;
      const y = BENCH.y + w.table.top + r * (0.86 * 0.42 + 0.9);
      const aspect = w.W / w.H,
        tall = aspect < 0.9;
      P.x += (TABLE.x + (tall ? 0.21 : 4.8) - P.x) * stage;
      P.y += (tall ? 0.4 : 0.66) * stage;
      const back = tall ? 0.33 : 2.25 + Math.max(0, 1.6 - aspect) * 8;
      P.z += (back + Math.max(0, ring - 2.01)) * stage;
      A.x += (TABLE.x + (tall ? 0 : 0.93) - A.x) * stage;
      A.y += (y + (tall ? -0.54 : 0.55) - A.y) * stage;
      A.z += (TABLE.z + ring - A.z) * stage;
    }
    w.way?.camera(P, A, u, dt, pose);
  },
  // on upright screens there are more words under the picture, so it goes up a little more
  offset(w, u, tall, side, up) {
    // in a low window the name comes down a little, clear of the links above it
    const more = tall
      ? 0.07 * smooth(0.5, 0.95, u)
      : -0.01 * smooth(860, 640, innerHeight) * smooth(0.7, 0.2, u);
    const [x, y] = w.way?.offset(side, up + more) ?? [0, 0];
    return [x, y + more];
  },
  fov: (w, v) => w.way?.fov(v) ?? v,
  focus: (w, u, d) => (w.way?.on ? w.way.focus(d) : (w.hand?.focus(d) ?? d)),
  tap: (w, ray, u) => w.touch.tap(ray, u),
  tick(w, dt, u) {
    glass.uTime.value = w.t;
    const wall = w.hanging.follow(w.way.on ? 0 : u);
    w.all.crowd.u.uDark.value = wall * (1 - 0.5 * w.hand.k);
    w.touch.tick();
    w.all.tick(dt, w.touch.at);
    w.hand.tick(dt, u);
    w.crew.tick(dt, u);
    w.snow.tick(dt);
    words(u);
    w.table.tick(dt, u, w.cam);
    w.store.tick(dt, u);
    w.talks.tick(dt, u, w.cam);
    w.posts.tick(dt, u, w.cam);
  },
});
