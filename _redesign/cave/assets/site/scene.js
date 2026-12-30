/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cave: one long wall, one lamp. This file puts it together and keeps it going.
import * as T from './kit/three.min.js';
import { calm, canvas, clamp, pinned, root, smooth, stops, warm } from './page.js';
import {
  prepare,
  clear,
  wake,
  also,
  away,
  best,
  draw as show,
  fine,
  front,
  keep,
  lay,
  paints,
  resize,
  u,
  rested,
} from './stage.js';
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
  parts[STUDIO]?.dispose();
  clear(land);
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
const near = (v) => {
  for (let i = 0; i < todo.length; i++) {
    if (i < stops.length ? Math.abs(v - i) < 0.77 : v > 0.05) {
      const jobs = todo[i];
      while (jobs.length) jobs.shift()();
    }
  }
};
let scheduled = 0;
function later() {
  scheduled = 0;
  if (document.hidden) return;
  const v = where();
  let index = -1;
  for (let i = 0; i < todo.length; i++) {
    if (!todo[i].length || Math.abs(v - i) > 1.55) continue;
    if (index < 0 || Math.abs(v - i) < Math.abs(v - index)) index = i;
  }
  if (index < 0) return;
  todo[index].shift()();
  scheduled = setTimeout(later, 60);
}
function queuePaint() {
  if (!scheduled && !document.hidden) scheduled = setTimeout(later, 160);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearTimeout(scheduled);
    scheduled = 0;
  } else queuePaint();
});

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
  if (!was || calm) at.copy(goal);
  if (!was && !arrive) at.x = e.x - (L.W / e.s) * 0.56;
  const shut = window.loading?.on && !calm; // the lamp waits outside until the page opens
  if (!shut) arrive = clamp(arrive + dt / 0.8);
  const before = at.x - (was?.x ?? e.x);
  if (was && !calm) at.x += e.x - was.x;
  if (!shut) at.lerp(goal, 1 - Math.exp(-dt * (arrive < 1 ? 1.1 + arrive * 3 : look.at ? 4 : 9)));
  // only the lamp makes them run, and walking along the wall carries it
  carry(at.x - e.x - before, (scrollY - scrolled) / L.H);
  scrolled = scrollY;
  if (!calm) run(dt);
  now = ending(v, dt);
  now.lamp *= 1.65 - 0.65 * smooth(0.1, 0.9, v); // the name is the widest of the pictures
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
  if (Math.round(v) !== heard) {
    sound.mood((heard = Math.round(v)));
    queuePaint();
  }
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
await document.fonts.ready;
root.classList.add('developing', 'lit');
build();
tick(1 / 60);
// Nobody walks along the wall yet: paint all of it, a piece between two pictures
if (window.loading?.on)
  window.loading.wait(
    (async () => {
      const many = todo.flat().length;
      for (let left; (left = todo.flat().length) && window.loading.on;) {
        todo.find((jobs) => jobs.length).shift()();
        window.loading.to(1 - left / many);
        await rested();
      }
    })(),
  );
await Promise.all([prepare(), land.ready, parts[STUDIO].ready()]);
tick(0.001);
draw();
root.classList.remove('developing');
root.classList.add('drawn');
const here = () => parts[Math.round(where())];
fingers({
  spot: (x, y) => [e.x + (x - L.W / 2) / e.s, e.y - (y - L.H / 2) / e.s],
  tap(x, y) {
    if (here().tap?.(x, y)) return;
    const b = [...here().beasts, ...parts.at(-1).beasts].find((b) => b.hit(x, y));
    if (b) b.flee(L.W / e.s);
    else own.add(x, y);
  },
});
apps.onFrame((change) => void parts[STUDIO].change(change)); // the words don't wait for the paint
// a link in focus: the lamp goes to its row in the clay, and the hands show another shadow for each talk
const point = (ev) => {
  const a = ev.target.closest?.('.list a');
  const k = a ? stops.findIndex((s) => s.contains(a)) : -1;
  const i = a ? [...a.closest('.list').querySelectorAll('a')].indexOf(a) : -1;
  look.at = parts[WRITING].look(k === WRITING ? i : -1);
  if (k === TALKS) parts[TALKS].to(i);
};
document.addEventListener('focusin', point);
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
    land.ready.then(() => wake(900));
    queuePaint();
    wake();
  }, 155);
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
window.photograph = async (v, n = 20) => {
  near(v);
  if (Math.abs(v - STUDIO) < 1) await parts[STUDIO].ready();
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
    if (calm || !window.loading?.busy) draw(); // behind the loader nobody sees it, and the rest of the wall is being painted
  });
}
queuePaint();
document.title += ' ready';
