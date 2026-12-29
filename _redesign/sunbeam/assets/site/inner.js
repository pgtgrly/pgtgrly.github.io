/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog, the posts and the lost page: Botch at the typewriter, or the end of everything. Both are the places of the
// front page, in a strip at the top.
import { whileVisible } from './visible.js';
import { sceneRatio } from './surface.js';
import { clamp } from './draw.js';
import { PAGE } from './colours.js';
import { loaded } from './faces.js';
import { Mind } from './mind.js';
import { Edge } from './edge.js';

const canvas = document.querySelector('.strip'),
  c = canvas.getContext('2d', { alpha: false }),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  lost = document.body.classList.contains('lost'),
  place = lost ? new Edge() : new Mind(),
  // a strip is painted flat: there is only the one sheet, and nobody looks at what burns
  s = { c, near: c, fire: document.createElement('canvas').getContext('2d'), time: 0, u: 0, pointer: null };
let last = 0;

function fit() {
  const top = document.querySelector('.nav').offsetHeight, // the links have the top to themselves
    H = canvas.clientHeight,
    W = canvas.clientWidth;
  if (!W || !H || (W === s.W && H === s.H && top === place.free?.y)) return;
  Object.assign(s, {
    W,
    H,
    phone: W < H * 1.25,
    sharp: sceneRatio(W, H, Math.min(devicePixelRatio || 1, 2), 1, 1280000, 4096),
  });
  s.e = s.phone ? Math.min(W / 390, H / 420) : clamp((H - top) / (lost ? 760 : 520), 0.45, 1.1);
  s.many = Math.round(clamp((W * (H - top)) / (21000 * s.e), 7, 20));
  canvas.width = Math.round(W * s.sharp);
  canvas.height = Math.round(H * s.sharp);
  Object.assign(place, {
    free: { x: 0, y: top, w: W, h: H - top },
    words: { x: 0, y: 0, w: W, h: top },
    spots: [],
    lift: 0,
    below: 0,
    tall: H,
  });
  place.size(s);
  draw();
}
function draw() {
  c.setTransform(s.sharp, 0, 0, s.sharp, 0, 0);
  place.draw(c, s);
  // the page begins with a wave
  c.fillStyle = PAGE;
  c.beginPath();
  c.moveTo(0, s.H + 2);
  for (let x = 0; x <= s.W + 12; x += 12)
    c.lineTo(x, s.H - 17 + Math.sin(x * 0.011 + 1) * 11 + Math.sin(x * 0.027) * 4);
  c.lineTo(s.W, s.H + 2);
  c.fill();
}
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
  last = t;
  s.time += dt;
  place.tick(s, dt);
  draw();
}

await loaded;
fit();
for (let i = 0; i < 40; i++) {
  s.time += 1 / 30;
  place.tick(s, 1 / 30);
}
draw();
document.documentElement.classList.add('lit');
addEventListener('resize', fit);
let timer;
canvas.addEventListener('click', (e) => {
  s.pointer = [e.offsetX, e.offsetY];
  clearTimeout(timer);
  timer = setTimeout(() => (s.pointer = null), 3000);
  if (lost) place.throw();
  else place.tap(e.offsetX, e.offsetY);
  if (calm) {
    for (let i = 0; i < 40; i++) place.tick(s, 1 / 30);
    draw();
  }
});
if (!calm) {
  whileVisible(frame, {
    resume(time) {
      last = time;
    },
    target: canvas,
  });
}
