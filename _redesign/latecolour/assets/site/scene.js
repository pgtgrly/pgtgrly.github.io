/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The print shop. The line follows the page at once. The four colours follow the line, each in its own time.
import { dwell } from './dwell.js';
import { prepared } from './linking.js';
import { Press, look, project } from './press/press.js';
import { Things, spring, HZ, DAMP } from './press/springs.js';
import { Pen, curve, ring, blot } from './press/pen.js';
import { X, I as INKS } from './press/inks.js';
import { workshop } from './press/workshop.js';
import { apps } from './apps.js';
import { block } from './press/block.js';
import { Chase, catLine, wordLine, printLine } from './press/chase.js';
import { clamp, mix, smooth, TAU, rng } from './kit/shape.js';
import words, { tiles as LETTERS, spelling } from './speller.js';

const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  cv = $('.print'),
  band = cv.dataset.print === 'band',
  q = new URLSearchParams(location.search),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches || q.has('still'),
  pinned = q.has('u'),
  tall = !band && innerWidth < innerHeight * 0.9,
  phone = Math.min(innerWidth, innerHeight) < 560;
// The boot module has already tested the print canvas and its context.
const live = !still && !pinned,
  press = new Press(cv),
  T = await workshop({
    tall,
    band: band ? cv.dataset.word || '' : null,
    words: { tiles: LETTERS, name: words.name },
  }),
  things = Object.assign(Object.create(Things.prototype), T.things);
press.noise(T.noise);
T.noise = T.things = null;
cv.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
const stops = $$('.stop'),
  LAST = stops.length - 1,
  box = [0, 0, 0, 0];
let calm = 0,
  W = 0,
  H = 0,
  u = pinned ? +q.get('u') : 0,
  pin = pinned ? u : null,
  tops = [0],
  t = 0,
  dir = 1,
  ready = false,
  drawn = still || pinned ? 99 : 0,
  idle = 0,
  snd = null;

// --- the way through the town: [stop, camera, looking at, how wide, lean]
const K = tall
  ? [
      [0, [0, 9.4, 33], [0, 8.9, 0], 40, 0],
      [0.35, [14, 13, 24], [25, 6, -3], 46, -0.07],
      [0.65, [40, 11, 22], [48, 6, -3], 46, 0.05],
      [1, [62, 9.6, 33], [62, 9.1, 0], 38, 0],
      [1.35, [80, 14, 24], [89, 10, -3], 46, -0.06],
      [1.68, [106, 16, 26], [114, 8, -3], 46, 0.05],
      [2, [128, 10.94, 33], [128, 10.74, 0], 33.5, 0],
      [2.35, [146, 15, 24], [155, 10, -3], 46, 0.06],
      [2.7, [174, 16, 25], [184, 9, -2], 46, -0.05],
      [3, [196, 10.6, 33], [196, 10.3, 0], 38.5, 0],
      [3.35, [214, 15, 24], [223, 9, -3], 46, 0.06],
      [3.7, [241, 18, 26], [251, 9, -3], 46, -0.04],
      [4, [262, 10, 34], [262, 9.4, 0], 39, 0],
    ]
  : [
      [0, [-1.5, 8.4, 30], [0, 8.3, 0], 34, 0],
      [0.33, [15, 12.4, 21], [26, 4.6, -4], 40, -0.09],
      [0.66, [39, 9.6, 17], [49, 4.6, -3], 40, 0.06],
      [1, [62, 6.6, 27], [62, 5.75, 0], 32, 0],
      [1.33, [80, 14.4, 19], [90, 7.2, -4], 41, -0.08],
      [1.68, [105, 14, 20], [114, 6, -3], 40, 0.06],
      [2, [128, 8.4, 29], [128, 6.9, 0], 32, 0],
      [2.33, [146, 14.6, 18], [157, 7.4, -4], 41, 0.08],
      [2.68, [174, 13.6, 18], [185, 8, -2], 40, -0.06],
      [3, [196, 8.4, 28], [196, 8.0, 0], 32, 0],
      [3.33, [214, 14.6, 18], [225, 7.4, -4], 41, 0.07],
      [3.7, [241, 17, 22], [252, 8, -4], 40, -0.05],
      [4, [262, 8.8, 30], [262, 8.3, 0], 34, 0],
    ];
const cam = { P: [0, 0, 0], A: [0, 0, 0], f: 34, r: 0 },
  was = new Float64Array(8),
  plate = Array.from({ length: 4 }, () => ({ o: new Float64Array(8), v: new Float64Array(8) })),
  eye = { line: null, plate: [], pen: 1 },
  chaseEye = { u: 0, x: 0, y: 8, v: 0, dir: 1 };
// A landscape phone can show the whole train, but its type would be tiny.
// Put the timetable in the left foreground and move the train to the right.
const ticket = () => !tall && (W < 1220 || H < 785);
function eyeAt(u) {
  margins(u);
  const i = clamp(Math.floor(u), 0, LAST - 1),
    v = u >= LAST ? LAST : i + smooth(0.1, 0.92, u - i);
  let k = 0;
  while (k < K.length - 2 && K[k + 1][0] <= v) k++;
  const a = K[Math.max(0, k - 1)],
    b = K[k],
    c = K[k + 1],
    d = K[Math.min(K.length - 1, k + 2)],
    s = clamp((v - b[0]) / (c[0] - b[0])),
    whole = (x) => Number.isInteger(x[0]),
    C = (p, q, r, w) => {
      const h = c[0] - b[0],
        m0 = whole(b) ? 0 : ((r - p) / (c[0] - a[0])) * h,
        m1 = whole(c) ? 0 : ((w - q) / (d[0] - b[0])) * h,
        s2 = s * s,
        s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * q + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * r + (s3 - s2) * m1;
    };
  for (let j = 0; j < 3; j++) {
    cam.P[j] = C(a[1][j], b[1][j], c[1][j], d[1][j]);
    cam.A[j] = C(a[2][j], b[2][j], c[2][j], d[2][j]);
  }
  {
    // whatever the window, the frame shows the same piece of town
    const f = C(a[3], b[3], c[3], d[3]),
      hi = (box[3] - box[1]) / H || 0.84,
      wide = (box[2] - box[0]) / H || 1.5,
      near = smooth(0.34, 0.08, Math.abs(u - Math.round(u))),
      far = Math.hypot(cam.P[0] - cam.A[0], cam.P[1] - cam.A[1], cam.P[2] - cam.A[2]);
    cam.f =
      (2 *
        Math.atan(
          Math.max(
            (Math.tan((f * Math.PI) / 360) * (tall ? 0.89 : 0.85)) / hi,
            (((((tall ? 5.15 : 12.7) * near) / far) * 1) / wide) * 1,
          ),
        ) *
        180) /
      Math.PI;
  }
  if (ticket() && Math.abs(u - 2) < 0.46) {
    const k = H / (2 * 29 * Math.tan((cam.f * Math.PI) / 360));
    const pan =
      (Math.max(0, Math.min(W * 0.13, W * 0.5 - 11 * k - 11)) / k) * smooth(0.46, 0.14, Math.abs(u - 2));
    cam.P[0] -= pan;
    cam.A[0] -= pan;
  }
  cam.r = C(a[4], b[4], c[4], d[4]);
}

// --- the sky, which is a roll of ink that runs from one colour into another
const SKY = [
  [
    [0.1, 0, 0.92, 0.1],
    [0.05, 0, 0.46, 0],
    [0.95, 0.1, 0.02, 0],
  ],
  [
    [0, 0.05, 0.55, 0],
    [0.08, 0.04, 0.22, 0],
    [0.6, 0.05, 0, 0],
  ],
  [
    [0.55, 0.6, 0, 0],
    [0.6, 0.26, 0, 0],
    [0.35, 0.02, 0.1, 0],
  ],
  [
    [0, 0, 0.8, 0],
    [0.02, 0, 0.4, 0],
    [0.35, 0, 0.1, 0],
  ],
  [
    [0, 0.55, 1, 0.95],
    [0, 0.62, 0.72, 0.62],
    [0.3, 0.85, 0.1, 0.1],
  ],
];
const skyPen = new Pen(2);
let skySet = null,
  skyAt = -9;
function sky(u, x) {
  if (Math.abs(u - skyAt) < 0.004 && skySet) return;
  skyAt = u;
  const i = clamp(Math.floor(u), 0, 3),
    k = smooth(0.15, 0.85, u - i),
    c = (j) => [0, 1, 2, 3].map((m) => mix(SKY[i][j][m], SKY[i + 1][j][m], k)),
    p = skyPen.reset(2),
    [hi, mid, lo] = [c(0), c(1), c(2)],
    Y = [-70, 2, 24, 74, 190],
    C = [lo, lo, mid, hi, hi];
  p.lit = 1;
  p.front(-170);
  for (let j = 0; j < 4; j++)
    p.fill(
      [
        [x - 330, Y[j]],
        [x + 330, Y[j]],
        [x + 330, Y[j + 1]],
        [x - 330, Y[j + 1]],
      ],
      (v) => (v[1] < Y[j] + 0.1 ? C[j] : C[j + 1]),
    );
  skySet = press.load(p, skySet || {});
}
let sun, stars;
const SUN = tall
  ? [
      [21, 34],
      [21, 40],
      [-2, 44],
      [12, 30],
      [12, -60],
    ]
  : [
      [56, 25],
      [50, 34],
      [-14, 36],
      [34, 22],
      [30, -70],
    ];
function heaven() {
  const p = new Pen(4),
    r = rng(9);
  p.o = 0;
  p.lit = 1;
  p.lead = 0; // sun, clouds and stars stand still far behind the town
  sun = things.add(0, 0, 0, { kind: 'sky', cap: 1e-4 });
  stars = things.add(0, 40, -138, { kind: 'sky', cap: 1e-4 });
  p.o = sun.id;
  p.front(-150);
  {
    const sr = tall ? 17 : 24;
    p.fill(ring(0, 0, sr, sr, 70), INKS.paper);
  }
  p.o = 0;
  p.lit = 0;
  for (const [x, y, s] of [
    [-58, 44, 1.2],
    [34, 52, 0.9],
    [96, 38, 1.3],
    [150, 52, 1],
    [205, 34, 1.2],
    [262, 48, 1.1],
    [320, 40, 0.9],
    [-10, 56, 0.7],
  ]) {
    p.front(-140);
    const n = 7,
      a = [];
    for (let i = 0; i <= n; i++) {
      const g = i / n,
        w = 15 * s;
      a.push([x - w + 2 * w * g, y + 5.5 * s * Math.sin(g * Math.PI) * (0.7 + 0.5 * r())]);
    }
    const o = [];
    for (let i = 0; i < n; i++) {
      const [A, B] = [a[i], a[i + 1]],
        m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2],
        R = Math.hypot(B[0] - A[0], B[1] - A[1]) / 2,
        f = Math.atan2(A[1] - B[1], A[0] - B[0]);
      for (let j = 0; j < 8; j++) {
        const e = f - (j / 8) * Math.PI;
        o.push([m[0] + Math.cos(e) * R, m[1] + Math.sin(e) * R * 0.95]);
      }
    }
    o.push(a[n]);
    const und = [];
    for (let i = 0; i <= 10; i++) {
      const g = i / 10;
      und.push([x + (14.2 - 28.4 * g) * s, y - (0.9 + 0.75 * Math.abs(Math.sin(i * 1.7 + x))) * s]);
    }
    const low = curve(und, 1.2);
    p.fill([...o, ...low], INKS.paper, { z: 0 });
    p.fill(
      [
        ...low,
        ...Array.from({ length: 9 }, (_, i) => [
          x + (-13 + (24 * i) / 8) * s,
          y + (0.5 + 0.7 * Math.sin(i * 1.3 + x)) * s,
        ]),
      ],
      [0, 0.06, 0.1, 0.16],
      { z: 0.05 },
    );
    for (let i = 0; i < n; i++)
      if (r() < 0.72) p.line(o.slice(i * 8 + 1, i * 8 + 8), 0.32, { smooth: true, z: 0.1, step: 0.8 });
    p.line(low.slice(2, Math.floor(low.length * 0.6)), 0.26, { smooth: true, z: 0.1 });
    for (let i = 0; i < 3; i++) {
      const a = x + (r() - 0.5) * 16 * s,
        b = y + (1.4 + r() * 1.6) * s;
      p.line(
        [
          [a, b],
          [a + 1.4 * s, b + 0.7 * s],
          [a + 2.8 * s, b + 0.1 * s],
        ],
        0.22,
        { smooth: true, z: 0.1 },
      );
    }
  }
  p.o = stars.id;
  p.lit = 1;
  p.front(-138);
  for (let i = 0; i < 70; i++) {
    const x = (r() - 0.5) * 200,
      y = 16 + r() * 50,
      s = 0.22 + r() * 0.4;
    p.line(
      [
        [x - s, y],
        [x + s, y],
      ],
      0.16,
      { z: 0 },
    );
    p.line(
      [
        [x, y - s],
        [x, y + s],
      ],
      0.16,
      { z: 0 },
    );
    p.fill(ring(x, y, s * 1.1, s * 1.1, 8), INKS.sun, { z: -0.1 });
  }
  p.lit = 0;
  p.o = 0;
  press.load(p);
}

// --- the page itself: margins, springs that hold the whole sheet of each colour, marks in the margin
const sheet = Array.from({ length: 4 }, () => ({
    x: { x: 0, v: 0, e: 0.15 },
    y: { x: 0, v: 0, e: 0.15 },
    a: { x: 0, v: 0, e: 1e-5 },
    off: 0,
  })),
  slaps = [0, 1, 2].map(() => ({ x: 0, y: 0, r: 0, k: 0, t: 9 })),
  page = { shift: [], go: [], slaps, box, marks: tall ? 0 : 1, drawn: 99, tie: 100 };
let slapN = 0;
function slap(x, y, k = 20) {
  const s = slaps[slapN++ % 3];
  s.x = x;
  s.y = y;
  s.t = 0;
  s.k0 = k;
}
const jolt = (vx, vy, va = 0) =>
  sheet.forEach((s, i) => {
    const k = 0.7 + 0.45 * i;
    s.x.v += vx * k;
    s.y.v += vy * k;
    s.a.v += va * k;
  });
function margins(u) {
  const near = clamp(1 - Math.abs(u) * 5),
    bot = tall ? mix(56, 112, near) : mix(66, 102, near),
    side = tall ? 10 : Math.max(18, W * 0.022);
  if (band) {
    box[0] = side;
    box[1] = 60;
    box[2] = W - side;
    box[3] = H - 12;
  } else {
    box[0] = side;
    box[1] = mix(tall ? 14 : side, tall ? 54 : 64, near);
    box[2] = W - side;
    box[3] = H - bot;
  }
}

const bio = $('.bio');
function matrices(dt) {
  // the line's camera, and four that are late
  const asp = W / H,
    now = [...cam.P, ...cam.A, cam.f, cam.r],
    lift = ((box[1] + box[3]) / 2 - H / 2) / H;
  const mk = (o) =>
    look(
      [now[0] + o[0], now[1] + o[1], now[2] + o[2]],
      [now[0 + 3] + o[3], now[4] + o[4], now[5] + o[5]],
      now[7] + o[7],
      ((now[6] + o[6]) * Math.PI) / 180,
      asp,
    );
  const shove = (m) => {
    for (let c = 0; c < 4; c++) m[c * 4 + 1] -= 2 * lift * m[c * 4 + 3];
    return m;
  };
  const zero = [0, 0, 0, 0, 0, 0, 0, 0];
  eye.line = shove(mk(zero));
  eye.pen = 0.5 / Math.tan((cam.f * Math.PI) / 360);
  let away = 0;
  for (let k = 0; k < 4; k++) {
    const s = plate[k];
    if (dt > 0) {
      for (let i = 0; i < 8; i++) s.o[i] -= now[i] - was[i];
      const n = Math.max(1, Math.ceil(dt / 0.009)),
        h = dt / n,
        w = 6.283 * HZ[k] * 1.15,
        c = 2 * (DAMP[k] + 0.06) * w;
      for (let j = 0; j < n; j++)
        for (let i = 0; i < 8; i++) {
          s.v[i] += (-w * w * s.o[i] - c * s.v[i]) * h;
          s.o[i] += s.v[i] * h;
        }
      let big = 0;
      for (let i = 0; i < 8; i++) big = Math.max(big, Math.abs(s.o[i]) + Math.abs(s.v[i]) * 0.06);
      if (big < 0.006) {
        s.o.fill(0);
        s.v.fill(0);
      }
    }
    const l = Math.hypot(s.o[0], s.o[1], s.o[2], s.o[3], s.o[4]),
      cap = (tall ? 0.9 : 1.35) * (1 + 0.35 * k),
      f = l > 1e-6 ? (Math.tanh(l / cap / 2) * cap) / l : 1;
    away = Math.max(away, l * f);
    eye.plate[k] = shove(mk([...s.o].map((v) => v * f)));
    const a = project(eye.line, cam.A[0], cam.A[1], 0),
      b = project(eye.plate[k], cam.A[0], cam.A[1], 0),
      gx = ((b[0] - a[0]) * W) / 2,
      gy = (-(b[1] - a[1]) * H) / 2,
      S = sheet[k];
    page.go[k] = [-gx * 0.42, -gy * 0.42];
    page.shift[k] = [
      S.x.x,
      S.y.x,
      S.a.x,
      Math.min(16, Math.hypot(gx, gy) * 0.1 + Math.hypot(S.x.v, S.y.v) * 0.012),
    ];
  }
  for (let i = 0; i < 8; i++) was[i] = now[i];
  return away;
}

// --- words that lie on things
const pins = {};
for (const el of $$('[data-pin]')) {
  const b = T.boards[el.dataset.pin];
  if (b) pins[el.dataset.pin] = { el, b, w: 0 };
}
function lay() {
  for (const n in pins) {
    const p = pins[n],
      { el, b } = p,
      d = Math.abs(u - b.stop),
      on = d < 0.47;
    if (!on) {
      if (p.on !== 0) {
        el.style.opacity = 0;
        el.style.pointerEvents = 'none';
        p.on = 0;
      }
      continue;
    }
    if (p.on !== 1) {
      el.style.pointerEvents = '';
      p.on = 1;
    }
    el.style.opacity = smooth(0.47, 0.4, d);
    if (n === 'studio') {
      const small = ticket();
      if (p.ticket !== small) {
        p.ticket = small;
        el.classList.toggle('ticket', small);
        el.style.width = el.style.height = el.style.fontSize = '';
        p.w = 0;
      }
      if (small) {
        el.style.transform = 'translateY(calc(' + Math.round((2 - u) * H * 0.68) + 'px - 50%))';
        continue;
      }
    }
    const s = b.t,
      P = b.c.map(([x, y, z]) => {
        if (s) {
          const c = Math.cos(s.a),
            k = Math.sin(s.a),
            ax = x - s.x,
            ay = y - s.y;
          x = ax * c - ay * k + s.x + s.dx;
          y = ax * k + ay * c + s.y + s.dy;
          z += s.dz;
        }
        const v = project(eye.line, x, y, z);
        return [(v[0] * 0.5 + 0.5) * W, (0.5 - v[1] * 0.5) * H];
      }),
      [a, e, f, g] = P,
      tw = (Math.hypot(e[0] - a[0], e[1] - a[1]) + Math.hypot(f[0] - g[0], f[1] - g[1])) / 2,
      th = (Math.hypot(g[0] - a[0], g[1] - a[1]) + Math.hypot(f[0] - e[0], f[1] - e[1])) / 2;
    if (!p.w || p.for !== W || (d < 0.02 && Math.abs(tw / p.w - 1) > 0.02)) {
      p.for = W;
      p.w = tw;
      p.h = th;
      el.style.width = tw + 'px';
      el.style.height = th + 'px';
      const floor = n === 'studio' ? (W >= 380 ? 16 : 14) : 0;
      let f = Math.max(floor, tw / b.em);
      el.style.fontSize = f + 'px';
      for (let i = 0; i < 9 && f > floor && (el.scrollHeight > th + 1.5 || el.scrollWidth > tw + 1.5); i++)
        el.style.fontSize = (f = Math.max(floor, f * 0.95)) + 'px';
    }
    const w = p.w,
      h = p.h,
      sx = a[0] - e[0] + f[0] - g[0],
      sy = a[1] - e[1] + f[1] - g[1],
      x1 = e[0] - f[0],
      x2 = g[0] - f[0],
      y1 = e[1] - f[1],
      y2 = g[1] - f[1],
      D = x1 * y2 - x2 * y1,
      G = (sx * y2 - x2 * sy) / D,
      J = (x1 * sy - sx * y1) / D,
      m = [
        (e[0] - a[0] + G * e[0]) / w,
        (e[1] - a[1] + G * e[1]) / w,
        0,
        G / w,
        (g[0] - a[0] + J * g[0]) / h,
        (g[1] - a[1] + J * g[1]) / h,
        0,
        J / h,
        0,
        0,
        1,
        0,
        a[0],
        a[1],
        0,
        1,
      ];
    el.style.transform = `matrix3d(${m.map((v) => +v.toPrecision(7)).join()})`;
  }
}

// --- the chase, and what it does to the things it touches
const chase = new Chase(press, things, T, { tall, still }),
  rand = rng(31),
  near = (x, y, r) =>
    things.list.filter(
      (s) =>
        s &&
        s.kind &&
        !/cat|bomb|train|tile/.test(s.kind) &&
        Math.abs(s.x + s.dx - x) < r + (s.w || 1) * 0.5 &&
        Math.abs(s.y + s.dy - y) < r + (s.h || 1) * 0.55,
    );
const hits = {
  land(p, v) {
    if (chase.quiet) return;
    const f = clamp(v / 16, 0.3, 1);
    for (const s of near(p[0], p[1] - 0.3, 0.6)) {
      things.kick(s, (rand() - 0.5) * 13 * f, -9.5 * f, (p[0] - s.x) * -0.9 * f, rand);
      if (s.kind === 'sign' || s.kind === 'sheet') s.va = (s.va || 0) + (p[0] - s.x) * -0.16;
    }
    for (const b of T.birds)
      if (!b.fly && Math.hypot(b.x + b.dx - p[0], b.y + b.dy - p[1]) < 6) flush(b, p[0]);
    if (p[3] !== 'mark') chase.spot(p[0], p[1], p[2], 3, tall ? 0.34 : 0.5);
    snd?.thud(f);
  },
  paw(p) {
    for (const s of near(p[0], p[1] - 0.3, 0.4)) things.kick(s, 0, -2.4, 0, rand);
  },
};
function flush(b, x) {
  b.fly = 0.01;
  b.side = Math.sign(b.x + b.dx - x) || 1;
  b.sp = 5 + rand() * 4;
  b.ph = rand() * 9;
  snd?.flap();
}
function flock(dt) {
  for (const b of T.birds)
    if (b.fly) {
      b.fly += dt;
      const f = b.fly,
        L = 6.5,
        k = f / L;
      if (k >= 1) {
        b.fly = 0;
        b.dx = b.dy = b.a = 0;
        continue;
      }
      const s = k < 0.5 ? smooth(0, 0.5, k) : smooth(1, 0.5, k),
        m = Math.sin(k * Math.PI);
      b.dx = b.side * (1 + b.sp) * s * 1.3 + Math.sin(f * 1.7 + b.ph) * m;
      b.dy = (4.5 + b.sp * 0.4) * m + Math.abs(Math.sin(f * 11 + b.ph)) * 0.5 * m;
      b.dz = -2 * m;
      b.a = Math.sin(f * 11 + b.ph) * 0.35 * m;
      b.shake = 1;
    }
}

// --- at the studio the cat does catch it
const bang = { t: -1, wait: 0, n: 0 };
const TILE = T.tiles,
  FIRST = Math.max(1, TILE.filter((t) => !t.late).length); // so many are there before the bang
function boom() {
  if (bang.t >= 0) return;
  bang.t = 0;
  chase.busy = true;
}
function catching(dt) {
  const M = T.mark;
  if (bang.t < 0) {
    if (live && !band && Math.abs(u - 2) < 0.1 && bang.n === 0) {
      bang.wait += dt;
      if (bang.wait > 3.4) boom();
    }
    return;
  }
  const a = bang.t,
    b = (bang.t += dt),
    C = chase,
    hit = (s) => a < s && b >= s,
    top = [M.x - M.R * 0.115 - (tall ? 0.1 : 0.15), M.y - M.R * 0.15 + M.R * 0.635 * 0.9];
  if (b < 1.62) {
    C.pose = (c) => {
      const s = clamp(b / 0.55),
        f = [M.x + (tall ? -4.6 : 1.4), T.deck + (tall && TILE[1]?.k ? TILE[1].h : 0), 0.1];
      if (b < 0.55) {
        c.sit = 0;
        c.air = 1;
        c.face = tall ? 1 : 1;
        c.C.x = mix(f[0], top[0], s);
        c.C.y = mix(f[1], top[1], s) + 1.5 * 4 * s * (1 - s) * (tall ? 0.5 : 0.8);
        c.C.z = mix(f[2], 1.1, s);
        c.moving = true;
      } else {
        c.sit = 1;
        c.air = 0;
        c.C.x = top[0];
        c.C.y = top[1];
        c.C.z = 1.1;
      }
    };
    C.fizz = b > 0.6;
    if (hit(0.55)) {
      things.kick(C.bomb, 0, -5, 0, rand);
      snd?.thud(0.6);
      C.redraw = true;
    }
  }
  if (hit(1.62)) {
    C.pose = (c) => {
      c.C.x = top[0];
      c.C.y = top[1];
      c.C.z = 1.1;
    };
    C.noBomb = true;
    C.fizz = false;
    snd?.boom();
    const s = project(eye.line, M.x, M.y, 0);
    slap((s[0] * 0.5 + 0.5) * W, (0.5 - s[1] * 0.5) * H, 74);
    jolt(-520, 380, 0.9);
    TILE.forEach((t) => {
      t.k = 0;
    });
    T.train.shake = 1;
    things.kick(T.train, -4, 3, 0.02, rand);
    for (const f of T.birds) if (Math.abs(f.x - M.x) < 30) flush(f, M.x);
    for (let i = 0; i < 34; i++) {
      const e = rand() * TAU,
        v = 5 + rand() * 13;
      C.bits.push({
        c: i % 3,
        x: M.x,
        y: M.y,
        z: 1.3 + rand() * 2,
        vx: Math.cos(e) * v * (Math.cos(e) < 0 ? 0.4 : 1),
        vy: tall ? Math.sin(e) * v * 0.7 - 2 : Math.sin(e) * v + 5,
        a: rand() * 6,
        s: 0.3,
        S: 0.5 + rand() * (tall ? 1 : 1.7),
        p: blot(0, 0, 1, rand, 8, 30),
        l: 0,
        dl: 0.05 * (i % 3),
      });
    }
    bang.from = catLine({ s: 0, air: 1, puff: 1 }).p.map((p) => [p[0], p[1]]);
    bang.at = { x: top[0], y: top[1] };
  }
  if (b > 1.62) {
    for (const e of C.bits) {
      e.l += dt;
      const l = e.l - e.dl;
      if (l < 0) continue;
      e.vx *= Math.exp(-dt * 2.1);
      e.vy = e.vy * Math.exp(-dt * 1.6) - 9 * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.s = e.S * smooth(0, 0.16, l) * smooth(1.9, 1.1, l);
    }
    C.bits = C.bits.filter((e) => e.l < 1.95);
    if (hit(1.75))
      for (let i = 0; i < 9; i++) {
        const e = (tall ? -0.5 : 0.05) * Math.PI + (rand() - 0.5) * Math.PI * 0.85,
          d = M.R * (0.7 + rand() * 1.1);
        C.spot(M.x + Math.cos(e) * d, M.y + Math.sin(e) * d, 0.16, 1, tall ? 0.3 : 0.62, false);
      }
    if (b < 4.1) {
      const k = smooth(1.72, 3.1, b),
        to = C.block
          ? printLine(C.block)
          : wordLine({ tiles: TILE.map((t) => ({ ...t, dy: 0 })) }, bang.at, C.k, C.face),
        loose = Math.sin(k * Math.PI),
        P = bang.from.map((p, i) => {
          const g = i / bang.from.length,
            e = g * 23 + C.beat * 0.6,
            m = smooth(g * 0.35, 0.65 + g * 0.35, k);
          if (!to)
            return [p[0] + Math.sin(e) * loose * 1.5, p[1] + Math.cos(e * 1.3) * loose * 1.1 + loose * 0.8];
          return [
            mix(p[0], to[i][0], m) + Math.sin(e) * loose * 1.5 + Math.cos(e * 0.37) * loose * 0.8,
            mix(p[1], to[i][1], m) + Math.cos(e * 1.3) * loose * 1.1 + loose * 0.8,
          ];
        });
      C.morph = { p: P, word: 1 };
    }
    TILE.forEach((t, i) => {
      const s = t.late
        ? 5.6 + (i - FIRST) * (1.8 / Math.max(1, TILE.length - FIRST))
        : 3.5 + i * (0.48 / FIRST);
      if (!C.block && hit(s)) {
        t.k = 1;
        t.shake = 1;
        for (let j = 0; j < 8; j++) {
          const p = j >> 1;
          t.o[j * 4 + 1] = t.late ? -3.2 - p : -2.2 - p * 0.8;
          t.o[j * 4] = (rand() - 0.5) * 2;
          t.v[j * 4] = t.v[j * 4 + 1] = 0;
        }
        t.soft = t.late ? 0.5 : 1;
        t.awake = true;
        snd?.tick();
      }
    });
    if (hit(4.1)) {
      C.morph = null;
      C.gone = 1;
    }
    if (hit(C.block ? 4.45 : 7.8)) {
      C.gone = 0;
      C.noBomb = false;
      C.pose = null;
      C.C.x = M.x + (tall ? -4.6 : 1.4);
      C.C.y = T.deck;
      const B = C.bomb;
      for (let j = 0; j < 8; j++) {
        const p = j >> 1,
          e = p * 2.1 + 1;
        B.o[j * 4] = Math.cos(e) * (4 + p);
        B.o[j * 4 + 1] = Math.sin(e) * (4 + p);
        B.v[j * 4] = B.v[j * 4 + 1] = 0;
      }
      B.awake = true;
      bang.t = -1;
      bang.n++;
      bang.wait = 0;
      C.busy = false;
      C.redraw = true;
    }
  }
  C.redraw = true;
}

// --- the pointer
const under = (x, y) => {
  const m = eye.line,
    nx = (x / W) * 2 - 1,
    ny = 1 - (y / H) * 2,
    a = m[0] - nx * m[3],
    b = m[4] - nx * m[7],
    c = nx * m[15] - m[12],
    d = m[1] - ny * m[3],
    e = m[5] - ny * m[7],
    f = ny * m[15] - m[13],
    D = a * e - b * d;
  return [(c * e - b * f) / D, (a * f - c * d) / D];
};
if (!still && !band) {
  cv.addEventListener('click', (e) => {
    if (!eye.line) return;
    idle = 0;
    slap(e.clientX, e.clientY, 26);
    snd?.thud(0.4);
    const p = under(e.clientX, e.clientY);
    if (Math.abs(u - 2) < 0.2 && Math.hypot(p[0] - T.mark.x, p[1] - T.mark.y) < T.mark.R * 1.2) boom();
    for (const b of T.birds) if (!b.fly && Math.hypot(b.x - p[0], b.y - p[1]) < 5) flush(b, p[0]);
    for (const o of near(p[0], p[1], 1.4))
      things.kick(o, (o.x - p[0]) * 5, (o.y - p[1]) * 4, (rand() - 0.5) * 1.6, rand);
  });
}
const catchButton = $('.catch');
let caught = false;
const releaseCat = () => {
  caught = false;
  if (still && catchButton) catchButton.textContent = 'Let the cat catch it';
};
catchButton?.addEventListener('click', () => {
  if (!still) return boom();
  if (!ready || Math.round(u) !== 2) return;
  caught = !caught;
  catchButton.textContent = caught ? 'Back to the roof' : 'Let the cat catch it';
  freeze(2);
  draw();
});
let effects,
  generation = 0,
  wanted = false;
document.addEventListener('visibilitychange', () => snd?.hide(document.hidden));
$('.sound')?.addEventListener('click', async (e) => {
  const b = e.currentTarget,
    now = ++generation;
  wanted = !wanted;
  b.textContent = wanted ? 'Sound off' : 'Sound on';
  b.setAttribute('aria-pressed', wanted);
  if (!wanted) {
    snd?.stop();
    snd = null;
    return;
  }
  try {
    const { sound } = await import('./press/sound.js');
    if (!wanted || now !== generation) return;
    snd = effects ??= sound();
    snd.start();
    if (document.hidden) snd.hide(true);
  } catch {
    if (now === generation) {
      wanted = false;
      b.textContent = 'Sound on';
      b.setAttribute('aria-pressed', 'false');
    }
  }
});

// --- one moment
addEventListener('focusin', (e) => {
  const i = stops.indexOf(e.target.closest?.('.stop'));
  if (band || i < 0 || (!tops[i + 1] && i < LAST)) return;
  if (Math.round(where()) !== i) scrollTo(0, i ? tops[i] + 2 : 0);
});
const measure = () => {
    const y = scrollY;
    tops = stops.map((s) => s.getBoundingClientRect().top + y);
  },
  where = () => {
    const y = scrollY;
    let i = 0;
    while (i < LAST && y >= tops[i + 1]) i++;
    return i >= LAST ? LAST : i + clamp((y - tops[i]) / (tops[i + 1] - tops[i] || 1));
  };
function heavens() {
  const i = clamp(Math.floor(u), 0, 3),
    k = smooth(0.1, 0.9, u - i);
  sun.dx = cam.P[0] + mix(SUN[i][0], SUN[i + 1][0], k);
  sun.dy = mix(SUN[i][1], SUN[i + 1][1], k);
  stars.dx = cam.P[0];
  stars.k = smooth(3.3, 3.9, u);
}
function tick(dt, blind, elapsed = dt) {
  t += dt;
  idle += dt;
  const to = pin ?? (band ? 0 : still ? Math.round(where()) : dwell(where(), 0.32)),
    du = to - u;
  if (!live || Math.abs(du) < 1e-4) u = to;
  else u += du * (1 - Math.exp(-11 * elapsed));
  if (Math.abs(du) > 0.002) dir = Math.sign(du);
  if (band) {
    margins(u);
    bandEye();
  } else eyeAt(u);
  heavens();
  if (!band) {
    const f = smooth(0.44, 0.25, Math.abs(u));
    if (f !== tick.f) {
      tick.f = f;
      bio.style.opacity = f;
    }
  }
  for (const [k, s] of sheet.entries()) {
    if (s.wait > 0) {
      s.wait -= dt;
      continue;
    }
    const was = s.x.x || s.y.x || s.a.x;
    spring(s.x, dt, HZ[k], DAMP[k]);
    spring(s.y, dt, HZ[k], DAMP[k]);
    spring(s.a, dt, HZ[k] * 0.9, DAMP[k]);
    if (was && !s.x.x && !s.y.x && !s.a.x) {
      snd?.click(k);
    }
  }
  for (const s of slaps) {
    s.t += dt;
    s.r = s.t * 620;
    s.k = s.t < 1.6 ? s.k0 * Math.exp(-s.t * 2.1) : 0;
  }
  chaseEye.u = u;
  if (dt > 0)
    chaseEye.v += (clamp((cam.A[0] - chaseEye.x) / dt, -130, 130) - chaseEye.v) * Math.min(1, dt * 9);
  if (Math.abs(chaseEye.v) < 0.01) chaseEye.v = 0;
  chaseEye.x = cam.A[0];
  chaseEye.y = cam.A[1];
  chaseEye.dir = dir;
  if (!band) catching(dt);
  flock(dt);
  for (const s of things.list)
    if (s && (s.kind === 'sign' || s.kind === 'sheet' || s.kind === 'awning')) {
      if (s.va || s.a) {
        s.va = (s.va || 0) + (-s.a * 30 - (s.va || 0) * 2.2) * dt;
        s.a = clamp(s.a + s.va * dt, -0.14, 0.14);
        if (Math.abs(s.a) + Math.abs(s.va) < 0.002) s.a = s.va = 0;
      }
    }
  chase.update(dt, chaseEye, hits);
  const loose = things.update(dt, chase.beat !== tick.beat, () => snd?.tap());
  tick.beat = chase.beat;
  const away = matrices(dt);
  const n = smooth(3.1, 3.8, u);
  press.dusk = band ? [0, 0, 0, 0] : [0, 0.22 * n, 0.62 * n, 0.58 * n];
  if (!band) {
    const at = String(Math.round(u));
    if (root.dataset.at !== at) root.dataset.at = at;
  }
  if (drawn < 9) {
    drawn += dt;
  }
  const busy =
    loose ||
    away ||
    chase.fresh ||
    drawn < 2.4 ||
    Math.abs(du) > 1e-5 ||
    slaps.some((s) => s.k > 0.05) ||
    sheet.some((s) => s.wait > 0 || s.x.x || s.y.x || s.a.x) ||
    T.birds.some((b) => b.fly);
  chase.fresh = false;
  calm = busy ? 0 : calm + 1;
  if (!blind && (calm < 4 || !live)) draw();
} // nothing moves: the last print stays up

function bandEye() {
  const n = T.letters.length,
    y = n ? 6.7 : 5,
    hi = (box[3] - box[1]) / H,
    wide = (box[2] - box[0]) / H;
  cam.P[0] = -1;
  cam.P[1] = y + 0.5;
  cam.P[2] = 34;
  cam.A[0] = 0;
  cam.A[1] = y;
  cam.A[2] = 0;
  cam.f =
    (2 * Math.atan(Math.max((n ? 5.9 : 4.6) / hi, (n ? n * 2.2 + 0.9 : 7) / wide) / 34) * 180) / Math.PI;
  cam.r = 0;
}
function draw() {
  if (!W || !H) return;
  sky(u, X[clamp(Math.round(u), 0, 4)]);
  page.drawn = drawn;
  page.tie = tall ? 70 : 120;
  if (!band) lay();
  if (chase.dirty) chase.draw();
  press.draw(things, eye, page);
}
function fit() {
  const w = cv.clientWidth,
    h = cv.clientHeight;
  if (!w || !h) return;
  W = w;
  H = h;
  press.size(W, H, Math.min(devicePixelRatio || 1, phone ? 2.5 : 2));
  calm = 0;
  if (!band) measure();
}

// stills: let the chase run for a moment in the dark, then hold it
const HOLD = [5.55, tall ? 1.05 : 1.2, 5, tall ? 1.05 : 1.15, 6];
function freeze(i) {
  chase.spots = [];
  chase.start(i);
  chaseEye.u = i;
  T.birds.forEach((b) => {
    b.fly = 0;
    b.dx = b.dy = b.a = 0;
    b.o.fill(0);
  });
  // The train stands still in this print. Put the cat and ink stamp in
  // their final positions instead of waiting for six seconds of springs.
  chase.pose = null;
  chase.redraw = true;
  chase.after = null;
  if (i === 2) {
    const m = T.mark;
    for (const tile of TILE) {
      tile.k = !chase.block && (caught || !tile.late) ? 1 : 0;
      tile.o.fill(0);
      tile.v.fill(0);
      tile.awake = true;
    }
    for (let j = 0; j < 7; j++) {
      const e = j * 1.1,
        d = m.R * (1 + 0.16 * j);
      const y = Math.sin(e) * d;
      if (tall && y > m.R * 0.86) continue;
      chase.spot(m.x + Math.cos(e) * d, m.y + y, 0.16, 1, tall ? 0.27 : 0.5, false);
    }
    chase.pose = (c) => {
      c.sit = 1;
      c.face = 1;
      c.moving = false;
      c.roll = c.squash = 0;
      c.grow = 1;
      c.C.x = m.x + (caught ? -m.R * 0.38 : tall ? -4.6 : 1.4);
      c.C.y = caught ? m.y + m.R * 0.43 : T.deck + (tall && TILE[1]?.k ? TILE[1].h : 0);
      c.C.z = caught ? 1.1 : 0.1;
    };
    chase.cat.snap = chase.bomb.snap = true;
    tick(0.033, true);
  } else {
    const n = Math.round(HOLD[i] / 0.033) + 30;
    for (let k = 0; k < n; k++) tick(0.033, true);
  }
  for (const s of plate) {
    s.o.fill(0);
    s.v.fill(0);
  }
  matrices(0);
}

// --- start
await prepared(press.gl);
fit();
addEventListener('resize', () => {
  fit();
  if (ready && (still || pinned)) {
    if (!band) eyeAt(u);
    else bandEye();
    matrices(0);
    draw();
  }
});
document.fonts?.ready.then(() => {
  if (!band) {
    measure();
    for (const pin of Object.values(pins)) pin.w = 0;
    if (ready && (still || pinned)) lay();
  }
});
heaven();
press.load(T.pen, {}, T.cuts);
// The stationary town lives on the GPU now. Keep its stops and physics
// but release the individual vertices, indices and cut lists on the CPU.
T.pen = T.cuts = null;
eyeAt(u);
if (band) bandEye();
{
  const n = [...cam.P, ...cam.A, cam.f, cam.r];
  for (let i = 0; i < 8; i++) was[i] = n[i];
}
chase.start(band ? 0 : clamp(Math.round(u), 0, 4));
let frame = 0;
function wake() {
  if (document.hidden || !W || (band && scrollY > H + 40)) {
    cancelAnimationFrame(frame);
    frame = 0;
  } else if (live && !frame) {
    last = performance.now();
    frame = requestAnimationFrame(loop);
  }
}
let last = performance.now(),
  slow = 0;
function loop(now) {
  const raw = Math.max(0, now - last) / 1000;
  last = now;
  frame = 0;
  if (document.hidden || !W || (band && scrollY > H + 40)) return;
  frame = requestAnimationFrame(loop);
  // before the picture: a new size empties the canvas
  if (raw < 1) {
    slow = raw > 1 / 34 ? slow + raw : Math.max(0, slow - raw * 0.5);
    if (slow > 1.3 && press.scale > 0.5) {
      slow = -0.6;
      press.scale = Math.max(0.5, press.scale * 0.84);
      if (press.scale < 0.75) press.samples = Math.min(press.samples, 2);
      press.size(W, H, Math.min(devicePixelRatio || 1, phone ? 2.5 : 2));
    }
  }
  tick(Math.min(0.1, raw), false, raw);
}
let roof;
function change(app) {
  // A switch is allowed at every point in the chase, even mid-catch.
  const chosen = app && !spelling(app).before ? block(app) : null;
  Object.assign(bang, { t: -1, wait: 0, n: 0, from: null });
  Object.assign(chase, {
    block: chosen,
    pose: null,
    morph: null,
    noBomb: false,
    gone: 0,
    fizz: false,
    busy: false,
    redraw: true,
  });
  releaseCat();
  chase.bits.length = 0;
  chase.spots.length = 0;
  // Even halfway through a catch, the new impression starts in register.
  for (const actor of [chase.bomb, chase.cat, T.train]) {
    actor.snap = true;
  }
  if (Math.abs(u - 2) < 0.2) {
    chase.C.x = T.mark.x + (tall ? -4.6 : 1.4);
    chase.C.y = T.deck + (!chosen && tall && TILE[1] ? TILE[1].h : 0);
    chase.C.z = 0.1;
    chase.grow = 1;
    chase.squash = chase.roll = 0;
  }
  for (const tile of TILE) {
    tile.k = !chosen && !tile.late ? 1 : 0;
    tile.o.fill(0);
    tile.v.fill(0);
    tile.shake = 0;
    tile.cap = 2.6;
  }
  if (chosen || roof) roof = press.load(chosen ? chosen.roof(T, tall) : new Pen(1), roof);
  if (!ready) return;
  if (still || pinned) {
    if (still) freeze(Math.round(u));
    else tick(0.016, true);
    draw();
  } else calm = 0;
}
if (!band) {
  if (apps.app) change(apps.app);
  apps.onFrame(({ app }) => change(app));
}
const arrive = () => {
  drawn = 0;
  sheet.forEach((s, k) => {
    s.wait = 0.08 + 0.09 * k;
    s.x.x = [-1.1, 1.1, -0.1, 0.2][k] * W;
    s.y.x = [0.1, -0.08, -1.1, 1.1][k] * H;
    s.a.x = [0.07, -0.09, 0.05, -0.05][k];
  });
};
const run = (n) => {
  for (let i = 0; i < n; i++) tick(0.05, true);
  tick(0.016);
};
root.classList.add('lit');
if (still) root.classList.add('still');
if (!band) {
  measure();
  if (pinned && pin > 0) scrollTo({ top: tops[Math.round(pin)], behavior: 'instant' });
}
requestAnimationFrame(() => {
  fit();
});
if (still) {
  let at = -1;
  const show = () => {
    const i = band ? 0 : pin != null ? clamp(Math.round(pin), 0, LAST) : Math.round(where());
    if (i === at) return;
    at = i;
    u = i;
    freeze(i);
    draw();
  };
  show();
  let scheduled = false;
  addEventListener(
    'scroll',
    () => {
      if (scheduled || document.hidden) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        show();
      });
    },
    { passive: true },
  );
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) show();
  });
  document.title += ' ready';
} else if (pinned) {
  run(+(q.get('warm') || 40));
  document.title += ' ready';
} else {
  arrive();
  document.addEventListener('visibilitychange', wake);
  if (band) addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake);
  wake();
}
ready = true;
window.photograph = (at, warm = 20) => {
  pin = u = at;
  eyeAt(u);
  const n = [...cam.P, ...cam.A, cam.f, cam.r];
  for (let i = 0; i < 8; i++) was[i] = n[i];
  for (const s of plate) {
    s.o.fill(0);
    s.v.fill(0);
  }
  if (still) {
    freeze(Math.round(at));
    draw();
  } else run(warm);
  return [press.tris, press.calls];
};
window.world = {
  bang,
  pins,
  run,
  tick,
  arrive,
  glide(a, b, n) {
    for (let i = 0; i <= n; i++) {
      pin = mix(a, b, i / n);
      tick(0.05, true);
    }
    tick(0.016);
  },
  now: () => ({ u, t, scale: press.scale, idle }),
  press,
  things,
  town: T,
  chase,
  boom,
  slap,
  jolt,
  sheet,
  cam,
  get u() {
    return u;
  },
};
