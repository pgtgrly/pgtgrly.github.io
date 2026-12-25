// A relief map on a table. The page is the sheet: scrolling and dragging move over it, and all the land on it is worked out while you watch.
import { make } from './atlas/gl.js';
import { HEIGHT, PRINT, PAPER } from './atlas/print.js';
import { plan, setting } from './atlas/plan.js';
import { Pen, rivers, roads, town, engrave, soft, LINE_V, LINE_F } from './atlas/pen.js';
import { calmGround, CALM_V, CALM_F } from './atlas/calm.js';
import { stamps, letterSoft, CELL, STAMP_V, STAMP_F } from './atlas/stamps.js';
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { before, mixed, read, tiles as LETTERS } from './words.js';
const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  ask = new URLSearchParams(location.search),
  calm = ask.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches,
  pin = ask.has('u') ? +ask.get('u') : null,
  title = document.title;
const cv = $('.world'),
  map = $('.map'),
  table = $('.table'),
  g = make(cv),
  { gl } = g,
  FLAT = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const pHeight = g.program(FLAT, HEIGHT),
  pPrint = g.program(FLAT, PRINT),
  pPaper = g.program(FLAT, PAPER),
  pLine = g.program(LINE_V, LINE_F, ['a', 'n', 'q', 'c']),
  pStamp = g.program(STAMP_V, STAMP_F),
  pCalm = g.program(CALM_V, CALM_F, ['a', 'b', 'c']),
  art = g.picture(stamps()),
  soft5 = g.picture(letterSoft());
let L,
  land,
  H,
  work,
  hT,
  aT,
  over = 0,
  quality = 1,
  W = 0,
  V = 0,
  scale = 1,
  dead = false,
  ready = false,
  dirty = [],
  all = true,
  batches = {},
  streams = [],
  rail = null,
  clear = null;
const s = {
  t: 0,
  x: 0,
  z: 1,
  cx: 0,
  cy: 0,
  fly: null,
  sun: 0,
  sunTo: 0,
  lean: 0,
  leanTo: 0,
  sea: 0,
  seaTo: 0,
  rain: 0,
  rainTo: 0,
  ice: 0,
  iceTo: 0,
  inv: 0,
  invTo: 0,
  slip: 0,
  slipTo: 0,
  slide: 0,
  crawl: 0,
  dense: 5.4,
  flash: 0,
  ring: [0, 0, 0, 0],
  burn: 0,
  broke: 0,
  brokeTo: 0,
  heal: 0,
  booms: 0,
  up: LETTERS.map((l) => +!l.late), // which letter islands are out of the water
  upTo: LETTERS.map((l) => +!l.late),
  tiles: null,
  spell: 0,
  rising: 0,
  whole: 0,
  wholeTo: 0,
  word: '',
  last: 0,
  shake: 0,
  ran: 0,
  slid: 0,
  glee: 0,
  dip: -1,
  wait: [],
};
const at = { x: 0, y: 0, z: 0, w: 0, h: 0 }; // what the picture of the land was last made for

// ---------------------------------------------------------------- the sheet
const big = () => (L.small ? 1.9 : 1),
  seaAt = () => s.sea + s.rain * 0.12,
  height = (x, y) => {
    const X = clamp(Math.floor(x / 4), 0, L.P.gw - 1),
      Y = clamp(Math.floor(y / 4), 0, L.P.gh - 1);
    return H[X + Y * L.P.gw];
  };
function lay() {
  W = root.clientWidth;
  V = innerHeight;
  const wasSmall = L?.small,
    wasSW = L?.SW,
    wasSH = L?.SH;
  const n = plan(W, V);
  const fresh = !L || n.small !== wasSmall || n.SW !== wasSW || Math.abs(n.SH - wasSH) > (n.small ? 420 : 60);
  if (!fresh) {
    n.P = L.P;
    n.L = L.L;
    n.SH = L.SH;
    n.SW = L.SW;
    n.stops = L.stops;
    n.sheet = L.sheet;
  }
  L = n;
  if (fresh) row(L.P);
  root.classList.toggle('narrow', n.small);
  for (const e of $$('.map [data-at]')) {
    const p = L.L[e.dataset.at];
    if (!p) continue;
    e.style.left = p.x * L.k + 'px';
    e.style.top = (p.y + L.top + L.rim) * L.k + 'px';
    e.style.width = p.w * L.k + 'px';
  }
  table.style.height = (L.SH + L.M + L.top + L.rim + L.tail) * L.k + 'px';
  $('.top').style.cssText =
    `left:${(L.small ? 0 : 2) * L.k}px;top:${L.rim * L.k + (L.top * L.k - 44) / 2 - 3}px`;
  s.x = clamp(s.x || L.vx, ...reach());
  size();
  if (fresh) begin();
  quiet();
}
// where a name stands, the printer breaks the rivers, woods and contours: measured from the words themselves
function quiet() {
  clear?.drop();
  clear = calmGround(g, map, L);
  all = true;
}
const reach = () => {
  const lo = -L.M - L.rim,
    hi = L.SW + L.M + L.rim - L.Wu;
  return hi < lo ? [(lo + hi) / 2, (lo + hi) / 2] : [lo, hi];
};
function size() {
  over = calm || pin !== null ? 0 : Math.round(V * 0.16);
  const w = W,
    h = V + over * 2,
    dpr = Math.min(devicePixelRatio || 1, L.small ? 2.2 : 2),
    most = 2.7e6;
  scale = Math.min(dpr, Math.sqrt(most / (w * h))) * quality;
  const cw = Math.max(2, Math.round(w * scale)),
    ch = Math.max(2, Math.round(h * scale));
  cv.style.width = w + 'px';
  cv.style.height = h + 'px';
  if (cv.width === cw && cv.height === ch && hT) return;
  cv.width = cw;
  cv.height = ch;
  hT?.drop();
  aT?.drop();
  hT = g.target(cw, ch, [
    ['float', false],
    ['rgba8', false],
  ]);
  aT = g.target(cw, ch, [['rgba8', true]]);
  all = true;
}
function begin() {
  work?.terminate();
  ready = false;
  for (const b in batches) batches[b].mesh.drop();
  batches = {};
  streams.forEach((q) => q.mesh.drop());
  streams = [];
  rail = null;
  s.word = '';
  s.wait = [];
  const P = L.P;
  H = new Float32Array(P.gw * P.gh);
  land && gl.deleteTexture(land.tex);
  land = g.texture(P.gw, P.gh, 'half', true, null);
  gl.bindTexture(gl.TEXTURE_2D, land.tex);
  gl.texSubImage2D(
    gl.TEXTURE_2D,
    0,
    0,
    0,
    P.gw,
    P.gh,
    gl.RGBA,
    gl.FLOAT,
    new Float32Array(P.gw * P.gh * 4).fill(0).map((_, i) => (i % 4 ? 0 : -3)),
  );
  P.quick = calm || pin !== null;
  const pen = new Pen();
  for (const [t, c, h, on] of P.names)
    engrave(pen, t, c, h, on === 'water' ? [0.2, 0.42, 0.56, 0.85] : [0.16, 0.13, 0.16, 0.92], {
      slant: on === 'water' ? 0.26 : 0,
      weight: h < 24 ? 1.5 : 1,
      halo: on === 'water' ? 0 : 2.4,
    });
  batches.names = { mesh: pen.mesh(g), grow: 1, to: 1, mask: 0 };
  work = new Worker(new URL('./atlas/worker.js', import.meta.url), { type: 'module' });
  work.onmessage = heard;
  work.onerror = (e) => {
    e.preventDefault?.();
    fail();
  };
  work.postMessage({ do: 'begin', P: JSON.parse(JSON.stringify(P)) });
  if ((pin !== null && Math.floor(pin) === 1) || calm) raise('MANGO', true);
}
const fail = () => {
  dead = true;
  root.classList.remove('js', 'lit');
  map.style.transform = '';
};
function heard({ data: m }) {
  if (m.data) {
    gl.bindTexture(gl.TEXTURE_2D, land.tex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, m.x0, m.y0, m.w, m.d, gl.RGBA, gl.FLOAT, m.data);
    const P = L.P;
    for (let y = 0, i = 0; y < m.d; y++)
      for (let x = 0; x < m.w; x++, i += 4) H[x + m.x0 + (y + m.y0) * P.gw] = m.data[i];
    dirty.push([m.x0 * 4 - 8, m.y0 * 4 - 8, (m.x0 + m.w) * 4 + 8, (m.y0 + m.d) * 4 + 8]);
    if (m.id === 'word' || m.id === 'isle') {
      s.rising = m.last ? 0 : 1;
    }
    if (m.last && m.rivers.length)
      line(m.id, rivers(m.rivers, 4, L.small ? 1.7 : 1), { grow: 0, rate: 0.45 });
    else if (batches[m.id] && !m.last) drop(m.id);
  }
  if (m.id === 'roads') {
    const r = roads(m.roads, 4, L.P.rail, big()),
      b = big();
    rail = r.rail;
    L.P.places.talk.forEach((p, i) => town(r.pen, p[0], p[1], 30, 5 + i, b));
    L.P.places.post.forEach((p, i) => town(r.pen, p[0], p[1], 11, 31 + i, b));
    L.P.places.stop.forEach((p) => {
      const q = near(rail, p);
      r.pen.dot(q[0], q[1], 6.5 * b, [0.99, 0.98, 0.95, 1], 1.7 * b);
      p[0] = q[0];
      p[1] = q[1];
    });
    line('roads', r.pen, { grow: 0, rate: 0.5 });
  }
  if (m.id === 'done') {
    ready = true;
    root.classList.add('grown');
  }
  if (m.id === 'settled') {
    const pen = roads(m.roads, 4, 9, big()).pen;
    m.towns.forEach((p, i) => town(pen, p[0], p[1], i ? 9 : 17, m.t.join('').length * 7 + i, big()));
    line('wordtown', pen, { grow: 0, rate: 0.35 });
    s.rising = 0;
    s.wait = s.wait.filter((w) => w !== 'word');
  }
  if (m.id === 'risen') s.rising = 0;
}
const near = (l, p) =>
  l.reduce(
    (a, q) => {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return d < a[2] ? [q[0], q[1], d] : a;
    },
    [p[0], p[1], 1e9],
  );
const drop = (id) => {
  batches[id]?.mesh.drop();
  delete batches[id];
};
function line(id, pen, o) {
  drop(id);
  if (!pen.i.length) return;
  batches[id] = { mesh: pen.mesh(g), mask: 1, to: 1, ...o };
  if (calm || pin !== null) batches[id].grow = 1;
  all = true;
}

// ---------------------------------------------------------------- printing
const sunDir = () => {
  const a = Math.PI * 1.25 + s.sun + s.lean,
    z = 0.6;
  const r = Math.sqrt(1 - z * z);
  return [Math.cos(a) * r, Math.sin(a) * r, z];
};
function eye() {
  // what the canvas shows, in units
  const z = s.z / L.k,
    o = over * (s.z === 1 ? 1 : 1);
  return { x: s.cx, y: s.cy - o * z, z: z / scale };
}
const drawn = () => {
  const b = new Float32Array(4 * Math.max(1, LETTERS.length)),
    r = new Float32Array(b.length / 2);
  tiles().forEach((t, i) => {
    b.set(
      [
        t.x,
        t.y - Math.sin(Math.min(1, t.p) * Math.PI) * L.P.half * 0.9 * t.hop,
        L.P.half,
        LETTERS[i].late ? 2 : 1,
      ],
      i * 4,
    );
    const a = t.a + Math.sin(Math.min(1, t.p) * TAU) * 0.12 * t.hop;
    r.set([Math.cos(a), Math.sin(a)], i * 2);
  });
  const [vx, vy, R] = L.P.vol,
    F = [
      [0.15, -0.33],
      [0.18, -0.4],
      [0.22, -0.47],
      [0.28, -0.525],
      [0.34, -0.55],
      [0.4, -0.55],
      [0.45, -0.535],
      [0.476, -0.524],
    ],
    f = new Float32Array(16);
  F.forEach((p, i) => f.set([vx + p[0] * R, vy + p[1] * R], i * 2));
  return {
    uVol: [vx, vy, R],
    uFuse: f,
    uStar: [vx + 0.476 * R, vy - 0.524 * R],
    uTile: b,
    uTurn: r,
    uUp: new Float32Array(s.up),
    uBurn: s.burn > 0 ? 1 : 0,
    uBroke: s.broke,
    uSdf: soft5,
    uFloe: L.P.floe,
  };
};
// the letter islands, and the orders they come in: the short word, the long one, then mixed up
const ORDERS = [LETTERS.slice(0, before.length).map((l) => l.i), ...[0, 1, 2, 3].map(mixed)],
  TILT = [-0.05, 0.04, -0.03, 0.06];
// the plan has five places in a row. Five letters fill them; more of them stand closer and are smaller
function row(P) {
  const n = LETTERS.length,
    few = Math.min(1, 5 / Math.max(1, n)),
    [a, , mid, , b] = P.slots,
    wave = P.slots.map((p) => p[1]);
  P.half *= few;
  P.slots = LETTERS.map(({ i }) => [mid[0] + (i - (n - 1) / 2) * ((b[0] - a[0]) / 4) * few, wave[i % 5]]);
}
const slot = (i) => {
  const k = ORDERS[s.spell].indexOf(i);
  return k < 0 ? i : k;
};
const tiles = () => {
  if (!s.tiles || s.tiles.of !== L.P.slots) {
    s.tiles = LETTERS.map(({ i }) => {
      const [x, y] = L.P.slots[slot(i)];
      return { x, y, x0: x, y0: y, x1: x, y1: y, a: TILT[i % 4], p: 1, hop: 0 };
    });
    s.tiles.of = L.P.slots;
  }
  return s.tiles;
};
function respell(k) {
  tiles();
  s.spell = k;
  LETTERS.forEach(({ i }) => {
    const t = s.tiles[i],
      [x, y] = L.P.slots[slot(i)];
    t.x0 = t.x;
    t.y0 = t.y;
    t.x1 = x;
    t.y1 = y;
    t.p = calm ? 1 : -i * 0.14;
    t.hop = Math.hypot(x - t.x, y - t.y) > 4 ? 1 : 0;
    s.upTo[i] = ORDERS[k].includes(i) ? 1 : 0;
    if (calm) {
      t.x = x;
      t.y = y;
      s.up[i] = s.upTo[i];
    }
  });
  all = true;
}
const sheetOf = () => {
  const l = L.P.slots,
    h = L.P.half * 2.6;
  return l.length ? [l[0][0] - h, l[0][1] - h, l.at(-1)[0] + h, l.at(-1)[1] + h] : [0, 0, 0, 0];
};
function press(box, heights = true) {
  // make the picture of the land again, all of it or only a box
  const c = [at.x, at.y, at.z, 0],
    w = cv.width,
    h = cv.height;
  gl.viewport(0, 0, w, h);
  gl.disable(gl.BLEND);
  if (box) {
    const x0 = Math.floor((box[0] - at.x) / at.z),
      x1 = Math.ceil((box[2] - at.x) / at.z),
      y0 = Math.floor((box[1] - at.y) / at.z),
      y1 = Math.ceil((box[3] - at.y) / at.z),
      X = clamp(x0, 0, w),
      Y = clamp(h - y1, 0, h),
      X1 = clamp(x1, 0, w),
      Y1 = clamp(h - y0, 0, h);
    if (X1 <= X || Y1 <= Y) return;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(X, Y, X1 - X, Y1 - Y);
  }
  const D = drawn(),
    base = { ...D, uView: c, uRes: [w, h], uT: s.t };
  if (heights) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, hT.f);
    pHeight.use({ ...base, uLand: land, uGrid: [L.P.gw, L.P.gh], uCell: 4, uInv: s.inv });
    g.cover();
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, aT.f);
  pPrint.use({
    ...base,
    uH: hT.t[0],
    uM: hT.t[1],
    uSun: sunDir(),
    uSea: s.sea,
    uIce: s.ice,
    uSlide: s.slide,
    uRain: s.rain,
    uInk: 1,
    uDense: s.dense * (L.small ? 1.7 : 1),
  });
  g.cover();
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  for (const b of [...Object.values(batches), ...streams]) {
    pLine.use({
      uView: c,
      uRes: [w, h],
      uSwell: 1 + s.rain * 1.1,
      uGrow: b.grow,
      uH: hT.t[0],
      uM: hT.t[1],
      uSea: seaAt(),
      uMask: b.mask,
    });
    b.mesh.draw();
  }
  if (clear && s.wholeTo < 0.5 && s.whole < 0.4) {
    pCalm.use({ uView: c, uRes: [w, h] });
    clear.draw();
  }
  gl.disable(gl.BLEND);
  gl.disable(gl.SCISSOR_TEST);
}
const stamp = (n, x, y, w, { turn = 0, flip = 1, alpha = 1, cut = 1 } = {}) => {
  const v = cur;
  if (
    alpha <= 0 ||
    x + w < v.x ||
    y + w < v.y ||
    x - w > v.x + v.z * cv.width ||
    y - w > v.y + v.z * cv.height
  )
    return;
  const c = CELL[n];
  pStamp.use({
    uView: [v.x, v.y, v.z, 0],
    uRes: [cv.width, cv.height],
    uBox: [x, y, w, w],
    uCell: flip < 0 ? [c[0] + c[2], c[1], c[2], -1] : [c[0], c[1], c[2], 1],
    uTurn: [Math.cos(turn), Math.sin(turn)],
    uArt: art,
    uAlpha: alpha,
    uCut: cut,
  });
  g.cover6();
};
const six = g.mesh([2], new Float32Array(12), new Uint32Array([0, 1, 2, 3, 4, 5]));
g.cover6 = () => six.draw();
const moving = g.mesh([2, 2, 4, 4], new Float32Array(12), new Uint32Array(3), true);
let cur = at;
function draw() {
  if (dead || !W) return;
  cur = eye();
  const snap = cur.z;
  cur.x = Math.round(cur.x / snap) * snap;
  cur.y = Math.round(cur.y / snap) * snap;
  const moved = cur.x !== at.x || cur.y !== at.y || cur.z !== at.z || at.w !== cv.width || at.h !== cv.height;
  if (moved || all) {
    Object.assign(at, { x: cur.x, y: cur.y, z: cur.z, w: cv.width, h: cv.height });
    press(null);
  } else {
    if (dirty.length)
      press(
        dirty.reduce((a, b) => [
          Math.min(a[0], b[0]),
          Math.min(a[1], b[1]),
          Math.max(a[2], b[2]),
          Math.max(a[3], b[3]),
        ]),
      );
    if (s.lick) {
      const [x, y, R] = L.P.vol;
      press([x - R, y - R, x + R, y + R], false);
    }
  }
  all = false;
  dirty = [];
  s.lick = 0;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, cv.width, cv.height);
  pPaper.use({
    uArt: aT.t[0],
    uH: hT.t[0],
    uView: [cur.x, cur.y, cur.z, 0],
    uRes: [cv.width, cv.height],
    uSheet: L.sheet,
    uFrame: [0, 0, L.SW, L.SH],
    uFold: L.fold,
    uSun: sunDir(),
    uT: s.t,
    uRain: s.rain,
    uSlip: s.slip,
    uFlash: s.flash,
    uSea: seaAt(),
    uCloud: calm ? 0.5 : 0.85,
    uTick: L.small ? 60 : 48,
    uRing: s.ring,
  });
  g.cover();
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.DST_COLOR, gl.ZERO);
  life();
  gl.disable(gl.BLEND);
}
// ---------------------------------------------------------------- what moves on the map
const loop = (p, t) => {
  const n = p.length,
    i = Math.floor(t),
    f = t - i,
    a = p[(i - 1 + n) % n],
    b = p[i % n],
    c = p[(i + 1) % n],
    d = p[(i + 2) % n],
    h = (k) =>
      0.5 *
      (2 * b[k] +
        (c[k] - a[k]) * f +
        (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f +
        (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f);
  return [h(0), h(1)];
};
const ship = { t: 0.4, a: 1, x: 0, y: 0, f: 1 },
  whale = { t: 3, gone: 0 },
  vents = [],
  train = { d: 0, v: 1, stop: 0, L: null, puffs: [] };
function life() {
  const K = big(),
    P = L.P,
    l = L.L;
  if (l.rose) stamp('rose', l.rose.x, l.rose.y, L.small ? 260 : 150, { alpha: 0.85 });
  stamp(
    Math.floor(s.t * 1.4) % 2 ? 'ship' : 'ship2',
    ship.x,
    ship.y - 20 * K + Math.sin(s.t * 1.3) * 1.6,
    92 * K,
    { flip: ship.f, turn: Math.sin(s.t * 1.1) * 0.035, alpha: ship.a },
  );
  stamp('light', ...P.light, 120 * K);
  const w = whale.t % 16,
    [wx, wy] = P.whale;
  if (w < 5)
    stamp('whale', wx + w * 9, wy, 120 * K, { cut: smooth(0, 0.8, w) * smooth(5, 4.2, w) * 0.72 + 0.02 });
  else if (w < 7)
    stamp('tail', wx + 60, wy, 110 * K, { cut: smooth(5, 5.6, w) * smooth(7, 6.2, w) * 0.72 + 0.02 });
  stamp(
    'serpent',
    L.small ? 1140 : 1700,
    L.stops[2] + (L.small ? 260 : 240) + Math.sin(s.t * 0.8) * 3,
    140 * K,
  );
  const f = P.dog,
    sl = s.ran > 0 && s.ran < 1,
    hop = !sl && s.t % 5 < 0.5;
  stamp(
    sl ? 'slide' : s.glee > 0 ? 'cheer' : s.t % 3 < 1.5 ? 'stand' : 'step',
    mix(f[0], f[2], smooth(0, 1, s.ran)),
    mix(f[1], f[3], smooth(0, 1, s.ran)) - (hop ? Math.sin(((s.t % 5) / 0.5) * Math.PI) * 12 : 0),
    L.small ? 178 : 118,
    { flip: f[2] > f[0] && sl ? 1 : sl ? -1 : 1 },
  );
  // Botch is on his way, and always will be
  const [vx, vy, R] = P.vol,
    [rx, ry] = P.row || [vx + R * 0.86, vy + R * 1.22];
  stamp(
    'row',
    rx + Math.sin(s.t * 0.21) * 16,
    ry + Math.sin(s.t * 0.9) * 2.5,
    L.small ? 176 : 124,
    { turn: Math.sin(s.t * 1.1) * 0.05 },
  );
  for (let i = 0; i < 3; i++)
    stamp(
      'gull',
      ((s.t * 16 + i * 40 + 300) % (L.SW + 200)) - 100,
      L.stops[1] - 40 + Math.sin(s.t * 0.3 + i) * 30 + i * 26,
      (22 - i * 3) * K,
      { turn: Math.sin(s.t * 2 + i) * 0.12 },
    );
  // the train, its smoke, and the sun on the compass
  const pen = new Pen();
  if (l.rose) {
    const a = Math.PI * 1.25 + s.sun + s.lean,
      r = L.small ? 142 : 84;
    pen.dot(
      l.rose.x + Math.cos(a) * r,
      l.rose.y + Math.sin(a) * r,
      6 * (L.small ? 1.6 : 1),
      [0.95, 0.62, 0.16, 1],
      1.4 * K,
    );
  }
  for (const p of vents)
    pen.dot(p[0], p[1], (4 + p[2] * 7) * (L.small ? 1.4 : 1), [
      0.42,
      0.4,
      0.44,
      0.26 * (1 - p[2] / 4) * Math.min(1, p[2] * 3),
    ]);
  if (rail && train.L) {
    for (let i = 0; i < 5; i++) {
      const d = train.d - i * 13 * K * train.v,
        a = along(d - 5 * K * train.v),
        b = along(d + 5 * K * train.v);
      pen.line(
        [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b],
        2.7 * K,
        i ? [0.62, 0.2, 0.14, 1] : [0.12, 0.11, 0.13, 1],
      );
    }
    for (const p of train.puffs)
      pen.dot(p[0], p[1], (2 + p[2] * 5) * K, [0.45, 0.43, 0.47, 0.4 * (1 - p[2] / 2.4)]);
  }
  if (pen.i.length) {
    moving.set(new Float32Array(pen.v), new Uint32Array(pen.i));
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    pLine.use({
      uView: [cur.x, cur.y, cur.z, 0],
      uRes: [cv.width, cv.height],
      uSwell: 1,
      uGrow: 1,
      uH: hT.t[0],
      uM: hT.t[1],
      uSea: seaAt(),
      uMask: 0,
    });
    moving.draw();
  }
}
const along = (d) => {
  d = clamp(d, 0, train.L.at(-1));
  let a = 0,
    b = train.L.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    train.L[m] <= d ? (a = m) : (b = m);
  }
  const f = (d - train.L[a]) / (train.L[b] - train.L[a] || 1),
    p = rail[a],
    q = rail[b];
  return [mix(p[0], q[0], f), mix(p[1], q[1], f)];
};
const ease = (a, b, r, dt) => (Math.abs(b - a) < 1e-3 ? b : a + (b - a) * (1 - Math.exp(-r * dt))),
  to = (k, r, dt) => {
    const v = ease(s[k], s[k + 'To'], r, dt);
    if (v !== s[k]) {
      s[k] = v;
      all = true;
    }
  };
function tick(dt) {
  if (!calm) s.t += dt;
  to('sun', 6, dt);
  if (Math.abs(s.leanTo - s.lean) > 0.012) to('lean', 5, dt);
  to('sea', 3, dt);
  to('rain', 1.6, dt);
  to('ice', 1.1, dt);
  to('inv', 2.2, dt);
  to('slip', 2, dt);
  to('broke', 3, dt);
  if (s.crawl > 0) {
    s.crawl -= dt;
    s.slide += dt * 0.9;
    all = true;
  }
  s.flash = Math.max(0, s.flash - dt * 2.2);
  s.glee = Math.max(0, s.glee - dt);
  s.shake = Math.max(0, s.shake - dt * 1.4);
  if (s.ring[3] > 0) {
    s.ring = [s.ring[0], s.ring[1], s.ring[2] + dt * 760, Math.max(0, s.ring[3] - dt * 0.7)];
  }
  if (s.whole !== s.wholeTo)
    s.whole = Math.abs(s.wholeTo - s.whole) < 0.004 ? s.wholeTo : ease(s.whole, s.wholeTo, 5, dt);
  if (s.burn > 0) {
    s.burn -= dt;
    if (s.burn <= 0) boom();
  }
  if (s.heal > 0 && (s.heal -= dt) <= 0) {
    s.brokeTo = s.invTo = s.slipTo = 0;
    s.iceTo = 0;
  }
  for (const id in batches) grow(batches[id], dt);
  streams = streams.filter((q) => {
    grow(q, dt);
    q.age += dt;
    if (q.age > 22) {
      q.mesh.drop();
      all = true;
    }
    return q.age <= 22;
  });
  for (const [i, t] of tiles().entries()) {
    let on = 0;
    if (t.p < 1) {
      t.p = Math.min(1, t.p + dt * 0.8);
      const f = smooth(0, 1, t.p);
      t.x = mix(t.x0, t.x1, f);
      t.y = mix(t.y0, t.y1, f);
      on = 1;
    }
    const goal = s.dip === i ? 0.25 : s.upTo[i];
    if (s.up[i] !== goal && t.p >= 0) {
      s.up[i] = goal > s.up[i] ? Math.min(goal, s.up[i] + dt * 1.1) : Math.max(goal, s.up[i] - dt * 1.8);
      on = 1;
    } else if (s.dip === i) s.dip = -1;
    if (on) dirty.push(sheetOf());
  }
  const fz = s.spell || s.slid ? 1 : 0;
  s.ran = calm ? fz : fz ? Math.min(1, s.ran + dt * 0.7) : Math.max(0, s.ran - dt * 0.7);
  if (!calm) {
    ship.t += dt * 0.022;
    const p = loop(L.P.ship, ship.t % L.P.ship.length),
      q = loop(L.P.ship, (ship.t + 0.02) % L.P.ship.length);
    ship.x = p[0];
    ship.y = p[1];
    ship.f = q[0] < p[0] ? -1 : 1;
    ship.a = clamp(
      ship.a +
        (height(p[0], p[1] + 14) < s.sea - 0.3 &&
        [
          [60, 0],
          [-60, 0],
          [0, -44],
          [40, -40],
          [-40, -40],
        ].every((o) => height(p[0] + o[0] * big(), p[1] + o[1] * big()) < s.sea - 0.1)
          ? dt
          : -dt * 2.5),
    );
    whale.t += dt;
  } else {
    const p = loop(L.P.ship, 0.5);
    ship.x = p[0];
    ship.y = p[1];
  }
  if (!calm) {
    s.vent = (s.vent || 0) + dt * (s.broke > 0.5 ? 4 : 1.6);
    while (s.vent > 1) {
      s.vent -= 1;
      const [x, y, R] = L.P.vol,
        b = s.broke > 0.5;
      vents.push([
        x + (b ? -0.13 : 0.476) * R + (Math.random() - 0.5) * R * (b ? 0.4 : 0.1),
        y + (b ? 0.1 : -0.55) * R,
        0,
      ]);
    }
    for (const p of vents) {
      p[2] += dt;
      p[0] += dt * (13 + p[2] * 4);
      p[1] -= dt * 21;
    }
    while (vents.length && vents[0][2] > 4) vents.shift();
  }
  if (rail) {
    if (!train.L || train.of !== rail) {
      train.of = rail;
      train.L = [0];
      for (let i = 1; i < rail.length; i++)
        train.L.push(train.L[i - 1] + Math.hypot(rail[i][0] - rail[i - 1][0], rail[i][1] - rail[i - 1][1]));
      train.d = train.L.at(-1) * 0.3;
    }
    const end = train.L.at(-1);
    if (!calm) {
      train.d += train.v * dt * 44 * big();
      if ((train.d > end - 6 && train.v > 0) || (train.d < 6 && train.v < 0)) train.v *= -1;
      train.p = (train.p || 0) + dt;
      if (train.p > 0.35) {
        train.p = 0;
        train.puffs.push([...along(train.d), 0]);
      }
      for (const p of train.puffs) {
        p[2] += dt;
        p[0] += dt * 7;
        p[1] -= dt * 9;
      }
      train.puffs = train.puffs.filter((p) => p[2] < 2.2);
    }
  }
  if (!calm && seen(L.P.vol[0], L.P.vol[1], L.P.vol[2]) && s.t - s.last > (slow ? 0.5 : 0.07)) {
    s.last = s.t;
    s.lick = 1;
  }
  snd?.tick(dt, s);
  view();
}
const grow = (b, dt) => {
    if (b.grow < b.to) {
      b.grow = Math.min(b.to, b.grow + dt * b.rate);
      all = true;
    }
  },
  seen = (x, y, r) => {
    const y0 = scrollY / L.k - L.top - L.rim;
    return y + r > y0 && y - r < y0 + L.Hu;
  };
// ---------------------------------------------------------------- where you are
function view() {
  const y0 = scrollY / L.k - L.top - L.rim,
    mid = [s.x + L.Wu / 2, y0 + L.Hu / 2];
  let z = 1,
    x = mid[0],
    y = mid[1];
  if (s.whole > 0) {
    const Z = L.small ? (L.SW + L.M * 2 + 30) / L.Wu : (L.SW + L.M * 2 + 60) / (L.Wu * 0.6);
    const fx = L.small ? L.SW / 2 : L.SW / 2 + L.Wu * Z * 0.19;
    z = Math.pow(Z, s.whole);
    x = mix(x, fx, s.whole);
    y = L.small ? y + L.Hu * Z * 0.18 * s.whole : y;
    y = clamp(y, -L.top + L.Hu * 0.0, L.SH + L.M);
  }
  if (s.fly) {
    const f = s.fly,
      t = f.t;
    x = mix(f.a[0], f.b[0], t);
    y = mix(f.a[1], f.b[1], t);
    z = Math.exp(Math.log(f.z0) * (1 - t) + Math.sin(t * Math.PI) * f.lift);
    if (f.t >= 1) z = 1;
  }
  if (Math.abs(z - 1) < 0.001) z = 1;
  const k = s.shake * s.shake * 7;
  s.z = z;
  s.cx = x - (L.Wu * z) / 2 + (k ? Math.sin(s.t * 71) * k : 0);
  s.cy = y - (L.Hu * z) / 2 + (k ? Math.cos(s.t * 83) * k : 0);
  const sy = scrollY;
  cv.style.transform = `translate3d(0,${sy - over}px,0)`;
  map.style.transform =
    z === 1 && !k
      ? `translate3d(${-s.cx * L.k}px,0,0)`
      : `translate3d(${(-s.cx * L.k) / z}px,${sy - ((s.cy + L.top + L.rim) * L.k) / z}px,0) scale(${1 / z})`;
}
function fly(x, y, done) {
  const Y = clamp(y, L.Hu / 2 - L.top - L.rim, L.SH + L.M + L.tail - L.Hu / 2),
    X = clamp(x - L.Wu / 2, ...reach()) + L.Wu / 2,
    sy = (Y - L.Hu / 2 + L.top + L.rim) * L.k;
  closeIndex(false);
  if (calm) {
    s.whole = s.wholeTo = 0;
    s.x = X - L.Wu / 2;
    scrollTo({ top: sy, behavior: 'instant' });
    all = true;
    done?.();
    return;
  }
  const a = [s.cx + (L.Wu * s.z) / 2, s.cy + (L.Hu * s.z) / 2],
    far = Math.hypot(a[0] - X, a[1] - Y) / L.Hu;
  s.fly = {
    a,
    b: [X, Y],
    t: 0,
    z0: s.z,
    lift: Math.min(0.95, far * 0.28),
    time: clamp(0.7 + far * 0.3, 0.8, 2.4),
    done,
    sy,
  };
  s.whole = s.wholeTo = 0;
}
function flying(dt) {
  const f = s.fly;
  if (!f) return;
  f.p = Math.min(1, (f.p || 0) + dt / f.time);
  f.t = f.p * f.p * (3 - 2 * f.p);
  if (f.p >= 1) {
    s.fly = null;
    s.x = f.b[0] - L.Wu / 2;
    scrollTo({ top: f.sy, behavior: 'instant' });
    f.done?.();
  }
}
// ---------------------------------------------------------------- what you can do
const say = (t, place) => {
  const p = $('#say');
  p.textContent = t;
  if (place) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Go to ' + place.name;
    b.onclick = () => visit(place);
    p.append(' ', b);
  }
  root.classList.toggle('told', !!t);
  clearTimeout(say.t);
  const off = () =>
    p.matches(':hover') || p.contains(document.activeElement)
      ? (say.t = setTimeout(off, 3000))
      : root.classList.remove('told');
  say.t = setTimeout(off, place ? 40000 : 9000);
};
const places = () => {
  const P = L.P.places;
  const by = (sel, id, kind) =>
    $$(sel).map((e, i) => ({
      name: e.querySelector('a').textContent,
      el: e.querySelector('a'),
      x: P[kind][i][0] + (L.small ? 330 : 120),
      y: P[kind][i][1] + 30,
      dot: P[kind][i],
    }));
  return [
    {
      name: 'Pranav Garg',
      el: null,
      x: L.Wu / 2 + L.vx,
      y: 0,
      dot: [L.P.name.lines[0].x, L.P.name.lines[0].y],
      kind: 'Mountains',
    },
    {
      name: 'Open sea',
      el: $('#q'),
      x: L.P.word.x,
      y: L.P.word.y,
      dot: [L.P.word.x, L.P.word.y],
      kind: 'Islands',
    },
    {
      name: $('#h-studio').textContent,
      el: $('.studio a'),
      x: L.small ? L.P.vol[0] : 660,
      y: L.P.vol[1] + (L.small ? 720 : 70),
      dot: L.P.vol,
      kind: 'Islands',
    },
    ...by('.town', 'talk', 'talk').map((p) => ({ ...p, kind: 'Towns' })),
    ...by('.hamlet', 'post', 'post').map((p) => ({ ...p, kind: 'Villages' })),
    ...by('.station', 'stop', 'stop').map((p) => ({ ...p, kind: 'Stops on the line' })),
  ];
};
const visit = (p) => {
  root.classList.remove('told');
  fly(p.x, p.y, () => {
    p.el?.focus({ preventScroll: true });
    s.ring = [p.dot[0], p.dot[1], 10, 0.8];
  });
};
function raise(t, quick = false) {
  t = t
    .toUpperCase()
    .normalize('NFD')
    .replace(/[^A-Z0-9 .+/:'!&-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 16);
  if (!t) return '';
  const z = L.P.word,
    f = setting(t, z);
  s.word = t;
  s.wait = ['word'];
  drop('wordtown');
  work.postMessage({
    do: 'word',
    ...f,
    pad: 1,
    seed: [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) & 1023, 7),
    quick: quick || calm,
  });
  s.rising = 1;
  return t;
}
const LUCKY = [
    'OTTER',
    'YETI',
    'PICKLE',
    'COMET',
    'NOODLE',
    'WALRUS',
    'BISCUIT',
    'HICCUP',
    'TURNIP',
    'KAZOO',
    'MOTH',
    'WAFFLE',
  ],
  omen = (t) => {
    if (/RAIN|STORM|WET/.test(t)) press2('rain', true);
    if (/SNOW|WINTER|ICE|COLD/.test(t)) {
      s.iceTo = 1;
      s.heal = 14;
    }
    if (/FLOOD|OCEAN/.test(t)) {
      sea.value = 45;
      sea.oninput();
    }
    if (/DRY|DESERT|SUN/.test(t)) {
      press2('rain', false);
      if (/DRY|DESERT/.test(t)) {
        sea.value = -90;
        sea.oninput();
      }
    }
  };
const go = (t) => {
  const w = raise(t);
  if (!w) {
    say('Letters and numbers only, please.');
    return;
  }
  const hit = places().find((p) => p.name.toUpperCase().includes(w) && w.length > 2);
  omen(w);
  say(`${w} is coming up out of the sea.`, hit);
  const inView = seen(L.P.word.x, L.P.word.y, -60) && !s.whole;
  if (!inView) fly(L.P.word.x + (L.small ? 0 : -46), L.P.word.y - (L.small ? 120 : 20));
};
const sea = $('[data-turn=sea]'),
  sunk = $('[data-turn=sun]'),
  press2 = (n, v) => {
    const b = $(`[data-do=${n}]`);
    b.setAttribute('aria-pressed', v);
    s[n + 'To'] = v ? 1 : 0;
    if (calm) {
      s[n] = s[n + 'To'];
      all = true;
    }
  };
sea.oninput = () => {
  const v = +sea.value / 100;
  s.seaTo = v < 0 ? v * 3.1 : v * 11;
  if (calm) {
    s.sea = s.seaTo;
    all = true;
  }
  sea.setAttribute('aria-valuetext', v ? (v < 0 ? 'lower' : 'higher') : 'as printed');
  if (v < -0.62 && !s.found) {
    s.found = 1;
    say('The sea has gone out. There is something written on its floor, further east.');
  }
};
sunk.oninput = () => {
  s.sunTo = (+sunk.value * Math.PI) / 180;
  if (calm) {
    s.sun = s.sunTo;
    all = true;
  }
};
const LEFT = [
  'like a star',
  'with a lagoon',
  'like a snail',
  'with a face',
  'like a question',
  'like a heart',
];
function boom() {
  s.booms++;
  const n = s.booms,
    [x, y, R] = L.P.vol,
    kind = (n - 1 + seed) % 6,
    was = read(ORDERS[s.spell]),
    next = (s.spell + 1) % ORDERS.length;
  s.brokeTo = 1;
  s.flash = calm ? 0 : 0.75;
  s.shake = calm ? 0 : 1;
  s.ring = calm ? [0, 0, 0, 0] : [x, y, R * 0.3, 1.2];
  s.glee = 5;
  respell(next);
  work.postMessage({
    do: 'isle',
    kind,
    turn: kind === 0 || kind === 2 ? Math.random() * TAU : (Math.random() - 0.5) * 0.5,
    seed: Math.floor(Math.random() * 900),
    quick: calm,
  });
  s.rising = 1;
  const odd = n % 5,
    extra = [
      ' The contour lines came loose.',
      '',
      ' All the mountains turned inside out.',
      ' It jolted the printing plates.',
      ' It also started a small ice age.',
    ][odd];
  if (odd === 2) s.invTo = 1;
  if (odd === 3) s.slipTo = 1;
  if (odd === 4) s.iceTo = 1;
  if (odd === 0) s.crawl = calm ? 0 : 12;
  s.heal = 13;
  if (calm) {
    s.broke = 1;
    s.inv = s.invTo;
    s.slip = s.slipTo;
    s.ice = s.iceTo;
    s.heal = 0;
    all = true;
  }
  snd?.boom();
  const turned = was ? `${was} is ${read(ORDERS[next])} now, and there` : 'There';
  say(`${turned} is a new island ${LEFT[kind]}.${extra}`);
}
const seed = pin !== null ? 0 : Math.floor(Math.random() * 6);
let snd = null;
const DO = {
  surprise() {
    let t;
    do t = LUCKY[Math.floor(Math.random() * LUCKY.length)];
    while (t === s.word);
    $('#q').value = t.toLowerCase();
    go(t);
  },
  rain() {
    press2('rain', !s.rainTo);
    say(s.rainTo ? 'Rain. The rivers are filling.' : '');
  },
  bomb() {
    if (s.burn > 0) return;
    if (s.brokeTo) {
      s.heal = 0;
      s.brokeTo = s.invTo = s.slipTo = s.iceTo = 0;
      if (calm) {
        s.broke = s.inv = s.slip = s.ice = 0;
      }
    }
    if (calm) {
      boom();
      if (s.heal === 0) all = true;
    } else s.burn = 1.5;
  },
  whole() {
    s.wholeTo ? closeIndex(true) : openIndex();
  },
  async sound(b) {
    if (snd) {
      snd.off();
      snd = null;
    } else snd = (await import('./atlas/sound.js')).sound();
    b.setAttribute('aria-pressed', !!snd);
  },
};
const index = $('#index');
function openIndex() {
  index.textContent = '';
  const groups = {};
  for (const p of places()) (groups[p.kind] ||= []).push(p);
  for (const k in groups) {
    const h = document.createElement('p'),
      u = document.createElement('ul');
    h.textContent = k;
    u.className = 'list';
    for (const p of groups[k]) {
      const li = document.createElement('li'),
        b = document.createElement('button');
      b.type = 'button';
      b.textContent = p.name;
      b.onclick = () => visit(p);
      const see = () => {
        s.ring = [p.dot[0], p.dot[1], 30, 1];
        if (!calm && s.whole > 0.5)
          scrollTo({ top: Math.max(0, (p.dot[1] - L.Hu / 2 + L.top + L.rim) * L.k), behavior: 'smooth' });
      };
      b.onfocus = b.onpointerenter = see;
      li.append(b);
      u.append(li);
    }
    index.append(h, u);
  }
  index.hidden = false;
  root.classList.add('far');
  s.wholeTo = 1;
  if (calm) s.whole = 1;
  $('[data-do=whole]').setAttribute('aria-expanded', true);
  all = true;
}
function closeIndex(back) {
  if (index.hidden) return;
  const had = index.contains(document.activeElement);
  index.hidden = true;
  root.classList.remove('far');
  s.wholeTo = 0;
  if (calm) s.whole = 0;
  $('[data-do=whole]').setAttribute('aria-expanded', false);
  if (back && had) $('[data-do=whole]').focus();
  all = true;
}
addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-do]');
  if (b) DO[b.dataset.do]?.(b);
});
$('.ask').onsubmit = (e) => {
  e.preventDefault();
  go($('#q').value || $('#q').placeholder);
  if (L.small) $('#q').blur();
};
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeIndex(true);
  if (/^(INPUT|BUTTON)$/.test(document.activeElement?.tagName)) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    s.push = (e.key === 'ArrowLeft' ? -1 : 1) * 900;
  }
});
// water finds its way down from wherever you tap
function touch(x, y) {
  const P = L.P,
    [vx, vy, R] = P.vol,
    f = P.dog,
    F = smooth(0, 1, s.ran);
  if (Math.hypot(x - mix(f[0], f[2], F), y - mix(f[1], f[3], F)) < P.half * 0.8) {
    s.slid = s.slid ? 0 : 1;
    if (s.spell) {
      s.glee = 2;
    }
    snd?.flap();
    return;
  }
  if (Math.hypot(x - vx, y - vy) < R * 0.9) return DO.bomb();
  const i = tiles().findIndex(
    (t, i) => s.up[i] > 0.5 && Math.max(Math.abs(x - t.x), Math.abs(y - t.y)) < P.half,
  );
  if (i >= 0) {
    s.dip = i;
    s.ring = [x, y, 4, 0.7];
    snd?.flap();
    return;
  }
  pour(x, y);
}
function pour(x, y) {
  const P = L.P;
  let X = Math.floor(x / 4),
    Y = Math.floor(y / 4);
  if (X < 1 || Y < 1 || X >= P.gw - 1 || Y >= P.gh - 1) return;
  const h = (a, b) => H[a + b * P.gw];
  if (h(X, Y) <= s.sea) {
    s.ring = [x, y, 2, 0.55];
    snd?.drop();
    return;
  }
  const p = [[x, y]],
    been = new Set();
  let full = h(X, Y);
  for (let k = 0; k < 900; k++) {
    been.add(X + Y * P.gw);
    let b = null;
    for (let r = 1; r < 9 && !b; r++)
      for (let j = -r; j <= r; j++)
        for (let i = -r; i <= r; i++) {
          if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
          const u = X + i,
            v = Y + j;
          if (u < 1 || v < 1 || u >= P.gw - 1 || v >= P.gh - 1 || been.has(u + v * P.gw)) continue;
          const d = (full - h(u, v)) / Math.hypot(i, j);
          if (d > 0 && (!b || d > b[2])) b = [u, v, d];
        }
    if (!b) break;
    X = b[0];
    Y = b[1];
    full = h(X, Y);
    p.push([X * 4 + 2, Y * 4 + 2]);
    if (full <= s.sea) break;
  }
  if (p.length < 4) return;
  const pen = new Pen(),
    q = soft(p, 3);
  pen.line(q, (t) => (1 + t * 1.9) * big(), [0.16, 0.47, 0.72, 0.96], { kind: 1 });
  streams.push({
    mesh: pen.mesh(g),
    grow: calm ? 1 : 0,
    to: 1,
    rate: clamp(60 / p.length, 0.4, 1.6),
    mask: 1,
    age: 0,
  });
  if (streams.length > 7) streams.shift().mesh.drop();
  all = true;
  snd?.drop();
}
const spot = (e) => {
    const z = s.z / L.k;
    return [s.cx + e.clientX * z, s.cy + e.clientY * z];
  },
  hand = { on: 0, v: [0, 0] };
table.addEventListener('pointerdown', (e) => {
  if (e.button || e.target.closest('a,button,input,.note,li')) return;
  Object.assign(hand, {
    on: 1,
    x: e.clientX,
    y: e.clientY,
    go: 0,
    id: e.pointerId,
    v: [0, 0],
    t: performance.now(),
    touch: e.pointerType === 'touch',
  });
});
addEventListener('pointermove', (e) => {
  if (hand.on && e.pointerId === hand.id) {
    const dx = e.clientX - hand.x,
      dy = e.clientY - hand.y;
    if (!hand.go && Math.hypot(dx, dy) < 5) return;
    if (!hand.go) {
      hand.go = 1;
      root.classList.add('grip');
      try {
        table.setPointerCapture(e.pointerId);
      } catch {}
    }
    const n = performance.now(),
      dt = Math.max(8, n - hand.t);
    hand.t = n;
    const z = s.z;
    s.x = clamp(s.x - (dx / L.k) * z, ...reach());
    if (!hand.touch) scrollBy({ top: -dy * z, behavior: 'instant' });
    hand.v = [
      mix(hand.v[0], (-dx / L.k / dt) * 1000, 0.4),
      hand.touch ? 0 : mix(hand.v[1], (-dy / dt) * 1000, 0.4),
    ];
    hand.x = e.clientX;
    hand.y = e.clientY;
  } else if (e.pointerType === 'mouse' && !calm)
    s.leanTo = (e.clientX / W - 0.5) * 1.1 + (e.clientY / V - 0.5) * -0.35;
});
const let2 = (e) => {
  if (!hand.on || e.pointerId !== hand.id) return;
  hand.on = 0;
  root.classList.remove('grip');
  if (!hand.go && e.type === 'pointerup') touch(...spot(e));
  if (hand.go && performance.now() - hand.t < 90 && !calm) hand.fling = 1;
};
addEventListener('pointerup', let2);
addEventListener('pointercancel', let2);
document.addEventListener('focusin', (e) => {
  if (!map.contains(e.target)) return;
  const r = e.target.getBoundingClientRect();
  if (s.z === 1 && (r.right > W - 8 || r.left < 8) && r.width < W) {
    s.x = clamp(s.x + (r.right > W - 8 ? r.right - W + 30 : r.left - 30) / L.k, ...reach());
  }
});
document.addEventListener(
  'scroll',
  () => {
    if (!s.fly && !raf) wake();
  },
  { passive: true },
);
// ---------------------------------------------------------------- the clock
let raf = 0,
  then = 0,
  slow = false,
  met = false;
const slows = [];
function frame(now) {
  raf = 0;
  if (dead) return;
  const gap = Math.max(0, now - then);
  then = now;
  const dt = clamp(gap / 1000, 0.001, 0.05);
  if (gap > 4 && gap < 1500) {
    slows.push(gap);
    if (slows.length > 24) {
      const m = [...slows].sort((a, b) => a - b)[12];
      slows.length = 0;
      if (m > 24 && quality > 0.45 && !(pin !== null)) {
        quality = Math.max(0.45, quality * (m > 60 ? 0.7 : 0.85));
        size();
      }
      slow = m > 90;
    }
  }
  move(dt);
  flying(dt);
  tick(dt);
  if (!met && !s.word && ready && seen(L.P.word.x, L.P.word.y, -120) && !s.whole && !s.fly) {
    met = true;
    raise('MANGO');
  }
  draw();
  wake();
}
function move(dt) {
  if (hand.fling) {
    const f = Math.exp(-3.2 * dt);
    hand.v = hand.v.map((v) => v * f);
    s.x = clamp(s.x + hand.v[0] * dt, ...reach());
    if (Math.abs(hand.v[1]) > 20) scrollBy({ top: hand.v[1] * dt, behavior: 'instant' });
    if (Math.hypot(...hand.v) < 24) hand.fling = 0;
  }
  if (s.push) {
    s.x = clamp(s.x + s.push * dt, ...reach());
    s.push *= Math.exp(-4 * dt);
    if (Math.abs(s.push) < 10) s.push = 0;
  }
}
const wake = () => {
  if (!raf && !document.hidden && !dead && !(pin !== null && s.held)) raf = requestAnimationFrame(frame);
};
document.addEventListener('visibilitychange', () => {
  then = performance.now();
  wake();
});

addEventListener('resize', () => {
  if (!innerWidth || !innerHeight) return;
  if (L.small && Math.abs(root.clientWidth - W) < 2 && Math.abs(innerHeight - V) < 140) return;
  lay();
  tick(0.001);
  draw();
});
cv.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  fail();
});
const stand = (u) => {
  const i = Math.min(5, Math.floor(u)),
    a = L.stops[i],
    b = L.stops[Math.min(5, i + 1)];
  if (u >= 6) {
    scrollTo({ top: L.stops[3] * L.k, behavior: 'instant' });
    openIndex();
    s.whole = 1;
  } else scrollTo({ top: Math.max(0, (mix(a, b, u - i) + L.top + L.rim) * L.k), behavior: 'instant' });
};
window.world = {
  s,
  L: () => L,
  g,
  run(n) {
    for (let i = 0; i < n; i++) {
      move(0.05);
      flying(0.05);
      tick(0.05);
    }
    draw();
    return n;
  },
  step(n) {
    for (let i = 0; i < n; i++) {
      move(0.05);
      flying(0.05);
      tick(0.05);
    }
  },
  DO,
  go,
  raise,
  pour,
  visit,
  places,
  H: () => H,
  fit() {
    lay();
    view();
    draw();
  },
  get ready() {
    return ready;
  },
  settle: () =>
    new Promise((r) => {
      const f = () => (ready && !s.wait.length && !s.rising ? r() : setTimeout(f, 60));
      f();
    }),
};
window.photograph = async (u, warm = 0) => {
  stand(u);
  world.step(warm);
  view();
  draw();
};
root.classList.add('lit');
lay();
tick(0.001);
draw();
if (pin !== null || calm) {
  s.held = pin !== null;
  await world.settle();
  if (pin !== null) stand(pin);
  world.step(pin !== null ? 20 : 1);
  all = true;
  draw();
  document.title = title + ' ready';
  if (pin === null) wake();
} else wake();
