/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog and the posts: a strip of the same sheet along the top, with a few doodles that will not sit still.
import { whileVisible } from './visible.js';
import { drawings, stamp } from './doodles/kinds.js';
import { rng } from './kit/shape.js';
const c = document.querySelector('.strip canvas'),
  x = c.getContext('2d'),
  LIST = drawings(480),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches,
  INK = ['#1a2f98', '#1a2f98', '#1a2f98', '#1a2f98', '#1a2f98', '#c4172a', '#06663d', '#17171f'],
  seed = [...document.title].reduce((a, b) => (a * 31 + b.charCodeAt(0)) | 0, 7),
  PAPER = '#fbfaf4';
let all = [],
  W = 0,
  H = 0;
function lay() {
  const box = c.parentElement.getBoundingClientRect(),
    k = Math.min(2, devicePixelRatio || 1);
  W = box.width;
  H = box.height;
  if (W < 2 || H < 2) return;
  c.width = W * k;
  c.height = H * k;
  x.setTransform(k, 0, 0, k, 0, 0);
  const r = rng(seed),
    s = W < 600 ? 46 : 58,
    nx = Math.ceil(W / s),
    ny = Math.ceil(H / s),
    used = new Set(),
    keep = [...document.querySelectorAll('.inner .nav a')]
      .map((a) => a.getBoundingClientRect())
      .map((b) => [b.left - 16, b.top + scrollY - 8, b.right + 16, b.bottom + scrollY + 8]);
  all = [];
  const free = (i, j, n) => {
      for (let a = 0; a < n; a++)
        for (let b = 0; b < n; b++) if (used.has(i + a + ',' + (j + b))) return false;
      const X = i * s,
        Y = j * s,
        e = n * s;
      return !keep.some((b) => X < b[2] && X + e > b[0] && Y < b[3] && Y + e > b[1]);
    },
    lost = document.body.classList.contains('lost');
  for (const [n, chance] of [
    [4, 0.05],
    [2, 0.14],
    [1, 1],
  ])
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        if (r() > chance || !free(i, j, n)) continue;
        if ((j + n) * s > H + 4) {
          if (n > 1) continue;
        }
        for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) used.add(i + a + ',' + (j + b));
        let d = LIST[Math.floor(r() * LIST.length)];
        if (lost && n > 1) d = LIST.filter((l) => l.name.startsWith('ghost'))[Math.floor(r() * 6)];
        all.push({
          d,
          x: (i + n / 2 + (r() - 0.5) * 0.12) * s,
          y: (j + n / 2 + (r() - 0.5) * 0.12) * s,
          s: s * n * 0.84,
          t: (r() - 0.5) * 0.3,
          c: INK[Math.floor(r() * INK.length)],
          f: 0,
          side: r() < 0.5 ? -1 : 1,
          n: n * s,
        });
      }
  x.clearRect(0, 0, W, H);
  all.forEach(one);
}
function one(o) {
  x.save();
  x.beginPath();
  x.rect(o.x - o.n / 2, o.y - o.n / 2, o.n, o.n);
  x.clearRect(o.x - o.n * 0.49, o.y - o.n * 0.49, o.n * 0.98, o.n * 0.98);
  x.restore();
  stamp(x, o.d, o.x, o.y, o.s, o.c, PAPER, o.f, o.t + (o.f ? 0.05 : 0), o.side);
}
lay();
let timer,
  w = innerWidth;
addEventListener('resize', () => {
  if (innerWidth === w) return;
  w = innerWidth;
  clearTimeout(timer);
  timer = setTimeout(lay, 150);
});
if (!still)
  whileVisible(
    () => {
      if (!all.length) return;
      for (let i = 0; i < 7; i++) {
        const o = all[Math.floor(Math.random() * all.length)];
        o.f ^= 1;
        one(o);
      }
    },
    { interval: 260, target: c },
  );
c.parentElement.addEventListener('click', (e) => {
  if (still || e.target.closest?.('a,button')) return;
  const b = c.getBoundingClientRect(),
    x = e.clientX - b.left,
    y = e.clientY - b.top;
  const tapped = all.find((o) => Math.abs(o.x - x) < o.n / 2 && Math.abs(o.y - y) < o.n / 2);
  if (tapped) {
    tapped.f ^= 1;
    one(tapped);
  }
});
