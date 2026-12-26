/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The other pages: a pack spread along the edge of the table. Run a finger along it and it turns over like a wave.
import { loaded } from './faces.js';
import { number, back } from './art.js';
import { rng } from './kit/shape.js';
const c = document.querySelector('.far canvas'),
  x = c.getContext('2d'),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let W = 0,
  H = 0,
  k = 1,
  n = 0,
  last = 0,
  seen = true,
  busy = true,
  ang = [],
  back1,
  face = [],
  at = null,
  dealt = still ? 1 : 0,
  w = 0,
  h = 0,
  step = 0;
const card = (cw, ch, f) => {
  const o = document.createElement('canvas');
  o.width = cw;
  o.height = ch;
  const g = o.getContext('2d');
  g.beginPath();
  g.roundRect(0, 0, cw, ch, cw * 0.062);
  g.clip();
  f(g);
  return o;
};
function lay() {
  h = Math.min(H * 0.6, 124);
  w = h * 0.711;
  step = Math.max(15, w * 0.235);
  n = Math.max(8, Math.min(52, Math.floor((W - w * 1.8) / step)));
  const r = rng(9),
    all = Array.from({ length: 52 }, (_, i) => i).sort(() => r() - 0.5),
    s = Math.min(3, k * 1.25);
  ang = Array.from({ length: n }, (_, i) => ang[i] ?? 0);
  back1 = card(w * s, h * s, (g) => {
    g.scale((w * s) / 512, (h * s) / 720);
    back(g);
  });
  face = all.slice(0, n).map((i) =>
    card(w * s, h * s, (g) => {
      g.scale((w * s) / 128, (h * s) / 180);
      number(g, (i / 13) | 0, (i % 13) + 1);
    }),
  );
}
function draw() {
  x.setTransform(k, 0, 0, k, 0, 0);
  x.clearRect(0, 0, W, H);
  const x0 = (W - (n - 1) * step) / 2,
    y0 = H * 0.64;
  for (let i = 0; i < n; i++) {
    const f = n > 1 ? i / (n - 1) - 0.5 : 0,
      e = Math.min(1, Math.max(0, dealt * 1.5 - (i / n) * 0.5)),
      a = ang[i],
      co = Math.cos(a),
      up = Math.sin(a),
      px = x0 + i * step * (1 - (1 - e) ** 3) - (1 - e) * (x0 + w),
      py = y0 + f * f * H * 0.1;
    x.save();
    x.translate(px - up * w * 0.1, py - up * h * 0.13);
    x.rotate(f * 0.1 + up * 0.04);
    x.scale(Math.max(0.02, Math.abs(co)), 1 + up * 0.07);
    x.shadowColor = 'rgba(0,0,0,.55)';
    x.shadowBlur = (7 + up * 16) * k;
    x.shadowOffsetX = (3 + up * 9) * k;
    x.shadowOffsetY = (3 + up * 12) * k;
    x.drawImage(co > 0 ? back1 : face[i], -w / 2, -h / 2, w, h);
    x.shadowColor = '#0000';
    if (up > 0.02) {
      x.fillStyle = `rgba(20,8,2,${up * 0.42})`;
      x.beginPath();
      x.roundRect(-w / 2, -h / 2, w, h, w * 0.062);
      x.fill();
    }
    x.restore();
  }
  const g = x.createRadialGradient(W * 0.46, H * 0.5, 10, W * 0.46, H * 0.5, Math.max(W * 0.62, H));
  g.addColorStop(0, 'rgba(255,214,150,.10)');
  g.addColorStop(0.5, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(3,10,6,.75)');
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'source-over';
}
let turned = 0;
const want = (i) => (at == null ? turned * Math.PI : i / n < at ? Math.PI : 0);
const read = () => {
  const e = document.documentElement,
    m = e.scrollHeight - innerHeight;
  e.style.setProperty('--read', m < 40 ? 0 : Math.min(1, scrollY / m).toFixed(3));
};
function fit() {
  const a = c.clientWidth,
    b = c.clientHeight;
  if (!a || !b) return;
  W = a;
  H = b;
  k = Math.min(devicePixelRatio || 1, 2);
  c.width = W * k;
  c.height = H * k;
  lay();
  draw();
}
const move = (e) => {
    const r = c.getBoundingClientRect();
    at = Math.min(1, Math.max(0, (e.clientX - r.left - (W - n * step) / 2) / (n * step)));
    busy = true;
    if (still) {
      ang = ang.map((_, i) => want(i));
      draw();
    }
  },
  leave = () => {
    if (at != null) turned = at > 0.5 ? 1 : 0;
    at = null;
    busy = true;
    if (still) {
      ang = ang.map(() => turned * Math.PI);
      draw();
    }
  };
await loaded;
fit();
c.parentNode.classList.add('on');
addEventListener('resize', fit);
addEventListener('scroll', read, { passive: true });
read();
new IntersectionObserver((e) => {
  seen = e[0].isIntersecting;
}).observe(c);
c.addEventListener('pointermove', move);
c.addEventListener('pointerdown', move);
c.addEventListener('pointerleave', leave);
c.addEventListener('pointercancel', leave);
if (!still)
  requestAnimationFrame(function f(now) {
    const d = Math.min(0.05, Math.max(0, now - last) / 1000);
    last = now;
    if (seen && !document.hidden && busy) {
      let go = false;
      if (dealt < 1) {
        dealt = Math.min(1, dealt + d / 0.9);
        go = true;
      }
      for (let i = 0; i < n; i++) {
        const g = want(i) - ang[i];
        if (Math.abs(g) > 0.002) {
          ang[i] += Math.sign(g) * Math.min(Math.abs(g), d * (4 + Math.abs(g) * 4));
          go = true;
        }
      }
      draw();
      busy = go;
    }
    requestAnimationFrame(f);
  });
