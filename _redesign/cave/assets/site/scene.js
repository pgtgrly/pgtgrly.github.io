/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cave: one long wall, one lamp. This file puts it together and keeps it going.
import * as T from './kit/three.min.js';
import { calm, canvas, clamp, pinned, root, smooth, stops, warm } from './page.js';
import { also, away, best, draw as show, fine, front, keep, lay, paints, resize, u } from './stage.js';
import { columns } from './stone/columns.js';
import { flicker } from './lamp.js';
import { burn, fire } from './fire.js';
import { STUDIO, TALKS, WRITING, plan, room } from './layout.js';
import { eye, lengthen, pin, where } from './tour.js';
import { follow, hang, measure } from './writing.js';
import { carry, pace, run } from './pace.js';
import { aim, goal, hand, look } from './aim.js';
import { fingers } from './fingers.js';
import { ending, skip } from './ending.js';
import { keeper } from './speed.js';
import { feet, listen, sound } from './heard.js';
import { apps } from './apps.js';
import { mine } from './people/mine.js';
import { name } from './stops/name.js';
import { studio } from './stops/studio.js';
import { job } from './stops/job.js';
import { talks } from './stops/talks.js';
import { clay } from './stops/clay.js';
import { end } from './stops/end.js';
import { between } from './stops/between.js';

also(fire);

/* ---- laying it out ---- */
let L, land, own;
let parts = [];
let todo = [];
function build() {
  const r = room(canvas.clientWidth, canvas.clientHeight);
  L = plan(r, measure(r));
  lengthen(L);
  paints.clear();
  front.clear();
  const more = [];
  const on = (at) => ({ u, at, tall: L.tall, fine, bulge: (b) => more.push(...b) });
  parts = [
    ...[name, studio, job, talks, clay, end].map((make, k) => make(on(L.at[k]))),
    between({ u, L, fine }),
  ];
  for (const p of parts) {
    p.meshes.forEach((m) => paints.add(m));
    p.solids?.forEach((m) => front.add(m));
  }
  own = mine({ u, L, into: paints });
  todo = parts.map((p) => [...p.paint]);
  const pad = 0.035;
  land = lay(L, {
    bulges: [...parts.flatMap((p) => p.bulges), ...more],
    soot: [
      ...L.at.map(({ words: w }) => [w.x + w.w / 2, w.y - w.h / 2, w.w / 2 + pad, w.h / 2 + pad]),
      ...L.links,
    ],
    calm: L.at.map(({ pic: p }) => [p.x, p.y + p.h / 2, p.w / 2, p.h / 2]),
  });
  front.add(...columns(u, L));
}
// paints what is wanted now, and otherwise one thing at a time
const near = (v) =>
  todo.forEach((list, k) => {
    if (k < stops.length ? Math.abs(v - k) < 1.05 : v > 0.05) while (list.length) list.shift()();
  });
function later() {
  const list = todo.find((l) => l.length);
  if (!list) return;
  list.shift()();
  setTimeout(later, 60);
}

/* ---- every moment ---- */
const at = new T.Vector3();
let [time, scrolled, heard] = [0, scrollY, -1];
let e = null;
let now = { lamp: 1, day: 0 };
let arrive = calm || pinned !== null ? 1 : 0; // the lamp is carried in from the left
const FEET = [1, 0.45, 1, 0.25, 0.2, 0]; // how loud the running is at each stop
function tick(dt) {
  time += dt;
  const was = e;
  const v = where();
  e = eye(v);
  e.far = away(e.s);
  near(v);
  hang(L, e);
  aim(L, e, land, time);
  if (!was) at.copy(goal);
  if (!was && !arrive) at.x = e.x - (L.W / e.s) * 0.56;
  arrive = clamp(arrive + dt / 2.4);
  const before = at.x - (was?.x ?? e.x);
  if (was) at.x += e.x - was.x;
  at.lerp(goal, 1 - Math.exp(-dt * (arrive < 1 ? 1.1 + arrive * 3 : look.at ? 4 : 9)));
  // only the lamp makes them run, and walking along the wall carries it
  carry(at.x - e.x - before, (scrollY - scrolled) / L.H);
  scrolled = scrollY;
  if (!calm) run(dt);
  now = ending(v, dt);
  now.lamp *= 1.4 - 0.4 * smooth(0.1, 0.9, v); // the name is the widest of the pictures
  const half = (L.W / e.s) * 0.62;
  parts.forEach((p, k) => {
    p.step?.(dt, k < stops.length ? 1 - smooth(0.55, 1.15, Math.abs(v - k)) : 1);
    for (const b of p.beasts) {
      b.step(dt, pace.strides * 8 + flicker(time) * 0.03);
      b.visible = b.painted && b.much > 0.01 && (b.away || Math.abs(b.middle[0] - e.x) < half + b.home.z);
    }
  });
  own.step(dt);
  light(v);
  listen(e.x, half);
  feet(pace.strides, FEET[Math.round(v)] ?? 0);
  if (Math.round(v) !== heard) sound.mood((heard = Math.round(v)));
}
// the two lights that are not the lamp
function light(v) {
  const camp = 1 - smooth(0.5, 1.2, Math.abs(v - TALKS));
  const { from } = parts[TALKS];
  u.glow.value.set(
    from.x,
    from.y + 0.16,
    from.z,
    camp * 0.62 * (1 + 0.02 * Math.sin(time * 9.7) + 0.015 * Math.sin(time * 15.1)),
  );
  burn(calm ? 1 : time, camp);
  now.lamp *= 1 - (hand.on ? 0.62 : 0.84) * camp; // beside the fire it is held low
  const d = now.day;
  u.day.value.set(0.68 * d, 0.61 * d, 0.5 * d, L.at.at(-1).x + 0.6);
}
const draw = () => show(e, at, now.lamp, time);

/* ---- the start ---- */
root.classList.add('lit');
await document.fonts.ready;
build();
tick(1 / 60);
draw();
const here = () => parts[Math.round(where())];
fingers({
  spot: (x, y) => [e.x + (x - L.W / 2) / e.s, e.y - (y - L.H / 2) / e.s],
  tap(x, y) {
    if (here().tap?.(x, y)) return;
    [...here().beasts, ...parts.at(-1).beasts].find((b) => b.hit(x, y))?.flee(L.W / e.s);
  },
  hold: (x, y) => own.add(x, y),
  drag: (x, y) => here().drag?.(x, y),
  lift: () => here().lift?.(),
  over: (x, y) => Boolean(here().over?.(x, y) ?? here().beasts.some((b) => b.hit(x, y))),
});
apps.on((change) => void parts[STUDIO].change(change)); // the words don't wait for the paint
// a link that is pointed at: the lamp goes to its row in the clay, and the hands show another shadow for each talk
const point = (ev) => {
  const a = ev.target.closest?.('.list a');
  const k = a ? stops.findIndex((s) => s.contains(a)) : -1;
  const i = a ? [...a.closest('.list').querySelectorAll('a')].indexOf(a) : -1;
  look.at = parts[WRITING].look(k === WRITING ? i : -1);
  if (k === TALKS) parts[TALKS].to(i);
};
for (const n of ['pointerover', 'focusin']) document.addEventListener(n, point);
document.addEventListener(
  'focusin',
  follow(() => L),
);
let soon;
addEventListener('resize', () => {
  clearTimeout(soon);
  soon = setTimeout(() => {
    if (innerWidth === L.W && L.tall) return; // only the browser's own bars moved
    e = null;
    build();
  }, 180);
});
window.world = {
  run(n) {
    for (let i = 0; i < n; i++) tick(1 / 30);
    draw();
  },
  hand: (x, y) => Object.assign(hand, { x: x * L.W, y: y * L.H, on: true }),
  look,
  get parts() {
    return parts;
  },
};
window.photograph = (v, n = 20) => {
  pin.v = v;
  e = null;
  if (v > stops.length - 1.1) skip();
  window.world.run(n);
};
if (pinned !== null) window.world.run(warm);
else {
  const quick = keeper(best, resize);
  keep((dt, ms) => {
    quick(ms);
    tick(dt);
    draw();
  });
}
setTimeout(later, 400);
document.title += ' ready';
