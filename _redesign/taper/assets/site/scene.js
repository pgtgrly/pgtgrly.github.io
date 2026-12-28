/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way in: starts the world, follows the scrolling, keeps it as sharp as the machine can bear, and hands on what the visitor does.
import { Aside } from './aside.js';
import { Hands } from './hands.js';
import { $, calm, clamp, ease, pinned, root, still } from './page.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';
import { World } from './world.js';

const TICK = 0.05; // the longest step in time that is taken at once
const IDLE = 160; // milliseconds with no more scrolling
const FOLLOW = 12; // how fast the eye follows the scroll
const SLOW = 26; // milliseconds a frame: slower than this for a while, and there will be fewer dots
const FAST = 13;
const FEWEST = 0.5;
const run = $('.run');
const canvas = $('.glass');
const band = new Sound(plan);

let world = null;
let button = null;
let y = 0;
let last = 0;
let slow = 0;
let frames = 0;
let pin = pinned;
let moved = -Infinity;

const place = () => {
  world.here = world.line.at(pin === null ? y : world.line.scroll(pin));
};
function long() {
  run.style.height = `${(world.line.long + 1) * world.h}px`;
}

function frame(now) {
  requestAnimationFrame(frame);
  const ms = Math.min(200, now - last);
  last = now;
  if (document.hidden || !world || !world.ready) return;
  const dt = Math.min(TICK, ms / 1000);
  const where = scrollY / world.h;
  const want = calm() || now - moved >= IDLE ? world.line.rest(where) : where;
  y = calm() || Math.abs(y - want) > 1.5 ? want : ease(y, want, ms / 1000, FOLLOW);
  if (Math.abs(y - want) < 0.0004) y = want;
  place();
  band.mood(world.here.i + (world.here.t > 0.5 ? 1 : 0));
  band.along = clamp(world.here.u / (world.places.length - 1));
  // with reduced motion nothing moves by itself: a new picture only when one has scrolled or something has changed
  if (calm() && want === world.shown && world.foundry.settled && !world.foundry.dirty && frames > 4) return;
  if (want !== world.shown) frames = 0;
  world.shown = want;
  world.step(dt);
  world.draw();
  button.look(now);
  sharpen(ms);
}
function sharpen(ms) {
  slow = slow * 0.96 + ms * 0.04;
  if (++frames < 90) return;
  const scale =
    slow > SLOW
      ? Math.max(FEWEST, world.scale - 0.12)
      : slow < FAST && world.scale < 1
        ? Math.min(1, world.scale + 0.06)
        : world.scale;
  frames = 0;
  if (scale === world.scale) return;
  world.scale = scale;
  world.size();
  world.draw(); // a new size empties the canvas
}

let turned;
function resized() {
  clearTimeout(turned);
  turned = setTimeout(() => {
    if (innerWidth === world.w && Math.abs(innerHeight - world.h) < 120 && innerWidth / innerHeight < 1)
      return; // only the address bar
    if (innerWidth === world.w && innerHeight === world.h) return;
    const { u } = world.here;
    world.close();
    world.build();
    world.warm();
    long();
    y = world.line.scroll(u);
    if (pin === null) scrollTo({ top: y * innerHeight, behavior: 'instant' });
  }, 180);
}

// a link that gets the focus brings its place with it
function follow(e) {
  const p = world.places.find(
    (q) =>
      q.el.contains(e.target) &&
      !world.places.some((r) => r !== q && q.el.contains(r.el) && r.el.contains(e.target)),
  );
  if (!p || !e.target.matches(':focus-visible')) return;
  scrollTo({
    top: world.line.stop(world.places.indexOf(p), p.share(e.target)) * world.h,
    behavior: 'instant',
  });
}

async function begin() {
  await document.fonts.ready;
  root.classList.add('set');
  world = window.world = new World(canvas, {
    still: calm() || still,
    onSound: (name, more) => band.play(name, more),
  });
  const prepared = world.warm();
  long();
  button = new Aside($('.sound'), world);
  y = scrollY / world.h;
  world.explode = () => world.place('studio')?.explode();
  world.run = (n) => {
    for (let i = 0; i < n; i++) {
      place();
      world.step(TICK);
    }
    world.draw();
  };
  window.photograph = async (u, warm = 2) => {
    pin = u;
    if (pinned !== null) scrollTo({ top: world.line.scroll(u) * world.h, behavior: 'instant' });
    for (let i = 0; i < warm; i++) {
      place();
      world.step(TICK);
    }
    for (let i = 0; i < 3; i++) {
      await world.foundry.rest();
      world.step(TICK);
    }
    await prepared;
    world.draw();
    button.look();
    return world.look.tris;
  };
  await window.photograph(pinned ?? world.line.at(y).u, 4);
  pin = pinned;
  root.classList.add('lit');
  document.title += ' ready';
  new Hands($('.view'), () => world);
  addEventListener('resize', resized);
  addEventListener('scroll', () => (moved = performance.now()), { passive: true });
  document.addEventListener('focusin', follow);
  document.addEventListener('visibilitychange', () => (last = performance.now()));
  if (pinned === null) requestAnimationFrame(frame);
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  root.classList.remove('js', 'lit');
});
await begin();
