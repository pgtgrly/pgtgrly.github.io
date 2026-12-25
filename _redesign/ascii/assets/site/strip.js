// The same place on the other pages, seen from further off, and typed with the words of the page you're reading.
import { loaded } from './faces.js';
await loaded;
import { write, distance } from './kit/strokes.js';
const box = document.querySelector('.strip'),
  cv = box?.querySelector('canvas'),
  c = cv?.getContext('2d'),
  lost = document.body.classList.contains('lost'),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still/.test(location.search),
  INK = ['#3b0d3f', '#1d3fd1', '#d92b14', '#a85a00'];
const words =
    ((document.querySelector('main') || document.body).textContent
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[^\x20-\x7e]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() || 'Pranav Garg') + ' ',
  N = words.length,
  W = (i) => words[((i % N) + N) % N],
  h1 = (p) => {
    const s = Math.sin(p * 127.1) * 43758.5453;
    return s - Math.floor(s);
  },
  sm = (a, b, v) => {
    v = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return v * v * (3 - 2 * v);
  },
  vn = (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      f = sm(0, 1, x - i),
      g = sm(0, 1, y - j),
      q = (a, b) => h1(a + b * 57.3);
    return (
      (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g
    );
  };
let vw = 0,
  vh = 0,
  cw = 8,
  ch = 15,
  cols = 0,
  rows = 0,
  cat = 30,
  want = 30,
  dirn = 1,
  seen = true,
  D = null,
  HT = 1,
  MID = 0,
  hopAt = -9;
const CATS = [
    [' /\\_/\\ ', '( o.o )', ' > ^ < '],
    ['  /\\_/\\', ' ( -.- )', '  > ^ <'],
  ],
  RUN = [
    ['      /\\_/\\', '\\____( o.o)', ' /  \\ / \\  '],
    ['      /\\_/\\', '/____( o.o)', ' \\  / \\ /  '],
  ];
function size() {
  const d = Math.min(devicePixelRatio || 1, 3);
  vw = box.clientWidth;
  vh = box.clientHeight;
  if (!vw || !vh) return;
  cv.width = vw * d;
  cv.height = vh * d;
  c.setTransform(d, 0, 0, d, 0, 0);
  c.font = `100px ${getComputedStyle(document.body).fontFamily}`;
  const k = c.measureText('M').width / 100;
  cw = vw < 700 ? 5.6 : 7.2;
  const fs = cw / k;
  ch = Math.round(fs * 1.12);
  cols = Math.ceil(vw / cw);
  rows = Math.floor(vh / ch);
  c.font = `600 ${fs}px ${getComputedStyle(document.body).fontFamily}`;
  c.textBaseline = 'top';
  if (lost) {
    const top = 48 / ch,
      n = write('404', { height: 1, gap: 0.26 }).box.w;
    HT = Math.min((rows * 0.8 - top) * 0.82, (((cols * cw) / ch) * 0.82) / n);
    const t = write('404', { height: HT, gap: 0.26 });
    MID = top + (rows * 0.8 - top) / 2;
    D = distance(t.strokes.map((s) => s.map(([a, b]) => [a, b])));
  }
  draw(3);
}
const hill = (x, k) =>
  rows * (k ? 0.6 : 0.74) -
  Math.sin(x * (k ? 0.021 : 0.034) + k * 4) * rows * (k ? 0.14 : 0.08) -
  vn(x * 0.09, k * 9) * rows * 0.07;
const homes = Array.from({ length: 40 }, (_, i) => ({
  x: 12 + i * 17 + Math.floor(h1(i) * 7),
  w: 7 + Math.floor(h1(i + 40) * 5),
  h: 3 + Math.floor(h1(i + 80) * 3),
}));
function draw(t) {
  c.clearRect(0, 0, vw, vh);
  const L = Array.from({ length: rows }, () => INK.map(() => new Array(cols).fill(' '))),
    put = (x, y, s, k) => {
      if (x >= 0 && x < cols && y >= 0 && y < rows) {
        for (let j = 0; j < 4; j++) L[y][j][x] = ' ';
        L[y][k][x] = s;
      }
    },
    ground = (x) => Math.round(hill(x, 0)),
    sx = cols * 0.82,
    sy = rows * (lost ? 0.2 : 0.34),
    sr = rows * 0.22,
    top = Math.ceil(48 / ch);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const a = hill(x, 1),
        b = hill(x, 0),
        i = y * cols + x;
      if (y >= b) {
        const e = hill(x + 1, 0) - hill(x - 1, 0);
        if (y < b + 1) put(x, y, e > 0.55 ? '\\' : e < -0.55 ? '/' : '_', 0);
        else {
          const g = vn(x * 0.22 + t * 0.5, y * 0.7) + ((y - b) / rows) * 0.5;
          if (g > 0.38) put(x, y, g > 0.82 ? 'v' : g > 0.66 ? ';' : g > 0.5 ? ',' : '.', 0);
        }
        continue;
      }
      if (!lost && y >= a) {
        put(x, y, y < a + 1 ? '_' : W(i), 1);
        continue;
      }
      if (y < top) continue;
      if (!lost) {
        const dx = ((x - sx) * cw) / ch,
          dy = y - sy;
        if (dx * dx + dy * dy < sr * sr) {
          put(x, y, W(i), 2);
          continue;
        }
      }
      const k = vn(x * 0.055 + t * 0.05, y * 0.28);
      if (k > 0.6) put(x, y, W(i + Math.floor(t * 0.7) * 0), 1);
    }
  if (lost) {
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const d = D(((x - cols / 2) * cw) / ch, MID - y),
          e = HT * 0.088;
        if (d < e) put(x, y, W(y * cols + x), 2);
        else if (d < e + 1.7) put(x, y, ' ', 2);
      }
    for (let x = 0; x < cols; x++)
      for (let k = 0; k < 2; k++) {
        const s = 12 + h1(x + k * 99) * 9,
          y = Math.floor((t * s + h1(x * 3 + k) * 90) % (rows * 2.2));
        if (y > top && y < ground(x)) put(x, y, '/', 1);
      }
  } else
    for (const [i, q] of homes.entries()) {
      if (q.x > cols) break;
      const g = ground(q.x + (q.w >> 1)) + 1,
        y0 = g - q.h;
      for (let y = y0; y <= g; y++)
        for (let x = q.x; x <= q.x + q.w; x++) {
          const side = x === q.x || x === q.x + q.w,
            win = y === y0 + 1 && (x - q.x) % 3 === 2 && !side;
          put(x, y, side ? '|' : y === g ? '_' : win ? '#' : W(y * 71 + x + i * 40), win ? 3 : 0);
        }
      const m = q.w / 2;
      for (let k = 0; k <= Math.floor(m); k++) {
        const y = y0 - 1 - k;
        for (let x = q.x + k; x <= q.x + q.w - k; x++)
          put(x, y, x === q.x + k ? '/' : x === q.x + q.w - k ? '\\' : W(y * 53 + x), 2);
      }
    }
  {
    const go = Math.abs(want - cat) > 1.5,
      hop = t - hopAt < 0.7 ? Math.round(Math.sin(((t - hopAt) / 0.7) * Math.PI) * 4) : 0,
      A = go ? RUN[Math.floor(t * 8) % 2] : CATS[Math.sin(t * 0.9) > 0.93 ? 1 : 0],
      X = Math.round(cat),
      g = Math.max(ground(X + 2), ground(X + 6)) + 1 - hop,
      flip = go && dirn < 0;
    A.forEach((s, j) => {
      const S = flip
          ? [...s]
              .reverse()
              .map((q) => ({ '/': '\\', '\\': '/', '(': ')', ')': '(', '>': '<', '<': '>' })[q] || q)
              .join('')
          : s,
        a = S.search(/\S/),
        b = S.trimEnd().length;
      for (let k = a; k < b; k++) put(X + k, g - 3 + j, S[k], S[k] === 'o' ? 3 : 0);
    });
    if (t - hopAt < 1.4) [...'meow'].forEach((s, k) => put(X + 2 + k, g - 5, s, 2));
  }
  L.forEach((r, y) =>
    r.forEach((s, k) => {
      const q = s.join('');
      if (q.trim()) {
        c.fillStyle = INK[k];
        c.globalAlpha = k === 1 ? 0.8 : 1;
        c.fillText(q, 0, y * ch);
      }
    }),
  );
  c.globalAlpha = 1;
}
if (c) {
  size();
  addEventListener('resize', size);
  if (!still) {
    new IntersectionObserver((e) => {
      seen = e[0].isIntersecting;
    }).observe(box);
    box.addEventListener('pointermove', (e) => {
      want = Math.max(1, Math.min(cols - 12, (e.clientX - box.getBoundingClientRect().left) / cw - 5));
    });
    let T0 = performance.now(),
      t = 3,
      acc = 0;
    box.addEventListener('pointerdown', () => {
      hopAt = t;
    });
    requestAnimationFrame(function loop(n) {
      requestAnimationFrame(loop);
      const dt = Math.min(0.1, (n - T0) / 1000);
      T0 = n;
      if (!seen || document.hidden) return;
      t += dt;
      const d = want - cat;
      if (Math.abs(d) > 1.5) {
        dirn = Math.sign(d);
        cat += dirn * Math.min(Math.abs(d), dt * 34);
      }
      if ((acc += dt) > 1 / 14) {
        acc = 0;
        draw(t);
      }
    });
  }
}
