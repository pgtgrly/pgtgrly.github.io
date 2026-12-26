/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One lit shelf above the page. Its spines spell the title, a word to a book; on the blog's own page every book is a post and opens it. Flat canvas, drawn when something changes.
import { body, loaded } from './faces.js';
await loaded;
const c = document.querySelector('.band'),
  x = c.getContext('2d'),
  words = c.dataset.shelf.split('|'),
  to = (c.dataset.to || '').split('|').filter(Boolean),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  F = body,
  HUES = ['#5c2015', '#20382c', '#22364c', '#6d3f18', '#4a1720', '#33241a', '#2a2f38'];
const seed = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
let W,
  H,
  D,
  books = [],
  hot = -1,
  raf = 0;
const grain = (() => {
  const k = document.createElement('canvas');
  k.width = k.height = 160;
  const g = k.getContext('2d'),
    im = g.createImageData(160, 160),
    r = seed(3);
  for (let i = 0; i < im.data.length; i += 4) {
    const v = r() * 255;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
    im.data[i + 3] = 34 * r();
  }
  g.putImageData(im, 0, 0);
  return k;
})();
function plan() {
  const r = seed(words.join().length * 7 + 3),
    foot = H - 26,
    big = to.length > 0,
    min = W < 700 ? 25 : 32;
  books = [];
  const B = words.map((w, i) => {
    const h = foot * (0.6 + r() * 0.1),
      size = Math.min(big ? 21 : 34, W < 700 ? 24 : 34);
    return w
      ? {
          w,
          i,
          h,
          bw: Math.max(min, (big ? size * 2.5 : size * 1.75) + r() * 8),
          size,
          hue: HUES[(i * 3 + 1) % HUES.length],
          out: 0,
          own: true,
        }
      : { gap: true, bw: 74, h: 0 };
  });
  let sum = B.reduce((a, b) => a + b.bw + 2, 0);
  const room = W * (W < 700 ? 0.9 : 0.72);
  if (sum > room) {
    const k = room / sum;
    B.forEach((b) => {
      b.bw *= k;
      if (b.size) b.size = Math.min(b.size, b.bw * (big ? 0.4 : 0.62));
    });
    sum = room;
  }
  let X = (W - sum) / 2;
  const left = [];
  for (let p = X; p > -40;) {
    const bw = 14 + r() * 24;
    p -= bw;
    left.push({
      x: p,
      bw: bw - 1.5,
      h: foot * (0.5 + r() * 0.22),
      hue: HUES[(r() * 7) | 0],
      size: 0,
      out: 0,
    });
  }
  books.push(...left);
  for (const b of B) {
    b.x = X;
    X += b.bw + 2;
    if (!b.gap) books.push(b);
    else hole = b;
  }
  for (; X < W + 10;) {
    const bw = 14 + r() * 24;
    books.push({
      x: X,
      bw: bw - 1.5,
      h: foot * (0.5 + r() * 0.22),
      hue: HUES[(r() * 7) | 0],
      size: 0,
      out: 0,
    });
    X += bw;
  }
}
let hole = null;
function book(b, foot) {
  const y = foot - b.h + b.out * 10,
    w = b.bw,
    g = x.createLinearGradient(b.x, 0, b.x + w, 0);
  x.fillStyle = b.hue;
  x.fillRect(b.x, y, w, b.h - b.out * 10);
  g.addColorStop(0, '#000a');
  g.addColorStop(0.18, '#0000');
  g.addColorStop(0.38, '#ffdca638');
  g.addColorStop(0.62, '#0000');
  g.addColorStop(1, '#000b');
  x.fillStyle = g;
  x.fillRect(b.x, y, w, b.h);
  x.fillStyle = b.own ? '#d9a552' : '#a8783a';
  for (const k of [0.05, 0.068, 0.15, 0.84, 0.92, 0.938])
    x.fillRect(b.x + 1, y + b.h * k, w - 2, k === 0.05 || k === 0.938 ? 2 : 1);
  if (b.out > 0.01) {
    x.fillStyle = `rgba(255,200,110,${0.2 * b.out})`;
    x.fillRect(b.x, y, w, b.h);
  }
  if (b.own) {
    x.save();
    x.translate(b.x + w / 2, y + b.h * 0.5);
    x.rotate(Math.PI / 2);
    x.fillStyle = '#f0c573';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    let s = b.size;
    const long = b.h * 0.64,
      two = to.length > 0;
    x.font = `600 ${s}px ${F}`;
    let L = [b.w];
    if (two && x.measureText(b.w).width > long) {
      const q = b.w.split(' ');
      let best = 1e9;
      for (let i = 1; i < q.length; i++) {
        const a = [q.slice(0, i).join(' '), q.slice(i).join(' ')],
          m = Math.max(...a.map((t) => x.measureText(t).width));
        if (m < best) {
          best = m;
          L = a;
        }
      }
    }
    const m = Math.max(...L.map((t) => x.measureText(t).width));
    if (m > long) s *= long / m;
    x.font = `600 ${s}px ${F}`;
    L.forEach((t, i) => x.fillText(t, 0, (i - (L.length - 1) / 2) * s * 1.08 + 1));
    x.restore();
  }
}
function draw() {
  x.setTransform(D, 0, 0, D, 0, 0);
  const foot = H - 26;
  let g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0d0603');
  g.addColorStop(1, '#1d0d06');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  for (const b of books) book(b, foot);
  if (hole) cat(hole.x + hole.bw / 2, foot);
  x.globalCompositeOperation = 'overlay';
  x.fillStyle = x.createPattern(grain, 'repeat');
  x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'source-over';
  g = x.createLinearGradient(0, foot, 0, H);
  g.addColorStop(0, '#a5643a');
  g.addColorStop(0.14, '#6a3519');
  g.addColorStop(1, '#2c140a');
  x.fillStyle = g;
  x.fillRect(0, foot, W, 26);
  g = x.createLinearGradient(0, foot - 12, 0, foot);
  g.addColorStop(0, '#0000');
  g.addColorStop(1, '#0009');
  x.fillStyle = g;
  x.fillRect(0, foot - 12, W, 12);
  x.globalCompositeOperation = 'multiply';
  g = x.createRadialGradient(W / 2, H * 0.2, H * 0.15, W / 2, H * 0.45, Math.max(W * 0.62, 420));
  g.addColorStop(0, '#fff');
  g.addColorStop(0.45, '#c9966a');
  g.addColorStop(1, '#1c0d07');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'screen';
  g = x.createRadialGradient(W / 2, H * 0.3, 0, W / 2, H * 0.3, H * 1.3);
  g.addColorStop(0, '#5a2f0e');
  g.addColorStop(1, '#000');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'source-over';
}
function cat(X, y) {
  x.save();
  x.translate(X, y);
  x.scale(1.25, 1.25);
  x.fillStyle = '#070505';
  x.beginPath();
  x.moveTo(-24, 0);
  x.bezierCurveTo(-30, -34, -14, -52, -10, -62);
  x.bezierCurveTo(-20, -70, -20, -86, -16, -102);
  x.lineTo(-7, -92);
  x.quadraticCurveTo(0, -95, 7, -92);
  x.lineTo(16, -102);
  x.bezierCurveTo(20, -86, 20, -70, 10, -62);
  x.bezierCurveTo(14, -52, 30, -34, 24, 0);
  x.fill();
  x.fillStyle = '#c9dc3c';
  for (const s of [-1, 1]) {
    x.beginPath();
    x.ellipse(s * 7, -79, 4.2, 3.6, 0, 0, 7);
    x.fill();
  }
  x.fillStyle = '#070505';
  for (const s of [-1, 1]) {
    x.beginPath();
    x.ellipse(s * 7 + look * 1.6, -79, 1.3, 3.2, 0, 0, 7);
    x.fill();
  }
  x.restore();
}
let look = 0;
function size() {
  const b = c.getBoundingClientRect();
  if (!b.width || !b.height) return;
  D = Math.min(devicePixelRatio || 1, 2);
  W = b.width;
  H = b.height;
  c.width = Math.round(W * D);
  c.height = Math.round(H * D);
  hole = null;
  plan();
  draw();
}
function tick() {
  raf = 0;
  let go = false;
  for (const b of books) {
    const t = b.i === hot && b.own ? 1 : 0,
      d = t - b.out;
    if (Math.abs(d) > 0.01) {
      b.out += calm ? d : d * 0.22;
      go = true;
    } else b.out = t;
  }
  draw();
  if (go) raf = requestAnimationFrame(tick);
}
const kick = () => {
  if (!raf) raf = requestAnimationFrame(tick);
};
const over = (e) => {
  const b = c.getBoundingClientRect(),
    X = e.clientX - b.left,
    Y = e.clientY - b.top;
  look = Math.max(-1, Math.min(1, ((X - W / 2) / W) * 2.4));
  return books.find((q) => q.own && X >= q.x && X < q.x + q.bw && Y > H - 26 - q.h && Y < H - 20)?.i ?? -1;
};
document.querySelector('.mast').addEventListener(
  'pointermove',
  (e) => {
    const h = over(e);
    c.style.cursor = '';
    document.querySelector('.mast').style.cursor = h >= 0 && to.length ? 'pointer' : '';
    if (h !== hot || hole) {
      hot = h;
      kick();
    }
  },
  { passive: true },
);
document.querySelector('.mast').addEventListener('click', (e) => {
  if (e.target.closest('a')) return;
  const h = over(e);
  if (h >= 0 && to[h]) location.href = to[h];
});
addEventListener('resize', size);
size();
