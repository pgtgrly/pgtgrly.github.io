/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog: a row of stones down the side of the page, seen from above. The wave is where you are reading.
// Drawn on short canvases that are part of the page, and only those near the window exist.
import { D, ENDS, FAR, H, PITCH, W, lean } from './topple.js';

const LONG = 720; // pixels of the page on one canvas
const EYE = 0.52; // how far down the window somebody reads
const FRONT = ['#d42a20', '#ef7a1c', '#f6bf26', '#1c8a55', '#1c5cb0'];
const BACK = ['#f1e7d0', '#a9d3da', '#1c5cb0', '#17233f', '#1c5cb0', '#a9d3da'];
const row = document.querySelector('.row');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sheets = new Map();
let [scale, count, wide] = [1, 0, 0]; // pixels to a metre, how many stones, how wide the strip is
let wave = -1;

function draw(k) {
  const { canvas, c, ratio } = sheets.get(k);
  const top = k * LONG;
  c.setTransform(ratio, 0, 0, ratio, 0, -top * ratio);
  c.clearRect(0, top, canvas.width, LONG);
  const [pitch, w, h, d] = [PITCH, W, H, D].map((v) => v * scale);
  const x = pitch * 0.5;
  const last = Math.min(count - 1, Math.ceil((top + LONG) / pitch));
  const first = Math.max(0, Math.floor((top - h * 2) / pitch) - 1);
  const angle = (i) => lean(Math.min(FAR, wave - i), count - 1 - i > ENDS - 1 ? 99 : count - 1 - i);
  // the sun is low and on the left: what stands throws a long shadow
  c.fillStyle = 'rgb(70 36 8 / 0.3)';
  for (let i = last; i >= first; i--) {
    const a = angle(i);
    const [y, up, out] = [i * pitch, h * Math.cos(a), h * Math.sin(a)];
    c.beginPath();
    c.moveTo(x + w, y);
    c.lineTo(x + w, y + d);
    c.lineTo(x + w + up * 1.25, y + d + out + up * 0.5);
    c.lineTo(x + w + up * 1.25, y + out + up * 0.5);
    c.fill();
  }
  // each lies on the next, so the lowest on the page comes first
  for (let i = last; i >= first; i--) {
    const a = angle(i);
    const [y, out] = [i * pitch, h * Math.sin(a)];
    const edge = d * Math.cos(a);
    if (out > 0.5) {
      c.fillStyle = BACK[Math.floor(i / 3) % BACK.length];
      c.fillRect(x, y, w, out + 0.5);
      c.fillStyle = `rgb(255 240 210 / ${0.22 * Math.sin(a)})`;
      c.fillRect(x, y, w * 0.2, out);
    }
    c.fillStyle = BACK[Math.floor(i / 3) % BACK.length];
    c.fillRect(x, y + out, w, edge * 0.42);
    c.fillStyle = FRONT[Math.floor(i / 8) % FRONT.length];
    c.fillRect(x, y + out + edge * 0.42, w, edge * 0.58 + 0.4);
  }
}
function look() {
  const [from, to] = [Math.floor((scrollY - 200) / LONG), Math.floor((scrollY + innerHeight + 200) / LONG)];
  for (const [k, { canvas }] of sheets)
    if (k < from || k > to) {
      canvas.remove();
      sheets.delete(k);
    }
  for (let k = Math.max(0, from); k <= to; k++) {
    if (sheets.has(k) || k * LONG > count * PITCH * scale + 60) continue;
    const canvas = document.createElement('canvas');
    const ratio = Math.min(2, devicePixelRatio || 1);
    [canvas.width, canvas.height] = [wide * ratio, LONG * ratio];
    canvas.style.cssText = `top:${k * LONG}px;width:${wide}px;height:${LONG}px`;
    row.append(canvas);
    sheets.set(k, { canvas, c: canvas.getContext('2d'), ratio });
    draw(k);
  }
}
const target = () => {
  const end = document.documentElement.scrollHeight - innerHeight;
  const down = end > 0 ? scrollY / end : 1;
  // the last stone goes when there is nothing left to read
  return Math.min(
    count + FAR,
    ((scrollY + innerHeight * (EYE + (1 - EYE) * down ** 6)) / (PITCH * scale)) * 1 +
      (down > 0.995 ? FAR : 0),
  );
};
function build() {
  const narrow = innerWidth < 760;
  scale = narrow ? 500 : 900;
  wide = Math.ceil(PITCH * scale * 0.5 + W * scale + H * scale * 1.3);
  const long = document.documentElement.scrollHeight - (narrow ? 20 : 60) - row.offsetTop;
  row.style.height = `${long}px`;
  count = Math.floor(long / (PITCH * scale)) - 1;
  for (const { canvas } of sheets.values()) canvas.remove();
  sheets.clear();
  if (calm) wave = target();
  look();
}
let then = 0;
let asked = false;
function frame(now) {
  asked = false;
  const dt = Math.min(0.05, Math.max(0, now - then) / 1000 || 0.016);
  then = now;
  const was = wave;
  const to = target();
  wave = calm ? to : wave + Math.max(-dt * 260, Math.min(dt * 260, (to - wave) * (1 - Math.exp(-dt * 5))));
  if (Math.abs(to - wave) < 0.01) wave = to;
  look();
  const [low, high] = [Math.min(was, wave) - FAR - 2, Math.max(was, wave) + 2].map((v) =>
    Math.floor((v * PITCH * scale) / LONG),
  );
  if (was !== wave) for (const k of sheets.keys()) if (k >= low - 1 && k <= high + 1) draw(k);
  if (wave !== to && !document.hidden) ask();
}
function ask() {
  if (asked) return;
  asked = true;
  requestAnimationFrame(frame);
}
build();
ask();
addEventListener('scroll', ask, { passive: true });
document.addEventListener('visibilitychange', ask);
let [width, high] = [innerWidth, document.documentElement.scrollHeight];
new ResizeObserver(() => {
  const now = document.documentElement.scrollHeight;
  if (innerWidth === width && Math.abs(now - high) < 4) return;
  [width, high] = [innerWidth, now];
  row.style.height = '0';
  build();
  ask();
}).observe(document.body);
