// A note you hold. The page scrolls as usual; each stop turns the same sheet to another of its sides, and every side is cut in lines as you look.
import words from './words.js';
import {
  open,
  gl,
  soft,
  Mesh,
  Target,
  M4,
  TAU,
  clamp,
  mix,
  smooth,
  cover,
  raw,
  picture,
} from './banknote/gl.js';
import * as cut from './banknote/cut.js';
import * as burin from './banknote/burin.js';
import * as sheet from './banknote/sheet.js';
import * as P from './banknote/plates.js';
import * as sides from './banknote/scenes.js';
import { setting, ink } from './banknote/type.js';
import { sounds } from './banknote/sound.js';

const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still'),
  pinned = q.has('u'),
  any = Math.random,
  PI = Math.PI,
  lin = P.lin;
const canvas = $('.world');
open(canvas);
canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
canvas.addEventListener('webglcontextrestored', () => location.reload());
const prints = $$('.print'),
  stops = $$('.stop'),
  small = JSON.parse($('#small-print').textContent),
  say = sounds(),
  touch = matchMedia('(hover: none)').matches;

/* ---- six sides. The inks: black, two colours (the first can change down the sheet), and three for the lace, side by side ---- */
const SIDES = [
  {
    make: sides.Front,
    plan: P.front,
    k: ['#0d2a24', '#b8391d', '#0d5a4a'],
    iris: ['#14806a', '#c48a18', '#c4381f'],
    dir: [0.8, 0.12],
    field: 0.66,
  },
  {
    make: sides.Studio,
    plan: P.studio,
    k: ['#10172c', '#ff5a1f', '#1c7cc4'],
    k1b: '#eda90e',
    iris: ['#2f94c9', '#e0a41c', '#e8531d'],
    dir: [0.1, 0.95],
    field: 0.62,
  },
  {
    make: sides.Light,
    plan: P.light,
    k: ['#2a1c16', '#b4570f', '#6b5a2c'],
    iris: ['#5e7f8c', '#a68a3c', '#8c5a3c'],
    dir: [0.5, 0.6],
    field: 0.5,
  },
  {
    make: sides.Dark,
    plan: P.dark,
    k: ['#d8dcc4', '#ecd2c2', '#cfdce2'],
    iris: ['#3d5f80', '#5d7f8a', '#7a6f58'],
    dir: [0.6, 0.4],
    field: 0.6,
  },
  {
    make: sides.Tiny,
    plan: P.tiny,
    k: ['#1c2415', '#8a5a12', '#3b6b2a'],
    iris: ['#2c7a3c', '#7d8a1c', '#a8641c'],
    dir: [0.7, 0.5],
    field: 0.6,
  },
  {
    make: sides.Last,
    plan: P.last,
    k: ['#2a1118', '#c0651a', '#7a1f3a'],
    iris: ['#9c2438', '#c4701c', '#2f7f78'],
    dir: [0.7, -0.4],
    field: 0.6,
  },
];
const cx = {
    cut: burin.make(),
    ...sheet.make(),
    nz: cut.cotton(),
    hair: cut.hairs(),
    tiles: cut.tiles(),
    name: null,
    far: 2000,
  },
  creased = cut.crumple(),
  buckle = raw(creased.data, creased.N, creased.N),
  moth = cut.moth(),
  blank = raw(new Uint8Array(4), 1, 1);
const paper = new Mesh(sheet.grid(200, 128)),
  SH = new Target({ mip: true }),
  U = new Target({ mip: true }),
  I = new Target({ ms: 4, mip: true, depth: true }),
  LU = new Target(),
  LI = new Target({ ms: 4, depth: true });
let W = 0,
  H = 0,
  D = 0,
  NW = 0,
  NH = 0,
  tiny = false,
  pr = 1,
  scale = soft && !still && !pinned ? 0.6 : 1,
  t = 0,
  ready = false,
  seed = 11 + ((still || pinned ? 0 : (Date.now() / 6e4) | 0) % 97),
  stale = -1,
  uNow = 0,
  uAim = 0,
  shown = -1,
  act = null,
  worn = 0,
  spills = [],
  creases = [],
  sweep = null,
  textOf = -1,
  textTex = null,
  lensTex = null;
const hand = { x: null, y: null, down: 0, on: false, moved: 0 },
  tilt = [0, 0],
  lamp = [-0.3, 0.5],
  lens = { x: 0, y: 0, R: 100, seen: 0, zoom: 6, big: 0 },
  mode = { back: 0, uv: 0 },
  pose = { m: M4.one(), lift: 0, bend: [0, 0] };
const text = document.createElement('canvas'),
  under = document.createElement('canvas');

function layout() {
  const w = root.clientWidth,
    h = innerHeight;
  if (w < 40 || h < 40) return false;
  W = w;
  H = h;
  tiny = w < h * 0.95;
  D = 1.75 * Math.max(W, H);
  NW = Math.round(tiny ? w - 12 : w - Math.max(28, w * 0.022));
  NH = Math.round(tiny ? h - 20 : h - 30);
  root.style.setProperty('--nw', NW + 'px');
  root.style.setProperty('--nh', NH + 'px');
  cx.far = Math.hypot(NW, NH);
  const big = Math.min(h / 860, w / 1400),
    z = tiny
      ? w > 600
        ? clamp(h / 800, 1, 1.35)
        : clamp(h / 760, 0.82, 1)
      : big > 1.12
        ? Math.min(1.7, big / 1.1)
        : clamp(h / 660, 0.8, 1);
  root.style.fontSize = z === 1 ? '' : z * 100 + '%';
  plans();
  textOf = -1;
  settings.length = 0;
  size();
  return true;
}
const lay = (s, n) => {
  const a = tiny ? Math.min(NW, NH * (NW < 560 ? 0.47 : 0.53)) : NW,
    p = s.plan(a, NH, tiny, n);
  if (a < NW) {
    p.quiet.forEach((q) => (q[2] *= NW / a));
    if (p.thread) p.thread -= (NW - a) / 2;
  }
  return p;
}; // on a tablet the picture keeps a phone's proportions
function plans() {
  SIDES.forEach((s, i) => {
    s.p = lay(s, seed + i * 31);
    s.p.sets ||= [s.p.lace, ...[1, 2, 3].map((n) => lay(s, seed + i * 31 + n * 101).lace)];
    s.live = null;
  });
  const f = SIDES[0].p;
  cx.name = cut.title(f.lines, f.width, f.cap, f.lead, 40, tiny ? 2.4 : 1.6, cx.name?.tex);
  stale = -1;
}
const live = (i) => {
  const s = SIDES[i];
  if (!s.live) {
    s.live = new s.make(cx, s.p, say, NW, NH, tiny);
    s.live.set ??= 0;
    s.live.step(t, 0, {});
  }
  return s.live;
};
function size() {
  pr = Math.min(devicePixelRatio || 1, 2) * scale;
  canvas.width = Math.round(W * pr);
  canvas.height = Math.round(H * pr);
  const k = pr * 1.18;
  U.size(NW * k, NH * k);
  I.size(NW * k, NH * k);
  stale = -1;
}

/* ---- printing ---- */
const L3 = () => {
    const x = lamp[0] * 1.5,
      y = lamp[1] * 1.3,
      z = 0.82,
      l = Math.hypot(x, y, z);
    return [x / l, y / l, z / l];
  },
  S = () => (tiny ? 3.5 : 4.3);
const common = (px) => ({
  uNz: cx.nz,
  uPx: px,
  uS: S(),
  uL: L3(),
  uT: t,
  uLean: [tilt[0] * 0.9, tilt[1] * 0.9],
});
const two = (a, b) => {
  const o = new Float32Array(a.length * 2);
  o.set(a);
  o.set(b, a.length);
  return o;
};
function ground(target, R, px, i) {
  const s = SIDES[i],
    p = s.p,
    v = live(i),
    A = P.bands(p.sets[v.set % p.sets.length]),
    sh = v.shock,
    B = sh ? P.bands(p.sets[sh.next % p.sets.length]) : A,
    Q = new Float32Array(16);
  p.quiet.forEach((r, j) => Q.set(r, j * 4));
  target.begin(1, 1, 1, 1);
  gl.disable(gl.DEPTH_TEST);
  cx.cut.ground.use(common(px), {
    uR: R,
    uHalf: [NW / 2, NH / 2],
    uFrame: [tiny ? 9 : 13, tiny ? 20 : 30, 0, 0],
    uShock: sh ? [sh.x, sh.y, sh.r, (sh.amp || 46) * Math.max(0.25, 1 - sh.r / cx.far)] : [0, 0, 0, 0],
    uA: two(A.A, B.A),
    uB: two(A.B, B.B),
    uC: two(A.C, B.C),
    uQ: Q,
    uI0: lin(s.iris[(v.swap || 0) % 3]),
    uI1: lin(s.iris[(1 + (v.swap || 0)) % 3]),
    uI2: lin(s.iris[(2 + (v.swap || 0)) % 3]),
    uI3: lin(s.k[0]),
    uField: s.field,
    uWave: v.wave || 0,
    uIris: [s.dir[0] / NW, s.dir[1] / NH],
    uPrint: cx.print.tex,
    uRows: cx.print.n,
    uType: cx.name.tex,
    uGhost: [0, 0, 1, 0],
  });
  cover();
  target.end();
}
function engrave(target, R, px, i) {
  target.begin();
  live(i).draw(R, common(px));
  gl.disable(gl.DEPTH_TEST);
  target.end();
}
const inks = (i) => {
  const s = SIDES[i],
    p = s.p;
  return {
    uK0: lin(s.k[0]),
    uK1: lin(s.live?.swap % 3 ? s.k[2] : s.k[1]),
    uK1b: lin(s.k1b || s.k[1]),
    uSplit: p.split || [-9e3, -8e3],
    uK2: lin(s.k[2]),
    uOvi: i ? 0 : 1,
  };
};

/* ---- the words, when they have to be ink ---- */
const settings = [],
  lines = (i) => (settings[i] ||= setting(prints[i]));
function inkText(i) {
  if (textOf === i) return;
  textOf = i;
  const k = Math.min(2, Math.max(1.3, pr * 1.3));
  text.width = NW * k;
  text.height = NH * k;
  ink(text, lines(i), 0, 0, k);
  textTex = picture(text, { old: textTex });
}

/* ---- what can be done to it ---- */
const flat = () => new Float32Array(32),
  NOLINE = new Float32Array(40),
  FO = { F: flat(), K: flat(), ball: 0 };
function crease() {
  // a dart: two corners in, two edges in, wings, and the spine
  const long = NW >= NH,
    L = (long ? NW : NH) / 2,
    e = long ? [1, 0] : [0, 1],
    f = long ? [0, 1] : [-1, 0],
    s = Math.SQRT1_2,
    c2 = Math.cos(PI / 8),
    s2 = Math.sin(PI / 8),
    w = (long ? NH : NW) * 0.075,
    F = [],
    N = [e[0] * L * 0.985, e[1] * L * 0.985];
  for (const q of [1, -1]) F.push([...N, (e[0] + q * f[0]) * s, (e[1] + q * f[1]) * s]);
  for (const q of [1, -1]) F.push([...N, e[0] * s2 + q * f[0] * c2, e[1] * s2 + q * f[1] * c2]);
  for (const q of [1, -1]) F.push([f[0] * w * q, f[1] * w * q, f[0] * q, f[1] * q]);
  for (const q of [1, -1]) F.push([0, 0, f[0] * q, f[1] * q]);
  const c6 = Math.cos(PI * 0.375),
    s6 = Math.sin(PI * 0.375),
    lines = [
      ...F.slice(0, 7),
      ...[1, -1].map((q) => [...N, e[0] * s6 + q * f[0] * c6, e[1] * s6 + q * f[1] * c6]),
    ];
  return { F, long, lines };
}
const DO = {
  turn() {
    const n = (Math.round(uAim) + 1) % stops.length;
    scrollTo({ top: n * H, behavior: still ? 'instant' : 'smooth' });
  },
  fold() {
    if (act) return;
    const c = crease();
    act = { name: 'fold', t: 0, ...c };
    c.F.forEach((f, i) => FO.F.set(f, i * 4));
    if (still) {
      creases = c.lines;
      act = null;
      return again();
    }
    inkText(shown);
    say.paper(0.7);
  },
  crumple() {
    if (act) return;
    if (still) {
      worn = 1;
      return again();
    }
    act = { name: 'crumple', t: 0 };
    inkText(shown);
    say.paper(1);
  },
  spill(x, y) {
    const R = (tiny ? 74 : 118) * (0.8 + any() * 0.5),
      px = x ?? (any() - 0.5) * NW * 0.7,
      py = y ?? (any() - 0.5) * NH * 0.6;
    for (const [a, b, r] of [
      [0, 0, 1],
      [1.5 + any() * 0.4, any() - 0.5, 0.18 + any() * 0.1],
      [-0.6 - any(), 1.1, 0.1 + any() * 0.12],
    ])
      spills.push({ x: px + a * R, y: py + b * R, R: R * r, s: any(), t: still ? 9 : 0 });
    while (spills.length > 6) spills.shift();
    say.drip();
    again();
    keep();
  },
  print() {
    const l = live(5);
    l.run = 3.4;
    seed = seed + 7;
    say.press();
    if (still) {
      worn = 0;
      spills = [];
      creases = [];
      plans();
      return again();
    }
    if (sweep) return;
    sweep = { t: 0 };
    keep(true);
  },
  bomb() {
    const s = live(1);
    if (s.light(still)) again();
  },
  sound() {
    const on = say.toggle();
    $('[data-do="sound"]').setAttribute('aria-pressed', on);
  },
  async tilt() {
    const b = $('[data-do="tilt"]');
    if (DO.tilting) {
      DO.tilting = false;
      hand.x = hand.y = null;
      b.setAttribute('aria-pressed', false);
      return;
    }
    try {
      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        DeviceOrientationEvent.requestPermission &&
        (await DeviceOrientationEvent.requestPermission()) !== 'granted'
      )
        return;
    } catch {
      return;
    }
    DO.tilting = true;
    b.setAttribute('aria-pressed', true);
    let base = null;
    addEventListener('deviceorientation', (e) => {
      if (!DO.tilting || e.beta == null) return;
      base ||= [e.gamma, e.beta];
      hand.x = W / 2 + (clamp((e.gamma - base[0]) / 26, -1, 1) * W) / 2;
      hand.y = H / 2 + (clamp((e.beta - base[1]) / 26, -1, 1) * H) / 2;
    });
  },
};
const store = 'banknote-worn',
  keep = (clear) => {
    if (pinned || still) return;
    try {
      clear
        ? localStorage.removeItem(store)
        : localStorage.setItem(
            store,
            JSON.stringify({
              w: +worn.toFixed(2),
              c: creases.length > 0,
              s: spills.map((s) => [s.x / NW, s.y / NH, s.R, s.s].map((v) => +v.toFixed(3))),
            }),
          );
    } catch {
      /* private window */
    }
  };
function recall() {
  try {
    const k = JSON.parse(localStorage.getItem(store));
    if (!k) return;
    worn = clamp(+k.w || 0);
    if (k.c) creases = crease().lines;
    spills = (k.s || []).slice(0, 6).map(([x, y, R, s]) => ({ x: x * NW, y: y * NH, R, s, t: 9 }));
  } catch {
    /* nothing kept */
  }
}

const HAND = { x: 0, y: 0 }; // where the pointer is on the sheet
function toNote(x, y) {
  const m = pose.m,
    X = x - W / 2,
    Y = H / 2 - y,
    a = m[0] + (X / D) * m[2],
    b = m[4] + (X / D) * m[6],
    c = m[1] + (Y / D) * m[2],
    d = m[5] + (Y / D) * m[6],
    ex = X - m[12] - (X / D) * m[14],
    ey = Y - m[13] - (Y / D) * m[14],
    k = a * d - b * c || 1;
  return [(ex * d - b * ey) / k, (a * ey - ex * c) / k];
}

/* ---- every frame ---- */
function flight(s) {
  const x = Math.sin(s * TAU) * W * 0.3,
    y = Math.sin(s * TAU * 2) * H * 0.23,
    z = Math.sin(s * PI) * 160;
  return [x, y, z];
}
function acting(dt) {
  FO.K.fill(0);
  FO.ball = 0;
  let m = null;
  if (!act) return m;
  const a = act;
  a.t += dt;
  const T = a.t;
  root.classList.add('loose');
  if (a.name === 'fold') {
    const out = 8.1,
      r = T > out ? Math.max(0, 1.75 - (T - out) * 1.15) : Math.min(T, 1.75),
      k = [
        smooth(0, 0.5, r),
        smooth(0.22, 0.72, r),
        smooth(0.6, 1.05, r),
        smooth(0.78, 1.2, r),
        smooth(1.15, 1.7, r),
      ],
      set = (i, v, z) => {
        FO.K[i * 4] = v || 0;
        FO.K[i * 4 + 1] = z * smooth(0, 0.3, v);
      };
    set(0, k[0] * PI * 0.994, 1);
    set(1, k[1] * PI * 0.994, 1.6);
    set(2, k[2] * PI * 0.99, 2.4);
    set(3, k[3] * PI * 0.99, 3);
    set(4, -k[4] * 1.36, 0);
    set(5, -k[4] * 1.36, 0);
    set(6, k[4] * 1.3, 0);
    set(7, k[4] * 1.3, 0);
    const n = Math.floor(r * 2.4);
    if (n !== a.n) {
      a.n = n;
      say.paper(0.35);
    }
    const f = clamp((T - 1.65) / 6.4),
      out1 = smooth(0, 0.1, f) * (1 - smooth(0.9, 1, f));
    if (f > 0 && f < 1) {
      const e = f,
        p = flight(e),
        p2 = flight(e + 0.004);
      let head = Math.atan2(p2[1] - p[1], p2[0] - p[0]);
      a.turn ??= 0;
      const last = a.head ?? head;
      a.head = last + Math.atan2(Math.sin(head - last), Math.cos(head - last));
      const w = (a.head - last) / Math.max(dt, 0.001);
      a.bank = mix(a.bank || 0, clamp(w * 0.5, -1, 1), 1 - Math.exp(-dt * 4));
      if (Math.floor(e * 5) !== a.wh) {
        a.wh = Math.floor(e * 5);
        say.air();
      }
      const base = a.long ? 0 : PI / 2,
        full = f > 0.5 ? Math.round(a.head / TAU) * TAU + (a.long ? 0 : 0) : 0,
        h = mix(f > 0.5 ? full + base : base, a.head, smooth(0, 0.12, f) * (1 - smooth(0.86, 1, f))) - base,
        axis = a.long ? M4.rx(a.bank * 0.55 * out1) : M4.ry(-a.bank * 0.55 * out1);
      m = M4.all(
        M4.move(p[0] * out1, p[1] * out1, p[2] * out1 + 40),
        M4.rx(-0.55 * out1),
        M4.rz(h),
        axis,
        M4.size(mix(1, tiny ? 0.52 : 0.42, out1)),
      );
    }
    if (T > out + 1.75 / 1.15 + 0.05) {
      act = null;
      creases = a.lines;
      keep();
    }
  } else {
    const c = T < 1.05 ? smooth(0, 1.05, T) : T < 2.5 ? 1 : 1 - smooth(2.5, 4, T);
    FO.ball = clamp(c * (T < 1.05 ? 1 + 0.05 * Math.sin(T * 40) * (1 - c) : 1));
    const j = clamp((T - 0.8) / 2),
      up = 4 * j * (1 - j),
      n = Math.floor(T * 9);
    if (n !== a.n && (T < 1.2 || (T > 2.5 && T < 3.7))) {
      a.n = n;
      say.paper(0.5 + any() * 0.5);
    }
    if (T > 0.5) worn = Math.max(worn, clamp(T - 0.5));
    m = M4.all(
      M4.move(Math.sin(j * PI * 2) * W * 0.06, up * H * 0.16, up * D * 0.16),
      M4.rx(smooth(0.8, 2.8, T) * TAU),
      M4.ry(smooth(0.7, 2.9, T) * TAU),
    );
    if (T > 4.05) {
      act = null;
      keep();
    }
  }
  if (!act) root.classList.remove('loose');
  return m;
}
function tick(dt, real = dt) {
  t += dt;
  const n = stops.length - 1,
    i0 = Math.floor(uNow);
  uAim = pinned ? uAim : clamp(scrollY / H, 0, n);
  uNow = still || pinned ? uAim : mix(uNow, uAim, 1 - Math.exp(-real * 9));
  if (Math.abs(uNow - uAim) < 0.0008) uNow = uAim;
  if (still && !pinned) uNow = Math.round(uNow);
  const a = Math.min(n, Math.floor(uNow)),
    f = uNow - a,
    turn = smooth(0.06, 0.94, f) * PI,
    on = f < 0.5 ? a : a + 1,
    ang = f < 0.5 ? turn : turn - PI,
    flip = a % 2;
  if (on !== shown) {
    shown = on;
    if (act) inkText(on);
    if (Math.abs(ang) > 1) say.paper(0.5);
  }
  mode.back = 1 - smooth(0.12, 0.46, Math.abs(uNow - 2));
  mode.uv = 1 - smooth(0.1, 0.46, Math.abs(uNow - 3));
  lens.big = 1 - smooth(0.1, 0.5, Math.abs(uNow - 4));
  const free = hand.x == null,
    hx = free ? Math.sin(t * 0.31) * (on ? 0.24 : 0.42) : clamp((hand.x / W) * 2 - 1, -1, 1),
    hy = free ? Math.cos(t * 0.23) * (on ? 0.2 : 0.34) : clamp(1 - (hand.y / H) * 2, -1, 1),
    k = 1 - Math.exp(-real * 5),
    calm = still ? 0.4 : 1;
  tilt[0] = mix(tilt[0], hx * 0.13 * calm, k);
  tilt[1] = mix(tilt[1], hy * 0.1 * calm, k);
  lamp[0] = mix(lamp[0], -0.42 + hx * 0.75, k);
  lamp[1] = mix(lamp[1], 0.52 + hy * 0.5, k);
  const s = Math.sin(turn),
    jog = sweep && sweep.t < 1.6 ? Math.sin(t * 46) * 1.4 : 0;
  pose.bend = [flip ? 0 : s * 0.00042 * (f < 0.5 ? 1 : -1), flip ? s * 0.0006 * (f < 0.5 ? -1 : 1) : 0];
  const own = acting(Math.min(real, 0.1));
  let m = M4.all(
    M4.move(jog, mode.back * 4, -s * 60),
    M4.ry(tilt[0] + (flip ? 0 : ang)),
    M4.rx(-tilt[1] - (flip ? -ang : 0) - mode.back * 0.05),
  );
  pose.m = m;
  [HAND.x, HAND.y] =
    Math.abs(ang) < 1
      ? toNote(
          free ? W / 2 + Math.sin(t * 0.4) * W * 0.24 : hand.x,
          free ? H / 2 - Math.cos(t * 0.53) * H * 0.22 : hand.y,
        )
      : [0, 0];
  if (own) pose.m = M4.mul(m, own);
  pose.lift = 22 + s * 90 + mode.back * 60 + (own ? 60 : 0);
  pose.ang = ang;
  const v = live(on);
  if (sweep) {
    sweep.t += dt;
    if (sweep.t > 1 && !sweep.on) {
      sweep.on = true;
      const V = live(shown);
      V.shock = null;
      SIDES.forEach((q, i) => {
        const fresh = lay(q, seed + i * 31),
          fs = fresh.sets || [fresh.lace];
        q.p.sets = [q.p.sets[(q.live?.set || 0) % q.p.sets.length], ...fs];
        if (q.live) q.live.set = 0;
      });
      V.shock = { x: -6000, y: 0, r: 6000 - NW / 2, next: 1, v: NW / 1.5, amp: 30 };
    }
    if (sweep.on) {
      worn = Math.max(0, worn - dt / 1.2);
      spills.forEach((q) => (q.R *= Math.exp(-dt * 3.2)));
      if (sweep.t > 2.2) creases = [];
    }
    if (sweep.t > 3.4) {
      sweep = null;
      spills = [];
      worn = 0;
      creases = [];
      SIDES.forEach((q) => {
        if (q.live && !q.live.shock) q.live.set = 1;
      });
      keep(true);
    }
  }
  // now and then the lace on a side rearranges itself
  v.age = (v.age || 0) + dt;
  if (on !== 1 && !v.shock && !sweep && v.age > 24 && !still && !pinned) {
    v.age = 0;
    const at = on === 0 ? SIDES[0].p.octo.at : [0, 0];
    v.shock = { x: at[0], y: at[1], r: 10, next: (v.set + 1) % SIDES[on].p.sets.length, v: 210, amp: 24 };
  }
  if ((v.shock && on !== 1) || v.shock?.v) {
    const h = v.shock;
    h.r += dt * h.v;
    stale = -1;
    if (h.r > (h.x < -5000 ? 6000 + NW / 2 + 90 : cx.far)) {
      v.set = h.next;
      v.shock = null;
    }
  }
  if (v.fresh || v.wave) {
    stale = -1;
    v.fresh = false;
  }
  v.step(t, dt, {
    x: free && !mode.back ? null : HAND.x,
    y: free && !mode.back ? null : HAND.y,
    here: Math.abs(uNow - on) < 0.1 && !act,
    lit: mode.back,
  });
  for (const p of spills) p.t += dt;
  // the loupe
  const big = lens.big > 0.02,
    want = big ? 1 : hand.on ? 1 : 0;
  lens.seen = still && big ? 1 : clamp(lens.seen + (want ? real * 6 : -real * 7));
  if (big) {
    const R = tiny ? Math.min(H * 0.345, W * 0.7) : Math.min(NH * 0.475, NW * 0.36),
      away = 1 - lens.big;
    lens.R = R;
    lens.x = (free ? 0 : hx * 16) + away * W * 1.0;
    lens.y = (free ? 0 : hy * 12) - away * H * 0.9 + (tiny ? 14 : 0);
    lens.zoom = tiny ? 6 : 7;
    lens.calm = 1;
    lens.seen = 1;
  } else if (hand.on || lens.seen > 0) {
    lens.R = tiny ? Math.min(128, W * 0.33) : Math.min(170, W * 0.15);
    const lx = (hand.x ?? W / 2) - W / 2,
      ly = H / 2 - (hand.y ?? H / 2) + (hand.finger ? lens.R * 0.95 : 0),
      kk = lens.fresh ? 1 : 1 - Math.exp(-real * 16);
    lens.x = mix(lens.x, lx, kk);
    lens.y = mix(lens.y, ly, kk);
    lens.fresh = false;
    lens.zoom = tiny ? 4.4 : 5.4;
    lens.calm = 0;
  }
}

function draw() {
  const px = U.w / NW,
    whole = [0, 0, NW / 2, NH / 2],
    i = shown,
    s = SIDES[i],
    p = s.p;
  if (stale !== i) {
    ground(U, whole, px, i);
    stale = i;
  }
  if (Math.abs(Math.abs(pose.ang) - PI / 2) > 0.03 || act) engrave(I, whole, I.w / NW, i);
  const torch = [HAND.x, HAND.y, (tiny ? 0.42 : 0.24) * Math.max(W, H)],
    light = {
      uLamp: [lamp[0] * W * 0.75, lamp[1] * H * 0.8, D * 0.42],
      uLampC: [1.02, 0.965, 0.87],
      uTorch: torch,
      uBack: mode.back,
      uUV: mode.uv,
      uCo: cx.nz,
      uNote: [NW, NH],
      uView: [W, H],
      uD: D,
      uM: pose.m,
      uT: t,
      uUp: [0, 0],
    };
  const mark = (p.moth && live(2)) || null,
    spill = new Float32Array(24);
  spills
    .slice(-6)
    .forEach((b, j) => spill.set([b.x, b.y, b.R * (1 - Math.pow(1 - clamp(b.t / 1.7), 3)), b.s], j * 4));
  const cr = new Float32Array(40);
  creases.forEach((c, j) => cr.set(c, j * 4));
  let zoom = null;
  const lensOn = lens.seen > 0.01 && !act;
  if (lensOn) {
    const c = lens.calm ? [lens.x * 0.5, lens.y * 0.5] : toNote(lens.x + W / 2, H / 2 - lens.y),
      span = lens.R / lens.zoom,
      n = Math.min(1500, Math.round(lens.R * 2 * pr)),
      R = [c[0], c[1], span, span];
    LU.size(n, n);
    LI.size(n, n);
    ground(LU, R, n / (2 * span), i);
    engrave(LI, R, n / (2 * span), i);
    let has = 0;
    if (!lens.calm) {
      const k = n / (2 * span);
      under.width = under.height = n;
      ink(under, lines(i), c[0] - span + NW / 2, NH / 2 - c[1] - span, k);
      lensTex = picture(under, { old: lensTex, mip: false });
      has = 1;
    }
    zoom = { uAt: c, uSpan: span, uHasX: has };
  }
  const bent = {
    uCr: buckle,
    uBall: FO.ball,
    uLimp: 0,
    uBend: [pose.bend[0], pose.bend[1], 11, t],
    uF: FO.F,
    uK: FO.K,
    uLine: act?.lines ? new Float32Array(act.lines.flat().concat([0, 0, 0, 0])) : NOLINE,
    uSnap: act?.lines ? Math.max(NW / 200, NH / 128) * 0.62 : 0,
  };
  SH.size(360, Math.round((360 * H) / W)).begin();
  gl.disable(gl.DEPTH_TEST);
  cx.shade.use(light, bent);
  paper.draw();
  SH.end();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  cx.face.use(light, inks(i), bent, {
    uU: U,
    uI: I,
    uHair: cx.hair,
    uFoil: p.strip?.[3] ? 1 - mode.back : 0,
    uStrip: p.strip || [0, 0, 0, 0],
    uWorn: worn,
    uCrease: cr,
    uCreaseN: creases.length,
    uSpill: spill,
    uDim: 1,
    uInkH: 1.1,
    uText: act ? 1 : 0,
    uMarkAt: [0, 0, 0, p.thread ?? -9999],
    uPrint: cx.print.tex,
    uRows: cx.print.n,
    uTx: act && textTex ? textTex : blank,
    uMark: moth,
    uMoth: mark ? mark.at : new Float32Array(28),
    uMothK: mark ? mark.k : new Float32Array(28),
    uHush: p.quiet[0] || [0, 0, -99, -99],
  });
  paper.draw();
  gl.depthFunc(gl.LEQUAL);
  cx.desk.use(light, { uShade: SH, uLift: pose.lift });
  cover();
  gl.depthFunc(gl.LESS);
  gl.disable(gl.DEPTH_TEST);
  if (zoom) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const e = lens.calm ? 1 : 0.8 + 0.2 * smooth(0, 1, lens.seen);
    cx.lens.use(light, inks(i), zoom, {
      uLU: LU,
      uLI: LI,
      uLX: zoom.uHasX ? lensTex : blank,
      uLens: [lens.x, lens.y, lens.R * e, 0],
      uInkH: 2.6,
      uCalm: lens.calm ? 1 : 0,
      uSeen: smooth(0, 1, lens.seen),
      uThread: p.thread ?? -9999,
      uPrint: cx.print.tex,
      uRows: cx.print.n,
      uMark: moth,
      uMoth: mark ? mark.at : NOLINE.subarray(0, 28),
      uMothK: mark ? mark.k : NOLINE.subarray(0, 28),
      uSpill: spill,
      uWorn: 0,
      uCr: buckle,
      uHair: cx.hair,
    });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND);
  }
  const f = (v) => +v.toFixed(5),
    css = `perspective(${D}px) matrix3d(${[...pose.m].map((v, j) => f((j % 4 === 1) !== (j >> 2 === 1) ? -v : v)).join()})`;
  prints.forEach((e, j) => {
    const on = j === i && !(j === 3 && mode.uv < 0.5) && !(j === 4 && lens.big < 0.3);
    e.classList.toggle('on', on);
    if (!on) return;
    if (j === 4) e.style.transform = `translate(-50%, -50%) translate(${f(lens.x)}px, ${f(-lens.y)}px)`;
    else e.style.transform = `translate(-50%, -50%) ${css}`;
    const hole = zoom && !lens.calm;
    if (hole || e.masked) {
      e.masked = hole;
      const c = zoom?.uAt || [0, 0];
      e.style.maskImage = e.style.webkitMaskImage = hole
        ? `radial-gradient(circle ${f(lens.R + 2)}px at ${f(c[0] + NW / 2)}px ${f(NH / 2 - c[1])}px, transparent 98%, #000)`
        : '';
    }
  });
}

/* ---- the hand ---- */
const over = (e) => e.target.closest?.('a, button, .copy, .desk'),
  at = (e) => {
    hand.x = e.clientX;
    hand.y = e.clientY;
  };
let press = 0;
addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType === 'mouse' || hand.on) at(e);
    if (press) hand.moved += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
  },
  { passive: true },
);
document.addEventListener('pointerleave', () => {
  if (!DO.tilting) hand.x = hand.y = null;
});
addEventListener('pointerdown', (e) => {
  if (e.button || over(e)) return;
  hand.moved = 0;
  hand.finger = e.pointerType !== 'mouse';
  hand.since = performance.now();
  const x = e.clientX,
    y = e.clientY;
  press = setTimeout(
    () => {
      hand.x = x;
      hand.y = y;
      if (!hand.finger && hand.moved > 0) {
        /* already following */
      }
      hand.on = true;
      lens.fresh = true;
      root.classList.add('pressing');
      say.tick(0.4);
    },
    hand.finger ? 320 : 130,
  );
});
const up = (e) => {
  clearTimeout(press);
  const quick = press && !hand.on;
  press = 0;
  if (hand.on && hand.finger && !DO.tilting) hand.gone = true;
  hand.on = false;
  root.classList.remove('pressing');
  if (quick && e.type === 'pointerup' && hand.moved < 14 && !over(e)) tap(e.clientX, e.clientY);
};
addEventListener('pointerup', up);
addEventListener('pointercancel', up);
addEventListener(
  'touchmove',
  (e) => {
    if (hand.on && e.cancelable) {
      e.preventDefault();
      const p = e.touches[0];
      hand.x = p.clientX;
      hand.y = p.clientY;
    }
  },
  { passive: false },
);
addEventListener('contextmenu', (e) => {
  if (hand.on) e.preventDefault();
});
function tap(x, y) {
  const [a, b] = toNote(x, y),
    v = live(shown);
  if (v.tap?.(a, b, still)) again();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-do]');
  if (b) DO[b.dataset.do]?.();
});
addEventListener('focusin', (e) => {
  const i = stops.findIndex((s) => s.contains(e.target));
  if (i >= 0 && !pinned && Math.round(uAim) !== i && e.target.matches(':focus-visible'))
    scrollTo({ top: i * H, behavior: 'instant' });
});
addEventListener('keydown', (e) => {
  if (e.target.closest?.('a, button, input') || e.metaKey || e.ctrlKey || e.altKey) return;
  const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key];
  if (d) {
    e.preventDefault();
    scrollTo({
      top: clamp(Math.round(uAim) + d, 0, stops.length - 1) * H,
      behavior: still ? 'instant' : 'smooth',
    });
  }
});

/* ---- running ---- */
let roomy = true,
  last = 0,
  asleep = true,
  slow = 0,
  quick = 0;
const loop = (now) => {
  if (document.hidden || !roomy) {
    asleep = true;
    return;
  }
  requestAnimationFrame(loop);
  const gap = Math.max(0, now - last);
  last = now;
  const dt = clamp(gap / 1000, 0.001, 0.05);
  if (gap < 1500 && ready) {
    if (gap > 36) {
      slow++;
      quick = 0;
    } else if (++quick > 90) slow = Math.max(0, slow - 1);
    if (slow > 24 && scale > 0.5) {
      scale *= 0.84;
      slow = 0;
      size();
    }
  }
  tick(dt, clamp(gap / 1000, 0.001, 0.25));
  draw();
  done();
};
function wake() {
  if (!cx.print) return;
  if (still) {
    tick(0.02);
    draw();
    return;
  }
  if (asleep && !pinned && roomy) {
    asleep = false;
    last = performance.now();
    requestAnimationFrame(loop);
  }
}
const again = () => {
  if (still && ready) {
    stale = -1;
    for (let i = 0; i < 3; i++) tick(0.02);
    draw();
  }
};
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) wake();
  else say.hush();
});
let was = 0;
addEventListener(
  'scroll',
  () => {
    if (still) {
      cancelAnimationFrame(was);
      was = requestAnimationFrame(wake);
    }
  },
  { passive: true },
);
addEventListener('resize', () => {
  if (!room() || !cx.print) return;
  if (root.clientWidth === W && tiny && Math.abs(innerHeight - H) < 130) return;
  const i = Math.round(uAim);
  if (layout()) {
    if (!pinned) scrollTo({ top: i * H, behavior: 'instant' });
    tick(0.016);
    draw();
  }
});
const done = () => {
  if (!ready) {
    ready = true;
    if (pinned) document.title += ' ready';
  }
};
window.world = {
  gl,
  hand,
  lens,
  DO,
  tap,
  live,
  SIDES,
  creases: () => creases,
  get act() {
    return act;
  },
  get shown() {
    return shown;
  },
  get u() {
    return uNow;
  },
  set u(v) {
    uAim = v;
  },
  run(n, dt = 0.034) {
    for (let i = 0; i < n; i++) tick(dt);
    draw();
  },
};
window.photograph = (v, warm = 40) => {
  uAim = uNow = v;
  window.world.run(warm);
  return '';
};
// a phone on its side is too short for the note, so it gets the plain page until it is turned back
function room() {
  const r = innerHeight >= 480 || innerWidth < innerHeight;
  if (r !== roomy) {
    roomy = r;
    root.classList.toggle('js', r);
    root.classList.toggle('lit', r);
    if (!r) root.style.fontSize = '';
    else {
      W = 0;
      setTimeout(wake);
    }
  }
  return r;
}
root.classList.add('lit');
if (!room())
  await new Promise((go) =>
    addEventListener('resize', function f() {
      if (roomy) {
        removeEventListener('resize', f);
        go();
      }
    }),
  );
await document.fonts?.ready;
const face = getComputedStyle(document.body).fontFamily;
cx.print = cut.print(
  [
    [words.name, ...small.posts].join('  ·  '),
    [words.name, ...small.talks].join('  ·  '),
    words.project || '',
  ],
  face,
);
layout();
if (!still && !pinned) recall();
if (pinned || still) root.classList.add('free');
uAim = uNow = pinned ? +q.get('u') : clamp(Math.round(scrollY / H), 0, stops.length - 1);
tick(0.016);
if (pinned) {
  photograph(uNow, +(q.get('warm') || 40));
  done();
} else if (still) {
  for (let i = 0; i < 40; i++) tick(0.03);
  draw();
  done();
} else {
  draw();
  wake();
}
setTimeout(() => {
  if (!still && !pinned) SIDES.forEach((_, i) => setTimeout(() => live(i), 200 * i));
}, 1500);
