/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { whileVisible } from './visible.js';
// The blog, a post, and a page that is not there: a strip of the painting over the words, with the horse in it.
import { World } from './world.js';
import { Steed } from './steed.js';
import { Plain } from './paint/plain.js';
import { band } from './places/band.js';

const [HIGH, EDGE] = [4.7, 26]; // units from the top of the strip to its foot, and how wide its torn edge is, in pixels
const canvas = document.querySelector('canvas.band');
let calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let world;
try {
  world = new World(canvas, { calm });
  await world.panel.ready();
} catch {
  calm = true;
  world = new World(canvas, { calm, Panel: Plain });
}
const { panel } = world;
let [unit, place, steed] = [60, null, null];
const wind = { x: 0, y: 0, left: 0 };

function build() {
  const box = panel.canvas.getBoundingClientRect();
  const dpr = Math.min(
    devicePixelRatio || 1,
    document.documentElement.hasAttribute('data-low-power') ? 1 : 2,
  );
  unit = box.height / HIGH;
  world.empty();
  panel.size(Math.round(box.width * dpr), Math.round(box.height * dpr));
  Object.assign(panel.cam, { x: 0, y: HIGH / 2, w: box.width / unit / 2, h: HIGH / 2 });
  panel.keep([[-90, box.height - EDGE * 0.3, box.width + 90, box.height + 200]], box.width, box.height, EDGE);
  steed = new Steed(world, () => {});
  steed.it.piece.done = 1;
  place = world.place(band, { top: 0, h: HIGH, w: panel.cam.w, narrow: panel.cam.w < 5, calm });
  if (calm) world.finish();
  steed.put(place.home);
  world.draw();
}
addEventListener('click', (e) => {
  if (e.target.closest('a,button') || e.clientY + scrollY > unit * HIGH) return;
  Object.assign(wind, { x: (e.clientX - innerWidth / 2) / unit, y: (e.clientY + scrollY) / unit, left: 3 });
});
let then = 0;
function frame(now) {
  if (scrollY > unit * HIGH) return;
  const dt = Math.min(0.05, Math.max(0, now - then) / 1000 || 0.016);
  then = now;
  wind.left -= dt;
  const want = wind.left > 0 ? [wind.x, Math.min(HIGH - 1.5, Math.max(1.6, wind.y))] : null;
  steed.tick(dt, world.time, { want, home: place.home, stable: null, view: HIGH * 2 });
  world.tick(dt, { x: steed.x, y: steed.y, blow: steed.blow });
  panel.light = [Math.cos(world.time * 0.2) * 1.6, 2, 1];
  world.draw();
}
build();
let width = innerWidth;
let soon;
addEventListener('resize', () => {
  if (innerWidth === width) return;
  width = innerWidth;
  clearTimeout(soon);
  soon = setTimeout(build, 140);
});
if (!calm)
  whileVisible(frame, {
    target: canvas,
    resume(time) {
      then = time;
    },
  });
