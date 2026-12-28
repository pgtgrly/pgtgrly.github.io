/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog and its posts: one candle beside the page, which burns down as one reads. Drawn on a flat canvas, so that the page stays light.
import { whileVisible } from './visible.js';
import { noise, rng } from './kit/shape.js';
import { calm, clamp, mix, smooth } from './page.js';

const TALL = 0.62; // share of the canvas that a new candle takes up
const STUB = 0.09;
const WIDE = 0.3; // of the canvas
const RUNS = 11;
const SEED = 7;

const canvas = document.querySelector('.reading');
const x = canvas.getContext('2d');
let [w, h, dpr] = [0, 0, 1];
let shown = -1;

const any = rng(SEED);
// where the wax ran over, when, how far, and how thick it is
const runs = Array.from({ length: RUNS }, (_, i) => ({
  at: 0.06 + 0.88 * any(),
  born: -0.3 + (1.05 * i) / RUNS,
  long: 0.12 + 0.4 * any() ** 1.6,
  fat: 0.045 + 0.05 * any(),
}));

function size() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  [w, h] = [canvas.clientWidth, canvas.clientHeight];
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  shown = -1;
}
function flame(cx, y, s, t) {
  const sway = calm() ? 0 : noise(t * 0.9, 1, 0) * 0.16 + noise(t * 2.6, 4, 0) * 0.06;
  const high = s * (1 + (calm() ? 0 : 0.07 * noise(t * 1.4, 9, 0)));
  const halo = x.createRadialGradient(cx, y - high * 0.4, 0, cx, y - high * 0.4, s * 3.4);
  halo.addColorStop(0, 'rgb(255 176 84 / 0.55)');
  halo.addColorStop(0.3, 'rgb(255 140 50 / 0.18)');
  halo.addColorStop(1, 'rgb(255 120 30 / 0)');
  x.globalCompositeOperation = 'lighter';
  x.fillStyle = halo;
  x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'source-over';
  const shape = (k, from) => {
    const [a, tip] = [s * 0.2 * k, y - high * k - from];
    x.beginPath();
    x.moveTo(cx, y + s * 0.05 - from);
    x.bezierCurveTo(cx + a * 1.5, y - from, cx + a * 1.35, y - high * 0.45 * k - from, cx + sway * s, tip);
    x.bezierCurveTo(
      cx - a * 1.35,
      y - high * 0.45 * k - from,
      cx - a * 1.5,
      y - from,
      cx,
      y + s * 0.05 - from,
    );
  };
  const body = x.createLinearGradient(0, y, 0, y - high);
  body.addColorStop(0, 'rgb(60 90 220 / 0.55)');
  body.addColorStop(0.16, 'rgb(190 90 30 / 0.7)');
  body.addColorStop(0.42, '#ffd98a');
  body.addColorStop(0.75, '#ffc05a');
  body.addColorStop(1, 'rgb(255 140 40 / 0.5)');
  shape(1, 0);
  x.fillStyle = body;
  x.fill();
  shape(0.62, high * 0.17);
  x.fillStyle = 'rgb(255 248 220 / 0.9)';
  x.fill();
  x.strokeStyle = '#1c0d05';
  x.lineWidth = Math.max(1.2, s * 0.045);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(cx, y + s * 0.16);
  x.quadraticCurveTo(cx, y - s * 0.1, cx + s * 0.06, y - s * 0.17);
  x.stroke();
}
function draw(read, t) {
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.clearRect(0, 0, w, h);
  const cw = w * WIDE;
  const cx = w / 2;
  const foot = h * 0.955;
  const tall = h * mix(TALL, STUB, read);
  const top = foot - tall;
  const [l, r] = [cx - cw / 2, cx + cw / 2];
  // the pool at its foot grows
  x.fillStyle = '#b47a3a';
  x.beginPath();
  x.ellipse(cx, foot, cw * mix(0.62, 1.35, read), h * 0.012 + h * 0.012 * read, 0, 0, 7);
  x.fill();
  const across = x.createLinearGradient(l, 0, r, 0);
  for (const [k, c] of [
    [0, '#9a5c26'],
    [0.16, '#d79a50'],
    [0.45, '#f0c27c'],
    [0.8, '#cf9048'],
    [1, '#8a4f1f'],
  ])
    across.addColorStop(k, c);
  const wax = () => {
    x.beginPath();
    x.moveTo(l, foot);
    for (let i = 0; i <= 24; i++) {
      const k = i / 24;
      x.lineTo(
        mix(l, r, k),
        top - h * 0.012 * (0.4 + noise(k * 5, read * 9, 3)) - h * 0.01 * Math.abs(k - 0.5) * 2 + h * 0.012,
      );
    }
    x.lineTo(r, foot);
    x.closePath();
  };
  wax();
  x.fillStyle = across;
  x.fill();
  // the runs
  for (const q of runs) {
    const y0 = foot - h * mix(TALL, STUB, clamp(q.born));
    const out = smooth(q.born, q.born + 0.14, read);
    if (!out) continue;
    const from = Math.max(y0, top);
    const to = Math.min(foot, y0 + q.long * h * 0.8 * out);
    if (to <= from) continue;
    const [px, f] = [mix(l, r, q.at), q.fat * cw];
    const side = x.createLinearGradient(px - f, 0, px + f, 0);
    side.addColorStop(0, '#b87732');
    side.addColorStop(0.4, '#ffdc9c');
    side.addColorStop(1, '#a9682a');
    x.strokeStyle = side;
    x.lineWidth = f * 1.7;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(px, from + f);
    x.lineTo(px, to - f);
    x.stroke();
    x.fillStyle = side;
    x.beginPath();
    x.ellipse(px, to - f, f * 1.15, f * 1.6, 0, 0, 7);
    x.fill();
  }
  // light goes into it from above
  wax();
  const glow = x.createLinearGradient(0, top, 0, top + h * 0.3);
  glow.addColorStop(0, 'rgb(255 240 200 / 0.95)');
  glow.addColorStop(0.3, 'rgb(255 205 120 / 0.55)');
  glow.addColorStop(1, 'rgb(255 170 70 / 0)');
  x.globalCompositeOperation = 'soft-light';
  x.fillStyle = glow;
  x.fill();
  x.globalCompositeOperation = 'lighter';
  x.globalAlpha = 0.35;
  x.fill();
  x.globalAlpha = 1;
  x.globalCompositeOperation = 'source-over';
  flame(cx, top + h * 0.004, Math.min(cw * 1.25, h * 0.14), t);
}
function frame(now) {
  if (!w) return;
  const long = document.documentElement.scrollHeight - innerHeight;
  const read = long > 40 ? clamp(scrollY / long) : 0;
  if (calm() && read === shown) return;
  shown = read;
  draw(read, now / 1000);
}
let stop;
function sync() {
  stop?.();
  stop = null;
  if (calm()) {
    shown = -1;
    frame(performance.now());
  } else stop = whileVisible(frame, { target: canvas });
}
size();
addEventListener('resize', () => {
  size();
  if (calm()) frame(performance.now());
});
addEventListener(
  'scroll',
  () => {
    if (calm()) frame(performance.now());
  },
  { passive: true },
);
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', sync);
sync();
