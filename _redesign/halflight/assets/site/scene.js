/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The square and its day. Scrolling is what time does; your pointer is a mirror.
import { apps } from './apps.js';
import { rhythm } from './sound/page.js';
import { wares, word } from './wares.js';
import { prepared } from './linking.js';
import words, { before, after } from './speller.js';
import { M, add, sub, unit, dot, clamp, mix, smooth, len, lerp } from './gl.js';
import { Make } from './make.js';
import { Draw } from './draw.js';
import { setts, settMap } from './ground.js';
import { Leaves, leafShape, leafShade } from './tree.js';
import { square, sill, SILL } from './square.js';
import { FRAME } from './house.js';
import { Cast, letterAt } from './cast.js';
import { Print } from './print.js';
import { loaded } from './faces.js';
import { lane, hour, rim, leanN, leanE } from './light.js';
const t0 = performance.now(),
  root = document.documentElement,
  cv = document.querySelector('.world'),
  q = new URLSearchParams(location.search),
  pinned = q.has('u'),
  calm = matchMedia('(prefers-reduced-motion: reduce)'),
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  say = (s) => {
    const e = $('[data-say]');
    if (e) e.textContent = s;
  };
const draw = new Draw(cv, pinned || q.has('keep')),
  gl = draw.gl,
  info = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  ),
  rows = setts();
draw.heights(...settMap(rows));
let still = calm.matches || q.has('still');
calm.addEventListener('change', () => {
  still = calm.matches;
  if (cast) cast.still = still;
  if (still && W) {
    scale = 1;
    fit();
  }
  invalidate();
});
let W = 0,
  H = 0,
  tall = false,
  cast,
  o,
  jamb,
  attic,
  u = 0,
  cams,
  prints = [],
  scale = soft && !pinned && !still ? 0.5 : 1,
  seen = false,
  t = 0,
  open = 0,
  age = 0;
const st = {
  up: [0, 1, 0],
  px: 1,
  t: 0,
  clouds: [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  mir: [0, 0, 0, 0],
  mirS: [0.74, 0.46, 0, 0],
  mirTo: [0, 0, 0],
  mirFov: 0.3,
  mirTurn: 0.2,
  lampP: new Array(24).fill(0),
  lampD: new Array(24).fill(0),
  blast: [0, 0, 0, 0],
  shadeR: 21,
  shadeAt: [0, 2, 9],
  draw: 1,
  night: -9,
};

const breath = () => new Promise((r) => setTimeout(r));
let making = false;
async function build() {
  making = true;
  kind = shape();
  tall = !kind;
  const mk = new Make(5);
  mk.worn = (x, y) => draw.worn(x, y);
  const lv = [new Leaves(), new Leaves(), new Leaves(), new Leaves()],
    parts = words.name.toUpperCase().trim().split(/\s+/),
    lines = parts.length < 3 ? parts : [parts.slice(0, -1).join(' '), parts.at(-1)];
  await breath();
  o = square(mk, lv, { lines, tall, wide: kind === 2, rows, studio: words.studio });
  await breath();
  cast = new Cast(mk, draw, o, still);
  await breath();
  draw.letters(o.name.c);
  st.nameAt = [o.name.at[0], o.name.at[1], o.name.c.w, o.name.c.h];
  const a = new Make(9);
  a.bones = mk.bones;
  jamb = sill(a);
  draw.bone(0, M.one());
  draw.clear();
  draw.load(mk);
  wares(cast, draw);
  attic = draw.load(a, { casts: false, on: false });
  const shapes = [leafShape(), leafShape(1), leafShade(), leafShape(2)];
  for (const l of lv) if (l.a.length) draw.leaves(shapes, l, [0.33, 0.46, 0.16]);
  made = [mk.body.n, mk.lines.n, mk.dabs.n, lv.reduce((n, l) => n + l.a.length, 0), a.bones];
  making = false;
}
let made,
  kind = 2;
const shape = () => (innerWidth < innerHeight * 0.9 ? 0 : innerWidth < innerHeight * 1.58 ? 1 : 2);
const W_ = FRAME.west,
  E_ = FRAME.east,
  S_ = FRAME.stand,
  at = (m, x, y, z) => M.point(m, [x, y, z]).slice(0, 3);

/* where the camera stands, and what is printed where */
function stand() {
  const low = H < 520 && !tall,
    broad = tall && W / H > 0.6,
    asp = W / H,
    fov = tall ? 0.86 : 0.72,
    th = Math.tan(fov / 2),
    tw = th * asp,
    focal = H / 2 / th,
    D = (w, min) => Math.max(min, w / 2 / tw),
    h = o.name.half,
    top = o.name.at[1] + o.name.c.h,
    k = [],
    put = (el, i, s) => {
      const e = typeof el === 'string' ? $(el) : el;
      if (!e) return;
      s.roll = cast.sheets[i];
      const old = prints.find((p) => p.el === e);
      s.px = focal / s.d;
      old ? old.set(s) : prints.push(new Print(e, s));
    };
  // the name
  const d0 = Math.max(D(h * 2 + (tall ? 0.9 : 3.2), 9), ((top + 1.2) / 2 / th) * 1.04),
    y0 = tall ? 2.6 : 2.0;
  const lookY = tall ? mix(top, 0, 0.47) : 4.05;
  k[0] = [
    [0, y0, d0],
    [0, lookY, 0],
  ];
  {
    const d = tall ? 6.0 : 7.0,
      w = Math.min(tall ? 2 * tw * d * 0.92 : low ? 3.9 : 3.3, tall ? 4 : 2 * tw * d * 0.5),
      hh = broad ? 1.12 : tall ? 1.55 : low ? 1.4 : 1.22,
      x = tall ? -w / 2 : Math.max(-tw * d * 0.94, -4.4),
      z = d0 - d,
      yy = y0 + ((lookY - y0) * d) / d0 - th * d * (tall ? 0.93 : 0.9);
    put('[data-print=bio]', 0, {
      at: 0,
      m: M.all(M.at(x, Math.max(0.05, yy), z), M.ry(tall ? 0 : 0.14), M.rx(-0.12)),
      w,
      h: hh,
      d,
      mid: true,
    });
  }
  // the workshop
  {
    // Fit the full cart in a short portrait window, and keep one broad
    // sheet beneath the menu with room for the app and both sets of controls.
    const d = tall ? D(3.99, 9.7) : D(low ? 8 : 9.4, low ? 5.7 : 8.1),
      w = tall ? Math.min(4.6, 1.87 * tw * d) : 3.2,
      c = low ? 3.95 : 4.3,
      y = tall ? 3.21 : 0.95,
      focus = tall ? 3.27 : 2.42,
      top = 2 + d * Math.tan(Math.atan((focus - 2) / d) + Math.atan((H * 0.5 - 57) / focal)),
      hh = tall ? Math.min(4.47, top - y) : 3.64;
    k[1] = [at(W_, c, 2, d), at(W_, c, focus, 0)];
    put('[data-print=studio]', 1, {
      at: 1,
      pad: tall ? 0.032 : 0.042,
      m: M.mul(W_, M.at(tall ? c - w / 2 : 0.3, y, 0.045)),
      w,
      h: hh,
      d,
    });
  }
  // the day job: one bill, and one for every talk
  {
    const T = $$('[data-print=talk]'),
      n = Math.max(1, T.length),
      d = tall ? D(3.9, 7.4) : D(9.2, low ? 5.5 : 7.9),
      c = tall ? 2.9 : 4.45;
    k[2] = [at(E_, c, 1.9, d), at(E_, c, tall ? 3.15 : 2.64, 0)];
    if (tall) {
      const w = 3.45,
        g = 0.12,
        x = c - w / 2,
        hh = Math.min(1.0, 3.2 / n - g);
      put('[data-print=job]', 2, { at: 2, m: M.mul(E_, M.at(x, 1.5 + n * (hh + g), 0.045)), w, h: 1.75, d });
      T.forEach((e, i) =>
        put(e, 3 + i, {
          at: 2,
          m: M.mul(E_, M.at(x, 1.5 + (n - 1 - i) * (hh + g), 0.045)),
          w,
          h: hh,
          d,
          mid: true,
        }),
      );
    } else {
      const g = 0.16,
        w = Math.min(1.75, (5.55 - g * (n - 1)) / n);
      put('[data-print=job]', 2, { at: 2, m: M.mul(E_, M.at(0.35, 1.64, 0.045)), w: 2.75, h: 2.55, d });
      T.forEach((e, i) =>
        put(e, 3 + i, {
          at: 2,
          m: M.mul(E_, M.at(3.3 + i * (w + g), 1.66 + (i % 2 ? 0.1 : 0), 0.045)),
          w,
          h: 2.45,
          d,
        }),
      );
    }
    for (let i = 3 + n; i < 9; i++) draw.bone(cast.sheets[i], M.all(M.at(0, -50, 0), M.size(0.001)));
  }
  // the news stand
  {
    const d = tall ? D(3.22, 6.6) : D(low ? 5 : 6.4, low ? 4.7 : 6.3),
      c = tall ? 1.62 : low ? 2.2 : 2.5;
    k[3] = [at(S_, c, 1.75, d), at(S_, c, tall ? 2.35 : low ? 1.72 : 2.15, 0)];
    put('[data-print=writing]', 9, {
      at: 3,
      m: M.mul(S_, M.at(0.12, tall ? 0.14 : 0.46, tall ? 0.16 : 0.04)),
      w: 2.95,
      h: tall ? (broad ? 3.81 : 4.23) : low ? 2.62 : 2.43,
      pad: 0.052,
      d,
    });
  }
  // the window
  {
    const [x, y, z] = SILL,
      d = 1.35,
      e = [x, y + (tall ? 0.8 : 0.7), z + 1.55];
    k[4] = [e, [x, tall ? 4.2 : 3.3, 0]];
    const w = Math.min(1.15, 2 * tw * d * 0.9),
      hh = broad ? 0.36 : tall ? 0.46 : 0.3,
      dir = unit(sub(k[4][1], k[4][0])),
      up = cross3(cross3(dir, [0, 1, 0]), dir),
      c = add(add(e, dir, d), up, -th * d * (tall ? 0.97 : 0.96)),
      m = M.all(M.at(c[0] - w / 2, Math.max(c[1], y + 0.015), c[2]), M.rx(-0.3));
    put('[data-print=end]', 10, { at: 4, m, w, h: hh, d, mid: true, pad: 0.06 });
    draw.bone(jamb[3], M.all(m, M.size(w, hh, 1)));
    const hw = clamp(tw * 1.55 * 0.9, 0.5, 1.9);
    draw.bone(jamb[0], M.at(x - hw, y, z + 0.02));
    draw.bone(jamb[1], M.at(x + hw, y, z + 0.02));
    draw.bone(jamb[2], M.at(x, y + Math.max(1.25, 0.6 + th * 1.55 * 1.12), z + 0.02));
    st.sill = [x + Math.min(hw - 0.2, tall ? 0.22 : 0.62), y, z - 0.1];
    st.sillK = tall ? 0.5 : 0.62;
  }
  const mid = (a, b, e, l, s) => [s, e || lerp(a[0], b[0], 0.5), l || lerp(a[1], b[1], 0.5), fov];
  cams = lane([
    [0, ...k[0], fov],
    mid(k[0], k[1], [-1.5, 2.1, Math.min(13, d0 - 2)], [-9.5, 2.7, 3], 0.52),
    [1, ...k[1], fov],
    mid(0, 0, [0.5, 2.2, 13.6], [0, 3.1, 0], 1.5),
    [2, ...k[2], fov],
    mid(0, 0, [0, 2.0, 12.5], [-1.5, 3.0, 0], 2.55),
    [3, ...k[3], fov],
    mid(0, 0, [-1.5, 4.0, 19], [-2, 3.2, 1], 3.45),
    [4, ...k[4], fov],
  ]);
  st.fov = fov;
}

const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* scrolling */
const stops = $$('.stop');
let tops = [];
const TURN = 0.615,
  measure = () => {
    tops = stops.map((s) => s.getBoundingClientRect().top + scrollY);
    tops.push(tops.at(-1) + stops.at(-1).offsetHeight - H * 0.0);
  };
const where = () => {
    const y = scrollY;
    let i = 0;
    while (i < stops.length - 1 && y >= tops[i + 1]) i++;
    const last = i === stops.length - 1,
      p = last ? 0 : clamp((y - tops[i]) / (tops[i + 1] - tops[i] || 1));
    return Math.min(stops.length - 1, i + smooth(TURN, 1, p) * 0.5 + clamp((p - TURN) / (1 - TURN)) * 0.5);
  },
  scrollFor = (v) => tops[clamp(Math.round(v), 0, stops.length - 1)] + (Math.round(v) ? 2 : 0);
let pin = pinned ? +q.get('u') : null;
const target = () => pin ?? (still ? Math.round(where()) : where());

/* the mirror */
const ptr = { x: 0, y: 0, idle: 99, on: false, aim: null },
  spot = [0, 4, 0];
let glow = 0;
function hit(x, y) {
  // where the visitor tapped: walls, the paving, the news stand
  const inv = draw.view,
    a = (((x / W) * 2 - 1) * Math.tan(st.fov / 2) * W) / H,
    b = (1 - (y / H) * 2) * Math.tan(st.fov / 2),
    d = unit([
      inv[0] * a + inv[1] * b - inv[2],
      inv[4] * a + inv[5] * b - inv[6],
      inv[8] * a + inv[9] * b - inv[10],
    ]),
    e = st.eye;
  let best = 60;
  const plane = (n, c, ok) => {
    const k = dot(n, d);
    if (Math.abs(k) < 1e-4) return;
    const s = (c - dot(n, e)) / k;
    if (s > 0.4 && s < best && ok(add(e, d, s))) best = s;
  };
  plane([0, 1, 0], 0, () => true);
  plane([0, 0, 1], 0, (p) => p[1] < o.name.H && Math.abs(p[0]) < 11);
  plane([1, 0, 0], -13, (p) => p[1] < 8 && p[2] > 3);
  plane([1, 0, 0], 13, (p) => p[1] < 8 && p[2] > 3);
  const n = unit([S_[8], 0, S_[10]]),
    c = dot(n, [S_[12], 0, S_[14]]);
  plane(n, c, (p) => {
    const l = sub(p, [S_[12], 0, S_[14]]),
      x = l[0] * S_[0] + l[2] * S_[2];
    return x > 0 && x < 4.5 && p[1] < 3;
  });
  if (u > 3.6) plane([0, 0, 1], SILL[2] + 0.2, (p) => p[1] < SILL[1] + 0.02);
  return add(e, d, Math.min(best, 40));
}
function mirror(dt) {
  const live = (ptr.on && ptr.idle < 6) || ptr.aim;
  let want = null,
    from;
  if (live) {
    let x = ptr.x,
      y = ptr.y;
    if (ptr.aim) {
      const r = ptr.aim.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
    want = hit(x, y);
    const v = draw.view;
    from = add(
      add(add(st.eye, [v[0], v[4], v[8]], u > 3.6 ? 0.5 : 1.7), [v[1], v[5], v[9]], u > 3.6 ? 0.3 : 1.0),
      [v[2], v[6], v[10]],
      0.4,
    );
  } else if (u < 0.62 && !(pinned && q.has('noidle'))) {
    const h = o.name.half,
      a = still ? 2.2 : t * 0.33;
    want = [Math.sin(a) * h * 0.78, 4.4 + Math.sin(a * 1.7 + 0.5) * 1.9, 0];
    from = cast.mirrorAt;
  }
  if (want && from) {
    const k = still || !seen || glow < 0.05 ? 1 : Math.min(1, dt * (live ? 14 : 2.2)),
      was = [...spot];
    for (let i = 0; i < 3; i++) spot[i] = mix(spot[i], want[i], k);

    st.mirTurn += (clamp((spot[0] - was[0]) * 1.6, -0.5, 0.5) + 0.16 - st.mirTurn) * Math.min(1, dt * 4);
    const d = len(sub(spot, from));
    st.mirFov = clamp(
      (((live ? (tall ? 2.8 : 3.8) : 3.2) * Math.sqrt(d / 11)) / d) * (u > 3.6 ? 1.7 : 1),
      0.1,
      1.3,
    );
    glow = Math.min(1, glow + dt * 4 + (still ? 1 : 0));
    st.mir = [...from, glow];
    st.mirTo = [...spot];
    st.live = live;
  } else {
    glow = Math.max(0, glow - dt * 3);
    st.mir[3] = glow;
    if (!glow) st.mir = [0, 0, 0, 0];
  }
  const g = smooth(0, 1, glow);
  st.mirS = [0.8 * g + 0.001, 0.52 * g + 0.001, 0, 0];
  ptr.idle += dt;
}

/* light that isn't from the mirror */
const LAMP = [[2.8], [2.86], [2.72], [2.9], [2.94], [2.77]];
function lamps() {
  const s = o.signs,
    h = o.name.H,
    wx = tall ? 8.3 : 3.74,
    P = [
      [s[0], h + 0.38, 1.78],
      [s[1], h + 0.38, 1.78],
      at(S_, 1.7, 3.2, 1.55),
      [8.2, 3.5, 12.58],
      [3.0, 3.5, 16.58],
      at(W_, wx, 3.1, 0.56),
    ],
    sd = sub(at(S_, 0, 0, -0.42), at(S_, 0, 1, 0)),
    D = [[0, -1, -0.46], [0, -1, -0.46], sd, [0, -1, 0], [0, -1, 0], [0.12, -1, 0]],
    C = [0.3, 0.3, 0.22, 0.16, 0.16, 0.16],
    w = [1.5, 1.5, 1.25, 1.05, 1.05, 0.95];
  let any = false;
  P.forEach((p, i) => {
    const k = still && u < 3 ? 0 : smooth(LAMP[i][0], LAMP[i][0] + 0.05, u) * w[i];
    if (k > 0) any = true;
    const d = unit(D[i]);
    for (let j = 0; j < 3; j++) {
      st.lampP[i * 4 + j] = p[j];
      st.lampD[i * 4 + j] = d[j];
    }
    st.lampP[i * 4 + 3] = k;
    st.lampD[i * 4 + 3] = C[i];
  });
  st.lampOn = any;
}
function clouds(dt) {
  const h = o.name.half,
    key = st.key,
    C = st.clouds,
    away = (i, a = 0.24, b = 0.5) => 26 * smooth(a, b, Math.abs(u - i));
  if (!st.isSun || !st.keyOn) {
    C[0] = C[1] = C[2] = [0, 0, 0, 0];
    return;
  }
  // over the name: it starts by covering everything, and then settles with its edge somewhere among the letters
  if (u < 0.56) {
    const o1 = still ? 1 : smooth(0, 1, open),
      rest = -h * 0.16 + (still ? 0 : Math.sin(t * 0.13) * h * 0.46),
      x = mix(h + 9, rest, o1) - away(0),
      n = leanN(key, 0.55);
    C[0] = rim(draw, key, [x, 4.2, 0], n, 0);
  } else if (u > 1.5 && u < 2.42) {
    const n = leanE(key, 0.3),
      z =
        3 +
        (tall ? 2.0 : 3.3) +
        (still ? 0 : Math.sin(t * 0.12 + 1) * (tall ? 1.2 : 2.2)) -
        away(2, 0.22, 0.42);
    C[0] = rim(draw, key, [13, 2.4, z], n, 0);
  } else C[0] = [0, 0, 0, 0];
  // over the letter cart: its edge stops just after the short word, until you wait
  if (word() && u > 0.5 && u < 1.5) {
    const p = M.point(cast.cart, [letterAt(before.length - 0.5), 1.24, -0.03]),
      n = leanE(key, tall ? 0 : -0.35),
      e = cast.edge,
      z = p[2] - e * 5.2 + (still ? 0 : 0.025 * Math.sin(t * 0.9)) - away(1);
    C[1] = rim(draw, key, [p[0], p[1], z], n, 1);
  } else C[1] = [0, 0, 0, 0];
  // and one that only passes through
  {
    const T = 54,
      k = ((t + 26) % T) / T;
    C[2] =
      still || open < 1 || u > 2.45
        ? [0, 0, 0, 0]
        : [mix(34, -44, k), 3 + 5 * Math.sin(Math.floor((t + 26) / T) * 2.4), 3.6, 3.6];
  }
}

/* one picture */
function paint(dt) {
  const c = cams(u),
    z = pinned && q.has('cam') ? q.get('cam').split(',').map(Number) : null,
    b = still ? 0 : 1,
    px = ptr.on ? (ptr.x / W - 0.5) * 2 : 0,
    py = ptr.on ? (ptr.y / H - 0.5) * 2 : 0;
  st.eye = c.slice(0, 3);
  st.at = c.slice(3, 6);
  st.fov = c[6];
  if (z) {
    st.eye = z.slice(0, 3);
    st.at = z.slice(3, 6);
    if (z[6]) st.fov = z[6];
  }
  sway[0] += (px - sway[0]) * Math.min(1, dt * 2);
  sway[1] += (py - sway[1]) * Math.min(1, dt * 2);
  const m = u > 3.5 ? 0.08 : u < 0.5 ? 0.34 : 0.16 + 0.26 * smooth(0.1, 0.4, Math.abs(u - Math.round(u)));
  if (b && !z) {
    const f = unit(sub(st.at, st.eye)),
      r = unit(cross3(f, [0, 1, 0]));
    st.eye = add(st.eye, r, (sway[0] * 0.7 + Math.sin(t * 0.21) * 0.3) * m);
    st.eye[1] += (-sway[1] * 0.3 + Math.sin(t * 0.17) * 0.12) * m;
  }
  hour(st, u);
  lamps();
  if (!draw.view) draw.view = M.look(st.eye, st.at);
  mirror(dt);
  clouds(dt);
  st.t = t;
  st.draw = still || (pinned && !q.has('open')) ? 1 : clamp(age / 2.6);
  attic.on = u > 3.5;
  st.all = pinned || still;
  cast.tick(dt, u, {
    patch: st.live && glow > 0.5 ? spot : null,
    beam: spot,
    eye: st.eye,
    sill: u > 3.5 ? st.sill : null,
    sillTurn: 0.35,
    sillK: st.sillK,
  });
  if (cast.burst) {
    st.blast = [...cast.burstAt, cast.burst];
  } else st.blast = [0, 0, 0, 0];

  st.shadeAt = u > 3.4 ? [0, 2, 9] : u < 0.5 ? [0, 3, 5] : [clamp(st.at[0] * 0.55, -5, 5), 2, 7.5];
  st.shadeR = u > 3.4 ? 25 : u < 0.5 ? 17 : 19;
  st.skip = u < 0.8;
  /* the houses on the right would keep the morning out */ st.crowd = u > 3.3 ? 54 : 999;
  st.thin = 1 + 0.35 * smooth(3.55, 3.95, u); // posters unroll as you come to them, and the text is on them by the time you're there
  for (const p of prints) {
    const v = p.slip ? 0.001 : Math.max(0.001, smooth(0.6, 0.4, Math.abs(u - p.at)));
    draw.bone(
      p.roll,
      M.all(p.m, M.at(0, p.at % 4 ? p.h * (1 - v) : 0, 0), M.size(p.w * (v < 0.01 ? 0.001 : 1), p.h * v, 1)),
    );
  }
  draw.frame(st);
  for (const p of prints) p.place(draw.view, draw.vp, W, H, u);
}
const sway = [0, 0];
function step(dt, elapsed = dt) {
  if (still) {
    u = target();
    seen = true;
    age = 9;
    open = 1;
    return;
  }
  t += dt;
  age += dt;
  if (age > 3.0) open = Math.min(1, open + dt / 4.2);
  const v = target();
  u = still || !seen ? v : u + (v - u) * (1 - Math.exp(-7.5 * elapsed));
  if (Math.abs(v - u) > 1.4) u = v - Math.sign(v - u) * 1.4;
  if (Math.abs(v - u) < 1e-4) u = v;
}

/* size and speed */
function fit() {
  const w = cv.clientWidth,
    h = cv.clientHeight;
  if (!w || !h) return;
  W = w;
  H = h;
  const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2500000 / (w * h))) * scale;
  const pw = Math.max(2, Math.round(W * d)),
    ph = Math.max(2, Math.round(H * d));
  if (cv.width !== pw) cv.width = pw;
  if (cv.height !== ph) cv.height = ph;
  st.px = cv.height / H;
  measure();
  if (o) stand();
}
let slow = 0;
function adapt(raw) {
  if (still || document.hidden || raw > 1.5) return;
  if (raw > 1 / 33) slow += raw;
  else slow = Math.max(0, slow - raw * 0.5);
  const least = soft ? 0.4 : 0.62 / Math.min(devicePixelRatio || 1, 2);
  if (slow > 1.2 && scale > least) {
    slow = 0;
    scale = Math.max(least, scale * 0.82);
    fit();
  }
}
let last = 0,
  ticket = 0,
  dead = false,
  started = false;
function invalidate() {
  if (!ticket && !document.hidden && !dead && started && !making) ticket = requestAnimationFrame(frame);
}
function frame(now) {
  ticket = 0;
  const raw = Math.max(0, now - last) / 1000;
  last = now;
  if (document.hidden || !W || dead || making) return;
  adapt(raw);
  const dt = Math.min(0.05, raw);
  step(dt, raw);
  paint(dt);
  seen = true;
  if (!still) invalidate();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(ticket);
    ticket = 0;
  } else {
    last = performance.now();
    invalidate();
  }
});
addEventListener('scroll', invalidate, { passive: true });
cv.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  dead = true;
  root.classList.remove('lit');
});
let rt,
  held = null;
addEventListener('resize', () => {
  held ??= u;
  clearTimeout(rt);
  rt = setTimeout(async () => {
    if (!innerWidth || !innerHeight || making) return;
    const v = held,
      turned = innerWidth !== W;
    held = null;
    if (shape() !== kind) await build();
    fit();
    if (turned && pin === null && Math.round(v)) scrollTo({ top: scrollFor(v), behavior: 'instant' });
    invalidate();
  }, 120);
});

/* hands on */
const move = (e) => {
  ptr.x = e.clientX;
  ptr.y = e.clientY;
  ptr.idle = 0;
  ptr.on = true;
  ptr.aim = null;
  invalidate();
};
function shop() {
  const button = $('[data-fuse]');
  if (button) {
    button.hidden = !apps.app;
    button.textContent = word() ? 'Light the fuse' : 'Turn the sign';
  }
}
shop();
apps.on(() => {
  shop();
  say('');
  if (!cast) return;
  cast.edge = cast.wait = cast.took = 0;
  cast.fuseT = undefined;
});
apps.onFrame(() => {
  if (!cast || making) return;
  wares(cast, draw);
  invalidate();
});
const press = (s, f) => $$(s).forEach((b) => b.addEventListener('click', f));
press('[data-fuse]', () => {
  if (!cast) return;
  if (still) {
    cast.fuseT = cast.fuseT ? undefined : 4;
    say(
      cast.fuseT
        ? !word()
          ? 'The sign turns and the light changes.'
          : 'Everything that was real is a drawing, and everything drawn is real.'
        : 'Back to how it was.',
    );
  } else {
    cast.fuseT = 0;
    say(word() ? 'The fuse is lit.' : 'The sign turns.');
  }
  invalidate();
});
press('[data-take]', () => {
  if (!cast) return;
  if (!word()) return;
  const taken = cast.edge > 0.8 ? after : before;
  cast.tookN = taken.length;
  cast.took = still ? 1.2 : 2.6;
  say(taken);
  invalidate();
});
press('[data-wait]', () => {
  if (!cast || !word()) return;
  cast.wait = 11;
  if (still) cast.edge = 1;
  say(`The cloud moves on, and it says ${after}.`);
  invalidate();
});
$('.world').addEventListener('click', (e) => {
  if (!cast || making) return;
  move(e);
  const p = hit(e.clientX, e.clientY),
    K = cast.kitty.at;
  if (Math.hypot(p[0] - K[0], p[2] - K[2]) < 0.8 && p[1] < 1.4) {
    cast.kitty.purr = 3;
    say('The cat looks at you.');
  }
});
// going through the links with the keyboard brings that part of the day, and points the mirror at each one
addEventListener('focusin', (e) => {
  const s = e.target.closest?.('.stop');
  if (!s || !e.target.matches(':focus-visible')) return;
  const i = stops.indexOf(s);
  if (Math.abs(where() - i) > 0.3) scrollTo({ top: scrollFor(i), behavior: 'instant' });
  ptr.aim = e.target;
  invalidate();
});
addEventListener('focusout', () => {
  ptr.aim = null;
  invalidate();
});
$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const s = $(a.getAttribute('href'));
    const i = a.getAttribute('href') === '#top' ? 0 : stops.indexOf(s?.closest('.stop'));
    if (i < 0) return;
    e.preventDefault();
    scrollTo({ top: i ? scrollFor(i) : 0, behavior: still ? 'instant' : 'smooth' });
    if (i) {
      s.tabIndex = -1;
      s.focus({ preventScroll: true });
    }
  }),
);

/* go */
await Promise.all([build(), prepared(gl)]);
root.classList.add('lit');
fit();
await loaded;
fit();
u = target();
const warm = q.has('warm') ? +q.get('warm') : 0;
if (pinned && !q.has('open')) {
  age = 9;
  open = 1;
}
// sound, once you ask for it
let loud = null,
  wasHand = [0, 0],
  burst = false;
{
  const b = $('[data-sound]');
  if (b && (window.AudioContext || window.webkitAudioContext)) {
    b.hidden = false;
    const sounds = rhythm(60, () => {
      const lit = u < 2.7 ? (st.live && glow > 0.5 ? 1 : 0.4) : 0,
        hand = Math.hypot(ptr.x - wasHand[0], ptr.y - wasHand[1]) / 90;
      wasHand = [ptr.x, ptr.y];
      const go = cast.burst > 0;
      if (go && !burst) loud.boom();
      burst = go;
      loud.tick({
        sun: lit,
        shade: u < 2.7 ? 1 - lit : 0.3 * smooth(3.4, 3, u),
        lamp: smooth(2.75, 3, u) * (1 - 0.6 * smooth(3.4, 3.9, u)),
        moon: smooth(3.3, 3.8, u),
        hand,
        burn: cast.fuseT !== undefined && cast.fuseT < 1.5,
      });
    });
    b.textContent = 'Sound on';
    let wanted = false;
    b.addEventListener('click', async () => {
      wanted = !wanted;
      b.setAttribute('aria-pressed', wanted);
      b.textContent = wanted ? 'Sound off' : 'Sound on';
      if (!loud && wanted) {
        try {
          const { Sound } = await import('./sound.js');
          if (!wanted) return;
          loud ??= new Sound();
        } catch {
          wanted = false;
          b.hidden = true;
          b.setAttribute('aria-pressed', 'false');
          return;
        }
      }
      if (loud && loud.on !== wanted) {
        loud.set(wanted);
        sounds(wanted);
      }
    });
  }
}
const run = (n) => {
  for (let i = 0; i < n; i++) {
    step(0.05);
    hour(st, u);
    cast.tick(0.05, u, {
      patch: st.live && glow > 0.5 ? spot : null,
      beam: spot,
      eye: st.eye || [0, 2, 15],
      sill: u > 3.5 ? st.sill : null,
      sillTurn: 0.35,
      sillK: st.sillK,
    });
  }
  paint(0.05);
  seen = true;
};
window.world = {
  run,
  get u() {
    return u;
  },
  get cast() {
    return cast;
  },
  st,
  draw,
  ptr,
  o: () => o,
};
if (pinned)
  window.photograph = (v, w = 0) => {
    pin = v;
    u = v;
    scrollTo({ top: scrollFor(v), behavior: 'instant' });
    K_reset();
    run(Math.max(1, Math.round(w)));
    return [draw.tris | 0, draw.calls];
  };
const K_reset = () => {
  cast.kitty.stop = -1;
};
if (pinned && pin > 0) scrollTo({ top: scrollFor(pin), behavior: 'instant' });
run(Math.max(1, warm));
const err = gl.getError();
if (err) console.error('GL_ error', err);
console.info(
  'tris',
  draw.tris | 0,
  'calls',
  draw.calls,
  'made in',
  Math.round(performance.now() - t0),
  'parts',
  made.join(),
);
document.title += ' ready';
if (!pinned || q.has('live')) {
  last = performance.now();
  started = true;
  if (!still) invalidate();
}
