/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { whileVisible } from './visible.js';
// The top of the inner pages: bricks on a green plate, seen from the side. They drop in when the page opens; press anywhere to drop another.
const c = document.querySelector('.shelf'),
  x = c.getContext('2d'),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  lost = document.body.classList.contains('lost') || /404/.test(document.title),
  post = document.body.classList.contains('post');
const RED = '#cf1f14',
  YELLOW = '#f6c414',
  BLUE = '#0c5bc4',
  GREEN = '#2f9c44',
  WHITE = '#f3f2ec',
  ORANGE = '#ff6a1c',
  LIME = '#a9cf38',
  ANY = [RED, YELLOW, BLUE, GREEN, WHITE, ORANGE];
let W = 0,
  H = 0,
  s = 12,
  cols = 0,
  L = [],
  tops = [],
  last = 0,
  busy = false,
  seed = post
    ? [...location.pathname].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7)
    : lost
      ? 404
      : 12,
  r0 = seed;
const r = () => {
  r0 = (r0 * 1664525 + 1013904223) >>> 0;
  return r0 / 4294967296;
};
const shade = (h, k) => {
  const n = parseInt(h.slice(1), 16),
    f = (v) => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};
// one brick, col and layer, n studs long
function put(col, n, colour, { face = false, wait = 0, drop = true, tilt = 0 } = {}) {
  col = Math.max(0, Math.min(cols - n, col));
  let t = 0;
  for (let i = 0; i < n; i++) t = Math.max(t, tops[col + i] || 0);
  for (let i = 0; i < n; i++) tops[col + i] = t + 1;
  L.push({
    col,
    n,
    y: t,
    c: colour,
    face,
    tilt,
    h: drop && !calm ? H / s + 6 + t * 0.5 : 0,
    v: 0,
    wait: calm ? 0 : wait,
    tone: 0.97 + r() * 0.06,
  });
}
function lay() {
  const D = Math.min(2, devicePixelRatio || 1),
    w = c.clientWidth,
    h = c.clientHeight;
  if (!w || !h || (w === W && h === H)) return;
  W = w;
  H = h;
  c.width = W * D;
  c.height = H * D;
  x.setTransform(D, 0, 0, D, 0, 0);
  s = Math.max(9, Math.min(17, W / 74));
  cols = Math.ceil(W / s);
  L = [];
  tops = new Array(cols).fill(0);
  r0 = seed;
  const most = Math.floor((H - 78) / (s * 1.2)) - 2;
  const hill = (i) =>
    (0.42 + 0.3 * Math.sin((i / cols) * 7 + (seed % 7)) + 0.22 * Math.sin((i / cols) * 17 + (seed % 5))) *
    most;
  for (let y = 0; y < most; y++)
    for (let i = y & 1 ? -1 : 0; i < cols;) {
      const n = [4, 4, 2, 2, 3, 1][Math.floor(r() * 6)],
        a = Math.max(0, i),
        m = Math.min(n, cols - a),
        sky = hill(i + n / 2) + (lost ? r() * 3 - 1.5 : 0);
      if (y < sky && m > 0 && tops[a] === y) {
        let ok = true;
        for (let k = 0; k < m; k++) if (tops[a + k] !== y) ok = false;
        if (ok)
          put(a, m, ANY[(Math.floor((a + y) / 9) + (r() < 0.12 ? 2 : 0)) % 6], {
            wait: (a / cols) * 0.5 + y * 0.05 + r() * 0.1,
            tilt: lost && r() < 0.14 ? r() * 0.5 - 0.25 : 0,
          });
      }
      i += n;
    }
  for (const [f, col] of [
    [0.2, ORANGE],
    [0.52, BLUE],
    [0.83, LIME],
  ]) {
    const a = Math.floor(cols * f);
    for (let k = 0; k < 2; k++) put(a, 2, col, { wait: 0.9 + f * 0.3 + k * 0.1 });
    put(a, 2, col, { face: true, wait: 1.15 + f * 0.3 });
  }
  kick();
}
function draw() {
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#5fa3b4');
  g.addColorStop(1, '#86bfcb');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  x.save();
  x.fillStyle = 'rgba(255,248,225,.30)';
  if ('filter' in x) x.filter = 'blur(5px)';
  else {
    x.fillStyle = 'rgba(255,248,225,.19)';
    x.shadowBlur = 10;
    x.shadowColor = 'rgba(255,248,225,.42)';
  }
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      const X = W * 0.66 + i * 118 - j * 34,
        Y = 18 + j * 108;
      x.beginPath();
      x.moveTo(X, Y);
      x.lineTo(X + 104, Y);
      x.lineTo(X + 72, Y + 98);
      x.lineTo(X - 32, Y + 98);
      x.fill();
    }
  x.restore();
  const floor = H - 10;
  for (const b of L) {
    const w = b.n * s,
      h = s * 1.2,
      X = b.col * s,
      Y = floor - (b.y + 1) * h - b.h * s;
    if (Y > H || Y < -h * 2) continue;
    const k = b.tone;
    x.save();
    if (b.tilt) {
      x.translate(X + w / 2, Y + h);
      x.rotate(b.tilt);
      x.translate(-X - w / 2, -Y - h);
    }
    for (let i = 0; i < b.n; i++) {
      const a = X + i * s + s * 0.2,
        q = x.createLinearGradient(a, 0, a + s * 0.6, 0);
      q.addColorStop(0, shade(b.c, 0.8 * k));
      q.addColorStop(0.3, shade(b.c, 1.35));
      q.addColorStop(0.55, shade(b.c, k));
      q.addColorStop(1, shade(b.c, 0.68));
      x.fillStyle = q;
      x.fillRect(a, Y - s * 0.2, s * 0.6, s * 0.22);
    }
    const q = x.createLinearGradient(0, Y, 0, Y + h);
    q.addColorStop(0, shade(b.c, 1.22));
    q.addColorStop(0.12, shade(b.c, 1.02 * k));
    q.addColorStop(0.88, shade(b.c, 0.93 * k));
    q.addColorStop(1, shade(b.c, 0.7));
    x.fillStyle = q;
    x.beginPath();
    x.roundRect(X + 0.4, Y + 0.4, w - 0.8, h - 0.8, s * 0.08);
    x.fill();
    x.fillStyle = 'rgba(255,255,255,.22)';
    x.fillRect(X + 1, Y + h * 0.14, Math.max(1, s * 0.07), h * 0.7);
    x.fillStyle = 'rgba(0,0,0,.2)';
    x.fillRect(X + w - 1.4, Y + 1, 1, h - 2);
    if (b.face) {
      const e = blink > 0 ? 0.1 : 1;
      for (const o of [0.52, 1.48]) {
        x.fillStyle = '#fff';
        x.beginPath();
        x.ellipse(X + o * s, Y + h * 0.4, s * 0.34, s * 0.34 * e, 0, 0, 7);
        x.fill();
        x.fillStyle = '#111';
        const a = Math.atan2(my - Y, mx - X - s);
        x.beginPath();
        x.ellipse(
          X + o * s + Math.cos(a) * s * 0.1,
          Y + h * 0.4 + Math.sin(a) * s * 0.1 * e,
          s * 0.19,
          s * 0.19 * e,
          0,
          0,
          7,
        );
        x.fill();
      }
      x.strokeStyle = '#111';
      x.lineWidth = Math.max(1, s * 0.08);
      x.beginPath();
      x.arc(X + s, Y + h * 0.68, s * 0.18, 0.2, Math.PI - 0.2);
      x.stroke();
    }
    x.restore();
  }
  x.fillStyle = '#2f9446';
  x.fillRect(0, H - 10, W, 10);
  x.fillStyle = '#277c3b';
  x.fillRect(0, H - 2, W, 2);
}
let mx = 300,
  my = 60,
  blink = 0;
function frame(t) {
  const dt = Math.min(0.04, Math.max(0, t - last) / 1000 || 0.016);
  last = t;
  let go = false;
  for (const b of L) {
    if (b.wait > 0) {
      b.wait -= dt;
      go = true;
      continue;
    }
    if (b.h > 0) {
      b.v += 190 * dt;
      b.h -= b.v * dt;
      if (b.h <= 0) {
        if (b.v > 14) {
          b.h = 0.001;
          b.v *= -0.16;
        } else {
          b.h = 0;
          b.v = 0;
        }
      }
      go = true;
    }
  }
  if (blink > 0) {
    blink -= dt;
    go = true;
  }
  draw();
  if (go) return;
  busy = false;
  return false;
}
const kick = () => {
  if (busy) return;
  busy = true;
  whileVisible(frame, {
    target: c,
    resume(time) {
      last = time;
    },
  });
};
c.addEventListener('click', (e) => {
  const b = c.getBoundingClientRect();
  mx = e.clientX - b.left;
  my = e.clientY - b.top;
  const n = [1, 2, 2, 3, 4][Math.floor(Math.random() * 5)],
    a = Math.floor(e.clientX / s - n / 2);
  if ((tops[Math.max(0, Math.min(cols - 1, a))] + 2) * s * 1.2 > H - 60) return;
  put(a, n, ANY[Math.floor(Math.random() * 6)]);
  blink = 0.14;
  kick();
});
if (!calm)
  whileVisible(
    () => {
      blink = 0.13;
      kick();
    },
    { interval: 4200, target: c },
  );
addEventListener('resize', lay);
lay();
