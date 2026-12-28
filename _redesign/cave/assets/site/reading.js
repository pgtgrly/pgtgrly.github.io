/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog: the text stands on blackened rock, and beside it an animal runs for as long as somebody goes on reading.
import * as T from './kit/three.min.js';
import { calm, canvas, clamp, pinned, root } from './page.js';
import { clear, wake, prepare, away, best, draw, fine, keep, lay, paints, resize, u } from './stage.js';
import { flicker } from './lamp.js';
import { beast } from './beasts/herd.js';
import { carry, pace, run } from './pace.js';
import { keeper } from './speed.js';

const KINDS = ['horse', 'bison', 'ibex', 'cat'];
const title = document.querySelector('h1').textContent;
const posts = [...document.querySelectorAll('.posts a, .sheet li a')];
const first = [...title].reduce((s, c) => (s * 7 + c.charCodeAt(0)) % 997, 3);
const S = 470; // pixels to a metre
let L, land, herd, spot;
function build() {
  const [W, H] = [canvas.clientWidth, canvas.clientHeight];
  const wide = W >= 1000;
  const s = wide ? S * clamp(W / 1440, 0.8, 1.25) : W / 1.5;
  const view = [W / s, H / s];
  L = {
    W,
    H,
    s,
    tall: !wide,
    box: [-view[0] * 0.62 - 0.2, -view[1] * 0.6 - 0.2, view[0] * 1.24 + 0.4, view[1] * 1.2 + 0.4],
    roof: view[1] * 0.42,
    ground: -view[1] * 0.6,
    mouth: 9,
  };
  // the words keep to the left; whatever is free on the right belongs to the animals
  const text = document.querySelector('.sheet').getBoundingClientRect();
  const edge = wide ? (Math.min(text.right, W - 240) - W / 2) / s : -view[0] / 2;
  const free = [edge + 0.08, view[0] / 2 - 0.05];
  const list = posts.length ? Math.min(4, posts.length) : 1;
  const rows = wide ? list : 1;
  const size = Math.min((free[1] - free[0]) / 2.05, (view[1] * 0.86) / rows / 1.5, 0.62);
  spot = { x: (free[0] + free[1]) / 2, y: 0 };
  clear(land);
  herd = Array.from({ length: rows }, (_, i) =>
    beast(u, KINDS[(first + i) % 4], {
      at: [
        spot.x + (rows > 1 ? (i % 2 ? 0.06 : -0.06) : 0),
        (((rows - 1) / 2 - i) * (view[1] * 0.86)) / rows - size * 0.62 - (wide ? 0 : 0.05),
      ],
      size,
      fine,
      late: i * 0.3,
      order: i,
    }),
  );
  for (const b of herd) {
    paints.add(b);
    b.paint();
  }
  land = lay(L, {
    bulges: herd.flatMap((b) => b.bulges),
    soot: wide
      ? [[(edge - view[0] / 2) / 2 - 0.1, 0, (edge + view[0] / 2) / 2 + 0.06, view[1]]]
      : [[0, view[1] / 2, view[0], 58 / s]],
    calm: [[spot.x, 0, (free[1] - free[0]) / 2, view[1] / 2]],
  });
}
const at = new T.Vector3();
const goal = new T.Vector3();
const hand = { x: 0, y: 0, on: false };
let [time, scrolled, e] = [0, scrollY, null];
function tick(dt) {
  time += dt;
  const new_ = !e;
  e = { x: 0, y: 0, s: L.s, far: away(L.s) };
  // it moves down the wall as one reads down the page
  const done = clamp(scrollY / Math.max(1, root.scrollHeight - innerHeight));
  const [x, y] = hand.on
    ? [(hand.x - L.W / 2) / L.s, (L.H / 2 - hand.y) / L.s]
    : [
        spot.x + Math.sin(time * 0.5) * 0.05,
        (L.tall ? 0.1 : (0.5 - done) * (L.H / L.s) * 0.7) + Math.sin(time * 0.8) * 0.02,
      ];
  goal.set(x, y, 0);
  goal.z = land.high(x, y) * 0.8 + (L.tall ? 0.5 : 0.42);
  const k = 1 - goal.z / e.far;
  goal.x *= k;
  goal.y = goal.y * k - 0.03;
  const before = at.x;
  if (new_ || calm) at.copy(goal);
  else at.lerp(goal, 1 - Math.exp(-dt * 7));
  carry(new_ ? 0 : at.x - before, (scrollY - scrolled) / innerHeight);
  scrolled = scrollY;
  if (!calm) run(dt);
  for (const b of herd) b.step(dt, pace.strides * 8 + flicker(time) * 0.03);
}
root.classList.add('lit');
await document.fonts.ready;
build();
tick(1 / 60);
await Promise.all([prepare(), land.ready]);
tick(0.001);
draw(e, at, 1, time);
addEventListener('click', (ev) => {
  if (ev.target.closest?.('a,button')) return;
  hand.on = !L.tall && ev.clientX > L.W / 2 + (spot.x - 0.75) * L.s;
  Object.assign(hand, { x: ev.clientX, y: ev.clientY });
});
addEventListener(
  'scroll',
  () => {
    hand.on = false;
  },
  { passive: true },
);
posts.forEach((a, i) => a.addEventListener('focus', () => herd[i % herd.length].stir(1)));
let soon;
addEventListener('resize', () => {
  clearTimeout(soon);
  soon = setTimeout(() => {
    if (innerWidth === L.W && L.tall) return;
    e = null;
    build();
    land.ready.then(() => wake());
    wake();
  }, 180);
});
const quick = keeper(Math.min(best, 1.25), resize);
if (pinned === null)
  keep(
    (dt, ms) => {
      quick(ms);
      tick(dt);
      draw(e, at, 1, time);
    },
    () => !L.tall || scrollY <= L.H,
  );
document.title += ' ready';
