// One wall. The page scrolls as usual; every stop is a new piece painted over the last, and the wall remembers all of it.
import './words.js';
import {
  open,
  gl,
  soft,
  Program,
  Sheet,
  Dabs,
  picture,
  WHOLE,
  cover,
  square,
  TAU,
  clamp,
  mix,
  smooth,
  rng,
} from './spray/gl.js';
import { WALL, LIT, THING_V, THING_F, PUFF_F } from './spray/light.js';
import { DAB_V, WIDE_V, WHEN, ROLL, DUST, LAY, SPRAY, STICK_V, STICK_F } from './spray/paint.js';
import { PIECES, PAST, hex } from './spray/pieces.js';
import { Art, cut, letters, at } from './spray/art.js';
import { FAT } from './spray/letters.js';
import { sheet, CELLS, PAINTS } from './spray/props.js';
import { Hand, CAPS, FAR } from './spray/can.js';
import { sounds } from './spray/sound.js';

let W = 0,
  H = 0,
  small = false,
  short = false;
const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still'),
  pinned = q.has('u'),
  any = Math.random;
const canvas = $('.world');
open(canvas);
if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float'))
  throw new Error('no fine sheets');
canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
canvas.addEventListener('webglcontextrestored', () => location.reload());
if (innerWidth > 1 && !(innerWidth > innerHeight && innerHeight < 480)) {
  // the words first, on bare plaster
  const i = q.has('u') ? +q.get('u') || 0 : scrollY / innerHeight,
    w = $$('.words');
  shape();
  const n = clamp(Math.round(i), 0, w.length - 1),
    dark = n > 1 && n < 5;
  root.style.setProperty('--wait', dark ? '#2b2338' : '#cdbfa3');
  root.style.setProperty('--top', dark ? '#f7efdf' : '#17161c');
  root.classList.add('lit');
  w[n].classList.add('on');
  await new Promise((go) => {
    requestAnimationFrame(() => setTimeout(go));
    setTimeout(go, 200);
  });
}
const G = {
    wall: new Program(WHOLE, WALL),
    dust: new Program(WHOLE, DUST),
    when: new Program(DAB_V, WHEN),
    roll: new Program(DAB_V, ROLL),
    lay: new Program(WHOLE, LAY),
    spray: new Program(WIDE_V, SPRAY),
    stick: new Program(STICK_V, STICK_F),
    lit: new Program(WHOLE, LIT),
    thing: new Program(THING_V, THING_F),
    puff: new Program(THING_V, PUFF_F),
  },
  dabs = new Dabs();
const wall = new Sheet('col', 'four'),
  dust = new Sheet('col'),
  now = new Sheet('col', 'col', 'one'),
  blank = new Sheet('col', 'col'),
  snap = new Sheet('col', 'col');
dust.wrap = gl.MIRRORED_REPEAT;
const under = PIECES.map(() => new Sheet('col', 'col')),
  known = [],
  made = [],
  mine = PIECES.map(() => new Sheet('col', 'col')),
  drawn = [],
  hand = new Hand(),
  say = sounds(),
  stops = $$('.stop'),
  signs = $$('.words'),
  cans = $('.cans'),
  touch = matchMedia('(hover: none)').matches,
  N = PIECES.length;
for (const k in hand.walls)
  hand.walls[k] = hand.walls[k].filter(
    (s) =>
      s.k === 9 ||
      (s.k === 8 && typeof s.t === 'string' && FAT[s.t] && PAINTS[s.c]) ||
      (CAPS[s.k] && FAR[s.f] && PAINTS[s.c]),
  );
let S = 1,
  V = 1,
  B = null,
  t = 0,
  pos = 0,
  piece = 0,
  Q = 1,
  art,
  leaf,
  plain = false,
  quality = soft && !pinned && !still ? 0.6 : 1,
  dirty = true,
  patch = null,
  flashy = 0,
  shake = 0,
  lamp = 1,
  flick = 0;
const bomb = { on: 0, t: 0, r: 0 },
  mouse = {
    x: -999,
    y: -999,
    down: false,
    seen: false,
    stroke: null,
    px: 0,
    py: 0,
    vx: 0,
    tilt: 0,
    spray: 0,
    turn: 0,
    at: 0,
  },
  bits = [],
  papers = [],
  moths = [0, 1, 2, 3].map((i) => ({ a: i * 1.7, s: 1 + i * 0.23 })),
  snail = { x: 0.12, c: null, blink: 0 };
try {
  const c = localStorage.getItem('spray-snail');
  if (/^#[0-9a-f]{6}$/i.test(c || '')) snail.c = c;
} catch {}

/* ---- where things are ---- */
const rect = (e) => {
  const r = e.getBoundingClientRect();
  return [r.left, r.top, r.right, r.bottom];
};
function shape() {
  W = innerWidth;
  H = innerHeight;
  small = W < H * 0.95;
  short = small && H < 700;
  root.classList.toggle('short', short);
  root.style.setProperty('--foot', (small ? (short ? 64 : 104) : 78) + 'px');
  root.style.setProperty('--h', H + 'px');
}
function measure() {
  shape();
  const foot = small ? (short ? 64 : 104) : 78,
    g = H - foot,
    k = small ? W / 660 : Math.min(W / 1440, H / 880);
  B = { small, ground: g, top: 46, scale: k };
  B.words = stops.map((s, i) =>
    i === 4
      ? [rect(s.querySelector('h2')), ...[...s.querySelectorAll('li, .go')].map(rect)]
      : [...s.querySelectorAll('.copy')].map(rect),
  );
  B.nav = rect($('.top'));
  if (small) {
    // the pieces take whatever wall the words leave free
    const e = 10 + 22 * k,
      y = 56 + 6 * k,
      room = (i) => B.words[i][0][1] - 14 - e - y,
      h0 = room(0);
    B.name = [
      [14 + 14 * k, y, W - 26 - 32 * k, h0 * 0.485],
      [14 + 20 * k, y + h0 * 0.515, W - 36 - 52 * k, h0 * 0.485],
    ];
    const dt = B.words[1][0][1] - 14,
      R = Math.min(W * 0.27, (dt - 22) / 2.28);
    B.disc = [W * 0.5, 18 + (dt - 18) / 2, R];
    B.word = [16 + 12 * k, y + 8, W - 40 - 42 * k, room(2) - 6 - 26 * k];
    const th = Math.max(40, Math.min(room(3) - 14, W * 0.82)),
      tw = Math.min(W - 34 - 54 * k, th * 3);
    B.talk = [16 + 20 * k, y + 14, tw, th];
    const p = B.words[4].at(-1),
      l = g - 46 - p[1],
      u = Math.max(26, Math.min(W * 0.25, l * 0.52));
    B.brolly = [W - u - 24, p[1] + 10 + u * 0.8 + Math.max(0, l - u * 1.9) * 0.5, u];
    const w = B.words[5][0][3] + 22,
      v = Math.min(g - 62 - w, W * 1.0);
    B.you = [W * 0.1, w + Math.max(0, g - 62 - w - v) * 0.5, W * 0.78, v];
  } else {
    B.name = [
      [W * 0.05, 66, W * 0.885, (g - 66) * 0.42],
      [W * 0.075, 66 + (g - 66) * 0.5, W * 0.575, (g - 66) * 0.4],
    ];
    B.disc = [W * 0.275, g * 0.475, Math.min(W * 0.225, g * 0.41)];
    B.word = [W * 0.055, g * 0.11, W * 0.87, Math.min(g * 0.42, (B.words[2][0][1] - 34 - g * 0.11) * 0.74)];
    B.talk = [W * 0.05, g * 0.24, W * 0.48, g * 0.44];
    B.brolly = [W * 0.8, g * 0.45, W * 0.165];
    B.you = [W * 0.53, g * 0.3, W * 0.4, g * 0.42];
  }
  B.name.block = small ? [-9, 12] : [-23 * k, 27 * k];
  B.name.tilt = small ? -0.008 : -0.018;
  const n = rect(signs[1].querySelector('.next')),
    a = rect(signs[1].querySelector('.copy')),
    y0 = a[3] + (small ? 16 : 30),
    y1 = n[1] - (small ? 16 : 30),
    y2 = y1 - y0;
  let z = Math.min((n[2] - n[0]) / 5.9, y2 * 0.82, small ? 78 : 150),
    x0 = a[0],
    ym = (y0 + y1) / 2;
  if (z < 40) {
    const g = document.createRange();
    g.selectNodeContents(signs[1].querySelector('h3'));
    const h = g.getBoundingClientRect();
    x0 = h.right + 14;
    z = Math.min(small ? 44 : 52, ((small ? W - 14 : n[2] + 10) - x0) / 5.95);
    ym = h.top + h.height / 2;
  }
  B.paper = [0, 1, 2, 3, 4].map((i) => [
    x0 + z * (0.42 + i * 1.02),
    ym + ([2, -4, 3, -3, 4][i] * z) / 60,
    z,
    [-0.05, 0.03, -0.03, 0.06, -0.04][i],
  ]);
  B.fizz = [x0 + z * 5.35, ym - z * 0.02, z * 1.22];
  B.slaps = [...signs[5].querySelectorAll('.links a')].map((e, i) => {
    const r = rect(e),
      w = Math.max(r[2] - r[0] + 34, small ? 104 : 138);
    return [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2 - 3, w, [-0.05, 0.035, -0.02, 0.05, -0.035, 0.03][i % 6]];
  });
  B.course = small ? 18 : 23 * Math.max(0.8, k);
  B.lamp = small ? [W * 0.665, 24] : [W * 0.5, 34];
}
function resize() {
  measure();
  const dpr = devicePixelRatio || 1,
    most = soft ? (pinned || still ? 2.2e6 : 0.9e6) : small ? 1.5e6 : 2.4e6;
  S = Math.min(dpr, Math.sqrt(most / (W * H)));
  fine();
  for (const s of [wall, dust, now, blank]) s.size(W * S, H * S);
  made.forEach(drop);
  made.length = known.length = drawn.length = 0;
  const u = {
    uS: S,
    uSize: [W, H],
    uC: B.course,
    uGround: B.ground,
    uTop: 0,
    uPatch: small
      ? [W * 0.86, B.ground * 0.8, W * 0.3, B.ground * 0.15]
      : [W * 0.87, B.ground * 0.84, W * 0.19, B.ground * 0.22],
  };
  wall.begin();
  G.wall.use(u);
  cover();
  dust.begin();
  G.dust.use(u);
  cover();
  blank.begin([0, 0, 0, 0], [0.05, 0, 0, 0]);
  hand.size(W, B.ground, small ? 0.62 : B.scale, B.course);
  dirty = true;
}
const fine = () => {
  V = Math.min(devicePixelRatio || 1, S * 1.0) * quality;
  canvas.width = Math.max(2, Math.round(W * V));
  canvas.height = Math.max(2, Math.round(H * V));
};

/* ---- pieces, and the wall under each of them ---- */
const splat = (list, prog, extra) => {
    prog.use({ uSize: [W, H], uS: S, ...extra });
    dabs.draw(list);
  },
  drop = (p) => {
    if (!p) return;
    gl.deleteTexture(p.fill);
    gl.deleteTexture(p.line);
    p.when.free();
    p.rolls.free();
  };
function get(n) {
  // the pictures of one piece, made when they are needed; n -1 is what was there before
  if (made[n + 1]) return made[n + 1];
  const s = Math.min(S, soft && !pinned ? 1 : 1.5),
    p = (n < 0 ? PAST : PIECES[n])(W, H, s, B),
    A = p.A;
  p.big = Math.log2(s);
  p.calm = new Float32Array(32);
  [...(B.words[n] || []).slice(0, 7), B.nav].forEach((r, i) =>
    p.calm.set([(r[0] + r[2]) / 2, (r[1] + r[3]) / 2, (r[2] - r[0]) / 2 + 10, (r[3] - r[1]) / 2 + 8], i * 4),
  );
  p.fill = picture(A.fill);
  p.line = picture(A.line, { flat: true });
  const half = Math.min(1, S * 0.6);
  p.when = new Sheet('four', 'four').size(W * half, H * half);
  p.rolls = new Sheet('col').size(W * half, H * half);
  const L = [];
  p.way = [[], [], [], []];
  for (const w of A.ways) {
    let sum = 0;
    const len = w.pts.map((q, i) =>
      i ? (sum += Math.hypot(q[0] - w.pts[i - 1][0], q[1] - w.pts[i - 1][1])) : 0,
    );
    for (let i = 1; i < w.pts.length; i++) {
      const a = w.pts[i - 1],
        b = w.pts[i],
        t0 = mix(w.t0, w.t1, len[i - 1] / (sum || 1)),
        t1 = mix(w.t0, w.t1, len[i] / (sum || 1));
      L.push(a[0], a[1], b[0], b[1], t0, t1, w.w, w.soft, w.kind, ...(w.rgb || [0, 0, 0]));
      if (w.w > 9) p.way[w.kind].push([t0, t1, a, b, w.w, w.rgb]);
    }
  }
  p.when.begin([99, 0, 99, 0], [99, 0, 99, 0]);
  gl.enable(gl.BLEND);
  gl.blendEquation(gl.MIN);
  gl.blendFunc(gl.ONE, gl.ONE);
  splat(L, G.when);
  gl.blendEquation(gl.FUNC_ADD);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  p.rolls.begin([0, 0, 0, 0]);
  const R = [];
  for (let i = 0; i < L.length; i += 12) if (L[i + 8] === 0) R.push(...L.slice(i, i + 12));
  splat(R, G.roll, { uS: half });
  gl.disable(gl.BLEND);
  p.way.forEach((l) => l.sort((a, b) => a[0] - b[0]));
  A.fill.width = A.line.width = 0;
  return (made[n + 1] = p);
}
const shift = (n) => [
    n & 1 ? -1 : 1,
    n & 2 ? -1 : 1,
    (((n * 5) % 7) - 3) * 0.022,
    (((n * 3) % 5) - 2) * 0.034,
  ],
  blastOf = (n) => (n === 1 && bomb.r > 0 ? [B.disc[0], B.disc[1], bomb.r, 1] : [0, 0, 0, 0]);
function lay(to, from, n, at, box = null) {
  const p = get(n),
    v = n >= 0 && at >= 1 && drawn[n] ? mine[n] : null;
  to.begin();
  if (box) {
    gl.enable(gl.SCISSOR_TEST);
    const x0 = clamp(Math.floor(box[0] * S), 0, to.w),
      y0 = clamp(Math.floor(box[1] * S), 0, to.h);
    gl.scissor(
      x0,
      y0,
      clamp(Math.ceil(box[2] * S), 0, to.w) - x0,
      clamp(Math.ceil(box[3] * S), 0, to.h) - y0,
    );
  }
  G.lay.use({
    uC: from.t[0],
    uM: from.t[1],
    uWall: wall.t[1],
    uDust: dust.t[0],
    uFill: p.fill,
    uLine: p.line,
    uTA: p.when.t[0],
    uTB: p.when.t[1],
    uRoll: p.rolls.t[0],
    uVC: (v || blank).t[0],
    uVM: (v || blank).t[1],
    uRaw: wall.t[0],
    uOldC: (known[0] ? under[0] : from).t[0],
    uOldM: (known[0] ? under[0] : from).t[1],
    uS: S,
    uQ: at,
    uMetal: p.metal,
    uFluo: p.fluo,
    uPeel: p.peel,
    uHasV: v ? 1 : 0,
    uAfter: n === 1 && bomb.r > 0 ? 1 : 0,
    uBig: p.big,
    uSize: [W, H],
    uShift: shift(n + 2),
    uInk: new Float32Array(p.ink.flatMap((c) => hex(c))),
    uBlast: blastOf(n),
    uCalm: p.calm,
  });
  cover();
  gl.disable(gl.SCISSOR_TEST);
}
function base(n) {
  // what the wall looked like before piece n
  if (known[n]) return under[n];
  const u = under[n];
  if (!n) {
    u.size(W * S, H * S);
    lay(u, { t: [wall.t[0], blank.t[1]] }, -1, 1.3);
    drop(made[0]);
    made[0] = null;
  } else {
    const b = base(n - 1);
    fill(n - 1);
    u.size(W * S, H * S);
    lay(u, b, n - 1, 1.3);
  }
  known[n] = 1;
  return u;
}
const forget = (n) => {
  for (let k = n + 1; k < N; k++) known[k] = 0;
};

/* ---- what is stuck or painted on top of piece n: papers, stickers, and the visitor's own ---- */
const over = (f) => {
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  f();
  gl.disable(gl.BLEND);
};
const turn = (w, h, a) => [Math.cos(a) * w, Math.sin(a) * w, -Math.sin(a) * h, Math.cos(a) * h];
function stick(n, tex, c, x, y, w, h, a, { kind = 0, stuff = [0.34, 0.16, 0, 0], seed = 0, thin = 0 } = {}) {
  const m = mine[n],
    calm = get(n).calm;
  gl.bindFramebuffer(gl.FRAMEBUFFER, m.f);
  gl.viewport(0, 0, m.w, m.h);
  over(() => {
    const b = under[n];
    G.stick.use({
      uSize: [W, H],
      uAt: [x, y],
      uTurn: turn(w, h, a),
      uCell: c.slice(0, 4),
      uArt: tex,
      uOldC: (b.t || blank.t)[0],
      uOldM: (b.t || blank.t)[1],
      uDust: dust.t[0],
      uKind: kind,
      uCalm: calm,
      uThin: thin,
      uSeed: seed,
      uStuff: stuff,
    });
    square();
  });
}
const pour = (n) => {
  if (!hand.out.length) return;
  const m = mine[n];
  gl.bindFramebuffer(gl.FRAMEBUFFER, m.f);
  gl.viewport(0, 0, m.w, m.h);
  over(() => splat(hand.out, G.spray, { uCalm: get(n).calm }));
  hand.out.length = 0;
};
const blankSheet = (n) => {
  mine[n].size(W * S, H * S).begin([0, 0, 0, 0], [0, 0, 0, 0]);
};
function fill(n) {
  // put the visitor's things for stop n back on the wall
  if (drawn[n] != null) return;
  const list = hand.walls[n] || [],
    own = n === 1 || n === 5;
  if (!list.length && !own) {
    drawn[n] = 0;
    return;
  }
  blankSheet(n);
  drawn[n] = 1;
  if (n === 1)
    for (const p of posters())
      stick(1, art, CELLS[p.c], p.x, p.y, p.w, p.h, p.a, { stuff: [0.4, 0.14, 0, 0] });
  if (n === 5)
    B.slaps.forEach((s, i) =>
      stick(5, art, CELLS['slap' + (i % 5)], s[0], s[1], s[2], s[2] / 1.6, s[3], {
        stuff: [0.3, 0.72, 0, 0],
      }),
    );
  const runs = hand.runs;
  hand.runs = [];
  for (const s of list) {
    if (s.k === 9) {
      pour(n);
      hand.runs.forEach(() => 0);
      base(n);
      stick(
        n,
        art,
        [0, 0, 1, 1],
        (s.p[0] / 1e4) * W,
        (s.p[1] / 1e4) * B.ground,
        (s.p[2] / 1e4) * W,
        (s.p[2] / 1e4) * W,
        0,
        { kind: 1, seed: (s.p[0] % 97) / 97 },
      );
    } else if (s.k === 8) {
      pour(n);
      letter(n, s);
    } else hand.again(s);
  }
  for (let i = 0; i < 700 && hand.runs.length; i++) hand.flow(0.05);
  pour(n);
  hand.runs = runs;
  hand.box = null;
}
const posters = (all = bomb.r > 0 || cater) => {
  const z = B.paper,
    l = z.slice(0, all ? 5 : 3).map(([x, y, w, a], i) => ({ c: 't' + i, x, y, w, h: w, a })),
    [x, y, w] = B.fizz;
  l.push({
    c: all ? 'fizz1' : 'fizz0',
    x: all ? x : z[4][0] - z[4][2] * 0.3,
    y,
    w: w * 0.83,
    h: w,
    a: all ? 0.06 : -0.03,
  });
  return l;
};
const cache = {};
function letter(n, s) {
  // one fat letter from the keyboard
  const c = PAINTS[s.c][1],
    id = s.t + s.c,
    z = (s.p[2] / 1e4) * W;
  if (!cache[id]) {
    const A = new Art(200, 200, 1, 3),
      L = [cut(s.t, at(38, 48, 1, 1, ((s.t.charCodeAt(0) % 5) - 2) * 0.05), FAT)];
    const dark = PAINTS[s.c][0] === 'Black';
    letters(A, L, {
      line: 11,
      block: [7, 9],
      side: () => (dark ? '#8a8a90' : '#17161c'),
      shine: 5,
      fill(x, b) {
        x.fillStyle = c;
        x.fillRect(0, 0, 200, 200);
        x.fillStyle = 'rgba(255,255,255,.16)';
        x.fillRect(0, 0, 200, 90);
      },
    });
    const y = A.f,
      m = A.l.getImageData(0, 0, 200, 200),
      d = y.getImageData(0, 0, 200, 200),
      e = d.data,
      i0 = dark ? 235 : 18;
    for (let i = 0; i < e.length; i += 4) {
      const a = m.data[i] / 255,
        g = m.data[i + 1] / 255;
      for (let j = 0; j < 3; j++) e[i + j] = mix(mix(e[i + j], i0, a), 255, g);
      e[i + 3] = Math.max(e[i + 3], m.data[i], m.data[i + 1]);
    }
    y.putImageData(d, 0, 0);
    cache[id] = picture(A.fill);
  }
  stick(n, cache[id], [0, 0, 1, 1], (s.p[0] / 1e4) * W, (s.p[1] / 1e4) * B.ground, z * 2, z * 2, 0, {
    stuff: [0.22, 0.5, PAINTS[s.c][2], 0],
    seed: 0.3,
    thin: 0.62,
  });
  return z;
}

/* ---- the light, stop by stop ---- */
const AIR = [
  {
    sun: [-0.72, -0.5, 0.42],
    sunC: [3.9, 2.75, 1.55],
    sky: [0.4, 0.52, 0.8],
    low: [0.3, 0.23, 0.17],
    lampC: [0, 0, 0],
    mono: 0,
    uv: 0.1,
    leaves: 0.74,
    exp: 0.9,
    roof: 0.4,
    rain: 0,
    torch: 0,
    top: 0,
  },
  {
    sun: [-0.86, -0.26, 0.4],
    sunC: [3.7, 2.15, 1.05],
    sky: [0.44, 0.52, 0.78],
    low: [0.32, 0.22, 0.17],
    lampC: [0, 0, 0],
    mono: 0,
    uv: 0.1,
    leaves: 0.6,
    exp: 0.96,
    roof: 0.3,
    rain: 0,
    torch: 0,
    top: 0,
  },
  {
    sun: [-0.95, 0.05, 0.3],
    sunC: [0.55, 0.2, 0.12],
    sky: [0.62, 0.8, 1.42],
    low: [0.5, 0.26, 0.3],
    lampC: [1.5, 0.82, 0.26],
    mono: 0.2,
    uv: 0.16,
    leaves: 0,
    exp: 1.12,
    roof: 0.3,
    rain: 0,
    torch: 0,
    top: 1,
  },
  {
    sun: [0, -1, 0.3],
    sunC: [0, 0, 0],
    sky: [0.075, 0.1, 0.22],
    low: [0.05, 0.05, 0.08],
    lampC: [7.6, 3.9, 0.75],
    mono: 0.72,
    uv: 0.95,
    leaves: 0,
    exp: 1.18,
    roof: 0.3,
    rain: 0,
    torch: 1,
    top: 1,
  },
  {
    sun: [0.4, -0.8, 0.4],
    sunC: [0, 0, 0],
    sky: [0.38, 0.5, 0.72],
    low: [0.16, 0.17, 0.21],
    lampC: [2.7, 1.5, 0.46],
    mono: 0.3,
    uv: 0.2,
    leaves: 0,
    exp: 1.12,
    roof: 0.3,
    rain: 1,
    torch: 0.25,
    top: 1,
  },
  {
    sun: [0.8, -0.34, 0.42],
    sunC: [3.2, 1.95, 1.55],
    sky: [0.52, 0.6, 0.92],
    low: [0.34, 0.27, 0.26],
    lampC: [0, 0, 0],
    mono: 0,
    uv: 0.1,
    leaves: 0.55,
    exp: 0.94,
    roof: 0.46,
    rain: 0,
    torch: 0,
    top: 0,
  },
];
let air = AIR[0];
const mixAir = (p) => {
  const i = clamp(Math.floor(p), 0, N - 1),
    j = Math.min(N - 1, i + 1),
    f = smooth(0, 1, p - i),
    a = AIR[i],
    b = AIR[j],
    o = {};
  for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, n) => mix(v, b[k][n], f)) : mix(a[k], b[k], f);
  return o;
};
const tone = (c) => {
  c *= air.exp;
  return clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14)) ** (1 / 2.2);
};
const lightAt = (x, y, k = 1) => {
  const d = ((x - B.lamp[0]) ** 2 + (y - B.lamp[1]) ** 2) / (H * H * 0.16),
    I = lamp / (1 + d);
  return [0, 1, 2].map((i) =>
    tone(
      (air.sunC[i] * 0.3 +
        air.sky[i] * 0.62 +
        air.low[i] * 0.3 +
        air.lampC[i] * I * 0.42 +
        (flashy > 0.02 ? flashy * [2.4, 1.6, 0.8][i] : 0)) *
        k,
    ),
  );
};

/* ---- drawing ---- */
function thing(
  c,
  x,
  y,
  w,
  h,
  a,
  { tint = [1, 1, 1], alpha = 1, shade = null, flip = 1, glow = [0, 0, 0] } = {},
) {
  const base = { uSize: [W, H], uCell: CELLS[c].slice(0, 4), uArt: art },
    tn = turn(w * flip, h, a);
  if (shade)
    (G.thing.use(base, {
      uAt: [x + shade[0], y + shade[1]],
      uTurn: tn,
      uTint: [0, 0, 0, shade[2] * alpha],
      uBlur: shade[3] || 5,
    }),
      square());
  G.thing.use(base, { uAt: [x, y], uTurn: tn, uTint: [...tint, alpha], uGlow: glow, uBlur: 0 });
  square();
}
const puff = (x, y, r, rgb, a) => {
  G.puff.use({
    uSize: [W, H],
    uAt: [x, y],
    uTurn: [r * 2, 0, 0, r * 2],
    uCell: [0, 0, 1, 1],
    uTint: [...rgb, a],
    uBlur: any() * 99,
  });
  square();
};
const glow = (x, y, r, rgb, a) => {
    gl.blendFunc(gl.ONE, gl.ONE);
    puff(x, y, r, rgb, a);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  },
  away = (d) => {
    const s = Math.hypot(...air.sun.slice(0, 2)) || 1,
      k = clamp(air.sunC[0] / 1.5),
      l = [-air.sun[0] / s, -air.sun[1] / s];
    return [mix(0.15, l[0], k) * d, mix(1, l[1], k) * d];
  };
function find(list, v) {
  let b = null;
  for (const w of list) {
    if (w[0] > v) break;
    b = w;
    if (v <= w[1]) break;
  }
  if (!b) return null;
  const k = clamp((v - b[0]) / (b[1] - b[0] || 1));
  return v > b[1] + 0.02
    ? null
    : {
        x: mix(b[2][0], b[3][0], k),
        y: mix(b[2][1], b[3][1], k),
        w: b[4],
        rgb: b[5],
        across: Math.abs(b[3][0] - b[2][0]) > Math.abs(b[3][1] - b[2][1]),
        up: b[3][1] < b[2][1],
      };
}
function painters() {
  // nobody holds them: the roller and the cans do the whole piece by themselves
  if (Q >= 1.02 || Q <= 0.002) return;
  const p = get(piece),
    k = small ? 0.62 : B.scale;
  const r = find(p.way[0], Q / 0.36);
  if (r && Q < 0.37) {
    const lt = lightAt(r.x, r.y),
      w = r.w * 0.98,
      a = r.across ? Math.PI / 2 : 0,
      s = away(26 * k);
    const cx = r.x,
      cy = r.y;
    const col = r.rgb.map((c, i) => c * lt[i] * 0.95);
    thing(
      'frame',
      cx + (r.across ? w * 0.62 : w * 0.02) * 1,
      cy + (r.across ? 0 : w * 0.62),
      w * 1.12,
      w * 1.5,
      r.across ? -Math.PI / 2 : 0,
      { tint: lt, shade: [...s, 0.3, 9] },
    );
    thing('sleeve', cx, cy, w, w * 0.3, a, { tint: col, shade: [s[0] * 0.5, s[1] * 0.5, 0.45, 7] });
  }
  [
    [1, 0.33, 0.27, 0],
    [2, 0.56, 0.27, 1],
    [3, 0.8, 0.2, 2],
  ].forEach(([kind, t0, len, c]) => {
    const v = (Q - t0) / len;
    if (v < 0 || v > 1.02) return;
    const at = find(p.way[kind], v);
    if (!at) return;
    const s = away(30 * k),
      lt = lightAt(at.x, at.y),
      w = 58 * k * (kind === 1 ? 1.25 : 1),
      i = [0, 1, 2].map((j) => tone(hex(p.can[c])[j] * 1.2)),
      ang = 0.32 + Math.sin(t * 9) * 0.05;
    for (let j = 0; j < (kind === 1 ? 3 : 1); j++)
      puff(
        at.x + (any() - 0.5) * at.w * 0.3,
        at.y + (any() - 0.5) * at.w * 0.3,
        at.w * (kind === 1 ? 0.8 : 0.5),
        i.map((c, j) => c * lt[j]),
        0.3,
      );
    canAt(p.can[c], at.x, at.y, w, ang, lt, s, true);
  });
}
const near = (c) => {
  let b = 0,
    d = 9;
  const v = hex(c);
  PAINTS.forEach((p, i) => {
    const u = hex(p[1]),
      e = Math.hypot(v[0] - u[0], v[1] - u[1], v[2] - u[2]);
    if (e < d) {
      d = e;
      b = i;
    }
  });
  return b;
};
function canAt(c, x, y, w, a, lt, s, wet) {
  const i = typeof c === 'number' ? c : near(c),
    h = w * 3.125,
    oy = 0.5 - 35 / 400;
  const cx = x - Math.sin(a) * oy * h,
    cy = y + Math.cos(a) * oy * h;
  thing('can' + i, cx, cy, w, h, a, { tint: lt, shade: s ? [...s, 0.3, 8] : null });
  void wet;
}
function draw() {
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, canvas.width, canvas.height);
  const a = air,
    on = lamp * (1 - flick),
    [dx, dy, dr] = B.brolly,
    f = piece === 4 ? smooth(0.55, 0.8, Q) : piece === 5 ? 1 - smooth(0.1, 0.3, Q) : 0;
  G.lit.use({
    uC: now.t[0],
    uM: now.t[1],
    uH: now.t[2],
    uWall: wall.t[1],
    uLeaf: leaf,
    uS: S,
    uV: V,
    uT: t,
    uRain: a.rain,
    uMono: a.mono,
    uUV: a.uv,
    uLeaves: a.leaves,
    uExp: a.exp,
    uGround: B.ground,
    uRoof: a.roof + (still ? 0 : Math.sin(t * 0.02) * 0.03),
    uFlash: flashy,
    uRes: [canvas.width, canvas.height],
    uSize: [W, H],
    uShake: [(any() - 0.5) * shake, (any() - 0.5) * shake],
    uSun: a.sun,
    uSunC: a.sunC,
    uSky: a.sky,
    uLow: a.low,
    uLamp: [B.lamp[0], B.lamp[1], small ? 60 : 78],
    uLampC: a.lampC.map((v) => v * on * (small ? 0.6 : 1)),
    uTorch:
      mouse.seen && a.torch > 0.02 ? [mouse.x, mouse.y, a.torch * 2.1, small ? 120 : 190] : [0, 0, 0, 1],
    uCan: [
      bomb.on === 1 ? B.disc[0] + B.disc[2] * 0.47 : B.disc[0],
      bomb.on === 1 ? B.disc[1] - B.disc[2] * 0.52 : B.disc[1],
      0,
      0,
    ],
    uDry: f > 0.5 ? [dx, dy, dr, H] : [0, 0, 0, 1],
  });
  cover();
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const k = small ? 0.62 : B.scale;
  // papers and card on their way to the wall, or off it
  if (piece === 1 && Q < 1) {
    const v = (Q - 0.56) / 0.27,
      R = B.disc[2] * 2.17,
      e = v < 0 ? v / 0.22 : v > 0.84 ? (v - 0.84) / 0.7 : 0;
    if (v > -0.22 && e < 1.3) {
      const x = B.disc[0] - (e < 0 ? e * e * W * 0.6 : -e * 70),
        y = B.disc[1] + (e > 0 ? e * e * H * 1.1 : 0),
        an = e > 0 ? e * 0.5 : e * 0.4;
      thing('card', x, y, R, R, an, {
        tint: lightAt(x, y),
        shade: [...away(e ? 26 * k : 5), 0.5, e ? 16 : 5],
      });
    }
    posters(false).forEach((p, i) => {
      const e = clamp((Q - 0.8 - i * 0.045) / 0.04);
      if (e > 0)
        thing(
          p.c,
          p.x,
          p.y - (1 - e) * 50,
          p.w * (1.4 - 0.4 * e),
          p.h * (1.4 - 0.4 * e),
          p.a + (1 - e) * 0.3,
          { tint: lightAt(p.x, p.y), alpha: Math.min(1, e * 2), shade: [...away(4 + 30 * (1 - e)), 0.35, 5] },
        );
    });
  }
  if (piece === 5 && Q < 1)
    B.slaps.forEach((s, i) => {
      const e = clamp((Q - 0.72 - i * 0.04) / 0.04);
      if (e > 0)
        thing('slap' + (i % 5), s[0], s[1], s[2] * (1.4 - 0.4 * e), (s[2] / 1.6) * (1.4 - 0.4 * e), s[3], {
          tint: lightAt(s[0], s[1]),
          shade: [...away(4 + 24 * (1 - e)), 0.3, 5],
        });
    });
  for (const p of papers)
    thing(p.c, p.x, p.y, p.w * Math.cos(p.f || 0), p.h, p.a, {
      tint: lightAt(p.x, p.y),
      shade: [...away(8 + 40 * (p.z || 0)), 0.3, 9],
    });
  {
    const x = snail.x * W,
      y = B.ground - (small ? 11 : 15) * 1,
      w = small ? 34 : 44,
      lt = lightAt(x, y),
      st = 1 + Math.sin(t * 2.2) * 0.035,
      c = snail.c ? hex(snail.c) : [0.62, 0.47, 0.33];
    thing('snail', x, y, w * st, w * 0.654, 0, { tint: lt, shade: [...away(4), 0.35, 5] });
    thing('shell', x - w * 0.12, y - w * 0.2, w * 0.62, w * 0.55, Math.sin(t * 1.1) * 0.05, {
      tint: c.map((v, i) => v * lt[i] * 1.15),
    });
  }
  painters();
  if (bomb.on === 1) {
    const [x, y] = star(),
      r = B.disc[2] * (0.34 + 0.16 * any());
    glow(x, y, r * 1.7, [1, 0.42, 0.1], 0.55);
    glow(x, y, r * 0.6, [1.6, 1.25, 0.7], 1);
  }
  for (const b of bits) {
    if (b.hot) glow(b.x, b.y, Math.max(1.5, b.r) * (1 + b.life), b.rgb, clamp(b.life * 4));
    else if (b.r)
      puff(
        b.x,
        b.y,
        b.r,
        b.rgb.map((c, i) => c * lightAt(b.x, b.y)[i]),
        b.a * clamp(b.life),
      );
    else {
      const lt = lightAt(b.x, b.y);
      thing('chip' + b.n, b.x, b.y, b.s, b.s * Math.abs(Math.cos(b.f)), b.a, {
        tint: b.rgb.map((c, i) => c * lt[i]),
        alpha: clamp(b.life * 2),
        shade: b.rest ? [2, 2, 0.4, 4] : [...away(20), 0.25, 7],
      });
    }
  }
  // the lamp, and who comes to it
  if (a.top > 0.02) {
    const [x, y] = B.lamp,
      w = small ? 92 : 132,
      g = on * a.top;
    thing('lamp', x, y - w * 0.19 - (1 - smooth(0, 1, a.top)) * 90, w, w, 0, {
      tint: lightAt(x, y + 200, 0.7),
      shade: [6, 16, 0.4, 12],
    });
    glow(x, y + 4, w * 1.7, [1, 0.52, 0.16], 0.42 * g);
    glow(x, y, w * 0.26, [1.6, 1.2, 0.7], g);
    if (!still && g > 0.4)
      for (const m of moths) {
        const an = t * 2.3 * m.s + m.a,
          X = x + Math.cos(an) * (70 + 40 * Math.sin(t * 1.7 + m.a * 3)) + Math.sin(t * 7 * m.s) * 9,
          Y = y + 84 + Math.sin(an * 1.3) * 42 + Math.cos(t * 9 + m.a) * 6;
        thing('moth', X, Y, 22 * Math.abs(Math.cos(t * 31 * m.s)) + 5, 18, Math.sin(an) * 0.6, {
          tint: lightAt(X, Y, 1.5),
          shade: [(X - x) * 0.5, 30, 0.3, 14],
        });
      }
  }
  // the cans on the pavement; the one you picked is in your hand
  const hold = mouse.seen && (!touch || mouse.down);
  cansAt.forEach(([x, y, w], i) => {
    if (i === hand.colour && hold) return;
    const pick = i === hand.colour ? -7 : 0,
      wob = mouse.over === i ? Math.sin(t * 22) * 0.03 : 0;
    thing('can' + i, x, y - w * 1.45 + pick, w, w * 3.125, wob, {
      tint: lightAt(x, B.ground, 1.05),
      shade: [5, 3, 0.5, 8],
    });
  });
  if (hold && !mouse.ui) {
    const lt = lightAt(mouse.x, mouse.y, 1.05),
      far = hand.far,
      w = (small ? 34 : 50) * (1 + far * 0.14),
      s = away(18 + far * 26),
      j = mouse.shake > 0 ? Math.sin(t * 60) * 16 : 0,
      x = mouse.x + j * 0.4,
      y = mouse.y + j;
    if (hand.cap === 3) {
      const r = CAPS[3][1] * hand.k;
      thing('frame', x, y + r * 0.62, r * 1.12, r * 1.5, 0, { tint: lt, shade: [...s, 0.28, 9] });
      thing('sleeve', x, y, r, r * 0.3, 0, {
        tint: hex(PAINTS[hand.colour][1]).map((c, i) => c * lt[i]),
        shade: [s[0] * 0.4, s[1] * 0.4, 0.4, 7],
      });
    } else {
      if (mouse.spray > 0.02 && hand.cap < 2) {
        const c = hex(PAINTS[hand.colour][1]).map((c, i) => tone(c * 1.2) * lt[i]),
          r = CAPS[hand.cap][1] * hand.k * FAR[far][1];
        for (let i = 0; i < 2; i++)
          puff(
            mouse.x + (any() - 0.5) * r * 0.4,
            mouse.y + (any() - 0.5) * r * 0.4,
            r * 0.95,
            c,
            0.34 * mouse.spray,
          );
      }
      canAt(hand.colour, x, y, w, 0.42 + mouse.tilt, lt, s);
      if (hand.cap === 2) thing('chip0', x, y, 9, 9, 0, { tint: hex(PAINTS[hand.colour][1]) });
    }
  }
  gl.disable(gl.BLEND);
}
let cansAt = [];

/* ---- one step of time ---- */
const tall = () => stops[1].offsetTop - stops[0].offsetTop || H,
  goal = () => (pinned ? clamp(+q.get('u') || 0, 0, N - 1) : clamp(scrollY / tall(), 0, N - 1)),
  SHOW = [0.38, 0.4, 0.4, 0.4, 0.4, 0.93];
let intro = still || pinned ? 1.1 : 0.78,
  replay = null,
  shown = -2,
  idle = 0,
  queue = [],
  cater = false;
const pens = {};
function place() {
  const p0 = piece,
    q0 = Q;
  const i = Math.max(0, Math.ceil(pos - 1e-5));
  piece = i;
  const f = i ? pos - i + 1 : 1;
  Q = replay && i === 1 ? replay.q : i ? (f >= 0.9999 ? 1.1 : f) : intro;
  if (piece !== p0) {
    hand.runs.length = hand.out.length = 0;
    done();
  }
  if (piece !== p0 || Q !== q0) dirty = true;
  const s = Q >= SHOW[i] ? i : Q < 0.05 && i ? i - 1 : -1;
  if (s !== shown && !plain) {
    shown = s;
    signs.forEach((e, k) => e.classList.toggle('on', k === s));
    root.style.setProperty(
      '--top',
      [0, 1, 5].includes(s) || (s < 0 && [0, 1, 5].includes(i)) ? '#17161c' : '#f7efdf',
    );
  }
}
function step(dt, real = dt) {
  t += still ? 0 : dt;
  const g = goal(),
    d = g - pos,
    far = Math.abs(d);
  if (still || pinned) {
    pos = g;
  } else {
    const r = (d > 0 ? (far > 1.15 ? 1.5 : 0.4) : far > 1.15 ? 2 : 0.95) * real;
    pos = far <= r ? g : pos + Math.sign(d) * r;
    if (d) replay = null;
  }
  if (intro < 1.1) intro = Math.min(1.1, intro + dt * 0.12);
  if (replay) {
    replay.q += dt * 0.42;
    if (replay.q >= 1) {
      replay = null;
      known[2] = 0;
    }
  }
  place();
  air = mixAir(pos);
  flick =
    air.top > 0.15 && air.top < 0.97 && !still
      ? Math.sin(t * 47) * Math.sin(t * 31) > 0.15
        ? 0.85
        : 0.1
      : !still && air.top > 0.9 && Math.sin(t * 0.37) > 0.994
        ? 0.5
        : 0;
  for (const j of queue) j.at -= dt;
  queue.filter((j) => j.at <= 0).forEach((j) => j.f());
  queue = queue.filter((j) => j.at > 0);
  if (bomb.on === 1) fuse(dt);
  if (bomb.on === 2 && bomb.r < bomb.R) {
    bomb.r = Math.min(bomb.R, bomb.r + (dt * bomb.R) / 0.13);
    dirty = true;
  }
  shake *= Math.exp(-dt * 7);
  flashy *= Math.exp(-dt * 5.5);
  if (shake < 0.1) shake = 0;
  if (!still) {
    snail.x += dt * 0.0021;
    if (snail.x > 1.04) snail.x = -0.04;
    const x = snail.x * W;
    if (piece && Q > 0.12 && Q < 0.34 && d > 0 && snail.by !== piece) {
      snail.by = piece;
      dye(get(piece).A.ways[0].rgb);
    }
    if (
      mouse.down &&
      !peeling &&
      mouse.spray > 0.1 &&
      Math.hypot(mouse.x - x, mouse.y - B.ground + 16) < CAPS[hand.cap][1] * hand.k * 0.8 &&
      hand.cap < 2
    )
      dye(hex(PAINTS[hand.colour][1]));
  }
  for (const b of bits) {
    b.life -= dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.r) {
      b.r += b.vr * dt;
      b.vx *= 1 - dt * 1.6;
      b.vy = b.vy * (1 - dt * 1.6) + (b.g || 0) * dt;
    } else if (!b.rest) {
      b.vy += 1250 * dt;
      b.a += b.va * dt;
      b.f += b.vf * dt;
      if (b.y > b.floor) {
        b.y = b.floor;
        b.rest = 1;
        b.vx = b.vy = 0;
        b.f = 0;
        b.life = Math.min(b.life, 5);
      }
    }
  }
  for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0) bits.splice(i, 1);
  for (const p of papers) {
    p.vy += (p.vy < 260 ? 900 : 0) * dt;
    p.x += p.vx * dt + Math.sin(t * 5 + p.w) * 60 * dt;
    p.y += p.vy * dt;
    p.a += p.va * dt;
    p.f = (p.f || 0) + p.vf * dt;
  }
  for (let i = papers.length - 1; i >= 0; i--) if (papers[i].y > H + 200) papers.splice(i, 1);
  paint(dt);
  if (Math.abs(d) < 1e-4) idle += dt;
  else idle = 0;
}
const dye = (c) => {
  const h =
    '#' +
    c
      .map((v) =>
        Math.round(clamp(v) * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  if (h === snail.c) return;
  snail.c = h;
  try {
    localStorage.setItem('spray-snail', h);
  } catch {}
};

/* ---- the visitor's hand ---- */
let peeling = false;
const wallOf = () => (hand.walls[piece] ||= []),
  ready = () => {
    base(piece);
    fill(piece);
    if (!drawn[piece]) {
      blankSheet(piece);
      drawn[piece] = 1;
    }
  },
  X = (x) => Math.round((x / W) * 1e4),
  Y = (y) => Math.round((y / B.ground) * 1e4),
  note = (s) => {
    $('#say').textContent = s;
  };
function paint(dt) {
  hand.rain = air.rain > 0.5;
  mouse.tilt += ((mouse.x - mouse.lx || 0) * 0.004 - mouse.tilt) * Math.min(1, dt * 10);
  mouse.lx = mouse.x;
  mouse.shake = Math.max(0, (mouse.shake || 0) - dt);
  if (mouse.down && !peeling && Q >= 1) {
    const s = mouse.stroke;
    if (s) {
      hand.load = Math.max(0, hand.load - (hand.cap < 2 ? dt * 0.055 : 0));
      const weak = hand.load < 0.22 && hand.cap < 2,
        k = weak ? (any() < 0.45 ? 0 : 0.55) : 1;
      mouse.spray = k;
      if (weak && !hand.told) {
        hand.told = 1;
        note('The can is losing pressure. Shake it.');
        $('[data-do="shake"]').classList.add('call');
      }
      if (weak && any() < 0.2) say.spit();
      if (k) {
        ready();
        hand.dab(s, mouse.px, mouse.py, mouse.x, mouse.y, Math.min(dt, 0.12), any, k);
        const n = s.p.length;
        if (n < 3 || Math.hypot(X(mouse.x) - s.p[n - 3], Y(mouse.y) - s.p[n - 2]) > 25 || s.p[n - 1] > 180)
          s.p.push(X(mouse.x), Y(mouse.y), Math.round(dt * 1000));
        else s.p[n - 1] += Math.round(dt * 1000);
      }
    }
    mouse.px = mouse.x;
    mouse.py = mouse.y;
  } else mouse.spray = 0;
  say.spray(mouse.spray, hand.cap, hand.far);
  say.air(air.rain, lamp * air.top);
  if (hand.runs.length) hand.flow(Math.min(dt, 0.06));
  if (hand.out.length) {
    ready();
    pour(piece);
    const b = hand.box;
    if (b)
      patch = patch
        ? [
            Math.min(patch[0], b[0]),
            Math.min(patch[1], b[1]),
            Math.max(patch[2], b[2]),
            Math.max(patch[3], b[3]),
          ]
        : [...b];
    hand.box = null;
    forget(piece);
  }
}
function done() {
  if (!mouse.down) return;
  mouse.down = false;
  mouse.stroke = null;
  hand.save();
}
function flakeOff(x, y) {
  ready();
  const r = (small ? 78 : 130) * hand.k * (0.8 + any() * 0.5),
    s = { k: 9, c: 0, f: 0, p: [X(x), Y(y), Math.round(((r * 2) / W) * 1e4)] };
  stick(piece, art, [0, 0, 1, 1], x, y, r * 2, r * 2, 0, { kind: 1, seed: (s.p[0] % 97) / 97 });
  wallOf().push(s);
  patch = null;
  dirty = true;
  forget(piece);
  const p = get(piece),
    C = [...p.can, '#d8ccb1'];
  for (let i = 0; i < 12; i++)
    chip(
      x + (any() - 0.5) * r,
      y + (any() - 0.5) * r,
      hex(C[Math.floor(any() * C.length)]),
      60,
      9 + any() * 20,
    );
  say.scrape();
  hand.save();
}
const chip = (x, y, rgb, v, s) => {
  const a = any() * TAU,
    w = v * (0.3 + any());
  bits.push({
    x,
    y,
    vx: Math.cos(a) * w,
    vy: Math.sin(a) * w - v * 0.4,
    a: any() * 6,
    va: (any() - 0.5) * 14,
    f: any() * 6,
    vf: (any() - 0.5) * 22,
    s: s * (small ? 0.7 : 1),
    n: Math.floor(any() * 4),
    rgb,
    life: 9,
    floor: B.ground + any() * (H - B.ground) * 0.5 + 4,
  });
  if (bits.length > 220) bits.shift();
};
const dust1 = (x, y, r, v, rgb, a, life = 1.4) => {
  const g = any() * TAU,
    w = v * any();
  bits.push({ x, y, r, vr: r * 1.5, vx: Math.cos(g) * w, vy: Math.sin(g) * w, rgb, a, life });
};
function type(ch) {
  ready();
  const z = small ? 52 : 92 * B.scale,
    p = (pens[piece] ||= (() => {
      const on = mouse.seen && !touch && mouse.y < B.ground - z * 0.4 && mouse.y > z * 0.5;
      return on
        ? { x0: mouse.x, x: mouse.x, y: mouse.y }
        : { x0: W * 0.06 + z * 0.5, x: W * 0.06 + z * 0.5, y: B.ground - z * 0.75 - (small ? 46 : 52) };
    })());
  if (p.x > W - z * 0.6) {
    p.x = p.x0 = Math.min(p.x0, W * 0.5);
    p.y = p.y + z * 1.02 > B.ground - z * 0.4 ? z : p.y + z * 1.02;
  }
  const s = { k: 8, c: hand.colour, f: 0, t: ch, p: [X(p.x), Y(p.y), Math.round((z / W) * 1e4)] };
  wallOf().push(s);
  letter(piece, s);
  dirty = true;
  forget(piece);
  for (let i = 0; i < 5; i++) dust1(p.x, p.y, z * 0.5, 60, hex(PAINTS[s.c][1]), 0.35, 0.5);
  p.x += ((z * FAT[ch].w) / 100) * 0.98;
  p.word = ((p.word || '') + ch).slice(-8);
  say.slap();
  if (piece === 1 && /CATER$/.test(p.word) && !bomb.r && !cater) {
    cater = true;
    drawn[1] = null;
    fill(1);
  }
  clearTimeout(p.save);
  p.save = setTimeout(() => hand.save(), 400);
}

/* ---- strange consequences ---- */
const star = () => [B.disc[0] + (15 / 32) * B.disc[2], B.disc[1] - (16.5 / 32) * B.disc[2]],
  button = $('[data-do="bomb"]');
function fuse(dt) {
  bomb.t += dt;
  const [x, y] = star();
  const e = bomb.t / 1.9;
  for (let i = 0; i < 3 + e * 5; i++) {
    const a = any() * TAU,
      v = (140 + any() * 420) * (small ? 0.55 : 1) * (0.7 + e * 0.6);
    bits.push({
      x,
      y,
      r: small ? 5 : 8,
      vr: -4,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 120,
      g: 620,
      rgb: [1.5, 0.82, 0.28],
      hot: 1,
      a: 1,
      life: 0.25 + any() * 0.45,
    });
  }
  dust1(x, y - 6, 12, 60, [0.75, 0.72, 0.7], 0.35, 1.1);
  flashy = (0.16 + 0.22 * any()) * (0.6 + e);
  shake = Math.max(shake, e * e * 3);
  if (bomb.t > 1.9) bang();
}
function bang() {
  bomb.on = 2;
  bomb.r = still ? 0 : 1;
  bomb.R = B.disc[2] * (small ? 1.75 : 1.95);
  flashy = still ? 0 : 1.7;
  shake = still ? 0 : 20;
  say.bang();
  const [x, y, r] = B.disc,
    C = ['#ff5a1f', '#f4f0e6', '#121216', '#9fd3e8', '#16b8b0', '#1c379f', '#d8ccb1'];
  hand.walls[1] = [];
  hand.save();
  blankSheet(1);
  drawn[1] = 1;
  cater = false;
  button.textContent = 'Paint it again';
  if (still) {
    bomb.r = bomb.R;
    drawn[1] = null;
    fill(1);
  } else {
    for (const p of posters(false))
      papers.push({
        ...p,
        vx: 300 + any() * 500,
        vy: -300 - any() * 300,
        va: (any() - 0.5) * 9,
        vf: 3 + any() * 6,
        z: 1,
      });
    for (let i = 0; i < (soft ? 46 : 110); i++) {
      const a = any() * TAU,
        k = Math.sqrt(any()) * r;
      chip(
        x + Math.cos(a) * k,
        y + Math.sin(a) * k,
        hex(C[Math.floor(any() * C.length)]),
        560,
        8 + any() ** 2 * 44,
      );
    }
    for (let i = 0; i < 16; i++)
      dust1(x + (any() - 0.5) * r, y + (any() - 0.5) * r, r * 0.35, 260, [0.62, 0.55, 0.48], 0.34, 1.8);
    posters(true).forEach((p, i) =>
      queue.push({
        at: 1.5 + i * 0.24,
        f() {
          if (bomb.on !== 2) return;
          stick(1, art, CELLS[p.c], p.x, p.y, p.w, p.h, p.a, { stuff: [0.4, 0.14, 0, 0] });
          dirty = true;
          forget(1);
          shake = Math.max(shake, 3);
          for (let j = 0; j < 4; j++) dust1(p.x, p.y, p.w * 0.4, 90, [0.8, 0.76, 0.7], 0.22, 0.5);
          say.slap();
        },
      }),
    );
    note('The wall is back to brick, and the letters spell CATER.');
  }
  known[2] = 0;
  dirty = true;
}
function bombs() {
  if (piece !== 1 || Q < 1) return;
  if (bomb.on === 1) return;
  if (bomb.on === 2) {
    if (queue.length) return;
    base(1);
    if (!still) {
      snap.size(W * S, H * S);
      lay(snap, under[1], 1, 1.1);
      replay = { q: 0 };
    }
    bomb.on = 0;
    bomb.r = 0;
    bomb.t = 0;
    drawn[1] = null;
    known[2] = 0;
    dirty = true;
    button.textContent = 'Light the fuse';
    return;
  }
  if (still) bang();
  else {
    bomb.on = 1;
    bomb.t = 0;
  }
}

/* ---- hands on ---- */
PAINTS.forEach((p, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('role', 'radio');
  b.setAttribute('aria-label', p[0]);
  b.onclick = () => {
    const same = hand.colour === i;
    pick(i);
    if (touch) hold(!(same && root.classList.contains('holding')));
  };
  b.onpointerenter = () => (mouse.over = i);
  b.onpointerleave = () => (mouse.over = -1);
  b.onkeydown = (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (d) {
      e.preventDefault();
      const j = (i + d + PAINTS.length) % PAINTS.length;
      pick(j);
      cans.children[j].focus();
    }
  };
  cans.append(b);
});
function pick(i) {
  hand.colour = i;
  [...cans.children].forEach((b, j) => {
    b.setAttribute('aria-checked', j === i);
    b.tabIndex = j === i ? 0 : -1;
  });
  if (peeling) DO.peel();
}
function hold(on) {
  root.classList.toggle('holding', on);
  note(on ? 'Can in hand. Drag to paint.' : 'Can back on the ground.');
}
const label = (k, s) => {
    $(`[data-do="${k}"]`).textContent = s;
  },
  DO = {
    bomb: bombs,
    cap() {
      hand.cap = (hand.cap + 1) % CAPS.length;
      label('cap', CAPS[hand.cap][0]);
    },
    far() {
      hand.far = (hand.far + 1) % FAR.length;
      label('far', FAR[hand.far][0]);
    },
    shake() {
      hand.load = 1;
      hand.told = 0;
      mouse.shake = 0.7;
      $('[data-do="shake"]').classList.remove('call');
      say.ball();
      if (!mouse.seen || touch) ((mouse.over = hand.colour), setTimeout(() => (mouse.over = -1), 700));
    },
    peel() {
      peeling = !peeling;
      $('[data-do="peel"]').setAttribute('aria-pressed', peeling);
      if (peeling && touch) hold(true);
      note(peeling ? 'Tap the wall and a flake comes off.' : '');
    },
    wash() {
      if (!(hand.walls[piece] || []).length) return note('Nothing of yours on this part of the wall.');
      hand.walls[piece] = [];
      hand.runs.length = 0;
      hand.save();
      drawn[piece] = null;
      fill(piece);
      delete pens[piece];
      dirty = true;
      forget(piece);
      for (let i = 0; i < 14; i++) dust1(any() * W, any() * B.ground, 60, 40, [0.8, 0.86, 0.9], 0.16, 0.8);
      note('Yours is washed off.');
    },
    down() {
      if (peeling) DO.peel();
      hold(false);
    },
    sound(b) {
      b.setAttribute('aria-pressed', say.toggle());
    },
  };
$$('[data-do]').forEach((b) => b.addEventListener('click', () => DO[b.dataset.do](b)));
const table = $('.table'),
  here = (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.seen = true;
  };
let zig = 0,
  lastDir = 0,
  zt = 0;
addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType === 'mouse') {
      const d = Math.sign(e.clientX - mouse.x);
      if (!mouse.down && d && d !== lastDir && Math.abs(e.movementX) > 9) {
        if (e.timeStamp - zt > 260) zig = 0;
        zt = e.timeStamp;
        lastDir = d;
        if (++zig > 5) {
          zig = 0;
          DO.shake();
        }
      }
      mouse.ui = !!e.target.closest?.('a, button, .words');
      here(e);
    } else if (mouse.down) here(e);
    if (mouse.down && peeling && Math.hypot(e.clientX - mouse.px, e.clientY - mouse.py) > 90) {
      mouse.px = e.clientX;
      mouse.py = e.clientY;
      if (mouse.y < B.ground) flakeOff(mouse.x, mouse.y);
    }
  },
  { passive: true },
);
const lit = (e) =>
  air.top > 0.5 &&
  Math.hypot(e.clientX - B.lamp[0], e.clientY - B.lamp[1]) < (small ? 40 : 56) &&
  ((lamp = lamp ? 0 : 1),
  say.slap(),
  note(lamp ? 'Lamp on.' : 'Lamp off. The glow paint is still on.'),
  true); // somebody has to turn it off
table.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && !e.button && lit(e)) return;
  if (e.button || Q < 1 || (e.pointerType !== 'mouse' && !root.classList.contains('holding'))) return;
  here(e);
  mouse.ui = false;
  mouse.px = mouse.x;
  mouse.py = mouse.y;
  mouse.down = true;
  try {
    table.setPointerCapture(e.pointerId);
  } catch {}
  if (document.activeElement !== document.body) document.activeElement.blur?.();
  if (mouse.y > B.ground) {
    mouse.down = false;
    return;
  }
  if (peeling) return flakeOff(mouse.x, mouse.y);
  ready();
  if (hand.cap > 1)
    hand.dab({ k: hand.cap, c: hand.colour, f: hand.far }, mouse.x, mouse.y, mouse.x, mouse.y + 1, 0.016);
  mouse.stroke = { k: hand.cap, c: hand.colour, f: hand.far, p: [X(mouse.x), Y(mouse.y), 16] };
  wallOf().push(mouse.stroke);
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, done);
document.addEventListener('pointerleave', () => {
  mouse.seen = false;
  done();
});
table.addEventListener('click', (e) => {
  if (touch && lit(e)) return;
  if (!touch || root.classList.contains('holding') || Q < 1 || e.clientY > B.ground) return;
  ready();
  const s = {
    k: hand.cap > 1 ? 0 : hand.cap,
    c: hand.colour,
    f: hand.far,
    p: [X(e.clientX), Y(e.clientY), 260],
  };
  wallOf().push(s);
  hand.dab(s, e.clientX, e.clientY, e.clientX, e.clientY, 0.26);
  for (let i = 0; i < 4; i++) dust1(e.clientX, e.clientY, 26, 30, hex(PAINTS[s.c][1]), 0.4, 0.5);
  hand.save();
});
addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || plain || e.target.closest?.('input, textarea, select')) return;
  if (Q >= 1 && /^[a-z0-9]$/i.test(e.key)) type(e.key.toUpperCase());
  else if (e.key === 'Backspace' && Q >= 1) {
    const l = hand.walls[piece] || [];
    if (l.at(-1)?.k === 8) {
      const s = l.pop(),
        p = pens[piece];
      if (p) p.x = (s.p[0] / 1e4) * W;
      drawn[piece] = null;
      fill(piece);
      dirty = true;
      forget(piece);
      hand.save();
    }
  } else if (e.key === 'Escape') DO.down();
});
document.addEventListener('focusin', (e) => {
  const s = e.target.closest?.('.stop');
  if (!s || plain || pinned) return;
  const i = stops.indexOf(s);
  if (Math.round(goal()) !== i) scrollTo({ top: s.offsetTop, behavior: still ? 'instant' : 'smooth' });
});

/* ---- keep it going ---- */
function render() {
  if (dirty) {
    const from = replay && piece === 1 ? snap : base(piece);
    if (Q >= 1) fill(piece);
    lay(now, from, piece, Q);
    dirty = false;
    patch = null;
  } else if (patch) {
    lay(now, base(piece), piece, Q, patch);
    patch = null;
  }
  draw();
}
function leaves() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d'),
    o = rng(5);
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 512, 512);
  x.strokeStyle = x.fillStyle = '#000';
  x.lineCap = 'round';
  const wrap = (f) => {
    for (const a of [-512, 0, 512])
      for (const b of [-512, 0, 512]) {
        x.save();
        x.translate(a, b);
        f();
        x.restore();
      }
  };
  for (let i = 0; i < 9; i++) {
    let px = o() * 512,
      py = o() * 512,
      a = o() * TAU;
    const pts = [];
    for (let k = 0; k < 26; k++) {
      pts.push([px, py, a, o()]);
      px += Math.cos(a) * 11;
      py += Math.sin(a) * 11;
      a += (o() - 0.5) * 0.5;
    }
    wrap(() => {
      x.lineWidth = 2.6;
      x.beginPath();
      pts.forEach((p, k) => (k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
      x.stroke();
      pts.forEach((p, k) => {
        if (k < 3) return;
        for (const s of [-1, 1]) {
          const b = p[2] + s * (0.7 + p[3] * 0.6),
            r = 13 + p[3] * 10;
          x.beginPath();
          x.ellipse(p[0] + Math.cos(b) * r, p[1] + Math.sin(b) * r, r, r * 0.42, b, 0, TAU);
          x.fill();
        }
      });
    });
  }
  return picture(c, { wrap: 'REPEAT', flat: true });
}
const shelf = () => {
  cansAt = [...cans.children].map((b) => {
    const r = b.getBoundingClientRect();
    return [(r.left + r.right) / 2, H - (short ? 9 : small ? 52 : 14), short ? 27 : small ? 31 : 36];
  });
};
function room() {
  const p = innerWidth > innerHeight && innerHeight < 480;
  if (p !== plain) {
    plain = p;
    root.classList.toggle('lit', !p);
  }
  return !p && innerWidth > 1 && innerHeight > 1;
}
let calm0 = [0, 0],
  beat = false,
  last = 0,
  slow = 0,
  live = false;
function frame(now1) {
  live = false;
  if (document.hidden || plain || pinned) return;
  const gap = now1 - last;
  last = now1;
  const dt = clamp(gap / 1000, 0.001, 0.1);
  step(dt, clamp(gap / 1000, 0.001, 0.35));
  const calm =
    idle > 1.5 &&
    !mouse.down &&
    !bits.length &&
    !papers.length &&
    !hand.runs.length &&
    Math.hypot(mouse.x - calm0[0], mouse.y - calm0[1]) < 0.5;
  calm0 = [mouse.x, mouse.y];
  if (!calm || (beat = !beat)) render();
  if (idle > 0.5 && idle < 9 && !mouse.down) {
    const n = Math.min(N - 1, piece + 1);
    if (!made[n + 1]) {
      get(n);
      made.forEach((p, i) => {
        if (Math.abs(i - 1 - piece) > 1) {
          drop(p);
          made[i] = null;
        }
      });
    } else if (!known[n] && !hand.runs.length) base(n);
  }
  if (gap > 55 && gap < 1500) slow++;
  else slow = Math.max(0, slow - 0.5);
  if (slow > 14 && quality > 0.5) {
    slow = 0;
    quality = Math.max(0.5, quality * 0.8);
    fine();
    render();
  }
  if (still && !mouse.down && !hand.runs.length && !dirty && Math.abs(goal() - pos) < 1e-5 && idle > 0.3) {
    sleeping = true;
    return;
  }
  go();
}
let sleeping = false;
const go = () => {
  if (!live) {
    live = true;
    sleeping = false;
    requestAnimationFrame(frame);
  }
};
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    last = performance.now();
    go();
  }
});
if (still)
  for (const n of ['scroll', 'pointerdown', 'pointermove', 'click', 'keydown', 'focusin'])
    addEventListener(
      n,
      () => {
        idle = 0;
        if (sleeping) {
          last = performance.now();
          go();
        }
      },
      { passive: true },
    );
let sizing = 0,
  w0 = 0,
  h0 = 0;
addEventListener('resize', () => {
  if (!room() || !begun) return;
  if (touch && innerWidth === w0 && Math.abs(innerHeight - h0) < 130) return;
  clearTimeout(sizing);
  const f = () => {
    w0 = innerWidth;
    h0 = innerHeight;
    resize();
    shelf();
    place();
    render();
    go();
  };
  if (innerWidth !== w0 && Math.abs(innerWidth - w0) > 200) f();
  else sizing = setTimeout(f, 60);
});
let begun = false;
function start() {
  begun = true;
  root.classList.add('lit');
  w0 = innerWidth;
  h0 = innerHeight;
  pick(hand.colour);
  pos = goal();
  signs[Math.round(pos)].classList.add('on');
  art = picture(sheet());
  leaf = leaves();
  resize();
  shelf();
  place();
  air = mixAir(pos);
  render();
  root.classList.add('drawn');
  if (pinned) {
    document.title += ' ready';
  }
  last = performance.now();
  go();
}
window.world = {
  hand,
  B: () => B,
  dirt: () => (dirty = true),
  mouse,
  bomb,
  DO,
  step,
  render,
  type,
  where: () => ({ piece, Q, pos, S, V, quality, W, H }),
  run(n) {
    for (let i = 0; i < n; i++) step(0.05);
    render();
    return n;
  },
};
window.photograph = (u, warm = 1) => {
  q.set('u', u);
  step(0.05);
  world.run(warm);
};
if (room()) start();
else
  addEventListener('resize', function f() {
    if (room()) {
      removeEventListener('resize', f);
      start();
    }
  });
