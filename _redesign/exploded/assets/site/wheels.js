/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rest of the site gets the drawing instead of the watch: a real gear train in thin lines, turning. The lost page gets a watch that has stopped.
import { dog, robot } from './sketch.js';

const box = document.querySelector('.wheels'),
  cv = box?.querySelector('canvas'),
  c = cv?.getContext('2d'),
  TAU = Math.PI * 2,
  lost = document.body.classList.contains('lost'),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still/.test(location.search);
let W = 0,
  H = 0,
  push = 0,
  seen = true,
  mouse = [-1e4, 0],
  last = 0,
  spinV = 0;
const INK = '#16181d',
  BLUE = '#173a8c',
  PALE = '#8d929b';
const line = (w, s) => {
  c.lineWidth = w;
  c.strokeStyle = s;
  c.stroke();
};
// a gear with n teeth of module m, seen from the front
function gear(x, y, n, m, a, spokes, hub, tone, w = 1) {
  const r = (n * m) / 2,
    p = TAU / n;
  c.beginPath();
  for (let i = 0; i < n; i++)
    for (const [R, q] of [
      [r - 1.2 * m, -0.31],
      [r - 0.2 * m, -0.25],
      [r + 0.55 * m, -0.17],
      [r + 0.95 * m, -0.05],
      [r + 0.95 * m, 0.05],
      [r + 0.55 * m, 0.17],
      [r - 0.2 * m, 0.25],
      [r - 1.2 * m, 0.31],
    ]) {
      const t = a + (i + q) * p,
        X = x + Math.cos(t) * R,
        Y = y + Math.sin(t) * R;
      i || q !== -0.31 ? c.lineTo(X, Y) : c.moveTo(X, Y);
    }
  c.closePath();
  c.fillStyle = 'rgba(255,255,255,.82)';
  c.fill();
  line(w, tone);
  if (spokes) {
    const r1 = r - m * 3.4,
      r0 = Math.max(hub, r * 0.17),
      b = Math.max(2, r * 0.055);
    for (let k = 0; k < spokes; k++) {
      const A = a + (k / spokes) * TAU,
        B = A + TAU / spokes;
      c.beginPath();
      c.arc(x, y, r1, A + b / r1, B - b / r1);
      c.arc(x, y, r0, B - b / r0, A + b / r0, true);
      c.closePath();
      c.fillStyle = '#f4f4f2';
      c.fill();
      line(w, tone);
    }
  }
}
const cross = (x, y, r) => {
  c.setLineDash([9, 3, 2, 3]);
  c.beginPath();
  c.moveTo(x - r, y);
  c.lineTo(x + r, y);
  c.moveTo(x, y - r);
  c.lineTo(x, y + r);
  line(0.6, PALE);
  c.setLineDash([]);
};
const beat = (t) => {
  const b = t * 5,
    f = Math.min(1, (b % 1) / 0.3);
  return (Math.floor(b) + f * f * (3 - 2 * f)) / 5;
};
const N = [72, 40, 66, 24, 80, 36, 54, 30, 88, 42, 60, 24, 76, 36, 50, 28, 84, 40, 62, 30],
  UP = [
    0.4, 0.74, 0.36, 0.8, 0.52, 0.26, 0.66, 0.24, 0.55, 0.22, 0.62, 0.24, 0.5, 0.78, 0.38, 0.74, 0.48, 0.2,
    0.6, 0.26,
  ];
function train(t) {
  const m = H * 0.0108,
    P = [];
  let x = Math.min(W * 0.05, 60),
    y = H * UP[0],
    a = beat(t) * 0.13 + push * 0.5;
  P.push([x, y, a]);
  for (let i = 1; i < N.length; i++) {
    const d = ((N[i - 1] + N[i]) * m) / 2,
      dy = Math.max(-d * 0.96, Math.min(d * 0.96, H * UP[i] - y)),
      dx = Math.sqrt(d * d - dy * dy),
      f = Math.atan2(dy, dx);
    x += dx;
    y += dy;
    a = f + Math.PI - Math.PI / N[i] + ((f - a) * N[i - 1]) / N[i];
    P.push([x, y, a]);
  }
  P.forEach(([X, Y, A], i) => {
    const n = N[i],
      r = (n * m) / 2;
    if (X - r > W + 20) return;
    cross(X, Y, r + m * 4);
    const near = Math.hypot(mouse[0] - X, mouse[1] - Y) < r,
      tone = near ? BLUE : INK,
      w = near ? 1.6 : 1;
    gear(X, Y, n, m, A, n > 32 ? 4 + (i % 3) : 0, m * 6, tone, w);
    c.beginPath();
    c.arc(X, Y, m * 3.6, 0, TAU);
    line(w, tone);
    c.beginPath();
    c.arc(X, Y, m * 1.8, 0, TAU);
    c.fillStyle = '#c2173f';
    c.fill();
    line(1, INK);
  });
  const i = W < 640 ? 1 : 3, // the wheel that Fetch runs on, in front of all the others
    [X, Y, A] = P[i],
    r = (N[i] * m) / 2;
  dog(c, X, Y - r - m * 0.9, H * 0.34, (A * r) / (H * 0.12), t);
}
// four minutes past four, and it has been for a while
function stopped(t) {
  const r = Math.min(W * 0.42, H * 0.385),
    x = W / 2,
    y = H * 0.575,
    L = (a, r0, r1, w, s) => {
      c.beginPath();
      c.moveTo(x + Math.sin(a) * r0, y - Math.cos(a) * r0);
      c.lineTo(x + Math.sin(a) * r1, y - Math.cos(a) * r1);
      line(w, s);
    };
  c.lineCap = 'butt';
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fillStyle = '#fff';
  c.fill();
  line(1.2, INK);
  for (const k of [1.07, 0.95, 0.9]) {
    c.beginPath();
    c.arc(x, y, r * k, 0, TAU);
    line(k > 1 ? 1.2 : 0.7, k > 1 ? INK : PALE);
  }
  for (let i = 0; i < 240; i++) L((i / 240) * TAU, r * (i % 4 ? 0.925 : 0.9), r * 0.95, i % 4 ? 0.5 : 1, INK);
  for (let i = 0; i < 12; i++) L((i / 12) * TAU, r * 0.76, r * 0.87, r * 0.022, INK);
  const f = t % 1,
    k = still ? 0 : (f < 0.06 ? f / 0.06 : Math.exp(-(f - 0.06) * 16) * Math.cos((f - 0.06) * 60)) * 0.055;
  c.lineCap = 'round';
  L((4 / 12) * TAU + (4 / 720) * TAU, -r * 0.1, r * 0.52, r * 0.04, BLUE);
  L((4 / 60) * TAU, -r * 0.12, r * 0.82, r * 0.026, BLUE);
  L(0.62 * TAU + k, -r * 0.22, r * 0.88, r * 0.008, '#c2173f');
  c.beginPath();
  c.arc(x, y, r * 0.035, 0, TAU);
  c.fillStyle = '#fff';
  c.fill();
  line(1.4, INK);
  robot(c, x + r * 0.5, y - r * 0.94, r * 0.42, t);
}
const draw = (t) => {
  c.clearRect(0, 0, W, H);
  lost ? stopped(t) : train(t);
};
const size = () => {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = box.clientWidth;
  H = box.clientHeight;
  if (!W || !H) return;
  cv.width = W * d;
  cv.height = H * d;
  c.setTransform(d, 0, 0, d, 0, 0);
  draw(8);
};
if (c) {
  size();
  addEventListener('resize', size);
  if (!still) {
    new IntersectionObserver((e) => {
      seen = e[0].isIntersecting;
    }).observe(box);
    let sy = scrollY;
    addEventListener(
      'scroll',
      () => {
        spinV += (scrollY - sy) * 0.02;
        sy = scrollY;
      },
      { passive: true },
    );
    box.addEventListener('pointermove', (e) => {
      const b = box.getBoundingClientRect(),
        x = e.clientX - b.left;
      if (mouse[0] > -1e3) spinV += (x - mouse[0]) * 0.012;
      mouse = [x, e.clientY - b.top];
    });
    box.addEventListener('pointerleave', () => {
      mouse = [-1e4, 0];
    });
    requestAnimationFrame(function loop(n) {
      requestAnimationFrame(loop);
      if (!seen || document.hidden) return;
      const dt = Math.min(0.05, Math.max(0, n - last) / 1000);
      last = n;
      push += spinV * dt * 3;
      spinV *= Math.exp(-dt * 3);
      draw((Date.now() / 1000) % 3600);
    });
  }
}
