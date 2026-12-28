/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog, the posts and the 404: a page of dry paving, and the first rain along its top edge. Where the dog has walked with waxed paws the stone stays pale. A touch there adds a drop.
import { whileVisible } from './visible.js';
import { rng, mix } from './kit/shape.js';

const strip = document.querySelector('.wet');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HIGH = 300,
  WET = '#c09d72',
  SLAB = 118; // how much of the page gets rain, wet stone, half the width of a paving stone
const sheet = () => {
  const c = document.createElement('canvas');
  return Object.assign(c.getContext('2d'), { c });
};
const front = sheet(),
  stone = sheet(); // what you see, and the wet stone by itself
let fallen = 0,
  last = 0,
  wide = 0,
  most = 0,
  paws = [],
  damp = 0, // how many of the prints have water round them
  joints = [];

// a drop on sandstone has a ragged edge, because it creeps along the grain
function drop(cx, cy, r) {
  const start = Math.random() * 7;
  stone.beginPath();
  for (let i = 0; i <= 22; i++) {
    const a = (i / 22) * Math.PI * 2,
      k = r * (0.84 + 0.22 * Math.sin(a * 5 + start) * Math.random() + 0.12 * Math.random());
    stone.lineTo(cx + Math.cos(a) * k * 1.12, cy + Math.sin(a) * k);
  }
  stone.fill();
}
const rain = () => {
  const y = Math.random() ** 2.1 * HIGH;
  drop(Math.random() * wide, y, 4 + Math.random() ** 2 * 13);
  fallen++;
  // water creeps up to the wax and stops: one by one the prints get a damp patch to show against
  const paw = paws[damp];
  if (paw && fallen > (damp / paws.length) * most * 0.6) {
    drop(paw[0] + 5 * Math.cos(paw[2]), paw[1] + 5 * Math.sin(paw[2]), 23);
    damp++;
  }
};
// uneven six-sided slabs: a honeycomb with every corner pushed a little
function pave() {
  const corner = (i, j) => {
    const dice = rng(i * 131 + j * 977 + 5),
      up = (i + j) & 1 ? 0.33 : 0;
    return [i * SLAB + (dice() - 0.5) * 34, (j * 1.5 + up) * SLAB * 0.78 - 60 + (dice() - 0.5) * 26];
  };
  joints = [];
  for (let j = 0; j < 5; j++)
    for (let i = -1; i * SLAB < wide + SLAB; i++) {
      joints.push([corner(i, j), corner(i + 1, j)]);
      if ((i + j) & 1) joints.push([corner(i, j), corner(i, j + 1)]);
    }
}
// one dog, walking across from left to right
function walk() {
  paws = [];
  damp = 0;
  const from = [wide * 0.34, 158],
    to = [wide + 20, 84],
    n = Math.round((to[0] - from[0]) / 52),
    turn = Math.atan2(to[1] - from[1], to[0] - from[0]);
  for (let i = 0; i < n; i++) {
    const f = i / n,
      side = i % 2 ? 1 : -1,
      x = mix(from[0], to[0], f),
      y = mix(from[1], to[1], f) + Math.sin(f * 7) * 12 + side * 13;
    paws.push([x, y, turn + Math.cos(f * 7) * 0.25]);
  }
}
function print([x, y, a]) {
  for (const [p, q, r] of [
    [0, 0, 8.4],
    [12.6, -8.9, 3.9],
    [16, -3.1, 4.1],
    [16, 3.1, 4.1],
    [12.6, 8.9, 3.9],
  ]) {
    stone.beginPath();
    stone.ellipse(
      x + p * Math.cos(a) - q * Math.sin(a),
      y + p * Math.sin(a) + q * Math.cos(a),
      r * 1.15,
      r,
      a,
      0,
      7,
    );
    stone.fill();
  }
}
function show() {
  stone.globalCompositeOperation = 'destination-out';
  paws.forEach(print);
  stone.globalCompositeOperation = 'source-over';
  front.clearRect(0, 0, wide, HIGH);
  front.drawImage(stone.c, 0, 0, wide, HIGH);
  front.lineCap = 'round';
  for (const [colour, width, down] of [
    ['#f1e2c6', 2, 2.2],
    ['#8d7150', 2.4, 0],
  ]) {
    front.strokeStyle = colour;
    front.lineWidth = width;
    front.beginPath();
    for (const [[a, b], [c, d]] of joints) {
      front.moveTo(a, b + down);
      front.quadraticCurveTo((a + c) / 2 + (b - d) * 0.05, (b + d) / 2 + (c - a) * 0.05 + down, c, d + down);
    }
    front.stroke();
  }
}
function measure() {
  if (innerWidth === wide || !innerWidth) return;
  wide = innerWidth;
  most = Math.round(wide * 1.15);
  const d = Math.min(2, devicePixelRatio || 1);
  for (const x of [front, stone]) {
    x.c.width = wide * d;
    x.c.height = HIGH * d;
    x.setTransform(d, 0, 0, d, 0, 0);
  }
  stone.fillStyle = WET;
  pave();
  walk();
  const again = calm ? most : Math.min(most, fallen);
  fallen = 0;
  while (fallen < again) rain();
  show();
}
if (strip) {
  strip.append(front.c);
  measure();
  addEventListener('resize', measure);
  addEventListener('click', (e) => {
    if (e.target.closest('a,button')) return;
    const y = e.clientY + scrollY;
    if (y < HIGH) {
      drop(e.clientX, y, 16 + Math.random() * 10);
      show();
    }
  });
  // it starts slowly, then it pours for a moment, then it is over
  const frame = (now) => {
    if (fallen >= most) return;
    if (now - last > 30 + 260 * (1 - fallen / most) ** 6 * Math.random()) {
      last = now;
      for (let i = 0; i < 1 + (fallen / most) * 9; i++) rain();
      show();
    }
  };
  if (!calm)
    whileVisible(frame, {
      resume(time) {
        last = time;
      },
      target: front.c,
    });
}
