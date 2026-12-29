/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One second of breakfast. The page scrolls as usual and time goes with it, both ways.
import { whileVisible } from './visible.js';
import { nameRows } from './words.js';
import {
  open,
  gl,
  soft,
  Program,
  Sheet,
  Crowd,
  compiled,
  cover,
  nothing,
  grain,
  WHOLE,
  mul,
  lens,
  look,
  place,
  back,
  spin,
  both,
  vec,
  TAU,
  clamp,
  mix,
  smooth,
  rng,
} from './instant/gl.js';
import { ROOM, SPILL, SOFT, FILM } from './instant/light.js';
import { BOX_V, BALL, BOWL, TOASTER, TOAST, BOMB, CAT, TUMBLER, JAR, BULB, SLUG } from './instant/things.js';
import { BOTCH, TILE, FIRE, FRONT, SPARK_V, SPARK_F, FLARE_V, FLARE_F } from './instant/blast.js';
import { DROP_V, DROP_F } from './instant/drops.js';
import { letters, spray, pour, burst, seen } from './instant/name.js';
import {
  B0,
  WHERE,
  HIT,
  NAME,
  ball,
  turned,
  toast,
  glass,
  jar,
  cat,
  front,
  fire,
  boom,
  botch,
} from './instant/second.js';
import { cut, tiles } from './instant/tiles.js';
import { dwell } from './dwell.js';
import { bookmark, readingApp } from './reader.js';
import { apps } from './apps.js';
import { loaded } from './faces.js';
import { sound } from './instant/sound.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

const root = document.documentElement,
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  ask = new URLSearchParams(location.search),
  pin = ask.has('u') ? +ask.get('u') || 0 : null,
  still = ask.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = $('.world'),
  title = document.title;
open(canvas);
const frame = () => new Promise((go) => requestAnimationFrame(go));
if (pin !== null && 'scrollRestoration' in history) history.scrollRestoration = 'manual';

await frame();
await frame(); // let the still picture be seen first
const box = (f) => new Program(BOX_V, f);
const P = {
  room: new Program(WHOLE, ROOM),
  drop: new Program(DROP_V, DROP_F),
  ball: box(BALL),
  bowl: box(BOWL),
  toaster: box(TOASTER),
  toast: box(TOAST),
  bomb: box(BOMB),
  cat: box(CAT),
  tumbler: box(TUMBLER),
  jar: box(JAR),
  bulb: box(BULB),
  botch: box(BOTCH),
  tile: box(TILE),
  flare: new Program(FLARE_V, FLARE_F),
  spill: new Program(WHOLE, SPILL),
  film: new Program(WHOLE, FILM),
};
await compiled(frame, Object.values(P));
Object.assign(P, {
  soft: new Program(WHOLE, `#define TAPS ${lowPower || soft ? 26 : 44}\n` + SOFT),
  slug: box(SLUG),
  fire: box(`#define FSTEPS ${lowPower || soft ? 26 : 46}\n` + FIRE),
  front: box(FRONT),
  spark: new Program(SPARK_V, SPARK_F),
});
const MAX_PIXELS = lowPower ? 8.5e5 : matchMedia('(pointer: coarse)').matches ? 1.9e6 : 2.65e6;
const main = new Sheet({ deep: true, many: true, mip: true }),
  under = new Sheet({ deep: true, mip: true }),
  sharp = new Sheet(),
  glow = new Sheet({ mip: true }),
  noise = grain();
await loaded;
let signs = cut(apps.app); // what the letter tiles say
let W = 0,
  H = 0,
  dpr = 1,
  Q = soft ? 0.6 : 1,
  phone = false,
  crowd = null,
  time = NAME,
  seed = 0,
  flash = 0,
  trail = false;

// where the camera stands at each stop, how much it sees, where on the screen the subject sits, and the colour of the lamp on the wall
const pick = (a, b) => (phone ? b : a);
const named = () => {
  const x = pick(0.35, -0.4);
  return {
    t: NAME,
    eye: [x, 5.6, 34],
    at: [x, 5.6, 0],
    wide: phone
      ? Math.max(15.4, ((W < 375 ? 36 : 33.4) * W) / H)
      : Math.max(30.4, ((H < 480 ? 23 : W < 1264 ? 20.8 : 19.3) * W) / H),
    put: pick([0, H < 480 ? -0.02 : W < 1264 ? -0.08 : -0.135], [0, W < 375 ? -0.055 : 0.015]),
    gel: [0.012, 0.155, 0.235],
    glow: [pick(1.5, -0.4), 8.5, 15, 0.62],
    soft: 0,
    flag: 0,
  };
};
const VIEWS = [
  named,
  () => ({
    t: 0,
    eye: [-19.6, 3.5, 6.2],
    at: [-9.4, 1.9, -0.4],
    wide: pick(11.5, 6.6),
    put: pick([0.06, 0.06], [0.02, 0.36]),
    gel: [0.012, 0.13, 0.2],
    glow: [16, 5, 26, 0.5],
    soft: 0.01,
    focus: 6.6,
    flag: pick(0.35, 0.85),
  }),
  () => ({
    t: 0.0572,
    eye: [-9.6, 2.3, 10.5],
    at: [-10.45, 1.45, 0],
    wide: pick(8.2, 4.7),
    put: pick([0.27, -0.04], [0.02, 0.34]),
    gel: [0.03, 0.04, 0.3],
    glow: [-10.6, 2.0, 9, 0.85],
    soft: 0.01,
    flag: 0.85,
  }),
  () => ({
    t: 0.258,
    eye: [-4.4, 4.3, 9.6],
    at: [-4.6, 1.75, 0],
    wide: pick(9.4, 5.2),
    put: pick([0.29, -0.02], [0.0, 0.34]),
    gel: [0.3, 0.01, 0.022],
    glow: [-4, -4, 13, 0.75],
    soft: 0.01,
    flag: 0.93,
  }),
  named,
  () => ({
    t: 0.585,
    eye: [pick(7.4, -0.8), 6.3, 13.5],
    at: [pick(8.0, 0), 6.0, 0],
    wide: pick(14.8, 7.0),
    put: pick([0.25, 0], [0.0, 0.34]),
    gel: [0.1, 0.03, 0.26],
    glow: [pick(9, 0.5), 7, 11, 0.7],
    soft: 0.006,
    flag: 0.93,
  }),
  () => ({
    t: 0.742,
    eye: [14.6, 3.0, 16.5],
    at: [pick(12.4, 12.5), pick(3.9, 3.7), 0.4],
    // Keep the top of a launched silhouette in frame on a wide phone.
    // Leave the same headroom for every app so a switch cannot move the lens.
    wide: pick(Math.max(19.6, (11.7 * W) / H), 13),
    put: pick([0.25, 0], [-0.1, 0.36]),
    gel: [0.012, 0.02, 0.085],
    glow: [12, 3, 13, 0.7],
    soft: 0.004,
    flag: 0.93,
  }),
  () => ({
    t: 1,
    eye: [-3.3, 3.3, 13.5],
    at: [-1.7, 1.75, -1.3],
    wide: pick(9.4, 5.0),
    put: pick([0.22, -0.02], [0.0, 0.3]),
    gel: [0.012, 0.155, 0.235],
    glow: [2, 4, 14, 0.62],
    soft: 0.012,
    flag: 0.85,
  }),
];
const LAST = VIEWS.length - 1,
  ease = (k) => k * k * (3 - 2 * k),
  slow = (k) => k - (0.86 * Math.sin(k * TAU)) / TAU;
let view,
  at = pin ?? 0,
  nudge = 0;
function viewAt(u) {
  u = clamp(u, 0, LAST);
  const i = Math.min(Math.floor(u), LAST - 1),
    k = u - i,
    a = VIEWS[i](),
    b = VIEWS[i + 1](),
    e = ease(k),
    m = (p, q) => p.map((v, n) => mix(v, q[n], e)),
    far = (v) => v.focus || Math.hypot(...vec.sub(v.eye, v.at));
  const v = {
    t: mix(a.t, b.t, slow(k)),
    eye: m(a.eye, b.eye),
    at: m(a.at, b.at),
    wide: Math.exp(mix(Math.log(a.wide), Math.log(b.wide), e)),
    put: m(a.put, b.put),
    gel: m(a.gel, b.gel),
    glow: m(a.glow, b.glow),
    soft: mix(a.soft, b.soft, e),
    focus: mix(far(a), far(b), e),
    flag: mix(a.flag, b.flag, e),
  };
  // round the fire while the clock stands still
  const near = clamp(1 - Math.abs(u - 6) / 0.75),
    turn = (6 - u) * 1.5 * near * near;
  if (turn) {
    const c = Math.cos(turn),
      s = Math.sin(turn),
      d = vec.sub(v.eye, v.at);
    v.eye = [v.at[0] + d[0] * c + d[2] * s, v.eye[1], v.at[2] - d[0] * s + d[2] * c];
  }
  if (still && Math.abs(u - 6) < 0.5) v.t = 0.748;
  return v;
}
function layout() {
  phone = W / H < 0.82;
  seen([pick(0.35, -0.4), 5.6, 34]);
  const rows = phone
    ? [
        {
          text: nameRows[0],
          x: -7.75,
          y: 15.2,
          w: 2.5,
          h: 4.7,
          spill: ['water', 'water', 'milk', 'milk', 'crumb', 'crumb'],
        },
        { text: nameRows[1], x: -7.75, y: 9.0, w: 3.72, h: 5.6, spill: ['water', 'milk', 'juice', 'juice'] },
      ]
    : [
        {
          text: nameRows[0],
          x: -13.3,
          y: 10.2,
          w: 4.52,
          h: 4.8,
          spill: ['water', 'water', 'milk', 'milk', 'crumb', 'crumb'],
        },
        { text: nameRows[1], x: -13.3, y: 4.8, w: 4.52, h: 4.8, spill: ['water', 'milk', 'juice', 'juice'] },
      ];
  for (const row of rows) row.w *= Math.min(1, row.spill.length / row.text.length);
  const r = rng(11),
    all = letters({ rows, k: Math.min(phone ? 0.36 : 0.56, ...rows.map((row) => row.w * 0.18)) });
  all.push(
    ...spray('water', 240, r, 26, 0.13, 0.1),
    ...spray('milk', 120, r, 24, 0.1, 0.45),
    ...spray('loop', 26, r, 32, 0.22, 0.5),
    ...spray('juice', 200, r, 30, 0.12, 0.2),
    ...spray('crumb', 220, r, 32, 0.1, 0.5),
    ...pour(lowPower || soft ? 420 : 900, r, jar),
    ...burst('shard', 90, r, [WHERE.bulb[0], WHERE.bulb[1] - 1.02, WHERE.bulb[2]], HIT.bulb, 26, 0.3, -2),
    ...burst('spark', 420, r, B0, HIT.bomb, 120, 0.035, 8),
    ...burst('iron', 34, r, B0, HIT.bomb, 44, 0.3, 6),
  );
  crowd?.free();
  crowd = new Crowd(all.flat());
  crowd.count = all.length;
}
function sheets() {
  if (soft && pin !== null) Q = Math.min(1, Math.sqrt(1.05e6 / (W * H * dpr * dpr)));
  const w = Math.round(W * dpr * Q),
    h = Math.round(H * dpr * Q);
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  main.size(w, h);
  under.size(w >> 1, h >> 1);
  sharp.size(w, h);
  glow.size(w >> 2, h >> 2);
}

let cam = {},
  low = false,
  wire = [0, 0, 0, 0],
  blaze = [0, 0, 0, 0],
  blow = [0, 0, 0, 0];
function aimCamera(v) {
  const asp = W / H,
    d = Math.hypot(...vec.sub(v.eye, v.at)),
    tv = v.wide / asp / 2 / d,
    near = 0.4,
    far = 90,
    [px, py] = v.put,
    pr = lens(2 * Math.atan(tv), asp, near, far, -px, -py),
    vw = look(v.eye, v.at),
    VP = mul(pr, vw),
    flip = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const z = vec.unit(vec.sub(v.at, v.eye)),
    X = [vw[0], vw[4], vw[8]].map((k) => k * tv * asp),
    Y = [vw[1], vw[5], vw[9]].map((k) => k * tv);
  cam = {
    VP,
    MVP: mul(VP, flip),
    eye: v.eye,
    meye: [v.eye[0], -v.eye[1], v.eye[2]],
    X,
    Y,
    Z: z.map((k, i) => k - X[i] * px - Y[i] * py),
    fwd: z,
    near,
    far,
    px: (2 * tv) / (H * dpr * Q),
    d,
  };
}
const base = () => ({
  uVP: low ? cam.MVP : cam.VP,
  uE: low ? cam.meye : cam.eye,
  uT: time,
  uPx: cam.px * (low ? 2 : 1),
  uGel: view.gel,
  uGlow: view.glow,
  uFire: blaze,
  uWire: wire,
  tN: noise,
  uCut: low ? 0.5 : 0.02,
  uFine: low ? 0 : 1,
  uLow: low ? 1 : 0,
  tC: main.t,
  uR: [main.w, main.h],
});
function thing(p, m, c, h, extra) {
  // is any of its box on the screen?
  if (!p.u) return;
  const V = low ? cam.MVP : cam.VP;
  let l = 9,
    r = -9,
    b = 9,
    t = -9,
    ahead = false,
    behind = false;
  for (let i = 0; i < 8; i++) {
    const q = [c[0] + (i & 1 ? h[0] : -h[0]), c[1] + (i & 2 ? h[1] : -h[1]), c[2] + (i & 4 ? h[2] : -h[2])],
      w = [0, 1, 2].map((k) => m[k] * q[0] + m[4 + k] * q[1] + m[8 + k] * q[2] + m[12 + k]),
      cw = V[3] * w[0] + V[7] * w[1] + V[11] * w[2] + V[15];
    if (cw < 0.05) {
      behind = true;
      continue;
    }
    ahead = true;
    const x = (V[0] * w[0] + V[4] * w[1] + V[8] * w[2] + V[12]) / cw,
      y = (V[1] * w[0] + V[5] * w[1] + V[9] * w[2] + V[13]) / cw;
    l = Math.min(l, x);
    r = Math.max(r, x);
    b = Math.min(b, y);
    t = Math.max(t, y);
  }
  if (!ahead || (!behind && (l > 1 || r < -1 || b > 1 || t < -1))) return;
  p.use(base(), { uM: m, uMi: back(m), uC: c, uH: h, uA: [0, 0, 0, 0], uB: [0, 0, 0, 0] }, extra);
  nothing();
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 14);
}
const faces = () => {
  gl.enable(gl.CULL_FACE);
  gl.cullFace(low ? gl.BACK : gl.FRONT);
};
function solids(t) {
  faces();
  const s = t - HIT.bomb,
    S = [0.52, 0.52, 0.52];
  thing(P.ball, place(ball(t), turned(t)), [0, 0, 0], S);
  if (trail)
    for (let i = 1; i < 15; i++) {
      const q = t - i * 0.0145;
      if (q > 0) thing(P.ball, place(ball(q), turned(q)), [0, 0, 0], S);
    }
  thing(P.bowl, place(WHERE.bowl), [0, 1.95, 0], [2.3, 2.0, 2.3], {
    uA: [t - HIT.milk, 0, 0, 0],
    uB: [0.05, 0, 0, 0],
  });
  const pop = clamp((t - HIT.toast) / 0.02);
  thing(P.toaster, place(WHERE.toaster), [0.12, 0.95, 0], [1.8, 1.02, 0.98], {
    uA: [mix(0.62, 1.42, pop), 1 - 0.55 * clamp((t - HIT.toast) / 0.4), 0, 0],
  });
  toast.forEach((f, i) => {
    const one = (q, up) => {
      const k = f(q);
      thing(
        P.toast,
        place(k.up ? k.p : [WHERE.toaster[0], 1.18, WHERE.toaster[2] + (i ? -0.28 : 0.28)], k.q),
        [0, 0, 0],
        [0.98, 1.0, 0.32],
        { uB: [i ? 1 : 0, i * 5.3, 0, 0] },
      );
    };
    one(t);
    if (trail) for (let n = 1; n < 7; n++) if (t - n * 0.034 > HIT.toast + 0.02) one(t - n * 0.034);
  });
  if (s < 0.0012 && !signs.picture && signs.count)
    thing(P.bomb, place(WHERE.bomb), [0.1, 1.4, 0], [1.75, 1.45, 1.75], {
      uA: [1 - clamp(t / HIT.bomb) * 0.96, 1.2 * smooth(0.62, 0.7, t), 0, 0],
    });
  const look_ = (c) => {
    const to = vec.sub(cam.eye, [c.p[0] - 1.8, c.p[1] + 0.6, c.p[2]]),
      a = Math.atan2(to[0], to[2]);
    return clamp(Math.PI / 2 + a * 0.9, 0.55, 2.0) - 0.25;
  };
  const cats = (q) => {
    const c = cat(q, phone);
    thing(P.cat, place(c.p, spin([0, 1, 0], Math.PI - 0.25)), [-0.1, 0.55, 0], [3.1, 2.7, 1.5], {
      uJ: c.joints,
      uA: [c.puff, c.wide, 1, 0],
      uB: [mix(0.35, look_(c), smooth(0.05, 0.16, q)), -0.05, c.wide * 0.7, 0],
    });
  };
  cats(t);
  if (trail) for (const d of [0.075, 0.15]) if (t - d > 0.2) cats(t - d);
  const f = botch(t),
    q = both(spin([0, 1, 0], f.turn), spin([0.15, 0.1, 1], f.tilt || 0));
  thing(P.botch, place(f.p, q), [0, 1.04, 0], [0.62, 1.12, 0.95], {
    uA: [f.fly, f.kick, f.cry, 0],
    uB: [0, 0, -0.1, 0],
  });
  // The silhouette is taller than a single letter. Clear the shock wave
  // so that the lower rim is visible on a narrow window, too.
  tiles(t, signs, phone ? [12.6, signs.picture ? 8.45 : 7.4, 2.9] : undefined).forEach((k, i) =>
    thing(P.tile, place(k.p, k.q), [0, 0, 0], k.scale ? [1.61, 1.61, 0.2] : [0.44, 0.44, 0.19], {
      uB: [i, i < signs.early || t > 0.775 ? 1 : 0, k.scale ?? 0, signs.motion ?? 0],
      uN: signs.count,
      tL: signs.tL,
    }),
  );
  gl.disable(gl.CULL_FACE);
  P.drop.use(base(), { uKinds: [1, 5], uBlow: blow });
  crowd.draw();
  P.drop.use(base(), { uKinds: [8, 8], uBlow: [0, 0, 0, 0] });
  crowd.draw();
}
function clears(t) {
  P.drop.use(base(), { uKinds: [0, 0], uBlow: blow });
  crowd.draw();
  faces();
  const popped = t >= HIT.bulb;
  thing(P.bulb, place(WHERE.bulb), [0, 6.3, 0], [0.72, 8.1, 0.72], {
    uA: [popped ? 0 : 1, popped ? 0.6 * Math.exp(-(t - HIT.bulb) * 6) : 0.22, 0, 0],
    uB: [0, 0, 0, 0.15],
  });
  const j = jar(t);
  thing(P.jar, place(j.p, j.q), [0, 1.25, 0], [0.98, 1.28, 0.95], {
    uA: [0.86 - 0.35 * clamp((t - HIT.jar - 0.1) / 0.5), -Math.tan(Math.min(j.th * 0.8, 1.1)), 0, 0],
    uB: [0, 0, 1, 0.35],
  });
  const g = glass(t),
    s = Math.max(0, t - HIT.glass);
  thing(P.tumbler, place(g.p, g.q), [0, 1.22, 0], [0.82, 1.3, 0.82], {
    uA: [0.86 * (1 - smooth(0, 0.05, s)), 0, 0, 1],
    uB: [1, 0, 0, 0.45],
  });
  thing(P.tumbler, place(WHERE.last), [0, 1.22, 0], [0.82, 1.3, 0.82], {
    uA: [0.8, 0, 0, 0],
    uB: [1, 0, 0, 0.45],
  });
  if (t < HIT.balloon + 0.15) {
    const b = ball(t),
      w = WHERE.balloon;
    thing(P.slug, place(w), [-0.35, 1.25, 0], [1.9, 1.45, 1.45], {
      uA: [t < HIT.balloon ? 0 : t - HIT.balloon, b[0] - w[0], b[1] - w[1], b[2] - w[2]],
    });
  }
  gl.disable(gl.CULL_FACE);
  if (popped) {
    P.drop.use(base(), { uKinds: [6, 6], uBlow: [0, 0, 0, 0] });
    crowd.draw();
  }
}
const flare = (p, size, k, tint) => {
  if (!P.flare.u) return;
  P.flare.use(base(), { uP: p, uS: size, uK: k, uTint: tint });
  nothing();
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
};
function lights(t) {
  // things that shine: only added, never in the way
  const s = t - HIT.bomb;
  gl.enable(gl.BLEND);
  gl.depthMask(false);
  if (s > 0.0004 && P.fire.u) {
    gl.disable(gl.DEPTH_TEST);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    faces();
    const R = fire(s),
      h = R * 1.32;
    thing(P.fire, place(boom(s)), [0, 0, 0], [h, h, h], {
      uA: [s, R, 0, 0],
      tD: low ? under.d : main.d,
      uNF: [cam.near, cam.far],
      uFwd: low ? [cam.fwd[0], -cam.fwd[1], cam.fwd[2]] : cam.fwd,
      uR: low ? [under.w, under.h] : [main.w, main.h],
    });
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.DEPTH_TEST);
  }
  gl.blendFunc(gl.ONE, gl.ONE);
  if (s > 0 && P.spark.u) {
    P.spark.use(base(), { uLen: 0.0075 });
    crowd.draw();
  }
  if (t < HIT.bomb && t >= 0 && !signs.picture && signs.count) {
    const a = 1 - (t / HIT.bomb) * 0.96,
      w = WHERE.bomb,
      p = [w[0] + 0.42 + 0.1 * a + 0.44 * a * a, 2.02 + 0.62 * a - 0.42 * a * a, w[2] + 0.05 + 0.18 * a];
    flare(p, 0.85, [3.2, 4, t * 60, 0.52], [1, 0.42, 0.1]);
  }
  if (t < HIT.bulb)
    flare([WHERE.bulb[0], WHERE.bulb[1] - 1.02, WHERE.bulb[2]], 1.5, [0.5, 0, 0, 0], [1, 0.5, 0.16]);
  else
    flare(
      [WHERE.bulb[0], WHERE.bulb[1] - 1.02, WHERE.bulb[2]],
      3.4,
      [5 * Math.exp(-(t - HIT.bulb) * 34) + 0.5 * Math.exp(-(t - HIT.bulb) * 7), 0, 0, 0],
      [1, 0.62, 0.3],
    );
  gl.disable(gl.BLEND);
  gl.depthMask(true);
}
function render() {
  const t = time,
    s = t - HIT.bomb;
  aimCamera(view);
  wire = [
    WHERE.bulb[0],
    WHERE.bulb[1] - 1,
    WHERE.bulb[2],
    t < HIT.bulb ? 9 : 90 * Math.exp(-(t - HIT.bulb) * 40) + 7 * Math.exp(-(t - HIT.bulb) * 8),
  ];
  const c = boom(Math.max(0, s)),
    R = front(s);
  blaze = s <= 0 ? [c[0] + 0.8, 3, c[2], 0.5] : [c[0], c[1], c[2] + 0.3, 190 * Math.exp(-s * 9)];
  blow = s <= 0 ? [0, 0, 0, 0] : [...c, R];
  if (s <= 0 && t >= 0) {
    const a = 1 - (t / HIT.bomb) * 0.96;
    blaze = [c[0] + 0.5 + 0.5 * a, 2.1 + 0.3 * a, c[2] + 0.4, 1.4];
  }
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.clearColor(0, 0, 0, 1);
  low = true;
  under.on();
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  solids(t);
  clears(t);
  if (s > 0.0004) glare(t);
  under.settle();
  low = false;
  main.on();
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  P.room.use(base(), { uX: cam.X, uY: cam.Y, uZ: cam.Z, tM: under.t, uOver: [0, 0, 0] });
  cover();
  const edges = main.aa ? gl.SAMPLE_ALPHA_TO_COVERAGE : gl.BLEND;
  if (!main.aa) gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(edges);
  solids(t);
  main.settle();
  main.on();
  clears(t);
  gl.disable(edges);
  lights(t);
  main.settle();
  if (s > 0 && P.front.u && R < 26) {
    main.on();
    gl.disable(gl.DEPTH_TEST);
    faces();
    const h = R * 1.05;
    thing(P.front, place(B0), [0, 0, 0], [h, h, h], {
      uA: [R, 0, 0, 0],
      uB: [clamp(1.2 - s * 5.5), 0, 0, 0],
    });
    gl.disable(gl.CULL_FACE);
    main.settle();
  }
  gl.disable(gl.DEPTH_TEST);
  let last = main.t;
  if (view.soft > 0.0005 && P.soft.u) {
    sharp.on();
    P.soft.use({
      tC: main.t,
      tD: main.d,
      uR: [main.w, main.h],
      uNF: [cam.near, cam.far],
      uF: [view.focus || cam.d, view.soft * main.h, 0.018 * main.h],
    });
    cover();
    last = sharp.t;
  }
  glow.on();
  P.spill.use({ tC: main.t, uR: [glow.w, glow.h], uK: 1 });
  cover();
  glow.settle();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, canvas.width, canvas.height);
  P.film.use({
    tC: last,
    tB: glow.t,
    uR: [canvas.width, canvas.height],
    uSeed: seed,
    uFlash: flash + (s > 0 ? 1.5 * Math.exp(-s * 160) : 0),
    uFade: 1,
    uFlag: phone ? [0, view.flag, 0.9, 0] : [view.flag, 0, 0, H < 480 ? 0 : 1],
  });
  cover();
  seed = (seed + 7.3) % 97;
}
function glare(t) {
  gl.enable(gl.BLEND);
  gl.depthMask(false);
  gl.blendFunc(gl.ONE, gl.ONE);
  const s = t - HIT.bomb;
  flare(boom(s), fire(s) * 1.7, [7 * Math.exp(-s * 9), 0, 0, 0], [1, 0.45, 0.12]);
  gl.disable(gl.BLEND);
  gl.depthMask(true);
}

// the words: thrown up from below, dead still while the clock is, then on and down
const parts = $$('.part').map((el, i) => {
  const copy = $('.copy', el);
  const words = [];
  if (i) {
    const walk = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT),
      list = [];
    while (walk.nextNode()) if (walk.currentNode.data.trim()) list.push(walk.currentNode);
    const r = rng(i * 31);
    for (const n of list) {
      const f = document.createDocumentFragment();
      for (const w of n.data.split(/(\s+)/))
        if (w.trim()) {
          const e = document.createElement('span');
          e.className = 'w';
          e.textContent = w;
          f.append(e);
          words.push({ e, x: (r() - 0.5) * 2, y: 0.6 + r() * 0.8, a: (r() - 0.5) * 2 });
        } else if (w) f.append(' ');
      n.replaceWith(f);
    }
  }
  return { el, copy, words, here: copy.classList.contains('here') };
});
function say(position) {
  const u = dwell(position);
  parts.forEach((p, i) => {
    const d = u - i;
    const a = Math.abs(d),
      here = a < 0.5 || d === -0.5;
    if (here !== p.here) {
      p.here = here;
      p.copy.classList.toggle('here', here);
      if (!here && p.k) {
        p.k = 0;
        p.copy.classList.remove('air');
        for (const w of p.words) {
          w.e.style.transform = '';
          w.e.style.opacity = '';
        }
      }
    }
    if (!here || !p.words.length) return;
    const k = still ? 0 : clamp((a - 0.35) / 0.15),
      was = p.k;
    if (k === was) return;
    p.k = k;
    p.copy.classList.toggle('air', k > 0);
    const s = Math.sign(d);
    for (const w of p.words) {
      if (!k) {
        w.e.style.transform = '';
        w.e.style.opacity = '';
        continue;
      }
      const x = w.x * 106 * k * s,
        y = s < 0 ? w.y * 180 * k * (2 - k) * 0.8 : -w.y * 210 * k * (1 - k * 1.25);
      w.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(w.a * 70 * k).toFixed(1)}deg)`;
      w.e.style.opacity = clamp(1.15 - k * 1.3).toFixed(2);
    }
  });
}
let marks = [];
function measure() {
  const y = scrollY,
    max = root.scrollHeight - H;
  marks = parts.map((p, i) => {
    const b = p.el.getBoundingClientRect();
    return i === 0 ? 0 : i === LAST ? max : Math.min(max, b.top + y + (b.height - H) / 2);
  });
}
const toU = (y) => {
    for (let i = 0; i < LAST; i++)
      if (y <= marks[i + 1] || i === LAST - 1)
        return i + clamp((y - marks[i]) / Math.max(1, marks[i + 1] - marks[i]));
    return LAST;
  },
  toY = (u) => {
    const i = clamp(Math.floor(u), 0, LAST - 1);
    return mix(marks[i], marks[i + 1], clamp(u - i));
  };
function size() {
  const w = innerWidth,
    h = innerHeight;
  if (!w || !h) return false;
  if (w === W && h === H && crowd) return true;
  const wasP = W / H < 0.82,
    had = !!crowd;
  W = w;
  H = h;
  dpr = Math.min(devicePixelRatio || 1, lowPower ? 1 : 2, Math.sqrt(MAX_PIXELS / (W * H)));
  if (!had || wasP !== W / H < 0.82) layout();
  sheets();
  measure();
  return true;
}

const clock = $('.clock b'),
  rule = $('.rule i'),
  tell = (s) => {
    $('#say').textContent = s;
  };
function put(u, dt = 0) {
  at = u;
  view = viewAt(dwell(u));
  time = clamp(view.t + nudge, 0, 1);
}
function face() {
  const label = time.toFixed(3);
  if (clock.textContent !== label) clock.textContent = label;
  rule.style.transform = `scaleX(${time.toFixed(4)})`;
}
let run_ = null; // the whole second at full speed, and then back to where the page was
const DO = {
  async play() {
    if (run_) return;
    run_ = { t: 0, stop: null };
    tell('One second, at full speed.');
  },
  trail(b) {
    trail = !trail;
    b.setAttribute('aria-pressed', trail);
    dirty = 3;
  },
  sound(b) {
    if (sound.on) sound.stop();
    else sound.start();
    b.setAttribute('aria-pressed', sound.on);
  },
};
let dirty = 3,
  shown = 0,
  creep = 0,
  idle = 0;
function step(dt, elapsed = dt) {
  const goal = pin !== null && !started ? at : still ? Math.round(toU(scrollY)) : toU(scrollY),
    was = shown;
  shown =
    still || Math.abs(goal - shown) > 1.6 ? goal : shown + (goal - shown) * (1 - Math.exp(-elapsed * 12));
  if (Math.abs(goal - shown) < 0.0004) shown = goal;
  const moving = Math.abs(shown - was) > 1e-5;
  idle = moving ? 0 : idle + dt;
  if (signs.start !== undefined) {
    const a = clamp((performance.now() - signs.start) / 640);
    signs.turn = signs.way * (1 - a) ** 3;
    dirty = 2;
    if (a >= 1) delete signs.start;
  }
  flash *= Math.exp(-elapsed * 9);
  const name = Math.min(Math.abs(shown), Math.abs(shown - 4));
  creep += dt * Math.min(1, idle * 1.2);
  const wide = still
      ? 0
      : name < 0.1
        ? 0.0042
        : Math.abs(shown - 1) < 0.3 || shown > 6.7
          ? 0.01
          : Math.abs(shown - 2) < 0.3
            ? 0.0035
            : 0.008,
    sway = Math.sin(creep * 0.75) * (shown > 6.9 ? -Math.abs(Math.sin(creep * 0.75)) : 1);
  nudge = wide * sway;
  if (shown < 1.1 && shown > 0.9) nudge = Math.abs(wide * sway);
  const before = time;
  put(shown);
  if (run_) {
    if (run_.t === 0) {
      run_.stop = sound.whole();
    }
    run_.t += dt;
    const b = VIEWS[0]();
    time = run_.t < 1 ? run_.t : run_.t < 1.5 ? 1 : mix(1, clamp(view.t), ease(clamp((run_.t - 1.5) / 1.1)));
    const goBack = run_.t > 1.5 ? ease(clamp((run_.t - 1.5) / 1.1)) : 0;
    if (goBack < 1) {
      const v = view;
      view = {
        ...b,
        eye: b.eye.map((x, i) => mix(x, v.eye[i], goBack)),
        at: b.at.map((x, i) => mix(x, v.at[i], goBack)),
        wide: Math.exp(mix(Math.log(b.wide), Math.log(v.wide), goBack)),
        put: b.put.map((x, i) => mix(x, v.put[i], goBack)),
        gel: b.gel.map((x, i) => mix(x, v.gel[i], goBack)),
        glow: b.glow.map((x, i) => mix(x, v.glow[i], goBack)),
        soft: v.soft * goBack,
        focus: v.focus,
        flag: v.flag * goBack,
      };
    }
    root.classList.toggle('playing', run_.t < 1.6);
    if (run_.t > 2.6 || (moving && run_.t > 0.1)) {
      run_.stop?.();
      run_ = null;
      root.classList.remove('playing');
    }
    dirty = 2;
  } else sound.rub(time, time - before, dt);
  if (moving || Math.abs(time - before) > 2e-6 || flash > 0.004) dirty = Math.max(dirty, 1);
  say(shown);
  face();
}
let started = false;
window.world = {
  P,
  get state() {
    return { time, at: shown, crowd: crowd?.count, W, H, Q };
  },
  run(n = 1) {
    if (started && pin === null) for (let i = 0; i < n; i++) step(0.05);
    render();
    return true;
  },
  marks: () => marks,
};
window.photograph = (u, warm = 1) => {
  scrollTo(0, toY(u));
  shown = u;
  nudge = 0;
  creep = 0;
  idle = 0;
  put(u);
  say(u);
  face();
  render();
  return true;
};

// another app: a flash goes off, and the tiles in mid-air say something else
apps.onFrame(({ app, d }) => {
  signs = cut(app);
  if (!still) {
    flash = 0.38;
    signs.start = performance.now();
    signs.way = d;
  }
  dirty = 2;
});

if (!size()) await new Promise((go) => addEventListener('resize', () => size() && go(), { once: true }));
const restore = bookmark('.part');
root.classList.add('lit');
measure();
function reveal(u, _, control) {
  scrollTo({ top: toY(u), behavior: 'instant' });
  if (!control) return;
  const copy = control.closest('.copy');
  const frame = copy.getBoundingClientRect();
  const card = control.closest('.apps').getBoundingClientRect();
  const r = card.height + 12 <= frame.height ? card : control.getBoundingClientRect();
  if (r.bottom > frame.bottom - 6) copy.scrollTop += r.bottom - frame.bottom + 6;
  else if (r.top < frame.top + 6) copy.scrollTop += r.top - frame.top - 6;
}
restore(reveal);
shown = pin ?? (still ? Math.round(toU(scrollY)) : toU(scrollY));
put(shown);
say(shown);
face();
render();
if (pin !== null || Math.abs(shown) > 0.01) await compiled(frame, Object.values(P));
else
  compiled(frame, Object.values(P)).then(() => {
    dirty = 3;
  });
if (pin !== null) {
  scrollTo(0, toY(pin));
  render();
}
document.title = title + ' ready';
started = pin === null;

function resize() {
  if (!root.classList.contains('lit')) return;
  const turning = W !== innerWidth;
  if (!size()) return;
  if (pin !== null) {
    put(at);
    render();
  } else if (turning) {
    // The second is a camera path. The boxes are fixed to the frame
    // so the browser's old scroll offset can describe a different shot.
    const part = parts[Math.round(shown)];
    const arrow = apps.visibleArrow;
    const control = arrow && part.el.contains(arrow) ? arrow : readingApp(false, part.el);
    reveal(control ? Math.round(shown) : shown, part.el, control);
  }
  dirty = 3;
}
addEventListener('resize', resize);
if (W !== innerWidth || H !== innerHeight) resize();
document.fonts?.ready.then(measure);
let gone = false;
canvas.addEventListener('webglcontextlost', () => {
  gone = true;
  root.classList.remove('js', 'lit');
}); // the words stay

document.addEventListener('focusin', (e) => {
  if (!e.target.matches(':focus-visible')) return;
  const i = parts.findIndex((p) => p.copy.contains(e.target));
  if (i > 0 && Math.abs(shown - i) > 0.2) {
    scrollTo({ top: toY(i), behavior: 'instant' });
  }
});
$$('[data-do]').forEach((b) =>
  b.addEventListener('click', () => {
    DO[b.dataset.do](b);
  }),
);
if (!still) {
  canvas.addEventListener('click', () => {
    flash = 0.8;
    dirty = 2;
  });
}
if (pin === null) {
  let then = performance.now(),
    slowOnes = 0,
    quick = 0,
    painted = false,
    lastPaint = 0,
    cost = 16;
  const tick = (now) => {
    if (gone) {
      then = now;
      return;
    }
    const real = Math.max(0, now - then) / 1000;
    then = now;
    step(Math.min(real, 0.05), real);
    // Measure a painted frame by the next animation callback. A synchronous
    // read of the canvas would block the controls until the renderer caught up.
    if (painted) cost = mix(cost, Math.min(real * 1000, 500), 0.3);
    painted = false;
    if (!dirty || (soft && idle > 0.4 && cost > 90 && !run_ && dirty < 2 && now - lastPaint < 360)) return;
    dirty--;
    if (!soft && real <= 0.25) adapt(real);
    render();
    painted = true;
    lastPaint = now;
  };
  function adapt(real) {
    if (real > 0.023) {
      slowOnes++;
      quick = 0;
    } else {
      quick++;
      slowOnes = Math.max(0, slowOnes - 0.4);
    }
    if (slowOnes > 14 && Q > 0.42) {
      Q = Math.max(0.42, Q * 0.84);
      slowOnes = 0;
      sheets();
    } else if (quick > 400 && Q < 1 && real < 0.0125) {
      Q = Math.min(1, Q * 1.12);
      quick = 0;
      sheets();
    }
  }
  whileVisible(tick, {
    resume(time) {
      then = time;
    },
  });
}
