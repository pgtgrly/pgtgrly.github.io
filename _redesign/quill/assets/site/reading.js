/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog: the strip runs down the side of the page and the roll is where you are reading. On a wide window a vine grows beside the words, with a flower for each post.
import { open, clear, prepare, compact, resolution } from './gpu.js';
import { Stage, eye } from './stage.js';
import { Sheet } from './pictures/sheet.js';
import { trail } from './pictures/path.js';
import { Vine } from './pictures/vine.js';
import { clamp } from './kit/shape.js';

const root = document.documentElement;
const canvas = document.querySelector('.world');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const INKS = ['#f6a81c', '#ee4a4a', '#c01e74', '#6a35b8', '#1378b8', '#17a08a'];
const EYE = 0.5; // how far down the window somebody reads
open(canvas);
let [stage, strip, vine, sheets, wide, long] = [null, null, null, [], 0, 0];
let front = 0;
let dirty = true;

let building = false;
async function build() {
  building = true;
  const W = root.clientWidth;
  const narrow = W < 900;
  long = root.scrollHeight;
  wide = W;
  const u = narrow ? 0.7 : 1;
  const sizes = { u, h: 15 * u };
  stage = new Stage({
    shadow: compact ? 1024 : 2048,
    samples: compact ? 0 : 4,
    looks: 5,
    over: 4,
    fine: false,
    thick: 1.1 * u,
  });
  // it swings from side to side in the margin, a little
  const at = narrow
    ? 11
    : Math.min(34, parseFloat(getComputedStyle(document.querySelector('.mast-in')).paddingLeft) * 0.42);
  const swing = narrow ? 2.5 : 9;
  const way = [];
  for (let y = narrow ? 70 : 84; y < long - 60; y += 64)
    way.push([at + (way.length % 2 ? swing : -swing), -y]);
  strip = new Sheet([0, -long, W, 0], sizes, 5);
  const points = trail(way);
  const all = points.length * 2.5;
  strip.main = strip.strip(points, {
    inks: INKS.map((c, i) => [c, (all * (i + 1)) / INKS.length]),
    gap: 30,
    side: -1,
    h: 15 * u,
  });
  strip.main.points = points;
  strip.done();
  sheets = [strip];
  vine = null;
  if (W > 1100) {
    const rows = [...document.querySelectorAll('[data-post], .posts li, .sheet li:has(time)')];
    const text = document.querySelector('.prose, .posts, .sheet ol, .sheet ul');
    const left = Math.max(text ? text.getBoundingClientRect().right : W * 0.6, W * 0.62) + 40;
    const mid = Math.min((left + W) / 2, W - 150);
    if (W - left > 170) {
      const title = document.querySelector('h1').getBoundingClientRect();
      const top = title.top + scrollY;
      const number = [...document.querySelector('h1').textContent].reduce(
        (s, c) => (s * 7 + c.charCodeAt(0)) % 30,
        0,
      );
      const places = rows.length
        ? rows.map((r, i) => [
            mid + (i % 2 ? 38 : -38) - (i % 3) * 9,
            -(r.getBoundingClientRect().top + scrollY + 24),
            i ? 40 : 54,
            i,
          ])
        : [
            [mid + 10, -(top + 50), 78, number],
            [mid - 46, -(top + 230), 40, number + 2],
          ];
      const last = places.at(-1);
      vine = new Vine([left - 40, last[1] - 260, W, 0], places, [mid + 20, last[1] - 190], sizes);
      sheets.push(vine);
    }
  }
  size();
  await prepare();
  building = false;
}
function size() {
  const ratio = resolution(canvas);
  [canvas.width, canvas.height] = [
    Math.round(canvas.clientWidth * ratio),
    Math.round(canvas.clientHeight * ratio),
  ];
  stage.size(canvas.width, canvas.height);
  dirty = true;
}
const ahead = () => {
  const { points, live } = strip.main;
  if (calm) return 1e9;
  const y = -(
    scrollY +
    innerHeight * EYE +
    (innerHeight * (1 - EYE) * scrollY) / Math.max(1, long - innerHeight)
  );
  const i = points.findIndex((p) => p[1] < y);
  return i < 0 ? live.long : i * 2.5;
};
function draw() {
  if (building) return;
  dirty = false;
  const h = canvas.clientHeight;
  strip.main.live.front = front;
  stage.draw(sheets, {
    eye: eye({ x: wide / 2, y: -(scrollY + h / 2), w: wide, h }),
    lamp: 0.25,
    focus: [14, 0.00005, 0.5, 0],
  });
}
let raf = 0;
let then = performance.now();
let seen = -1;
function frame(now) {
  if (document.hidden) return;
  raf = requestAnimationFrame(frame);
  const dt = clamp((now - then) / 1000, 0, 0.05);
  then = now;
  const to = ahead();
  if (Math.abs(to - front) > 0.3) {
    front += (to - front) * (1 - Math.exp(-dt * 6));
    dirty = true;
  }
  if (vine?.tick(dt)) dirty = true;
  if (scrollY !== seen) dirty = true;
  seen = scrollY;
  if (dirty) draw();
}
await build();
front = ahead();
draw();
root.classList.add('lit');
if (calm) addEventListener('scroll', draw, { passive: true });
else {
  raf = requestAnimationFrame(frame);
  addEventListener('click', (e) => {
    if (!building && !e.target.closest?.('a,button'))
      vine?.springs.tap(e.clientX, -(e.clientY + scrollY), 22);
  });
  document.addEventListener('visibilitychange', () => {
    then = performance.now();
    cancelAnimationFrame(raf);
    if (!document.hidden && !lost) raf = requestAnimationFrame(frame);
  });
}
// the page grows while pictures in it arrive, and changes with the window
let soon;
async function rebuild() {
  if (lost) return;
  if (building) {
    soon = setTimeout(rebuild, 200);
    return;
  }
  clear();
  await build();
  front = ahead();
  draw();
}
new ResizeObserver(() => {
  if (root.scrollHeight === long && root.clientWidth === wide) return;
  clearTimeout(soon);
  soon = setTimeout(rebuild, 200);
}).observe(document.body);
let lost = false;
canvas.addEventListener('webglcontextlost', () => {
  lost = true;
  cancelAnimationFrame(raf);
  clearTimeout(soon);
  root.classList.remove('lit');
});
