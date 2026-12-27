/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { prepared } from './linking.js';
// One enormous sleeper, from the tail to the nose, from late afternoon to the next morning. The page tries not to wake it.
import { bookmark } from './reader.js';
import {
  gl,
  open,
  soft,
  most,
  clamp,
  mix,
  mixes,
  smooth,
  rng,
  TAU,
  Sheet,
  Shade,
  Program,
  WHOLE,
  cover,
  vec,
  mul,
  lens,
  box,
  look,
  frame,
} from './fur/gl.js';
import { blur, grade, grit, dreamed, combed, DAY, MOON } from './fur/light.js';
import { Coat, Solid } from './fur/coat.js';
import { Place, eyes, HOUSE, I4 } from './fur/place.js';
import { solid, SLAB, BOX, LID, fromHead } from './fur/beast.js';
import { write, nameLines } from './kit/strokes.js';
import { spelling } from './words.js';
import { apps } from './apps.js';
import { toys } from './fur/toys.js';
const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  q = new URLSearchParams(location.search),
  pinned = q.has('u'),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches || q.has('still'),
  title = document.title,
  R = rng(5),
  slimNow = () => innerWidth < 760 || innerWidth < innerHeight * 0.85;
const canvas = $('.view');
open(canvas);
canvas.addEventListener('webglcontextlost', () => root.classList.remove('deep', 'lit'));
root.classList.toggle('calm', still);
const phone = Math.min(innerWidth, innerHeight) < 560,
  coat = new Coat({ seg: phone || (soft && !pinned) ? 3 : 4 }),
  long = new Coat({ seg: 12 }),
  place = new Place(),
  stops = $$('.stop'),
  texts = stops.map((s) => s.querySelector('.text')),
  N = stops.length;
const AA = Math.min(most, 4),
  view = new Sheet({ deep: true }),
  small = new Sheet(),
  small2 = new Sheet(),
  shade = new Shade(phone || (soft && !pinned) ? 1024 : 2048),
  DENSITY = (phone ? 330 : 560) * (soft && !pinned ? 0.5 : 1);
const CAM = q.get('cam')?.split(',').map(Number),
  BLUR = blur(),
  GRADE = grade(),
  grain = grit(),
  dreams = dreamed();
const VIEWS = () =>
  slim
    ? [
        { e: [16.5, 8.0, 33], a: [16.5, 5.4, 0], f: 40 },
        { e: [23.4, 9.6, 22.5], a: [23.4, 6.7, 0], f: 40 },
        { e: [26.6, 12, 25], a: [26.4, 7.7, 0], f: 40 },
        { e: [32.8, 6.4, 42], a: [32.6, 1.6, 12], f: 37 },
        { e: [37.4, 9.4, 27], a: [37.0, 4.4, 3], f: 40 },
        { e: [50, 5.6, 22.6], a: [42.0, 1.9, 4.6], f: 40 },
      ]
    : [
        { e: [14.2, 6.4, 21.6], a: [14.2, 6.0, 0], f: 33.5 },
        { e: [26.4, 10.6, 19.6], a: [27.0, 9.0, 0], f: 37 },
        { e: [27.2, 13.0, 16.2], a: [27.4, 10.9, 0], f: 36 },
        { e: [30.6, 2.6, 26.4], a: [31.4, 3.4, 10], f: 34 },
        { e: [35.6, 8.6, 20.5], a: [36.4, 7.0, 2], f: 37 },
        { e: [49.4, 5.2, 18.8], a: [43.0, 4.0, 3.1], f: 34 },
      ];
let W = 0,
  H = 0,
  K = 1,
  res = 1,
  share = 1,
  slim = false,
  views = [],
  tops = [],
  pos = 0,
  to = 0,
  t = 0,
  last = 0,
  busy = true,
  pace = 16,
  settle = 0;
const cam = { e: [0, 0, 0], a: [0, 0, 0], f: 33 };

/* ---- the name, combed into its side ---- */
let word = null;
const wordKey = () => (slim ? 'P' : 'D'),
  comb = () => {
    word = combed(
      write(nameLines({ narrow: false }), { height: 1, gap: 0.25, lead: 1.3 }),
      slim
        ? { cx: 16.5, cy: 6.9, h: 1.5, tall: 1.42, weight: 0.205, calm: 0.42 }
        : { cx: 14.2, cy: 6.75, h: 2.12, weight: 0.237 },
    );
  };

/* ---- growing it ---- */
const slabs = [];
for (let x = BOX.x0; x < BOX.x1 - 2; x += SLAB) slabs.push(x);
const inWord = (k) => typeof k === 'number' && k + SLAB > word.x && k < word.x + word.w;
let hands = [],
  wait = [],
  doing = 0,
  grown = new Set(),
  skins = new Map(),
  onGrowth = null,
  release = 0;
function ask(list) {
  clearTimeout(release);
  for (const k of list) if (!wait.includes(k)) wait.push(k);
  if (!hands.length) {
    const n = clamp((navigator.hardwareConcurrency || 2) - 1, 1, 3);
    for (let i = 0; i < n; i++) {
      const w = new Worker('/assets/site/fur/grow.js', { type: 'module' });
      w.onmessage = ({ data }) => {
        doing--;
        w.free = true;
        if (data.meshes) place.receive(data);
        if (data.skin) {
          skins.get(data.k)?.free();
          skins.set(data.k, new Solid(data.skin));
        }
        if (data.coat) (data.k === 'whiskers' ? long : coat).add(data.k, data.coat);
        grown.add(data.k);
        if (ready_ && still && (data.meshes ? (data.k === 'hill' ? pos > 1.6 : near(1)) : show(data.k))) {
          busy = true;
          wake();
        }
        feed();
        onGrowth?.();
        if (!wait.length && !doing) {
          // Once every slab has arrived there is no reason to keep three workers,
          // their signed distance fields and their heaps for the rest of the visit.
          release = setTimeout(() => {
            if (doing || wait.length) return;
            for (const worker of hands) worker.terminate();
            hands = [];
          }, 800);
        }
      };
      w.onerror = (e) => {
        console.warn(e.message);
        onGrowth = null;
        ready_ = false;
        wait.length = 0;
        for (const worker of hands) worker.terminate();
        hands = [];
        root.classList.remove('deep', 'lit');
      };
      w.free = true;
      hands.push(w);
    }
  }
  feed();
}
function feed() {
  for (const w of hands) {
    if (!w.free || !wait.length) continue;
    const c = views[Math.round(pos)]?.a[0] ?? 16;
    const distance = (k) => {
      if (k === 'meadow') return -1;
      if (k === 'company') return near(1) ? 0 : 6;
      if (k === 'hill') return pos > 1.6 ? 0 : 9;
      return Math.abs((typeof k === 'number' ? k + 1.5 : k === 'turf' ? c + 9 : 42) - c);
    };
    wait.sort((a, b) => distance(a) - distance(b));
    const k = wait.shift();
    w.free = false;
    doing++;
    w.postMessage({
      k,
      density: DENSITY,
      word:
        k === 'company'
          ? apps.list.map((a) => spelling(a).after).find(Boolean) || ''
          : inWord(k)
            ? word
            : null,
      small: phone,
      thin: phone || (soft && !pinned) ? 1.35 : 1,
    });
  }
}

/* ---- the comb: where fur has been stroked, blown or pressed ---- */
const CAT = [-6, -2, 60, 20],
  CW = 512,
  CH = 172,
  RUB = new Program(
    WHOLE,
    `in vec2 vU; out vec4 oC; uniform sampler2D uOld; uniform vec4 uAt, uA, uB; uniform vec4 uBang; uniform float uKeep; void main(){ vec4 c = texture(uOld, vU) * uKeep; vec2 p = uAt.xy + vU * uAt.zw; if (uB.w > 0.) { vec2 d = uB.xy - uA.xy; float l = max(dot(d, d), 1e-5), u = clamp(dot(p - uA.xy, d) / l, 0., 1.), m = length(p - uA.xy - d * u) / uB.w, k = exp(-m * m * 2.2); vec3 dir = vec3(d, 0.) / sqrt(l); c.xyz = mix(c.xyz, dir * 1.25, k * uB.z); c.w = mix(c.w, .75, k * uB.z * .8); } if (uBang.w > 0.) { vec2 d = p - uBang.xy; float l = length(d) + 1e-3, k = exp(-pow((l - uBang.z) / (.5 + uBang.z * .35), 2.)) * uBang.w; c.xyz = mix(c.xyz, vec3(d / l, .2) * 1.5, k); c.w = max(c.w, k * .5); } oC = c; }`,
  );
await prepared(gl);
const restoreReading = bookmark();
root.classList.add('deep');
restoreReading();
let combA = new Sheet().size(CW, CH),
  combB = new Sheet().size(CW, CH);
for (const s of [combA, combB]) s.begin([0, 0, 0, 0]);
const rub = { a: null, b: null, on: 0, bang: null };
function stroke(dt) {
  const B = rub.bang;
  if (B || rub.b) rub.decay = 23;
  else if (!(rub.decay > 0)) return;
  else rub.decay -= dt;
  combB.begin();
  RUB.use({
    uOld: combA,
    uAt: CAT,
    uKeep: Math.exp(-dt / 3.2),
    uA: [...(rub.a || [0, 0]), 0, 0],
    uB: rub.b ? [...rub.b, clamp(rub.on), slim ? 0.75 : 0.62] : [0, 0, 0, 0],
    uBang: B ? [B.x, B.y, B.r, clamp(1.2 - B.r / 7)] : [0, 0, 0, 0],
  });
  cover();
  [combA, combB] = [combB, combA];
  if (rub.b) {
    rub.a = rub.b;
    rub.b = null;
  }
  if (B) {
    B.r += dt * 11;
    if (B.r > 9) rub.bang = null;
  }
}

/* ---- how it is sleeping ---- */
const S = {
  breath: 0,
  ph: 0.2,
  hold: 0,
  purr: 0,
  wake: 0,
  up: 0,
  wave: -99,
  amp: 0,
  shift: 0,
  stirred: 0,
  cool: 0,
  tail: 0,
  flick: 0,
  earN: 0,
  earF: 0,
  twitch: 0,
  paw: 0,
  lid: 0,
  pupil: 0.3,
  eye: 0,
  seen: 0,
  still: 0,
  carry: 0,
  fog: 0,
  sigh: 0,
};
function stir(k, x = cam.a[0]) {
  S.wake = Math.min(1.2, S.wake + k);
  S.still = 0;
  if (S.wake > 0.55 && S.cool <= 0) {
    S.cool = 4;
    S.stirred++;
    S.wave = x - 16;
    S.amp = 1;
    S.shift = 1;
    S.hold = 1.9;
    S.flick = 1;
    S.twitch = 1;
    S.paw = 1;
    for (const s of flock) s.hop = 0.3 + R() * 0.5;
    birdsUp();
  }
}
const bomb = { fuse: false, t: -1, burn: 0, back: 0 },
  puffs = [];
let letters = [],
  before = '',
  after = '',
  shownApp = null,
  tossed = -100,
  phase = 0;
function choose(app) {
  shownApp = app;
  ({ before, after } = spelling(app));
  letters = Array.from(after, (_, i) => ({
    i,
    late: i >= before.length,
    on: i < before.length ? 1 : 0,
    y: 0,
    v: 0,
    r: (R() - 0.5) * 0.3,
  }));
  puffs.length = 0;
  phase = 0;
  Object.assign(bomb, { fuse: false, t: -1, burn: 0, back: 1 });
  const button = $('[data-light]');
  if (button)
    button.textContent = after
      ? 'Light the fuse'
      : app?.motion === 'attract'
        ? 'Shake the beads'
        : app?.motion === 'orbit'
          ? 'Spin the stars'
          : app?.motion === 'pour'
            ? 'Scatter the rain'
            : 'Bounce the toy';
}
choose(apps.app);
apps.on(({ app }) => {
  choose(app);
  tossed = t;
  busy = true;
  wake();
});
function bounce() {
  tossed = t;
  phase = (phase + 0.35) % 1;
  if (!still) {
    const [x, y] = BOMB();
    rub.bang = { x, y, r: 0.12 };
    stir(0.16, x);
  }
  busy = true;
  wake();
}
const flock = Array.from({ length: 11 }, (_, i) => ({
    x: (slimNow() ? 21.4 : 23.6) + i * 0.92 + (R() - 0.5) * 0.5,
    z: -0.6 + (R() - 0.5) * 1.8,
    a: R() * TAU,
    go: 0,
    clock: R() * 5,
    hop: 0,
    s: 0.85 + R() * 0.35,
    y: 12,
  })),
  fowl = Array.from({ length: 16 }, () => ({
    on: 0,
    x: 0,
    y: 0,
    z: 0,
    u: 0,
    v: 0,
    w: 0,
    ph: R() * 6,
    nest: [19 + R() * 14, 0, 1.5 + R() * 2.5],
  }));
const topAt = (x, z, from = 14.5) => {
    let y = from;
    for (let i = 0; i < 26; i++) {
      const d = solid(x, y, z);
      if (d < 0.02) break;
      y -= d * 0.9;
    }
    return y;
  },
  breathAt = (x, y) =>
    S.breath * (0.16 + 0.2 * smooth(12, 24, x)) * smooth(4, 14, x) * smooth(41, 30, x) * smooth(1, 6, y);
flock.forEach((s) => {
  s.y = topAt(s.x, s.z);
});
for (const { nest } of fowl) nest[1] = topAt(nest[0], nest[2]) + 0.3;
function birdsUp() {
  for (const b of fowl)
    if (!b.on) {
      b.on = 1;
      [b.x, b.y, b.z] = b.nest;
      b.u = (R() - 0.5) * 5;
      b.v = 3 + R() * 3;
      b.w = (R() - 0.3) * 4;
      b.life = 5 + R() * 4;
    }
}
function light() {
  if (!bomb.fuse && bomb.t < 0) {
    bomb.fuse = true;
    bomb.burn = 0;
  }
}
const BOMB = () => (slim ? [22.4, 10.15] : [29.6, 9.1]);
let bz = 0;
function skinZ(x, y) {
  let z = 17;
  for (let i = 0; i < 40; i++) {
    const d = solid(x, y, z);
    if (d < 0.02) break;
    z -= d * 0.9;
  }
  return z;
}
function move(dt) {
  t += dt;
  const B = S;
  B.carry = Math.max(0, B.carry - dt);
  B.cool -= dt;
  B.still += dt;
  B.wake = Math.max(0, B.wake - dt * 0.22);
  if (B.hold > 0) {
    B.hold -= dt;
    if (B.hold <= 0) B.sigh = 1;
  } else B.ph += dt / (5.4 - B.sigh * 1.4);
  B.sigh = Math.max(0, B.sigh - dt * 0.3);
  const c = B.ph % 1,
    br = c < 0.42 ? smooth(0, 0.42, c) : 1 - smooth(0.47, 0.97, c);
  B.breath += (br * (1 + 0.5 * B.sigh) - B.breath) * (1 - Math.exp(-dt * 6));
  if (still) B.breath = 0.6;
  B.purr = mix(
    B.purr,
    B.still > 1.2 && B.wake < 0.2 && B.hold <= 0 ? 0.45 + 0.55 * Math.sin(c * TAU) ** 2 : 0,
    1 - Math.exp(-dt * 1.4),
  );
  B.wave += dt * 26;
  B.amp *= Math.exp(-dt * 0.75);
  B.up = mix(B.up, B.hold > 0 ? 0.55 : 0, 1 - Math.exp(-dt * (B.hold > 0 ? 5 : 1.1)));
  B.shift = Math.max(0, B.shift - dt * 0.7);
  B.flick = Math.max(0, B.flick - dt * 0.45);
  B.tail = 0.1 * Math.sin(t * 0.8) + 0.06 * Math.sin(t * 2.1) + B.flick * 0.55 * Math.sin(t * 7);
  B.twitch = Math.max(0, B.twitch - dt * 0.9);
  const ear =
    near(4) && me.on ? clamp((me.sx / W - 0.62) * 1.5, -0.7, 0.7) : near(4) ? 0.25 * Math.sin(t * 0.4) : 0;
  B.earN +=
    (ear + B.twitch * 0.5 * Math.sin(t * 31) - B.earN) * (1 - Math.exp(-dt * (B.twitch > 0 ? 24 : 5)));
  B.earF += (-0.2 * ear + B.twitch * 0.4 * Math.sin(t * 27 + 2) - B.earF) * (1 - Math.exp(-dt * 9));
  B.paw = Math.max(0, B.paw - dt * 0.5);
  // the eye
  if (near(5) && pos > 4.75) {
    B.seen += dt;
    const loud = B.stirred > B.forgiven;
    if (!B.eye && B.seen > (loud ? 0.15 : 3.2) && (B.next ?? 0) <= t) {
      B.eye = 1;
      B.et = 0;
      B.loud = loud;
      say(loud);
    }
  } else {
    B.seen = 0;
    if (pos < 4.4 && B.eye) {
      B.eye = 0;
      B.lid = 0;
      B.next = 0;
    }
  }
  if (B.eye) {
    B.et += dt;
    const e = B.et,
      L = B.loud ? 0.3 : 1.7;
    let a = smooth(0, L, e);
    if (!B.loud) {
      a *= 1 - 0.92 * smooth(4.6, 5.8, e) * smooth(7.2, 6.2, e);
      a *= 1 - smooth(8.6, 10.6, e);
    } else a *= 1 - 0.45 * smooth(1.6, 3.2, e) - 0.55 * smooth(4.4, 6.4, e);
    B.lid = a * (B.loud ? 1 : 0.84);
    B.pupil = mix(
      B.pupil,
      B.loud ? 0.1 : 0.2 + 0.16 * smooth(1, 4, e) + 0.015 * Math.sin(t * 3),
      1 - Math.exp(-dt * 4),
    );
    if (e > 11) {
      B.eye = 0;
      B.lid = 0;
      B.forgiven = B.stirred;
      B.next = t + 7;
    }
  }
  B.fog = near(5) ? smooth(0.45, 0.75, c) * smooth(1.02, 0.85, c) * 0.5 * smooth(4.7, 5, pos) : 0;
  if (rub.b || rub.bang || rub.on > 0) {
    rub.on = Math.max(0, rub.on - dt * 1.5);
  }
  stroke(dt);
  if (near(2))
    for (const s of flock) {
      s.clock -= dt;
      if (s.clock <= 0) {
        s.go = R() < 0.5 ? 1.2 + R() : 0;
        s.a += (R() - 0.5) * 2;
        s.clock = 2 + R() * 5;
      }
      if (s.go > 0 || s.hop > 0) {
        s.go -= dt;
        const k = dt * (s.hop > 0 ? 1.6 : 0.22);
        s.x += Math.cos(s.a) * k;
        s.z -= Math.sin(s.a) * k;
        if (s.x < 20 || s.x > 34 || s.z < -2.2 || s.z > 1.6) s.a += Math.PI * 0.7;
        s.x = clamp(s.x, 19.8, 34.4);
        s.z = clamp(s.z, -2.5, 1.9);
        s.y = topAt(s.x, s.z);
      }
      s.hop = Math.max(0, s.hop - dt * 0.25);
    }
  for (const b of fowl)
    if (b.on) {
      b.life -= dt;
      const home = b.life < 0,
        T = home
          ? b.nest
          : [
              cam.a[0] + 7 * Math.sin(t * 0.7 + b.ph),
              14.5 + 1.5 * Math.sin(t * 0.9 + b.ph * 2),
              2 + 4 * Math.cos(t * 0.6 + b.ph),
            ],
        k = home ? 3 : 1.6;
      b.u += (T[0] - b.x) * k * dt - b.u * dt * 1.3;
      b.v += (T[1] - b.y) * k * dt - b.v * dt * 1.5;
      b.w += (T[2] - b.z) * k * dt - b.w * dt * 1.3;
      b.x += b.u * dt;
      b.y += b.v * dt;
      b.z += b.w * dt;
      if (home && Math.hypot(b.x - T[0], b.y - T[1], b.z - T[2]) < 0.25) b.on = 0;
    }
  if (near(1)) {
    if (bomb.fuse) {
      bomb.burn += dt / 2.1;
      if (bomb.burn >= 1) bang();
    }
    if (bomb.t >= 0) {
      bomb.t += dt;
      if (bomb.t > 7) {
        bomb.t = -1;
        bomb.burn = 0;
        bomb.back = 0;
      }
    }
    bomb.back = Math.min(1, (bomb.back ?? 1) + (bomb.t < 0 ? dt * 0.7 : 0));
    for (const l of letters) {
      if (l.late && !l.on && bomb.t > 1.86 + (l.i - before.length) * 0.22) {
        l.on = 1;
        l.y = 5;
        l.v = 0;
      }
      if (bomb.t >= 0 && bomb.t < 0.05 && !l.late) l.v = 3.4 + l.i * 0.5;
      l.v -= 13 * dt;
      l.y += l.v * dt;
      if (l.y < 0) {
        l.y = 0;
        l.v = Math.abs(l.v) * 0.28;
        if (l.v < 0.4) l.v = 0;
      }
      if (bomb.t < 0 && bomb.back > 0.98 && l.late && l.on && pos < 0.4) l.on = 0;
    }
  }
  for (let i = puffs.length - 1; i >= 0; i--) {
    const p = puffs[i];
    p.t += dt;
    p.v -= 5 * dt;
    const k = Math.exp(-dt * 2.4);
    p.u *= k;
    p.v *= k;
    p.w *= k;
    p.x += p.u * dt;
    p.y += p.v * dt;
    p.z += p.w * dt;
    if (p.t > p.l) puffs.splice(i, 1);
  }
}
function bang() {
  bomb.fuse = false;
  bomb.t = 0;
  const [x, y] = BOMB();
  rub.bang = { x, y, r: 0.2 };
  for (let i = 0; i < 46; i++) {
    const a = R() * TAU,
      v = 2 + 9 * R();
    puffs.push({
      x,
      y,
      z: bz + 1,
      u: Math.cos(a) * v,
      v: Math.sin(a) * v + 2,
      w: 2 + 5 * R(),
      t: 0,
      l: 0.7 + R() * 1.3,
      s: 0.1 + 0.22 * R(),
      c: i % 3,
    });
  }
  stir(1, x + 8);
}
const note = $('[data-eye]');
function say(loud) {
  note.textContent = loud ? 'It heard you.' : 'You were quiet.';
}

/* ---- the visitor's hand ---- */
const me = { sx: -1, sy: -1, on: false, link: -1, down: false },
  near = (i) => Math.abs(i - pos) < 0.98;
S.forgiven = 0;
function ray(sx, sy) {
  const X = vec.norm(vec.cross(vec.sub(cam.a, cam.e), [0, 1, 0])),
    Z = vec.norm(vec.sub(cam.a, cam.e)),
    Y = vec.cross(X, Z),
    h = Math.tan((cam.f * Math.PI) / 360),
    x = (((sx / W) * 2 - 1) * h * W) / H,
    y = (1 - (sy / H) * 2) * h;
  return vec.norm([0, 1, 2].map((i) => Z[i] + X[i] * x + Y[i] * y));
}
function touch(sx, sy) {
  const d = ray(sx, sy);
  let s = 2;
  for (let i = 0; i < 70 && s < 60; i++) {
    const p = vec.add(cam.e, d, s),
      m = solid(...p) - 0.3;
    if (m < 0.03) return p;
    if (p[1] < 0) return null;
    s += m * 0.92;
  }
  return null;
}

/* ---- setting the picture ---- */
let VP, X, Y, Z;
const seenBox = (x0, x1, y1 = 13.6, z0 = -7, z1 = 16.5) => {
    let o = [0, 0, 0, 0, 0];
    for (let i = 0; i < 8; i++) {
      const x = i & 1 ? x1 : x0,
        y = i & 2 ? y1 : -0.5,
        z = i & 4 ? z1 : z0,
        a = VP[0] * x + VP[4] * y + VP[8] * z + VP[12],
        b = VP[1] * x + VP[5] * y + VP[9] * z + VP[13],
        w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15];
      if (a < -w) o[0]++;
      if (a > w) o[1]++;
      if (b < -w) o[2]++;
      if (b > w) o[3]++;
      if (w < 0.1) o[4]++;
    }
    return !o.some((n) => n === 8);
  },
  show = (k) =>
    k === 'lids' || k === 'whiskers'
      ? cam.a[0] > 29
      : k === 'turf'
        ? seenBox(-8, 54, 0.5, 4.5, 21)
        : seenBox(k - 0.8, k + SLAB + 0.8) &&
          Math.min(1, (19.5 / Math.hypot(k + 1.5 - cam.e[0], cam.e[1] - 7, cam.e[2] - 5)) ** 1.3);
const spots = () =>
    slim
      ? [
          [],
          [],
          [
            [25.0, 9.4, 1.0],
            [28.0, 10.2, 1.0],
            [26.9, 7.9, 0.95],
          ],
          [],
          [
            [34.4, 9.6, 0.8],
            [36.1, 7.9, 0.8],
            [34.9, 6.9, 0.8],
            [36.9, 6.2, 0.75],
            [35.5, 5.2, 0.75],
          ],
          [],
        ]
      : [
          [],
          [],
          [
            [27.9, 10.6, 1.0],
            [30.5, 10.2, 1.0],
            [29.0, 8.7, 0.95],
          ],
          [[33.0, 8.2, 1.1]],
          [
            [34.9, 9.8, 1.0],
            [36.2, 8.0, 0.95],
            [35.5, 6.1, 0.95],
            [38.3, 3.3, 0.85],
            [36.5, 4.2, 0.9],
          ],
          [],
        ],
  TINT = [
    [0.25, 0.75, 1.5],
    [1.4, 0.55, 0.9],
    [0.45, 1.3, 0.8],
    [1.3, 0.85, 0.3],
    [0.8, 0.6, 1.5],
  ];
const glow = new Float32Array(6);
function dreaming(day) {
  const a = Math.round(pos),
    L = spots()[a],
    D = new Float32Array(24),
    C = new Float32Array(24),
    fade = 1 - smooth(0.12, 0.5, Math.abs(pos - a));
  for (let i = 0; i < 6; i++) {
    const s = L[i % 6];
    if (!s || i >= L.length) continue;
    const on = me.link === i ? 1 : 0;
    glow[i] += ((on ? 1.9 : me.link >= 0 ? 0.55 : 1) - glow[i]) * 0.12;
    const k = still ? 0.85 : 0.72 + 0.28 * Math.sin(t * 0.9 + i * 1.9);
    D.set(
      [
        s[0] + 0.45 * Math.sin(t * 0.23 + i * 2.2),
        s[1] + 0.25 * Math.sin(t * 0.31 + i),
        s[2] * (slim ? 0.82 : 1) * (1 + 0.05 * Math.sin(t * 0.8 + i)),
        i * 1.7,
      ],
      i * 4,
    );
    C.set([...TINT[i % 5], day.dream * fade * k * glow[i] * (1 - Math.min(1, S.up * 1.2)) * 1.25], i * 4);
  }
  return { uDream: D, uDreamC: C };
}
function lensAt() {
  const a = Math.floor(pos),
    b = Math.min(N - 1, a + 1),
    k = smooth(0, 1, pos - a),
    A = views[a],
    C = views[b];
  cam.e = mixes(A.e, C.e, k);
  cam.a = mixes(A.a, C.a, k);
  cam.e[2] += Math.sin(k * Math.PI) * (slim ? 1 : 1.2);
  cam.f = mix(A.f, C.f, k);
  if (CAM) {
    cam.e = CAM.slice(0, 3);
    cam.a = CAM.slice(3, 6);
    cam.f = CAM[6];
  }
  if (!still) {
    cam.e[0] += 0.12 * Math.sin(t * 0.21);
    cam.e[1] += 0.08 * Math.sin(t * 0.27);
  }
  return [a, b, k];
}
function draw() {
  const [a, b, k] = lensAt(),
    P = DAY[a],
    Q = DAY[b],
    day = {};
  for (const n in P) day[n] = Array.isArray(P[n]) ? mixes(P[n], Q[n], k) : mix(P[n], Q[n], k);
  const sun = vec.norm(day.sun),
    asp = W / H,
    fy = 1 / Math.tan((cam.f * Math.PI) / 360);
  VP = mul(lens(fy, asp, 1.2, 420), look(cam.e, cam.a));
  Z = vec.norm(vec.sub(cam.a, cam.e));
  X = vec.norm(vec.cross(Z, [0, 1, 0]));
  Y = vec.cross(X, Z);
  const mid = [cam.a[0], 5.6, 4],
    half = slim ? 13 : 15,
    SV = mul(box(half, half, 1, 90), look(vec.add(mid, sun, 45), mid));
  const U = {
    uT: t % 1000,
    uBreath: S.breath,
    uPurr: S.purr,
    uShift: S.shift * S.shift,
    uTail: [S.tail, 0.1 * S.flick, 0, 0],
    uEarN: [...fromHead(-0.5, 2.9, 2.05), S.earN],
    uEarF: [...fromHead(-0.5, 2.9, -2.05), S.earF],
    uPaw: [S.paw * 0.22 * Math.abs(Math.sin(t * 3)), 0, 0, 0],
    uLidN: [...LID[0].c, S.lid * 0.84],
    uLidNA: LID[0].ax,
    uLidF: [...LID[1].c, S.lid * 0.84],
    uLidFA: LID[1].ax,
    uVP: VP,
    uEye: cam.e,
    uSun: sun,
    uSunC: day.sunC,
    uSkyC: day.sky,
    uLowC: day.low,
    uFogC: day.fog,
    uFog: [day.fogD, 0, 0, 0],
    uSunVP: SV,
    uShade: shade.t,
    uShadeN: shade.n,
    uDreams: dreams,
    uGrain: grain,
    uM: I4,
    uWindow: day.win,
    uLamp: [34.7, 1.05, 15.3, 0],
    uLampC: [2.6, 1.25, 0.42].map((v) => v * smooth(0.45, 1, day.win) * smooth(1.4, 0.6, day.sunC[0])),
    uTint: [0, 0, 0, 0],
    uFlap: 0,
    ...dreaming(day),
  };
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.disable(gl.BLEND);
  gl.disable(gl.CULL_FACE);
  shade.begin();
  place.s.use({ ...U, uVP: SV, uOwn: 1, uPuff: 0.16 });
  for (const [n, s] of skins) if (n !== 'turf') s.draw();
  place.s.set({ uOwn: 0, uPuff: 0 });
  props(place.s);
  view.begin([0, 0, 0, 1]);
  gl.disable(gl.DEPTH_TEST);
  place.sky.use(U, {
    uX: X,
    uY: Y,
    uZ: Z,
    uCam: [asp / fy, 1 / fy, 0, 0],
    uTop: day.top,
    uMid: day.mid,
    uHor: day.hor,
    uStars: day.stars,
    uCloud: day.cloud,
    uMoon: MOON,
  });
  cover();
  gl.enable(gl.DEPTH_TEST);
  place.p.use(U, { uOwn: 1, uPuff: 0, uBare: clamp(1.1 - share * 1.4) });
  for (const [n, s] of skins) if (n !== 'turf' && show(n)) s.draw();
  place.p.set({ uOwn: 0 });
  place.item(place.ground, I4);
  place.item(place.woods, I4);
  props(place.p);
  if (cam.a[0] > 34 && S.lid > 0.01)
    eyes(place, U, { look: LID.map((L, i) => gaze(L, i)), pupil: S.pupil, lid: S.lid * 0.92 - 0.16 + 0.18 });
  if (view.s) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  const fur = {
    ...U,
    uWide: 0.078 * (slim ? 1.12 : 1),
    uUp: S.up,
    uNap: (1.1 * 2) / (fy * view.h),
    uWave: [S.amp, S.wave, 3.4, 0],
    uWind: [still ? 0 : 0.07, 1.1, 0, 0],
    uComb: combA,
    uCombAt: CAT,
    uCut: view.s ? 0.04 : 0.5,
  };
  draw.hairs = coat.draw(fur, show, share);
  long.draw(fur, show);
  gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  gl.disable(gl.DEPTH_TEST);
  view.end();
  small.begin();
  BLUR.use({ uSee: view, uStep: [1.4 / small.w, 0], uCut: 0 });
  cover();
  small2.begin();
  BLUR.use({ uSee: small, uStep: [0, 1.4 / small2.h], uCut: 0 });
  cover();
  const nose = at(fromHead(6.2, -1.2, 1));
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, canvas.width, canvas.height);
  GRADE.use({
    uSee: view,
    uGlow: small2,
    uGrain: grain,
    uRes: [W, H],
    uT: still ? 0.3 : t % 1000,
    uGain: day.gain,
    uFogged: S.fog,
    uFrom: [nose[0] / W, 1 - nose[1] / H],
  });
  cover();
  texts.forEach((x, i) => {
    const opacity = (1 - smooth(0.34, 0.5, Math.abs(pos - i))).toFixed(3);
    if (x.style.opacity !== opacity) {
      x.style.opacity = opacity;
      x.style.pointerEvents = opacity > 0.5 ? 'auto' : 'none';
    }
  });
}
const at = (p) => {
  const w = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15];
  return [
    (((VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12]) / w) * 0.5 + 0.5) * W,
    (0.5 - ((VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13]) / w) * 0.5) * H,
  ];
};
function gaze(L) {
  const T = me.on ? vec.add(cam.e, ray(me.sx, me.sy), 9) : vec.add(cam.e, Z, 1),
    d = vec.norm(vec.sub(T, L.c));
  return vec.norm([0, 1, 2].map((i) => mix(L.o[i], d[i], 0.75)));
}
function props(P) {
  const I = (m, M, u) => place.item.call({ p: P }, m, M, u);
  P.set({ uOwn: 0 });
  I(place.trees, I4);
  if (pos > 1.6) I(place.snout, I4);
  if (pos > 1.6) I(place.house, frame(HOUSE, 1.02, -0.42));
  if (near(1)) {
    const [x, y] = BOMB();
    bz ||= skinZ(x, y);
    const s = bomb.t >= 0 ? 0 : smooth(0, 1, bomb.back ?? 1),
      lift = breathAt(x, y);
    if (after) place.letters(after);
    if (shownApp && !after) {
      const age = Math.max(0, t - tossed),
        hop = still ? 0 : Math.exp(-age * 1.42) * Math.sin(7 * age);
      toys(I, place.spark, shownApp, x, y, bz + lift, t, hop, phase);
    }
    if (after && s > 0.02) {
      I(place.bomb, frame([x, y, bz + 0.46 + lift], 0.92 * s, -0.18, 0.1, 0.03 * Math.sin(t * 1.1)));
      const c = [1.42, 1.8].map((v) => v * 0.92 * s);
      I(
        place.spark,
        frame(
          [x + c[0] * 0.98, y + c[1], bz + 0.75 + lift],
          (bomb.fuse ? 0.9 + 0.3 * Math.sin(t * 40) : 0.72) * s,
          0,
          0,
          t * (bomb.fuse ? 6 : 0.3),
        ),
        { uTint: bomb.fuse ? [1.6, 0.9, 0.3, 1] : [1, 0.5, 0.16, 1] },
      );
    }
    // Fetch goes ahead along its back and Botch comes after; when the fuse is lit they stand off and stare at it
    const scared = bomb.fuse || (bomb.t >= 0 && bomb.t < 4);
    place.crew.forEach((who, i) => {
      const w = t * 0.18 - i * 0.7,
        step = scared ? i : t * (1.9 - i * 0.4) + i,
        px =
          (slim ? 24.4 : 25.9) + i * (slim ? 1.0 : 1.35) + (scared ? 0.7 : (slim ? 0.3 : 0.5) * Math.sin(w)),
        pz = (slim ? 3.4 : 3.2) - i * 0.15,
        py = topAt(px, pz) + 0.36 + breathAt(px, 11) + 0.06 * Math.abs(Math.sin(step));
      I(
        who,
        frame(
          [px, py, pz],
          (slim ? 1.05 : 1.3) * (1 + i * 0.12),
          scared ? -0.9 : 0.5 * Math.cos(w) - 0.25,
          scared ? -0.18 : 0.08,
          0.08 * Math.sin(step),
        ),
      );
    });
    letters.forEach((l, i) => {
      if (!l.on || !place.tiles[i]) return;
      const few = Math.min(1, 5.5 / letters.length), // more than five of them are smaller
        g = (slim ? 0.84 : 1.12) * few,
        x0 = (slim ? 21.7 : 27.0) + i * g,
        y0 = slim ? 8.3 : 6.6,
        z = skinZ(x0, y0) + 0.34 + breathAt(x0, y0);
      I(
        place.tiles[i],
        frame([x0, y0 + l.y, z + l.y * 0.12], (slim ? 0.78 : 1) * few, l.r * 0.6, -0.18, l.r + l.y * 0.3),
      );
    });
    for (const p of puffs)
      I(place.spark, frame([p.x, p.y, p.z], p.s * 2 * (1 - p.t / p.l), 0, 0, p.t * 5), {
        uTint: [
          ...[
            [1, 0.5, 0.16],
            [0.96, 0.94, 0.86],
            [0.8, 0.5, 0.25],
          ][p.c],
          1,
        ],
      });
  }
  if (near(2)) {
    for (const s of flock)
      I(
        place.sheep,
        frame(
          [
            s.x,
            s.y + 0.4 + breathAt(s.x, 12) + 0.5 * Math.abs(Math.sin(s.hop * 14)) * Math.min(1, s.hop * 3),
            s.z,
          ],
          s.s * (slim ? 1.1 : 1),
          s.a,
          0,
          s.go > 0 ? 0.06 * Math.sin(t * 14) : 0,
        ),
      );
  }
  for (const f of fowl)
    if (f.on)
      I(place.bird, frame([f.x, f.y, f.z], 1.1, Math.atan2(f.u, f.w)), {
        uFlap: 0.26 * Math.sin(t * 19 + f.ph),
      });
}
function step(dt, real = dt) {
  const mid = scrollY + H * 0.5;
  let i = 0;
  while (i < N - 1 && tops[i + 1] <= mid) i++;
  const f = (mid - tops[i]) / (tops[i + 1] - tops[i]);
  to = i + (i < N - 1 ? 0.5 * smooth(0.7, 1, f) : 0) - (i > 0 ? 0.5 * (1 - smooth(0, 0.3, f)) : 0);
  const was = pos;
  pos = pinned || still ? to : mix(pos, to, 1 - Math.exp(-real * 10));
  if (Math.abs(pos - to) < 4e-4) pos = to;
  void was;
  if (!still || step.force) move(dt);
}

/* ---- running ---- */
function lay() {
  const was = word && wordKey();
  W = root.clientWidth;
  H = innerHeight;
  slim = slimNow();
  views = VIEWS();
  texts.forEach((x) => x.style.setProperty('--h', x.offsetHeight + 'px'));
  tops = stops.map((s) => s.offsetTop).concat(root.scrollHeight);
  K = Math.min(devicePixelRatio || 1, phone ? 2 : 1.75, Math.sqrt(3200000 / (W * H)));
  bz = 0;
  if (was !== wordKey()) {
    comb();
    if (was) {
      ask(slabs.filter(inWord));
    }
  }
  size();
}
function size() {
  const k = K * res,
    w = Math.round(W * k),
    h = Math.round(H * k);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  view.size(w, h, soft && !pinned ? 0 : q.has('aa') ? +q.get('aa') : AA);
  small.size(w / 4, h / 4);
  small2.size(w / 4, h / 4);
}
let lastY = 0,
  quick = 0;
let nextFrame = 0;
function wake() {
  if (ready_ && !pinned && !document.hidden && !nextFrame) nextFrame = requestAnimationFrame(tick);
}
function tick(n) {
  nextFrame = 0;
  if (document.hidden) return;
  if (!still) wake();
  const gone = Math.max(0, n - last);
  last = n;
  if (still) {
    if (!busy) return;
    busy = false;
    step(0);
    draw();
    return;
  }
  if (gone < 900) {
    pace = mix(pace, gone, gone > 60 ? 0.2 : 0.06);
    if (++settle > (pace > 60 ? 12 : 50)) {
      if (pace > 25 && (res > 0.45 || share > 0.26)) {
        const k = pace > 60 ? 0.7 : 0.86;
        if (share > 0.26) share = Math.max(0.26, share * k);
        if (res > 0.45) res = Math.max(0.45, res * (k + 0.05));
        settle = 0;
        size();
      } else if (pace < 12.5 && (res < 1 || share < 1)) {
        res = Math.min(1, res * 1.08);
        share = Math.min(1, share * 1.1);
        settle = 0;
        size();
      }
    }
  }
  const dt = Math.min(0.05, gone / 1000),
    v = Math.abs(scrollY - lastY) / Math.max(0.008, gone / 1000);
  lastY = scrollY;
  quick = mix(quick, v, 1 - Math.exp(-dt * 7));
  if (S.carry <= 0 && quick > H * 2.6) stir(dt * 1.5 * Math.min(2, quick / (H * 3)));
  step(dt, Math.min(0.4, gone / 1000));
  draw();
  if (ready_) root.classList.add('lit');
}
const go = (u) => {
  const i = Math.min(N - 1, Math.floor(u));
  scrollTo({
    top:
      tops[i] +
      (Math.min(tops[i + 1], root.scrollHeight) - tops[i]) * (u - i + (Number.isInteger(u) && i ? 0.32 : 0)),
    behavior: 'instant',
  });
};
let ready_ = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(nextFrame);
    nextFrame = 0;
  } else {
    last = performance.now();
    busy = true;
    wake();
  }
});
res = soft ? (pinned ? +(q.get('res') || 1) : still ? 0.8 : 0.55) : 1;
share = +(q.get('share') || (soft && !pinned ? (still ? 0.54 : 0.32) : 1));
lay();
let hold;
const again = () => {
  clearTimeout(hold);
  hold = setTimeout(() => {
    lay();
    busy = true;
    wake();
  }, 90);
};
addEventListener('resize', () => {
  if (root.clientWidth === W && Math.abs(innerHeight - H) < 130 && matchMedia('(pointer: coarse)').matches)
    return;
  again();
});
new ResizeObserver(() => {
  if (Math.abs(root.scrollHeight - tops[N]) > 1) again();
}).observe(document.body);
addEventListener(
  'scroll',
  () => {
    busy = true;
    wake();
  },
  { passive: true },
);
addEventListener('focusin', (e) => {
  const a = e.target.closest?.('#talks li a, #writing li a');
  me.link = a ? [...a.closest('ul').querySelectorAll('a')].indexOf(a) : -1;
});
addEventListener('click', (e) => {
  if (still || e.target.closest('a, button') || (e.target.closest('.text') && String(getSelection()))) return;
  const p = touch(e.clientX, e.clientY);
  if (!p) return;
  const [x, y] = BOMB();
  if (near(1) && Math.hypot(p[0] - x, p[1] - y) < 1.3) return after ? light() : bounce();
  rub.bang = { x: p[0], y: p[1], r: 0.1 };
  stir(0.24, p[0]);
});
$('[data-light]')?.addEventListener('click', () => {
  if (!after) return bounce();
  if (still) {
    if (bomb.t < 0) {
      step.force = 1;
      bang();
      for (let i = 0; i < 60; i++) step(0.05);
      step.force = 0;
    } else {
      bomb.t = -1;
      bomb.back = 1;
      letters.forEach((l) => {
        l.on = l.late ? 0 : 1;
      });
    }
    busy = true;
    wake();
  } else light();
});
const jump = (i) => {
  S.carry = 2.5;
  scrollTo({
    top: tops[i] + (i > 0 ? (tops[i + 1] - tops[i]) * 0.32 : 0),
    behavior: still ? 'instant' : 'smooth',
  });
};
for (const a of $$('a[href^="#"]'))
  a.addEventListener('click', (e) => {
    const s = $(a.getAttribute('href'));
    if (!s) return;
    e.preventDefault();
    jump(stops.indexOf(s));
    s.tabIndex = -1;
    s.focus({ preventScroll: true });
  });
document.addEventListener('focusin', (e) => {
  const i = texts.findIndex((x) => x.contains(e.target));
  if (i < 0 || Math.abs(pos - i) < 0.3) return;
  S.carry = 1.5;
  scrollTo({ top: tops[i] + (i > 0 ? (tops[i + 1] - tops[i]) * 0.32 : 0), behavior: 'instant' });
});
window.world = {
  run: (n) => {
    for (let i = 0; i < n; i++) step(0.05);
    draw();
    gl.finish();
    return n;
  },
  at: () => [pos, draw.hairs, grown.size, res, share],
  S,
  stir,
  light,
  cam,
  me,
  bang,
  rub,
  touch,
  set: (o) => {
    Object.assign(S, o);
    draw();
  },
};
window.photograph = (u, warm = 0) => {
  go(u);
  return world.run(warm);
};
const ready = () => {
  root.classList.add('lit');
  document.title = title + ' ready';
};
if (pinned) {
  go(+q.get('u') || 0);
  step(0);
  lensAt();
} else step(0);
pos = to;
const all = [...slabs, 'lids', 'whiskers', 'turf', 'meadow', 'hill', 'company'];
const begin = () => {
  ready_ = true;
  if (still) {
    step.force = 1;
    for (let i = 0; i < 80; i++) step(0.05);
    step.force = 0;
    S.lid = 0.84;
    S.pupil = 0.24;
    S.eye = 0;
    S.fog = 0;
    step(0);
    draw();
    ready();
  } else if (pinned) {
    world.run(+(q.get('warm') || 40));
    ready();
  }
  last = performance.now();
  wake();
};
// Show the name as soon as its part of the coat is ready. Keep growing
// the distant hills in the background, even when motion is reduced.
const centre = views[Math.round(pos)].a[0];
// A held page can be photographed again at any other stop.
const needed = pinned ? all : slabs.filter((k) => Math.abs(k + 1.5 - centre) < (slim ? 6 : 8.5));
if (!pinned) {
  needed.push('meadow');
  if (near(1)) needed.push('company');
  if (pos > 1.6) needed.push('hill');
  if (centre > 30) needed.push('lids', 'whiskers');
}
onGrowth = () => {
  if (!needed.every((k) => grown.has(k))) return;
  onGrowth = null;
  begin();
};
ask(all);
