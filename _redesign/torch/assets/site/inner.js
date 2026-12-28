/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog's pages: a painted band across the top, seen by the same torch. Every post has its own stretch of wall.
import { dog } from './crew.js';
import { FLAME, person } from './figures.js';
import { dice, reeds, squares } from './pattern.js';
import { bearers, fields, ground, river } from './rows.js';
import { Wall } from './wall.js';

const HIGH = 1.32; // metres of wall the band shows
const box = document.querySelector('.frieze');
const canvas = box?.querySelector('canvas');
const seed = [...location.pathname].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);

/* what is painted: x runs along the band in metres */
function paint(w, kind) {
  const long = w.w;
  if (kind === 'lost') {
    // nobody ever got this far: squares, and one figure begun
    squares(w, 0, 0.12, long, HIGH, 0.122, 0.5);
    w.figure(person({ far: [22, 26, 30, 17], held: FLAME(30, 15) }), long * 0.62, 0.16, 0.98, {
      sketch: true,
    });
    return;
  }
  reeds(w, 0, long, HIGH - 0.19, 0.19);
  const from = -(seed % 40) / 10;
  if (kind === 'river') river(w, from, long, 0.16, 0.98);
  else if (seed % 3 === 0) fields(w, from, long, 0.16, 0.92);
  else if (seed % 3 === 1) bearers(w, from, long, 0.16, 0.98, seed % 10);
  else river(w, from, long, 0.16, 0.98);
  if (kind === 'river') ground(w, 0, long, 0.1);
}
/* the wall itself, then the paint, with a little of it gone */
function draw() {
  const [W, H] = [box.clientWidth, box.clientHeight];
  if (!W || !H) return;
  const k = Math.min(devicePixelRatio || 1, document.documentElement.hasAttribute('data-low-power') ? 1 : 2);
  const w = new Wall((HIGH * W) / H, HIGH, (H / HIGH) * k);
  paint(w, canvas.dataset.wall);
  w.figure(dog({ pose: 'sit' }), w.w - 0.3, 0.02, 0.15, { flip: true }); // Fetch, looking the way home
  canvas.width = w.W;
  canvas.height = w.H;
  const c = canvas.getContext('2d');
  c.fillStyle = '#c9a670';
  c.fillRect(0, 0, w.W, w.H);
  const r = dice(seed);
  const spots = (n, tone, small, big) => {
    c.fillStyle = tone;
    for (let i = 0; i < n; i++) {
      c.beginPath();
      c.ellipse(r() * w.W, r() * w.H, (small + big * r()) * k, (small + big * r() * 0.6) * k, r() * 3, 0, 7);
      c.fill();
    }
  };
  spots(60, 'rgb(150 108 62 / 0.09)', 30, 120);
  c.globalAlpha = 0.93;
  c.drawImage(w.dye.canvas, 0, 0);
  c.globalAlpha = 1;
  spots((W * H) / 420, 'rgb(205 170 118 / 0.8)', 0.4, 1.3);
  spots((W * H) / 900, 'rgb(74 46 24 / 0.4)', 0.3, 1);
  box.classList.add('lit');
}
if (canvas) {
  draw();
  let last = box.clientWidth;
  addEventListener('resize', () => {
    if (box.clientWidth === last) return;
    last = box.clientWidth;
    draw();
  });
  addEventListener(
    'click',
    (e) => {
      const b = box.getBoundingClientRect();
      if (e.target.closest?.('a,button') || e.clientY < b.top || e.clientY > b.bottom) return;
      box.style.setProperty('--x', `${e.clientX - b.left}px`);
      box.style.setProperty('--y', `${e.clientY - b.top}px`);
    },
    { passive: true },
  );
}
