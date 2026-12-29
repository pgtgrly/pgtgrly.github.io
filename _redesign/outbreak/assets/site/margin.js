/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog and the other quiet pages: one ribbon of windows in the head of the page, painted once on a plain canvas, and the dog, who waits
// on top of the text. Nothing here moves while you read, except him.
import { whileVisible } from './visible.js';
import { ink } from './hues.js';
import { block } from './sheet.js';
import { drawDog, DOG } from './crew.js';

const STEP = 7; // from one window to the next
const LONG = 900; // milliseconds to paint the ribbon
const FRAMES = 10; // drawings of the dog a second

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const canvas = document.querySelector('.trail');
const mast = document.querySelector('.mast');
const sheet = document.querySelector('.sheet');

const colour = (c, k = 1) =>
  `#${c
    .map((v) =>
      Math.round(Math.min(1, v * k) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
function pane(x, left, top, w, h, hue, dim) {
  const c = ink(hue).map((v) => v * dim);
  x.fillStyle = 'rgb(0 0 0 / 0.16)';
  x.fillRect(left + 4, top + 5, w, h);
  block(x, left, top, w, h, colour(c.map((v) => v * 0.45 + 0.42 * dim)));
  block(x, left + 1, top + 1, w - 2, Math.max(6, h * 0.24), colour(c));
}

// a shell: the windows grow as they turn
let job = 0;
function ribbon() {
  const wide = canvas.clientWidth;
  const high = canvas.clientHeight;
  if (!wide || !high) return;
  const dense = Math.min(
    devicePixelRatio || 1,
    document.documentElement.hasAttribute('data-low-power') ? 1 : 2,
  );
  canvas.width = wide * dense;
  canvas.height = high * dense;
  const x = canvas.getContext('2d');
  x.scale(dense, dense);
  const small = wide < 700;
  const cx = wide * (small ? 0.98 : 0.8);
  const cy = high * (small ? 0.4 : 0.46);
  const far = Math.min(high * 0.95, wide * 0.42);
  const places = [];
  for (let a = 0, i = 0; a < Math.PI * 3.6; i++) {
    const r = 12 + far * (a / (Math.PI * 3.6)) ** 1.5;
    places.push([cx + Math.cos(a + 1) * r * 1.15, cy + Math.sin(a + 1) * r * 0.86, 26 + r * 0.42, a]);
    a += STEP / Math.max(r, 16);
  }
  const mine = ++job;
  let i = 0;
  const from = performance.now();
  const paint = (now) => {
    if (mine !== job) return;
    const until = calm.matches ? places.length : ((now - from) / LONG) * places.length;
    for (; i < Math.min(places.length, until); i++) {
      const [px, py, w, a] = places[i];
      pane(
        x,
        px - w / 2,
        py - w * 0.38,
        w,
        w * 0.76,
        0.62 + a * 0.07,
        (small ? 0.26 : 0.62) + (small ? 0.24 : 0.38) * (i / places.length),
      );
    }
    if (i < places.length) requestAnimationFrame(paint);
  };
  paint(from);
}

// the dog
const pet = Object.assign(document.createElement('canvas'), { className: 'pet' });
pet.setAttribute('aria-hidden', 'true');
sheet.before(pet);
const dense = 2;
pet.width = DOG.w * dense;
pet.height = DOG.h * dense;
const y = pet.getContext('2d');
const lost = document.body.classList.contains('lost');
let last = -1;
let turn = 0;
pet.addEventListener('click', () => {
  turn = turn < 0 ? 1 : -1;
  if (calm.matches) sync();
});
function dog(now) {
  const t = now / 1000;
  const frame = Math.floor(t * FRAMES);
  if (frame !== last) {
    last = frame;
    y.setTransform(dense, 0, 0, dense, 0, 0);
    y.clearRect(0, 0, DOG.w, DOG.h);
    if (turn < 0) y.setTransform(-dense, 0, 0, dense, DOG.w * dense, 0);
    const quiet = calm.matches;
    drawDog(
      y,
      lost
        ? { down: quiet ? 1 : 0.8 + 0.2 * Math.sin(t * 9), wag: quiet ? 0.5 : Math.sin(t * 12) }
        : {
            sit: 1,
            happy: 1,
            wag: quiet ? 0.4 : Math.sin(t * 5) * 0.7,
            shut: !quiet && t % 4.3 < 0.13 ? 0.9 : 0,
          },
    );
  }
}
let stop;
function sync() {
  stop?.();
  last = -1;
  dog(performance.now());
  stop = calm.matches ? null : whileVisible(dog, { interval: 1000 / FRAMES, target: pet });
}
calm.addEventListener('change', sync);
sync();

ribbon();
let was = canvas.clientWidth;
new ResizeObserver(() => {
  if (Math.abs(canvas.clientWidth - was) < 2) return;
  was = canvas.clientWidth;
  ribbon();
}).observe(mast);
