/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A display case on a trolley, seen from the inside. The page scrolls as usual; the case is wheeled along.
import { whileVisible } from './visible.js';
import { lowPower } from './surface.js';
import { bookmark, leaveScene, readingApp } from './reader.js';
import {
  open,
  gl,
  soft,
  Program,
  Sheet,
  compiled,
  cover,
  nothing,
  grain,
  WHOLE,
  mul,
  lens,
  look,
  back,
  vec,
  clamp,
  mix,
  smooth,
} from './exhibit/gl.js';
import {
  BODY_V,
  BODY_F,
  SHADE_V,
  SHADE_F,
  HAIR_V,
  HAIR_F,
  BALL_V,
  EYE_F,
  LID_F,
  FLOW,
  BLUR,
  BRUSH,
  SPILL,
  FILM,
  cloths,
} from './exhibit/paint.js';
import { Q, lay, mat, go } from './exhibit/players.js';
import { visitors } from './exhibit/workshop.js';
import { HALL_V, PROP_V, HALL_F, AIR_F, LENS_F } from './exhibit/hallpaint.js';
import { gild, frame_, PANE_V, PANE_F, FOG_F, CASE_F } from './exhibit/glass.js';
import { M } from './exhibit/mason.js';
import { gate, passer } from './exhibit/halls.js';
import { apps } from './apps.js';
import { ROOMS, planks } from './exhibit/rooms.js';
import { stick, sign, book, pencil, signPaint, vaultPaint } from './exhibit/props.js';
import { Company } from './exhibit/company.js';
import { ORDER, PLANS, press } from './exhibit/plans.js';
import words from './words.js';
import { Sound } from './exhibit/sound.js';

const root = document.documentElement,
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  ask = new URLSearchParams(location.search),
  pin = ask.has('u') ? +ask.get('u') || 0 : null,
  still = ask.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = $('.world'),
  title = document.title;
const low = lowPower && pin === null;
open(canvas, low);
const frame = () => new Promise((go) => requestAnimationFrame(go));
if (pin !== null && 'scrollRestoration' in history) history.scrollRestoration = 'manual';
await frame();

const flatOf = (v) =>
    new Program(
      `in vec3 aA; uniform mat4 uVP${v ? ', uM' : ''}; void main(){ gl_Position = uVP * ${v ? 'uM * ' : ''}vec4(aA, 1.); }`,
      SHADE_F,
    ),
  taps = (n) => new Program(WHOLE, `#define TAPS ${n}\n` + BRUSH);
const P = {
  body: new Program(BODY_V, BODY_F),
  hair: new Program(HAIR_V, HAIR_F),
  eye: new Program(BALL_V, EYE_F),
  lid: new Program(BALL_V, LID_F),
  shade: new Program(SHADE_V, SHADE_F),
  dim: flatOf(1),
  hall: new Program(HALL_V, HALL_F),
  prop: new Program(PROP_V, CASE_F),
  air: new Program(WHOLE, `#define STEPS ${soft || low ? 16 : 26}\n` + AIR_F),
  lens: new Program(WHOLE, `#define TAPS ${soft || low ? 24 : 36}\n` + LENS_F),
  flow: new Program(WHOLE, FLOW),
  blur: new Program(WHOLE, BLUR),
  brush: taps(soft || low ? 44 : 60),
  dab: taps(24),
  pane: new Program(PANE_V, PANE_F),
  fog: new Program(WHOLE, FOG_F),
  spill: new Program(WHOLE, SPILL),
  film: new Program(WHOLE, FILM),
  copy: new Program(
    WHOLE,
    'in vec2 vU; out vec4 oC; uniform sampler2D tC; uniform vec4 uFlag; uniform vec2 uNav; float hush(vec2 u){ return max(max(uFlag.x * smoothstep(uFlag.z, uFlag.z - uFlag.w, u.x + (u.y - .5) * .05), uFlag.y * smoothstep(uFlag.z, uFlag.z - uFlag.w, u.y)), .97 * smoothstep(uNav.x - .25, uNav.x - .055, u.x + (u.y - 1.) * .3) * smoothstep(uNav.y - .10, uNav.y, u.y)); } void main(){ vec3 c = texture(tC, vU).rgb; float k = hush(vU); c *= 1. - k * .81; c *= mix(1., 1. / (1. + dot(c, vec3(.3, .55, .15)) / .055), k); oC = vec4(c, 1.); }',
  ),
};
await frame(); // the programs can link while the rooms are made
const main = new Sheet({ deep: true, many: true }),
  flip = new Sheet({ deep: true, mip: true }),
  air = new Sheet(),
  air2 = new Sheet(),
  sharp = new Sheet(),
  flow = new Sheet(),
  flow2 = new Sheet(),
  done = new Sheet({ mip: true }),
  glow = new Sheet({ mip: true }),
  noise = grain(),
  weaves = cloths(),
  mist = low ? 320 : 512,
  fog = [new Sheet(), new Sheet()].map((s) => s.size(mist, mist));
const dark = (n) => {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  // Only the sun sees these maps. Orthographic depth has fixed
  // precision, with over 50 steps inside even the smallest bias. Keep
  // the viewer's perspective buffers at their full precision.
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT16, n, n);
  for (const [k, v] of [
    [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
    [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  const f = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0);
  gl.drawBuffers([gl.NONE]);
  return {
    t,
    f,
    n,
    on() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.viewport(0, 0, n, n);
      gl.clear(gl.DEPTH_BUFFER_BIT);
    },
  };
};
await frame();
const compact = Math.min(innerWidth, innerHeight) < 630;
const shadow = dark(low ? 768 : compact ? 1024 : 2048),
  signT = signPaint(words.name),
  paintT = vaultPaint(),
  prop = { stick: lay(stick()), sign: lay(sign()), book: lay(book()), pencil: lay(pencil()) },
  crowd = [0, 1, 2, 3].map((k) => lay(passer(k))),
  GATE = lay(gate());
for (const s of fog) {
  s.on();
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
}

// the rooms, side by side: the case rolls to the right through a doorway in each wall
const LAST = 4,
  SPAN = 12,
  ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
  move = (x, y, z) => {
    const m = ID.slice();
    m[12] = x;
    m[13] = y;
    m[14] = z;
    return m;
  },
  spinY = (a) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
  };
const ortho = (w, h, d) => new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / d, 0, 0, 0, -1, 1]),
  from = (sun, c, w, h, d) =>
    mul(
      ortho(w, h, d),
      look(
        c.map((k, i) => k + (sun[i] * d) / 2),
        c,
      ),
    );
const rooms = [];
function room(i) {
  // built when it is about to be seen
  if (rooms[i]) return rooms[i];
  const r = ROOMS[Math.min(i, ROOMS.length - 1)](),
    m = r.mesh,
    C = new Uint8Array(m.v),
    keep = new Uint32Array(m.i.length);
  let count = 0;
  for (let k = 0; k < m.i.length; k += 3)
    if (C[m.i[k] * 32 + 28] !== M.sky && C[m.i[k] * 32 + 28] !== M.dusk) {
      keep[count++] = m.i[k];
      keep[count++] = m.i[k + 1];
      keep[count++] = m.i[k + 2];
    }
  r.stone = lay(m);
  // The upload owns the buffers now. The room has no use for the CPU copy.
  r.mesh = null;
  const solid = lay({ i: keep.subarray(0, count) }, r.stone);
  r.sun = vec.unit(r.sun);
  r.far = dark(low ? 640 : compact ? 1024 : r.map || 1536);
  r.SF = from(r.sun, r.see[0], r.see[1], r.see[1], r.see[2]);
  r.i = i;
  r.solid = solid;
  r.tP = r.paint ? r.paint() : paintT;
  if (r.kit) for (const k in r.kit) r.kit[k] = lay(r.kit[k]);
  shade(r);
  if (!r.live) {
    // Nobody in this room can change its shadows.
    r.solid.free();
    r.solid = null;
  }
  return (rooms[i] = r);
}
const moving = (r) => (r.movers ? r.movers(T, company) : []);
function shade(r) {
  r.far.on();
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(2, 4);
  P.dim.use({ uVP: r.SF, uM: ID });
  r.solid.draw();
  if (r.live)
    for (const m of moving(r))
      if (m.k !== 'puff' && m.k !== 'star') {
        P.dim.set({ uM: m.m });
        r.kit[m.k].draw();
      }
  gl.disable(gl.POLYGON_OFFSET_FILL);
}
let W = 0,
  H = 0,
  dpr = 1,
  phone = false,
  view,
  half = [1, 0.5],
  text,
  letters,
  stamp,
  brass,
  lid,
  gap,
  seed = 1,
  T = 0,
  level = soft ? 5 : low ? 2 : matchMedia('(pointer: coarse)').matches ? 1 : 0,
  wish = level,
  at = pin ?? 0,
  caseX = 0,
  wasX = 0;
const LEVELS = [
    { fur: 1, brush: 1, q: 1, mesh: 0 },
    { fur: 0.6, brush: 1, q: 1, mesh: 1 },
    { fur: 0.5, brush: 0, q: 1, mesh: 1 },
    { fur: 0.4, brush: 0, q: 0.8, mesh: 1 },
    { fur: 0.3, brush: 0, q: 0.62, mesh: 1 },
    { fur: 0.22, brush: 0, q: 0.48, mesh: 2 },
  ],
  now = () =>
    soft && pin !== null
      ? { fur: 1, brush: 1, mesh: 0, q: Math.min(1, Math.sqrt(1.3e6 / (W * H * dpr * dpr))) }
      : LEVELS[level];
function layout() {
  // brass round the glass, gold on it, velvet at our feet
  phone = W / H < 0.82;
  const asp = W / H,
    D = 1.42,
    short = H < 480;
  let hy = 0.652,
    up = 0.18;
  if (phone) {
    hy = Math.max(0.86, 0.425 / asp);
    up = 0.1;
  } else if (asp < 1.35) hy = (0.652 * 1.35) / asp;
  const fov = 2 * Math.atan(hy / D),
    eye = [0, 1.62, D],
    cy = eye[1] + (up / 2.42) * D;
  view = { eye, at: [0, eye[1] + up, -1], fov, cy };
  const hx = hy * asp;
  half = [hx, hy];
  const lo = cy - hy * (phone ? 0.71 : short ? 0.7 : 0.765),
    cap = phone ? Math.min(hx * 0.47, hy * 0.218) : hy * 0.415,
    w = Math.min(hx * 2 * 0.93, phone ? cap * 3.96 : 2.5);
  slim = short && !phone;
  if (brass) brass.free();
  brass = lay(frame_(hx, hy, cy, lo, phone));
  gap = phone
    ? { slot: [2.12, 2.32], hole: [-0.2, 1.96, 0.058] }
    : { slot: [1.86, 2.06], hole: [hx * 0.42, 1.5, 0.078] };
  if (lid) lid.free();
  lid = lay(planks(lo, cy + hy, hx, gap.slot));
  company.gap = gap;
  company.half = half;
  text = { lo, x: -w / 2, y: lo + (phone ? 0.035 : 0.04), w, h: phone ? cap * 2.42 : cap * 1.22 };
  company.phone = phone;
  // If only the browser chrome has moved, reuse the existing gold leaf.
  const key = [phone, Math.round(w * 1000), Math.round(cap * 1000)].join('/');
  if (key === stamp) return;
  stamp = key;
  if (letters) gl.deleteTexture(letters);
  const inscription = words.name.toUpperCase().trim(),
    [first, ...last] = inscription.split(/\s+/);
  letters = gild(
    phone && last.length
      ? [
          { text: first, x: 0.03, y: cap * 1.31, wide: w - 0.06, cap },
          { text: last.join(' '), x: 0.03, y: cap * 0.14, wide: w - 0.06, cap },
        ]
      : [{ text: inscription, x: 0.016, y: cap * 0.1, wide: w - 0.05, cap }],
    w,
    text.h,
    low ? (phone ? 768 : 1024) : phone ? 1280 : 1920,
  );
}
function sheets() {
  // A still only redraws on a turn or a tap. Keep the lettering
  // legible even when a software renderer starts at its coarsest level.
  const fixed = still && soft && pin === null;
  const q = fixed ? Math.min(0.85, Math.sqrt(360000 / (W * H * dpr * dpr))) : now().q,
    w = Math.round(W * dpr * q),
    h = Math.round(H * dpr * q);
  canvas.width = w;
  canvas.height = h;
  main.size(w, h);
  sharp.size(w, h);
  done.size(w, h);
  flip.size(w >> 1, h >> 1);
  air.size(w >> 2, h >> 2);
  air2.size(w >> 2, h >> 2);
  flow.size(w >> 1, h >> 1);
  flow2.size(w >> 1, h >> 1);
  glow.size(w >> 2, h >> 2);
}

// the visitors arrive as they are finished
const sound = new Sound(),
  A = {},
  company = new Company(),
  mouse = { x: 0, y: 0.1, ex: 0, ey: 0.1, moved: 0 },
  marks = [],
  SAVE = 'exhibit-marks';
try {
  marks.push(...JSON.parse(localStorage.getItem(SAVE) || '[]').slice(-14));
} catch {
  /* a clean glass */
}
const who = (ask.get('who') || ORDER.join()).split(',');
const gallery = new AbortController();
const { signal } = gallery;
// Pip and Loden stand straight in front of the glass. The rest can arrive
// a little later without holding up the name or the first knock.
let openDoor;
const frontRow = new Promise((done) => {
  openDoor = done;
});
const arriving = visitors(
  who,
  (p) => {
    A[p.name] = p;
    company.add(p, ORDER.indexOf(p.name));
    if (A.pip && A.loden) openDoor();
    dirty = 3;
  },
  frame,
  { compact: low, signal },
);

const lerp3 = (a, b, k) => a.map((v, i) => mix(v, b[i], k)),
  between = (a, b) => {
    const d = vec.sub(b, a),
      l = Math.hypot(...d);
    return {
      t: a,
      q: Q.arc(
        [0, 1, 0],
        d.map((v) => v / l),
      ),
    };
  };
function held(p, base) {
  for (const s of company.all)
    if (s.goal?.notes && s.v[17] > 0.5) {
      const T = s.p.T;
      p.set({ uM: mat({ t: go(T[6], [0.0, 0.1, 0.05]), q: Q.mul(T[6].q, Q.xyz(-0.5, 0, 0)) }) });
      prop.book.draw();
      p.set({ uM: mat({ t: go(T[9], [0.0, 0.1, 0.035]), q: Q.mul(T[9].q, Q.xyz(0.5, 0, 0.5)) }) });
      prop.pencil.draw();
    }
  const s = company.one('sexton');
  if (!s || s.v[17] < 0.5 || !s.tap) return;
  const a = s.p,
    w = go(a.T[6], [0, 0.087, 0.03]);
  p.set({ uM: mat(between(w, s.tap)) });
  prop.stick.draw();
  if (s.v[21] > 0.5) {
    const g = go(a.T[9], [0, 0.087, 0.03]);
    p.set({ uM: mat({ t: g, q: Q.xyz(-0.05, ...(s.sign || [0.12, 0.06])) }) });
    prop.sign.draw();
  }
}
let newNoses = [];
function breathe(dt) {
  // breath, noses and time on the glass
  const a = fog[0],
    b = fog[1],
    pane = [-half[0] * 1.05, text.lo, half[0] * 2.1, half[1] * 2.1],
    puff = new Float32Array(24),
    nose = new Float32Array(16);
  let n = 0;
  for (const s of company.all) {
    if (n > 5) break;
    const j = s.p.spec.joints[10],
      h = go(s.p.T[10], [0, j[1] - 0.02, j[2] + 0.16]);
    if (h[2] < -0.42) continue;
    const k = Math.pow(Math.max(0, Math.sin(s.t * 1.25 + 1)), 3) * smooth(-0.42, -0.06, h[2]);
    puff.set([h[0] - pane[0], h[1] - 0.03 - pane[1], 0.09, k * 1.5], n++ * 4);
  }
  newNoses.slice(0, 4).forEach((q, i) => nose.set([q[0] - pane[0], q[1] - pane[1], q[2], q[3]], i * 4));
  newNoses = newNoses.slice(4);
  b.on();
  gl.disable(gl.DEPTH_TEST);
  P.fog.use({
    tC: a.t,
    uDt: dt,
    uPuff: puff,
    uNose: nose,
    uWipe: [0, 0, 0.01, 0],
    uAsp: [pane[2], pane[3]],
    tN: noise,
  });
  cover();
  fog.reverse();
}
const noseOf = () => {
  const s = company.one('pip');
  if (!s) return null;
  const h = go(s.p.T[10], [0, 0.965, 0.37]);
  return [h[0], h[1], 0.034, 0.9];
};
function mark() {
  const n = noseOf();
  if (!n || company.room !== 0) return;
  newNoses.push(n);
  if (!still && pin === null) {
    marks.push(n.map((v) => +v.toFixed(3)));
    while (marks.length > 14) marks.shift();
    try {
      localStorage.setItem(SAVE, JSON.stringify(marks));
    } catch {
      /* fine */
    }
  }
}

function render() {
  if (!text) return;
  const V = view,
    sway = [mouse.ex * 0.035, mouse.ey * 0.02],
    eye = [V.eye[0] + sway[0], V.eye[1] + sway[1], V.eye[2]],
    proj = lens(V.fov, W / H, 0.08, 70); // the window stays where it is; only we move behind it
  {
    const d = eye[2],
      cy = V.cy;
    proj[0] = d / half[0];
    proj[5] = d / half[1];
    proj[8] = (-eye[0] / half[0]) * 1;
    proj[9] = (cy - eye[1]) / half[1];
    proj[8] = (0 - eye[0]) / half[0];
  }
  const VW = look(eye, [eye[0], eye[1], eye[2] - 1]),
    VP = mul(proj, VW),
    nf = [0.08, 70],
    px = (2 * half[1]) / eye[2] / main.h,
    i = Math.min(Math.floor(at), LAST - 1),
    gx = (i + 0.5) * SPAN - caseX,
    a = gx > 0 ? i : i + 1,
    R = room(a),
    other = Math.abs(gx) < 7.5 ? room(gx > 0 ? i + 1 : i) : null,
    near = smooth(1.2, -1.2, gx);
  const placeOf = (r) => {
    r.M = mul(
      move(r.i * SPAN - caseX, 0, 0),
      mul(spinY(r.yaw), move(...((phone && r.phone) || r.at).map((v) => -v))),
    );
    r.S = vec.unit([0, 1, 2].map((k) => r.M[k] * r.sun[0] + r.M[4 + k] * r.sun[1] + r.M[8 + k] * r.sun[2]));
    r.uSF = mul(r.SF, back(r.M));
    return r;
  };
  placeOf(R);
  if (other) placeOf(other);
  const mixed = (k) => (other ? lerp3(R.near[k], other.near[k], gx > 0 ? near : 1 - near) : R.near[k]),
    sun = R.S,
    SV = from(sun, [0, 1.5, -1.2], 3.0, 3.0, 11),
    pts = (r) => {
      const p = new Float32Array(16),
        c = new Float32Array(12);
      (r.points ? r.points(T, company) : []).forEach((q, k) => {
        p.set(
          [
            r.M[0] * q.p[0] + r.M[8] * q.p[2] + r.M[12],
            q.p[1],
            r.M[2] * q.p[0] + r.M[10] * q.p[2] + r.M[14],
            q.r ?? 0.3,
          ],
          k * 4,
        );
        c.set(q.c, k * 3);
      });
      return { uPt: p, uPtC: c };
    };
  const base = {
    uVP: VP,
    uE: eye,
    uT: T,
    uPx: px,
    uSun: sun,
    uSunC: mixed('sun'),
    uLamp: [Math.max(0.7, half[0] * 0.85), 2.5, 0.48],
    uLampC: mixed('lamp'),
    uSkyD: vec.unit([0.85, 0.45, 0.1]),
    uSkyC: mixed('sky'),
    uUp: mixed('up'),
    uDown: mixed('down'),
    uSV: SV,
    uSF: R.uSF,
    tS: shadow.t,
    tH: R.far.t,
    tN: noise,
    tW: weaves,
    uShade: 1,
    uCase: [0, V.cy, half[0], half[1]],
    tL: letters,
    uText: rect,
    uGold: 1,
    ...pts(R),
  };
  const hb = (r, side) => ({
      uVP: VP,
      uE: eye,
      uT: T,
      uM: r.M,
      uSun: r.S,
      ...r.light,
      uSF: r.uSF,
      tH: r.far.t,
      tN: noise,
      tP: r.tP,
      uR: [main.w, main.h],
      uCut: [gx, side],
      ...pts(r),
    }),
    all = other
      ? [
          [R, gx > 0 ? -1 : 1],
          [other, gx > 0 ? 1 : -1],
        ]
      : [[R, 0]];
  // A handful of visitors pass far behind the front row. Beyond the
  // reach of the lamp, draw their coats with the lighter silhouette.
  const seen = company.all.filter((s) => s.v[1] > -10).map((s) => s.p),
    nearGlass = low ? seen.filter((p) => p.at[2] > -6) : seen,
    Lv = now();
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.depthMask(true);
  shadow.on();
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(2, 3);
  P.shade.use({ uVP: SV });
  for (const p of nearGlass) p.bodies(P.shade, 2);
  P.dim.use({ uVP: SV });
  held(P.dim);
  gl.disable(gl.POLYGON_OFFSET_FILL);
  for (const [r] of all)
    if (r.live) {
      shade(r);
    }
  const folk = (r) => {
      for (const m of moving(r)) {
        P.hall.set({ uM: mul(r.M, m.m) });
        r.kit[m.k].draw();
      }
      if (r.folk)
        for (const f of r.folk(T)) {
          P.hall.set({
            uM: mul(
              r.M,
              mat({ t: f.p, q: Q.xyz(0, f.a, Math.sin(T * 5 + f.k) * 0.05 * (f.w ?? 1)) }, f.s || 1),
            ),
          });
          crowd[f.k % 4].draw();
        }
    },
    stones = (o = {}) => {
      for (const [r, side] of all) {
        P.hall.use(hb(r, side), o);
        r.stone.draw();
        folk(r);
      }
      if (other) {
        P.hall.use(hb(R, 0), o, { uM: move(gx, 0, 0) });
        GATE.draw();
      }
    };
  {
    const E = [eye[0], -eye[1], eye[2]],
      pr = proj.slice();
    pr[9] = -(V.cy + eye[1]) / half[1];
    pr[9] = 0;
    const m = proj.slice();
    m[9] = -proj[9];
    const f = mul(m, look(E, [E[0], E[1], E[2] - 1]));
    flip.on();
    gl.clearColor(0.05, 0.03, 0.02, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    stones({ uVP: f, uE: E, uFlip: 1, uR: [flip.w, flip.h] });
    flip.settle();
  }
  main.on();
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  stones({ uFlip: 0, tM: flip.t });
  P.body.use(base);
  for (const p of seen) p.bodies(P.body, low ? Number(p.at[2] <= -6) : Lv.mesh);
  P.hair.use(base);
  for (const p of nearGlass) p.hairs(P.hair, low ? Math.min(0.35, Lv.fur) : Lv.fur);
  for (const p of seen) p.eyes(P, base);
  P.prop.use(base, { tK: signT });
  held(P.prop);
  if (shut > 0) {
    const y = (1 - shut) * (half[1] * 2 + 0.3);
    P.prop.set({ uM: move(0, y, 0), uHole: [gap.hole[0], gap.hole[1] + y, gap.hole[2]] });
    lid.draw();
  }
  main.settle();
  gl.disable(gl.DEPTH_TEST);
  air.on();
  P.air.use(hb(R, 0), {
    tD: main.d,
    uNF: nf,
    uX: [half[0] / eye[2], 0, 0],
    uY: [0, half[1] / eye[2], 0],
    uZ: [-eye[0] / eye[2], (V.cy - eye[1]) / eye[2], -1],
    uSV: SV,
    tS: shadow.t,
    uSeed: seed,
  });
  cover();
  air2.on();
  P.blur.use({ tC: air.t, uR: [air.w, air.h], uD: [1, 0] });
  cover();
  air.on();
  P.blur.use({ tC: air2.t, uR: [air.w, air.h], uD: [0, 1] });
  cover();
  sharp.on();
  const focus = phone && R.closeUp ? R.closeUp : R.focus;
  P.lens.use({
    tC: main.t,
    tD: main.d,
    tA: air.t,
    uR: [main.w, main.h],
    uNF: nf,
    uF: [focus?.[0] ?? 1.95, (focus?.[1] ?? 0.0052) * main.h, (focus?.[1] ?? 0.0052) * 0.85 * main.h, 0],
  });
  cover();
  flow.on();
  P.flow.use({ tC: sharp.t, uR: [flow.w, flow.h] });
  cover();
  flow2.on();
  P.blur.use({ tC: flow.t, uR: [flow.w, flow.h], uD: [1, 0] });
  cover();
  flow.on();
  P.blur.use({ tC: flow2.t, uR: [flow.w, flow.h], uD: [0, 1] });
  cover();
  done.on();
  (Lv.brush ? P.brush : P.dab).use({
    tC: sharp.t,
    tF: flow.t,
    uR: [main.w, main.h],
    uRad: Math.max(1.6, ((3.5 * main.h) / 900) * (phone ? 0.8 : 1)),
    uKeep: 0.12,
    uFar: 1.6,
  });
  cover();
  done.settle();
  main.on();
  gl.clear(gl.DEPTH_BUFFER_BIT);
  P.copy.use({ tC: done.t, uFlag: flag, uNav: nav });
  cover();
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  P.pane.use(base, {
    tG: fog[0].t,
    tB: done.t,
    uPane: [-half[0] * 1.05, text.lo, half[0] * 2.1, half[1] * 2.1],
    uR: [main.w, main.h],
    uBig: [text.x, text.y, text.w, text.h],
    uFlag: flag,
    uNav: nav,
  });
  nothing();
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  P.prop.use(base, { uM: ID, tK: signT });
  brass.draw();
  gl.disable(gl.DEPTH_TEST);
  main.settle();
  glow.on();
  P.spill.use({ tC: main.t, uR: [glow.w, glow.h] });
  cover();
  glow.settle();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, canvas.width, canvas.height);
  P.film.use({ tC: main.t, tB: glow.t, uR: [canvas.width, canvas.height], uSeed: seed });
  cover();
  if (!still) seed = (seed + 7.31) % 89;
}
let nav = [0.8, 0.95],
  slim = false,
  answer = 0,
  shut = 0,
  rect = [0, 0, 1, 1],
  flag = [0, 0, 1, 0.2];

// from scroll to where the case stands: it rests in each room and rolls between
const parts = $$('.part').map((el) => ({
  el,
  copy: $('.copy', el),
  here: $('.copy', el).classList.contains('here'),
}));
let marksY = [],
  labelWidth = 0;
// The case comes to rest for the whole length of a label, even at a larger type size.
// A long list rides up the glass in the same page scroll, between the brass rails.
function measure() {
  if (signal.aborted) return;
  const b = $('.top').getBoundingClientRect();
  // Read the new catalogue before moving any labels.
  const heights = parts.map(({ copy }) => copy.offsetHeight);
  labelWidth = parts[1].copy.offsetWidth;
  nav = [b.left / W, 1 - b.bottom / H];
  let door = 0;
  marksY = parts.map((p, i) => {
    p.door = door;
    p.extra = 0;
    if (i) {
      const roof = Math.max(58, b.bottom + 10, H * (phone ? (i === LAST ? 0.39 : 0.31) : 0.075));
      // Keep the last link and the app keys clear of the rail, including a thumb's height.
      const rail = slim ? 62 : 70;
      const floor = H - Math.max(rail, H * (phone ? 0.161 : 0.191));
      const room = floor - roof - heights[i];
      p.top = Math.round(roof + Math.max(0, room) * 0.49);
      p.extra = Math.max(0, Math.ceil(-room));
      p.copy.classList.toggle('tall', p.extra > 0);
      p.lift = null;
    }
    const extent = (i === LAST ? H : Math.round(H * 1.32)) + p.extra;
    p.el.style.height = extent + 'px';
    door += extent;
    return p.door;
  });
  slide();
}
function slide() {
  for (const p of parts.slice(1)) {
    const lift = Math.round(clamp(scrollY - p.door, 0, p.extra));
    if (lift === p.lift) continue;
    p.lift = lift;
    // Move the native type by whole pixels. A translated and masked texture
    // can cut off the descenders on a high-density Android display.
    p.copy.style.top = p.top - lift + 'px';
    // The first arrow has an optical overhang. Leave room on either
    // side for the complete button and its keyboard focus outline.
    p.copy.style.setProperty('--trim', 'inset(' + lift + 'px -16px ' + (p.extra - lift) + 'px)');
  }
}
const toU = (y) => {
    for (let i = 0; i < LAST; i++) {
      const end = marksY[i] + parts[i].extra;
      if (y <= marksY[i + 1]) return i + clamp((y - end) / (marksY[i + 1] - end));
    }
    return LAST;
  },
  toY = (u) => {
    const i = clamp(Math.floor(u), 0, LAST);
    return i === LAST || u === i ? marksY[i] : mix(marksY[i] + parts[i].extra, marksY[i + 1], clamp(u - i));
  };
function say(u) {
  parts.forEach((p, i) => {
    const here = Math.abs(u - i) < 0.445;
    if (here !== p.here) {
      p.here = here;
      p.copy.classList.toggle('here', here);
    }
  });
  // During the writing stop the museum lights pick out the frames in reading order.
  company.pick = Math.abs(u - 2) < 0.4 ? Math.floor(clamp((u - 1.65) / 0.7) * 4.999) : null;
}
function put(u) {
  at = clamp(u, 0, LAST);
  const i = Math.min(Math.floor(at), LAST - 1),
    k = at - i;
  caseX = (i + smooth(0.25, 0.75, k)) * SPAN;

  {
    const m = smooth(0.25, 0.65, at),
      s = mix(1, phone ? 0.4 : 0.235, m);
    rect =
      phone || slim
        ? [text.x, mix(text.y, text.lo - text.h - 0.03, m), text.w, text.h]
        : [mix(text.x, -half[0] * 0.925, m), mix(text.y, text.lo + 0.022, m), text.w * s, text.h * s];
  }
  shut = smooth(3.8, 3.97, at);
  const plinth = smooth(2.7, 2.97, at) * smooth(3.3, 3.04, at);
  flag = [
    phone ? 0 : smooth(0.25, 0.6, at),
    phone ? smooth(0.25, 0.6, at) : 0,
    phone ? 0.78 - 0.052 * plinth : Math.max(0.62, 0.2 + labelWidth / W + 0.06),
    phone ? 0.12 - 0.082 * plinth : slim ? 0.17 : 0.21,
  ];
  document.body.classList.toggle('away', at >= 0.445);
  say(at);
}
let snap = true;
function act(dt) {
  // everybody's next moment
  T += dt;
  const roll = dt ? (caseX - wasX) / dt : 0,
    dx = caseX - wasX;
  wasX = caseX;
  const i = Math.min(Math.floor(at), LAST - 1),
    gx = (i + 0.5) * SPAN - caseX,
    a = gx > 0 ? i : i + 1;
  company.room = a;
  {
    const by = at > 2.2 && at < 3.8;
    if (by && !company.by) company.show = null;
    company.by = by;
  }
  company.at = at; // the bang waits for you to roll in
  company.fixed = still || pin !== null;
  mouse.ex += (mouse.x - mouse.ex) * (1 - Math.exp(-dt * 5));
  mouse.ey += (mouse.y - mouse.ey) * (1 - Math.exp(-dt * 5));
  const you = [mouse.x * half[0] * 0.9, view.cy + mouse.y * half[1] * 0.8, 1.15];
  press(company, dt, mark);
  company.step(dt, {
    you,
    moved: mouse.moved + Math.abs(dx) * 0.5,
    roll,
    snap,
    plan(name, idle, s, c) {
      s.room ??= a;
      if (snap) s.room = a;
      const out = Math.abs(s.v[0]) > (half[0] / view.eye[2]) * (view.eye[2] - s.v[2]) + 0.55;
      if (s.room !== a) {
        if (out || Math.abs(dx) > 4) {
          s.room = a;
          const side = roll < 0 ? -1 : 1,
            g = (PLANS[a] || PLANS[0])(name, 0, s, c);
          if (g) {
            s.aim(
              { ...g, at: [side * (half[0] * 1.9 + 0.6 + s.r()), g.at[1], Math.min(-0.9, g.at[2])] },
              true,
            );
          }
        } else {
          s.v[0] -= dx;
          s.g[0] = s.v[0];
          return null;
        }
      }
      const g = (PLANS[a] || PLANS[0])(name, idle, s, c);
      if (!g) return { at: [0, -50, 0] };
      if (Math.abs(gx) < SPAN * 0.5) {
        const lim = gx - Math.sign(gx) * (name === 'moss' ? 0.85 : 0.62);
        g.at = [gx > 0 ? Math.min(g.at[0], lim) : Math.max(g.at[0], lim), g.at[1], g.at[2]];
      }
      return g;
    },
  });
  if (answer > 0 && (answer -= dt) <= 0) {
    company.reply = 1;
    sound.knock(2, 1.7);
  }
  company.reply = Math.max(0, (company.reply || 0) - dt * 0.8);
  sound.live(dt, {
    roll: Math.abs(roll),
    room: a,
    crowd: company.all.filter((s) => s.v[1] > -10 && s.v[2] > -3).length / 7,
    keen: company.keen,
    t: T,
  });
  snap = false;
  mouse.moved = 0;
  breathe(dt);
}
const settle = (u, n = 26) => {
  put(u);
  wasX = caseX;
  snap = true;
  company.idle = 0;
  company.t = 0;
  for (let i = 0; i < n; i++) {
    act(0.05);
    if (i === 3 && company.room === 0) mark();
  }
};

function size() {
  const w = innerWidth,
    h = root.clientHeight || innerHeight;
  if (!w || !h) return false;
  if (w === W && h === H && text) return true;
  W = w;
  H = canvas.clientHeight || h;
  // Bound the complete set of half-float buffers. The software path
  // already scales the final image, so let the two caps meet at that size.
  const cap = low ? (soft ? 1.6e6 : 690000) : 3.1e6;
  dpr = Math.min(devicePixelRatio || 1, low && !soft ? 1.35 : 2, Math.sqrt(cap / (W * H)));
  layout();
  sheets();
  measure();
  return true;
}
let dirty = 3,
  shown = 0;
window.world = {
  hold: false,
  A,
  company,
  view: () => view,
  half: () => half,
  Q,
  render,
  rooms,
  mouse,
  act,
  settle,
  level: (n) => {
    level = wish = n;
    sheets();
  },
  get state() {
    return { at, level, W, H, idle: company.idle, who: company.all.length };
  },
  run(n = 1) {
    for (let i = 0; i < n; i++) act(0.05);
    render();
    return true;
  },
  marks: () => marksY,
};
window.photograph = (u, warm = 0) => {
  scrollTo(0, toY(u));
  shown = u;
  settle(u, 26 + warm);
  render();
  return true;
};

function place(i, control, along = 0) {
  const p = parts[i];
  let lift = along * p.extra;
  if (control && p.extra) {
    const b = control.getBoundingClientRect(),
      box = p.copy.getBoundingClientRect();
    const room = box.height - p.extra;
    // Keep the active button and the app link together whenever they fit.
    const link = control.closest('.apps')?.querySelector('.app[data-on] a')?.getBoundingClientRect();
    const start = Math.min(b.top, link?.top ?? b.top),
      end = Math.max(b.bottom, link?.bottom ?? b.bottom);
    const middle = end - start <= room ? (start + end) / 2 : b.top + b.height / 2;
    // Prefer an intact header when the whole first entry already fits.
    lift = end - box.top <= room + 0.5 ? 0 : clamp(middle - box.top - room / 2, 0, p.extra);
  }
  scrollTo({ top: p.door + lift, behavior: 'instant' });
  slide();
}

await document.fonts?.load('600 1rem Baskervville');
await frame();
const ready = pin === null ? Promise.race([arriving, frontRow]) : arriving;
await Promise.all([ready, compiled(frame, Object.values(P))]);
while (!innerWidth || !innerHeight) await new Promise((go) => addEventListener('resize', go, { once: true }));
if (gl.isContextLost()) throw new Error('The case is unavailable');
// Keep the printed catalogue fully usable throughout shader compilation.
const restore = bookmark('.part');
root.classList.add('lit');
size();
for (const m of marks) newNoses.push(m);
restore((i, el, control) => place(i, control));
shown = pin ?? (still ? Math.round(toU(scrollY)) : toU(scrollY));
if (pin !== null) scrollTo(0, toY(pin));
settle(shown);
render();
dirty = 0;
document.title = title + ' ready';

addEventListener(
  'resize',
  () => {
    const i = clamp(Math.round(toU(scrollY)), 0, LAST);
    const p = parts[i];
    const along = p.extra ? clamp((scrollY - p.door) / p.extra) : 0;
    const control = readingApp(false, p.el);
    if (size()) {
      if (pin === null) {
        place(i, control, along);
        shown = i;
      }
      put(shown);
      dirty = 3;
      if (still || pin !== null) {
        settle(shown);
        render();
        dirty = 0;
      }
    }
  },
  { signal },
);
document.fonts?.ready.then(measure);
if ('ResizeObserver' in window) {
  const observer = new ResizeObserver(measure);
  for (const p of parts) observer.observe(p.copy);
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
}
addEventListener('scroll', slide, { passive: true, signal });
canvas.addEventListener(
  'webglcontextlost',
  () => {
    const paper = leaveScene('.part');
    gallery.abort();
    cancelAnimationFrame(response);
    release();
    sound.set(false);
    $('[data-do="sound"]').setAttribute('aria-pressed', 'false');
    for (const p of parts) {
      p.el.style.removeProperty('height');
      p.copy.style.removeProperty('top');
      p.copy.style.removeProperty('--trim');
    }
    root.classList.remove('js', 'lit');
    paper();
  },
  { once: true },
);
document.addEventListener(
  'focusin',
  (e) => {
    if (!e.target.matches?.(':focus-visible')) return;
    const i = parts.findIndex((p) => p.copy.contains(e.target));
    if (i < 1 || pin !== null) return;
    if (!parts[i].here || parts[i].extra) place(i, e.target);
    // Tab changes the label in the same turn, even on a slow machine.
    if (i !== shown) {
      shown = i;
      put(i);
      dirty = 3;
    }
  },
  { signal },
);
const status = (t) => {
  const e = $('#say');
  if (e) e.textContent = t;
};
company.onKnock = () => sound.knock(2);
const release = apps.onFrame(({ d }) => {
  company.opened = T;
  company.dir = d;
  company.show = null;
  company.answer = false;
  if (!still) company.knock();
  dirty = 3;
  if (pin !== null) render();
});
let response;
const DO = {
  knock(x = 0, y = 0.1) {
    mouse.x = x;
    mouse.y = y;
    mouse.moved = 1;
    company.knock();
    company.opened = T;
    sound.knock(3);
    answer = 0.9;
    status('You knock. Everybody jumps, and the small one knocks back.');
    dirty = 3;
    if (still) {
      company.answer = !company.answer;
      cancelAnimationFrame(response);
      response = requestAnimationFrame(() => {
        act(0.4);
        render();
      });
    }
  },
  sound(b) {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', on);
    sound.set(on);
  },
};
document.addEventListener(
  'visibilitychange',
  () => {
    if (document.hidden) cancelAnimationFrame(response);
    sound.set(!document.hidden && $('[data-do="sound"]')?.getAttribute('aria-pressed') === 'true');
  },
  { signal },
);
$('[data-do="knock"]').addEventListener('click', () => DO.knock(), { signal });
$('[data-do="sound"]').addEventListener('click', (e) => DO.sound(e.currentTarget), { signal });
canvas.addEventListener('click', (e) => DO.knock((2 * e.clientX) / W - 1, 1 - (2 * e.clientY) / H), {
  signal,
});
if (pin === null) {
  let then = performance.now(),
    slow = 0,
    quick = 0;
  const tick = (now_) => {
    if (world.hold) {
      then = now_;
      return;
    }
    const real = Math.max(0, now_ - then) / 1000;
    if (
      soft
        ? !dirty && real < 4 && company.idle > 1.5 && shown === toU(scrollY)
        : !dirty && level > 1 && company.idle > 5 && real < 0.03 && shown === toU(scrollY)
    )
      return;
    then = now_;
    if (wish !== level) {
      const q = LEVELS[level].q;
      level = wish;
      if (LEVELS[level].q !== q) sheets();
    }
    const goal = still ? Math.round(toU(scrollY)) : toU(scrollY),
      was = shown,
      dt = Math.min(real, 0.05);
    if (still) {
      if (goal !== shown || dirty) {
        shown = goal;
        settle(shown);
        render();
        dirty = 0;
      }
      return;
    }
    // Follow the current scroll even when the last picture took longer than a physics step.
    shown += (goal - shown) * (1 - Math.exp(-Math.min(real, 0.28) * 10));
    if (Math.abs(goal - shown) < 0.0005) shown = goal;
    if (Math.abs(goal - was) > 1.5) {
      shown = goal;
      settle(shown, 4);
    } else put(shown);
    for (let n = soft ? Math.min(6, Math.ceil(real / 0.05)) : 1; n--;) act(dt);
    render();
    dirty = 0;
    if (soft || real > 0.25 || window.loading?.walking) return;
    if (real > 0.024) {
      slow++;
      quick = 0;
    } else {
      quick++;
      slow = Math.max(0, slow - 0.4);
    }
    if (slow > 14 && level < 5) {
      wish = level + 1;
      slow = 0;
    } else if (quick > 700 && level > (low ? 2 : 0) && real < 0.0125) {
      wish = level - 1;
      quick = 0;
    }
  };
  whileVisible(tick, {
    signal,
    resume(time) {
      then = time;
    },
  });
}
