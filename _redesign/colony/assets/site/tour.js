/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tour. Scrolling moves one camera through one world. The animals live there whether or not you are looking.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth } from './shape.js';
import { frameBudget, whenIdle } from './visible.js';
import { Herd } from './insects.js';
import { Look, wind } from './look.js';
import { Land, PLACE, ROAD } from './land.js';
import { Name, Trail, Bits } from './ants.js';
import { Nest, Traffic, First, Nursery, Garden, Larder } from './nest.js';
import { War, Trap, Forage } from './field.js';
import { Plant, Pasture, Tailors } from './canopy.js';
import { Raid } from './raid.js';
import { apps } from './apps.js';
import { fitLabels, leaveScene } from './reader.js';
import { lowPower, paced } from './surface.js';
import { spelling } from './words.js';
import { Flight } from './flight.js';

let pin = null;
const query = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = query.has('still') || reduced,
  root = document.documentElement;
if (query.has('u')) pin = +query.get('u'); // hold the camera at one place: used to take the pictures
const canvas = document.querySelector('.world'),
  band = canvas.dataset.colony === 'band',
  word = canvas.dataset.word,
  phone = Math.min(innerWidth, innerHeight) < 560,
  v3 = (a) => new T.Vector3(...a);

/* ---------- the camera's route: [stop, where it stands, what it looks at, lens angle, blur, exposure, light radius, time of day] ---------- */
const [WX, WZ] = PLACE.war,
  [TX, TZ] = PLACE.trap,
  [FX, FZ] = PLACE.forage;
const ROUTES = [
  {
    from: -1,
    to: 1.7,
    up: true,
    keys: [
      [-0.2, [0, 66, 79], [0, 0, 33.6], 32, 0.5, 1, 46],
      [0, [0, 62, 74], [0, 0, 33.6], 32, 0.5, 1, 46],
      [0.42, [6, 26, 52], [4, 0, 22], 32, 0.6, 1, 36],
      [0.8, [14.5, 3.4, 26], [12, 0.8, 14.6], 29, 0.55, 1, 18],
      [1.05, [13, 1.9, 22], [11.6, 0.85, 14.6], 26, 0.5, 1, 14],
      [1.3, [9, 1.9, 19.5], [5, 0.9, 12], 27, 0.5, 1, 15],
      [1.5, [3.6, 6.4, 10], [0.3, 0.5, 3.4], 32, 0.55, 1, 13],
      [1.62, [0.5, 5, 3], [0, -4, -0.1], 40, 0.4, 0.95, 10],
      [1.71, [0.1, -4, 0.5], [0.3, -12, -0.6], 46, 0.3, 0.8, 8],
    ],
  },
  {
    from: 1.7,
    to: 5.72,
    cave: true,
    keys: [
      [1.7, [0.3, -9, -0.7], [0.8, -15, -1.6], 46, 0.3, 0.5, 10],
      [1.8, [1.5, -15.1, -0.9], [1.8, -19.4, -1.5], 50, 0.5, 1.05, 10],
      [1.92, [3.2, -15.8, 8], [1.9, -18.2, -0.6], 34, 0.7, 1.05, 11],
      [2.05, [3.9, -16, 10.4], [2.4, -18.2, -0.4], 28, 0.75, 1.05, 11],
      [2.35, [2.4, -16.4, 11], [2.4, -18.4, 0.2], 28, 0.75, 1.05, 11],
      [2.7, [-4.6, -24, 12.5], [-7, -25.4, -0.6], 32, 0.6, 1, 15],
      [3, [-10.2, -33.2, 13.4], [-10, -36.4, -1], 29, 0.62, 1.05, 14],
      [3.35, [-7.8, -33.4, 11.8], [-8.8, -36.6, -0.4], 29, 0.7, 1.05, 13],
      [3.65, [2.4, -41, 13], [2.4, -42, -1], 33, 0.5, 1, 18],
      [4, [10.4, -52, 21.5], [10, -55, -1], 33, 0.45, 1.05, 17],
      [4.4, [8.4, -54, 13], [9.6, -55.4, 0], 30, 0.7, 1.05, 14],
      [4.7, [23.4, -58, 12.5], [24.4, -59.4, -1], 32, 0.5, 1, 16],
      [5, [36.5, -67.6, 15], [36, -65.1, -1.4], 32, 0.55, 1.05, 14],
      [5.35, [37.4, -67.8, 10.5], [36.4, -65.8, -1.4], 31, 0.75, 1.05, 12],
      [5.6, [42, -62, 5], [46.5, -55.5, -3], 38, 0.5, 1.1, 14],
      [5.72, [47, -53.5, 1], [50, -42, -3], 44, 0.4, 1.6, 12],
    ],
  },
  {
    from: 5.72,
    to: 99,
    up: true,
    keys: [
      [5.72, [56, 4, 21], [66, 1.5, 6], 40, 0.4, 1, 26],
      [6, [WX, 7.4, WZ + 25], [WX, 0.5, WZ], 30, 0.6, 1, 26],
      [6.4, [WX - 1, 2.7, WZ + 15.5], [WX + 0.6, 0.7, WZ + 1], 28, 0.6, 1, 18],
      [6.72, [WX + 24, 5, WZ + 23], [TX - 8, 1, TZ - 2], 32, 0.5, 1, 24],
      [7, [TX - 0.6, 3.2, TZ + 12.6], [TX, 1.1, TZ], 30, 0.6, 1, 15],
      [7.4, [TX + 1, 2, TZ + 10.5], [TX + 0.4, 1, TZ], 28, 0.65, 1, 13],
      [7.7, [TX + 4, 18, TZ + 40], [FX, 0, FZ - 8], 32, 0.4, 1, 34],
      [8, [FX, 39, FZ + 33], [FX, 0, FZ + 1], 32, 0.35, 1, 30],
      [8.42, [FX - 3, 21, FZ + 21], [FX - 1, 0, FZ + 1], 31, 0.5, 1, 24],
      [8.75, [92, 14, 96], [72, 13, 74], 32, 0.5, 1, 24],
      [9, [71.4, 18.8, 83.2], [66.4, 18.1, 69.6], 28, 0.6, 1, 11],
      [9.4, [68, 19.4, 78.6], [66.4, 18.6, 69.8], 28, 0.7, 1, 9],
      [9.75, [75, 30, 97], [67, 31, 73], 34, 0.5, 1, 20],
      [10, [68, 36.6, 94], [66.6, 36, 76], 30, 0.55, 1, 14, 0.15],
      [10.45, [65.4, 34.6, 84.6], [66.6, 35.6, 76], 28, 0.6, 1, 11, 0.25],
      [10.75, [73, 47, 99], [67, 48, 74], 34, 0.5, 1, 20, 0.45],
      [11, [68.6, 54.2, 95.6], [66, 52, 75], 31, 0.5, 1, 15, 0.6],
      [11.45, [64.2, 54, 90.4], [66, 52.2, 76], 30, 0.6, 1, 13, 0.75],
      [11.75, [71, 68, 104], [66, 72, 70], 38, 0.4, 1, 30, 1],
      [12, [68, 79, 113], [65, 86, 66], 38, 0.3, 1, 34, 1],
      [12.3, [62, 88, 108], [66, 92, 62], 40, 0.3, 1, 34, 1.2],
      [12.5, [48, 40, 118], [40, 22, 92], 40, 0.4, 1.1, 30, 1.45],
      [12.7, [33.6, 3.2, 108.6], [30.2, 0.7, 96], 27, 0.6, 2, 12, 1.55],
    ],
  },
];
function lane(keys) {
  // smooth through every key, without overshooting
  const n = keys.length,
    flat = keys.map((k) => [...k[1], ...k[2], k[3], k[4], k[5], k[6], k[7] || 0]),
    U = keys.map((k) => k[0]),
    m = flat.map((f, i) =>
      f.map((v, j) => {
        if (!i || i === n - 1) return 0;
        const a = (v - flat[i - 1][j]) / (U[i] - U[i - 1]),
          b = (flat[i + 1][j] - v) / (U[i + 1] - U[i]);
        return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
      }),
    );
  return (u, out) => {
    let i = 0;
    while (i < n - 2 && u > U[i + 1]) i++;
    const h = U[i + 1] - U[i],
      t = clamp((u - U[i]) / h),
      t2 = t * t,
      t3 = t2 * t,
      a = 2 * t3 - 3 * t2 + 1,
      b = t3 - 2 * t2 + t,
      c = 1 - a,
      d = t3 - t2;
    for (let j = 0; j < 11; j++)
      out[j] = flat[i][j] * a + m[i][j] * h * b + flat[i + 1][j] * c + m[i + 1][j] * h * d;
    return out;
  };
}
ROUTES.forEach((r) => (r.go = lane(r.keys)));

/* ---------- the world ---------- */
const look = new Look(canvas, { still });
const controller = new AbortController(),
  { signal } = controller;
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(30, 1, 0.06, 700),
  herd = new Herd(scene, {
    hero: phone || lowPower ? 2 : 3,
    close: lowPower ? 5 : phone ? 8 : 11,
    detail: pin == null ? 2 : 0,
  }),
  bits = new Bits(scene),
  world = {};
const gl = look.r.getContext(),
  card = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  ); // no graphics card: start small
const software = soft && !query.has('still') && !query.has('fine') && pin == null;
if (software) {
  if (still) look.pixels = 560000;
  else look.scale = 0.42;
}
look.samples = software || lowPower ? 0 : phone ? 2 : 4;
const soil = look.bake(lowPower ? 384 : phone || software ? 512 : 1024, signal);
scene.add(look.sky(phone || band || lowPower || software ? 128 : 256));
const sun = new T.DirectionalLight('#ffe9c8', 4.2),
  aim = new T.Object3D();
sun.castShadow = true;
const SM = lowPower ? 768 : phone || software ? 1024 : 2048;
sun.shadow.mapSize.set(SM, SM);
sun.shadow.bias = -0.0004;
sun.target = aim;
scene.add(sun, aim);
const NOON = v3([-0.42, 0.62, -0.62]).normalize(),
  LOW = v3([-0.3, 0.2, -0.93]).normalize(),
  LAMP = v3([-0.36, 0.5, 0.8]).normalize(),
  dir = new T.Vector3(),
  WARM = new T.Color('#ffe9c8'),
  GOLD = new T.Color('#ffb066'),
  TORCH = new T.Color('#ffe2bf');
const land = new Land(look),
  nest = new Nest(look);
scene.add(land.group, nest.group);

/* ---------- making it, a slice at a time ---------- */
const S = {}; // the scenes that are ready, by stop name
function* build() {
  yield* land.survey();
  yield* land.tiles();
  yield* land.dress(phone ? 0.55 : 1);
  yield* herd.ready('atta', 4, 3);
  const narrow = innerWidth < innerHeight * 0.9;
  if (word || (!band && Name.canWrite())) {
    root.setAttribute('data-ant-letters', '');
    world.name = new Name(
      land,
      word ? { lines: [word], height: 11 } : narrow ? { height: 8.6, stretch: 1.4, gap: 0.32 } : {},
    );
  }
  yield;
  world.trail = new Trail(land, phone ? 80 : 120);
  yield* herd.ready('atta', 2, 2);
  yield 'open';
  yield* herd.ready('major');
  yield* herd.ready('atta', 1);
}

// A visitor can jump straight to the studio. Build the requested stop
// first, then resume the others where they paused. Generators shared
// between stops make one tunnel, stem or insect body, even mid-switch.
const tunnels = nest.dig(),
  queen = herd.ready('queen'),
  raider = herd.ready('raider'),
  black = herd.ready('lasius'),
  weavers = herd.ready('weaver');
let plant;
const stalk = (function* () {
  plant = new Plant(land);
  yield* plant.grow(phone);
})();
function* prepare(key) {
  if (['first', 'nursery', 'garden', 'honey'].includes(key)) {
    yield* tunnels;
    world.traffic ??= new Traffic(nest, phone ? 80 : 170);
    yield;
  }
  if (['herd', 'weave', 'wasps', 'flight'].includes(key)) yield* stalk;
  switch (key) {
    case 'first':
    case 'nursery':
      yield* queen;
      return key === 'first' ? new First(nest) : new Nursery(nest);
    case 'garden': {
      const garden = new Garden(nest);
      yield* garden.grow(look);
      return garden;
    }
    case 'honey':
      yield* herd.ready('honey');
      return new Larder(nest, LAMP);
    case 'war':
      yield* raider;
      yield* herd.ready('dusky');
      return new War(land, land.group, phone ? 46 : 72);
    case 'trap':
      yield* raider;
      yield* herd.ready('trapjaw');
      return new Trap(land, land.group);
    case 'forage': {
      yield* black;
      const f = new Forage(land, land.group, phone ? 110 : 190, still);
      f.trails();
      for (let i = 0; i < 84; i++) {
        f.update(0.05, 0);
        if (i % 6 === 5) yield;
      }
      land.trailOn.value = 0;
      if (apps.app !== f.app) f.select(apps.app);
      return f;
    }
    case 'herd':
      yield* black;
      yield* herd.ready('aphid');
      yield* herd.ready('ladybird');
      return new Pasture(plant, land.group);
    case 'weave':
      yield* weavers;
      return new Tailors(plant, land.group, phone);
    case 'wasps':
      yield* weavers;
      yield* herd.ready('wasp');
      return new Raid(plant, land.group, phone);
    case 'flight':
      yield* queen;
      yield* herd.ready('alate');
      yield* herd.ready('drone');
      return new Flight(plant, land, land.group, phone);
  }
}

let opening = build(),
  ready = false,
  built = false,
  resumeBuild;
const jobs = new Map();
const missing = (i) => i > 1 && !S[stops[i].dataset.stop];
const slice = (ms) => {
  const end = performance.now() + ms;
  while (opening) {
    const r = opening.next();
    if (r.done) opening = null;
    if (r.value) return r.value;
    if (performance.now() >= end) return;
  }
  // The contact sheet can ask for any stop. A reader on the short trail
  // need not spend time or memory on the five extra colonies.
  const current = pin == null && !band ? Math.round(place()) : 0;
  const index =
    route.includes(current) && missing(current)
      ? current
      : pin != null
        ? stops.findIndex((_, i) => missing(i))
        : route.find(missing);
  if (band || index == null || index < 0) {
    built = true;
    return;
  }
  const key = stops[index].dataset.stop;
  if (!jobs.has(key)) jobs.set(key, prepare(key));
  const task = jobs.get(key);
  do {
    const r = task.next();
    if (r.done) {
      jobs.delete(key);
      S[key] = r.value;
      return key;
    }
  } while (performance.now() < end);
};

/* ---------- where are we ---------- */
const stops = [...document.querySelectorAll('.stop')];
let route = [],
  tops = [],
  W = 0,
  H = 0,
  u = 0,
  seen = -9;
const measure = () => {
  if (signal.aborted) return;
  const y = scrollY;
  // Keep the original camera path, but let visitors choose how often to stop.
  route = stops.flatMap((s, i) => (s.offsetHeight ? [i] : []));
  fitLabels(true);
  tops = route.map((i) => stops[i].getBoundingClientRect().top + y);
  if (route.length) tops.push(tops.at(-1) + stops[route.at(-1)].offsetHeight);
};
const where = () => {
  const y = scrollY;
  let i = 0;
  while (i < route.length - 1 && y >= tops[i + 1]) i++;
  return i + clamp((y - tops[i]) / (tops[i + 1] - tops[i] || 1));
}; // the label is centred at about .3 of the way through its stop
const TURN = 0.29;
const along = (w) => (w < 1 ? w * (1 - TURN) : w - TURN);
const place = () => {
  if (band) return word ? 0 : 1.05;
  if (pin != null) return pin;
  const w = along(where()),
    i = Math.floor(w),
    a = route[i] ?? 12,
    b = route[i + 1] ?? 12;
  return reduced ? (w - i < 0.5 ? a : b) : mix(a, b, smooth(0.14, 0.82, w - i));
};
// On a tall label the browser can focus the next link before its
// sticky card has come on screen. Settle at the link in the same turn.
document.addEventListener(
  'focusin',
  ({ target }) => {
    if (!target.closest('.label') || !target.matches(':focus-visible')) return;
    const box = target.getBoundingClientRect();
    if (box.top < 8 || box.bottom > innerHeight - 8)
      target.scrollIntoView({ block: 'center', behavior: 'instant' });
  },
  { signal },
);
const detour = document.querySelector('[data-detour]');
detour?.addEventListener(
  'click',
  () => {
    const full = document.body.classList.toggle('detour');
    detour.setAttribute('aria-pressed', String(full));
    detour.textContent = full ? 'Return to the short trail' : 'Visit five more colonies';
    measure();
    if (built && route.some(missing)) {
      built = false;
      resumeBuild?.();
    }
    dispatchEvent(new Event('scroll'));
  },
  { signal },
);
const fit = () => {
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  if (!W || !H) return;
  look.size(W, H, Math.min(devicePixelRatio, phone ? 2 : 1.75));
  cam.aspect = W / H;
  measure();
  watchLog();
};
const side = stops.map((s) => (s.dataset.side === 'left' ? 1 : s.dataset.side === 'right' ? -1 : 0));
const pose = new Array(11).fill(0),
  P = new T.Vector3(),
  A = new T.Vector3(),
  mouse = { x: 0, y: 0, on: false, px: 0, py: 0 };
let shift = 0,
  lift = 0;
function shoot(u, dt) {
  const r = ROUTES.find((r) => u >= r.from && u < r.to) || ROUTES.at(-1);
  r.go(u, pose);
  P.set(pose[0], pose[1], pose[2]);
  A.set(pose[3], pose[4], pose[5]);
  let fov = pose[6];
  const tall = W / H < 0.9 && !band;
  if (tall && u > 0.55)
    fov = Math.min(
      66,
      (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * mix(1.2, 1.7, smooth(0.55, 0.9, u))) * 180) / Math.PI,
    );
  if (u < 0.6 && world.name) {
    if (word) P.set(0, 58, 70);
    const t = Math.tan((fov * Math.PI) / 360),
      d = P.distanceTo(A),
      b = world.name.box,
      k = Math.max((b.w + 6) / 2 / ((t * W) / H), ((b.h + 11) * 0.43) / t) / d;
    if (word || k > 1)
      P.sub(A)
        .multiplyScalar(mix(k, 1, smooth(0.1, 0.6, u)))
        .add(A);
  }
  if (r.up) {
    P.y += land.y(P.x, P.z) * smooth(-2, 1, pose[1]);
    A.y += land.y(A.x, A.z) * smooth(-2, 0, pose[4]);
  }
  if (ride || far > 0.001) follow(u, dt);
  const t = performance.now() / 1000,
    sway = still ? 0 : 1,
    d = P.distanceTo(A);
  if (band && !word) fov = 17;
  P.x += sway * d * (0.004 * Math.sin(t * 0.43) + mouse.px * 0.018);
  P.y += sway * d * (0.004 * Math.sin(t * 0.57 + 1) - mouse.py * 0.012);
  cam.position.copy(P);
  cam.lookAt(A);
  cam.rotateZ(sway * 0.003 * Math.sin(t * 0.31));
  cam.fov = fov;
  // move the subject out from behind the label
  const k = Math.round(u),
    near = clamp(1.25 - Math.abs(u - k - 0.08) * 2.6),
    want = near * (side[clamp(k, 0, side.length - 1)] || 0),
    labelled = k > 0 && !band ? near : 0;
  shift += ((tall ? 0 : want * (ride ? 0.08 : 0.15)) - shift) * (still ? 1 : Math.min(1, dt * 3));
  lift += ((tall ? labelled * 0.17 : 0) - lift) * (still ? 1 : Math.min(1, dt * 3));
  cam.setViewOffset(W, H, -shift * W, lift * H, W, H);
  cam.updateMatrixWorld();
  const cave = !!r.cave,
    day = pose[10];
  dir.copy(NOON).lerp(LOW, clamp(day)).normalize();
  if (cave) dir.copy(LAMP);
  else look.skyU.uSun.value.copy(dir);
  const rad = pose[9];
  aim.position.copy(A);
  sun.position
    .copy(dir)
    .multiplyScalar(cave ? 60 : 110)
    .add(A);
  const c = sun.shadow.camera;
  if (c.right !== rad) {
    Object.assign(c, { left: -rad, right: rad, top: rad, bottom: -rad, near: 1, far: cave ? 110 : 230 });
    c.updateProjectionMatrix();
  }
  sun.shadow.normalBias = rad * 0.0012;
  sun.color.copy(cave ? TORCH : WARM).lerp(GOLD, cave ? 0 : clamp(day));
  sun.intensity = cave ? 3.4 : mix(4.2, 5, clamp(day)) * (1 - clamp(day - 1) * 0.9);
  const env = look.envFor(cave ? 0 : day < 0.5 ? 0 : day < 1.5 ? 1 : 2, cave ? 1 : 0);
  if (scene.environment !== env) scene.environment = env;
  scene.environmentIntensity = cave ? 1.25 : 0.75;
  look.skyU.uUnder.value = cave ? 1 : 0;
  look.skyU.uDay.value = day;
  look.skyU.uTime.value = t;
  nest.group.visible = cave;
  land.group.visible = !cave;
  if (!cave) land.detail(P, look.H / (2 * Math.tan((fov * Math.PI) / 360)));
  look.lens.focus = d;
  look.lens.blur = pose[7];
  look.lens.exposure = pose[8];
  look.lens.haze = Math.max(smooth(5.58, 5.71, u) * smooth(5.86, 5.73, u), 0);
  world.cave = cave;
}

// ride along behind one ant on the trail, until she's home, or the visitor taps again or scrolls on
let ride = null,
  far = 0;
const RP = new T.Vector3(),
  RA = new T.Vector3(),
  RQ = new T.Vector3();
function follow(u, dt) {
  if (ride && (Math.abs(u - 1) > 0.45 || (ride.home ? ride.s < 3 : ride.s > ROAD.len - 4))) ride = null;
  far = clamp(far + (ride ? dt : -dt) / 1.5);
  if (ride) {
    const { p, d, n } = ride,
      k = far < 0.02 ? 1 : Math.min(1, dt * 2.6);
    RQ.set(p.x - d.x * 3.7 + d.z * 1.3 + n.x * 1.6, p.y + 2.6, p.z - d.z * 3.7 - d.x * 1.3 + n.z * 1.6);
    RQ.y = Math.max(RQ.y, land.y(RQ.x, RQ.z) + 0.7);
    RP.lerp(RQ, k);
    RA.lerp(RQ.set(p.x + d.x * 1.3, p.y + 0.6, p.z + d.z * 1.3), k);
  }
  const e = smooth(0, 1, far);
  P.lerp(RP, e);
  A.lerp(RA, e);
  pose[7] = mix(pose[7], 0.75, e);
  pose[9] = mix(pose[9], 11, e);
}
const board = (r) => {
  if (ride) {
    ride = null;
    return;
  }
  let m = 1;
  for (const a of world.trail.ants) {
    const d = r.distanceToPoint(RQ.set(a.p.x, a.p.y + 0.6, a.p.z));
    if (d < m && (a.home ? a.s > 9 : a.s < ROAD.len - 12)) {
      m = d;
      ride = a;
    }
  }
  if (ride) far = Math.min(far, 0.01);
};

/* ---------- the pointer, out in the world ---------- */
const ray = new T.Raycaster(),
  ndc = new T.Vector2(),
  flat = new T.Plane(new T.Vector3(0, 1, 0), 0),
  hit = new T.Vector3();
let finger = null,
  idle = 9;
const cast = (x, y) => {
  ndc.set((x / W) * 2 - 1, 1 - (y / H) * 2);
  ray.setFromCamera(ndc, cam);
  return ray.ray;
};
const ground = (r) => {
  flat.constant = -land.y(A.x, A.z);
  for (let i = 0; i < 4; i++) {
    if (!r.intersectPlane(flat, hit)) return null;
    flat.constant = -land.y(hit.x, hit.z);
  }
  return hit;
};
addEventListener(
  'click',
  (e) => {
    if (e.target.closest?.('a, button, .label')) return;
    mouse.x = e.clientX;
    mouse.y = e.clientY + (band ? scrollY : 0);
    mouse.px = (e.clientX / W) * 2 - 1;
    mouse.py = clamp((mouse.y / H) * 2 - 1, -1, 1);
    mouse.on = true;
    idle = 0;
    tap(e.clientX, e.clientY);
    if (still && pin == null && ready) run(12);
  },
  { signal },
);
const tap = (x, y) => {
  if (band) return;
  const r = cast(x, y);
  if (u > 0.7 && u < 1.45 && world.trail && !still) return board(r);
  const s = S[stops[clamp(Math.round(u), 0, stops.length - 1)].dataset.stop];
  if (!s) return;
  if (s.poke) s.poke(r);
  else if (s.tap) {
    const g = ground(r);
    if (g) s.tap(g.x, g.z);
  }
};

/* ---------- every frame ---------- */
let last = 0,
  slow = 0;
const log = document.querySelector('.log'),
  age = document.querySelector('[data-age]'),
  count = document.querySelector('[data-count]');
// On narrow screens a label can pass behind the fixed count as it
// leaves the page. Observe just that strip. No geometry reads in tick.
let crossing,
  boundary = -1;
function watchLog() {
  if (!log) return;
  const edge =
    matchMedia('(max-width: 48rem)').matches && log.offsetHeight
      ? Math.max(0, innerHeight - Math.ceil(log.getBoundingClientRect().bottom) - 3)
      : -1;
  if (edge === boundary) return;
  boundary = edge;
  crossing?.disconnect();
  log.classList.remove('covered');
  if (edge < 0) return;
  const inside = new Set();
  crossing = new IntersectionObserver(
    (entries) => {
      if (edge !== boundary) return;
      for (const item of entries) {
        if (item.isIntersecting) inside.add(item.target);
        else inside.delete(item.target);
      }
      log.classList.toggle('covered', inside.size > 0);
    },
    { rootMargin: '0px 0px -' + edge + 'px 0px' },
  );
  for (const label of document.querySelectorAll('.label, .hint')) crossing.observe(label);
}
const logSize = log && new ResizeObserver(watchLog);
logSize?.observe(log);
const AGES = [
  [0, 'Year five'],
  [1.72, 'Day one'],
  [2.3, 'Week seven'],
  [2.62, 'Month four'],
  [2.9, 'Year one'],
  [3.7, 'Year three'],
  [4.62, 'Next door'],
  [5.72, 'Year four'],
  [11.3, 'Year five'],
];
let frameId = null,
  inView = true;
const budget = !still && pin == null ? frameBudget() : null;
function startFrame() {
  if (!still && ready && frameId === null && inView && !document.hidden) {
    last = performance.now();
    frameId = requestAnimationFrame((now) => frame(now, true));
  }
}
const paint = paced(gl, (now) => {
  const raw = Math.max(0, now - last) / 1000;
  last = now;
  adapt(raw);
  tick(Math.min(0.05, raw), false, raw);
});
function frame(now, first = false) {
  frameId = null;
  if (document.hidden || !inView || signal.aborted) return;
  if (!budget || budget.due(now, first || waiting(u) ? null : last)) paint(now);
  frameId = requestAnimationFrame(frame);
}
const waiting = (u) => {
  if (built || band || u <= 1.6) return false;
  const i = clamp(Math.round(u), 2, stops.length - 1);
  return route.includes(i) && missing(i);
};
function tick(dt, blind, elapsed = dt) {
  const target = place();
  u = seen < -1 || still ? target : u + (target - u) * (1 - Math.exp(-8 * elapsed));
  if (Math.abs(target - u) > 1.6) u = target;
  seen = u;
  if (waiting(u)) {
    // Keep the illustrated trail until there are animals to count.
    canvas.classList.add('wait');
    log?.classList.remove('on');
    return;
  }
  look.time += dt;
  wind.value += dt;
  idle += dt;
  shoot(u, dt);
  finger = null;
  if (mouse.on && idle < 1.6 && u < 1.6 && !ride) {
    const g = ground(cast(mouse.x, mouse.y));
    if (g) finger = { x: g.x, z: g.z, r: u < 0.5 ? 7.5 : 2.6 };
  }
  herd.begin(cam, look.H, dt);
  bits.begin(herd);
  const t = look.time;
  if (u < 1.75 && world.trail) {
    if (world.name) {
      world.name.update(dt, smooth(0.12, 1.15, u), u < 0.6 ? finger : null);
      world.name.draw(herd, bits);
    }
    world.trail.update(dt, finger);
    world.trail.draw(herd, bits);
  }
  if (world.cave) {
    if (world.traffic) {
      world.traffic.update(dt, P.y);
      world.traffic.draw(herd, bits, t);
    }
    for (const [k, i] of [
      ['first', 2],
      ['nursery', 3],
      ['garden', 4],
      ['honey', 5],
    ])
      if (S[k] && Math.abs(u - i) < 0.85) {
        S[k].update(dt, u - i);
        S[k].draw(herd, bits, t);
      }
  } else
    for (const k in S) {
      const i = stops.findIndex((s) => s.dataset.stop === k);
      if (i > 5 && Math.abs(u - i) < (S[k].reach || 0.9)) {
        if (k === 'flight') S[k].lead = [P, A];
        S[k].update(dt, u - i, t);
        S[k].draw(herd, bits, t);
      }
    }
  herd.end();
  bits.end();
  // Behind the loader nobody sees it, and the other stops are being made
  if (blind || (!still && window.loading?.busy)) return;
  canvas.classList.remove('wait');
  look.render(scene, cam);
  if (herd.wanted.size) refine();
  if (log && (still || look.time - (tick.at || -1) > 0.4)) {
    tick.at = look.time;
    let a = '';
    for (const [f, n] of AGES) if (u >= f) a = n;
    if (ride) a = 'Following one ant, tap to let her go';
    age.textContent = a;
    count.textContent =
      herd.total.toLocaleString('en') + (herd.total === 1 ? ' animal in view' : ' animals in view');
    log.classList.toggle('on', u > 0.7);
    log.classList.toggle('right', side[Math.round(u)] > 0);
  }
}
function adapt(raw) {
  if (still || document.hidden || window.loading?.busy || (!built && raw < 0.12)) return;
  raw = Math.min(raw, 0.5);
  if (raw > (lowPower ? 1 / 24 : 1 / 38)) {
    slow += raw;
  } else {
    slow = Math.max(0, slow - raw * 0.5);
  }
  if (slow > 1.3 && look.scale > 0.42) {
    slow = -1;
    look.scale = Math.max(0.42, look.scale * 0.8);
    if (look.scale < 0.7) look.samples = Math.min(look.samples, 2);
    fit();
  }
}

/* ---------- begin ---------- */
fit();
addEventListener('resize', fit, { signal });
document.fonts?.ready.then(measure);
if (still) canvas.style.transition = 'none';
const show = () => {
  root.classList.add('lit');
  for (let i = 0; i < 30; i++) {
    world.name?.update(0.06, smooth(0.12, 1.15, place()), null);
    world.trail.update(0.06, null);
  }
  ready = true;
};
// The same generator builds the full models for a photograph and
// close-ups for a moving camera. Give the nearer subject priority when
// the reader moves on, and leave the previous detail in place meanwhile.
let scheduled = false,
  subject,
  workpiece;
function refine() {
  if (scheduled || !inView || !ready || !herd.wanted.size) return;
  scheduled = true;
  whenIdle(
    () => {
      scheduled = false;
      const requests = herd.wanted;
      if (!inView || !requests.size) {
        workpiece = null;
        return;
      }
      if (!workpiece || !requests.has(subject)) {
        const [name, level] = requests.entries().next().value;
        subject = name;
        workpiece = herd.ready(name, 1, level);
      }
      const until = performance.now() + 4;
      do {
        if (workpiece.next().done) {
          workpiece = null;
          requests.delete(subject);
          if (still) tick(0);
          break;
        }
      } while (performance.now() < until);
      refine();
    },
    { timeout: 160, fallback: 24, signal },
  );
}
const settled = new Set(),
  run = (n) => {
    for (let i = 0; i < n; i++) tick(0.05, true);
    tick(0.016);
  };
const sugar = document.querySelector('[data-sugar]');
function label(app) {
  if (!sugar) return;
  sugar.textContent = spelling(app).before
    ? still
      ? 'Change word'
      : 'Light the fuse'
    : still
      ? 'Recolour'
      : app?.motion === 'pour'
        ? 'Rain sugar'
        : app?.motion === 'orbit'
          ? 'Spin sugar'
          : app?.motion === 'attract'
            ? 'Pull sugar'
            : 'Toss sugar';
}
function freshSugar() {
  if (ready && still && pin == null && !document.hidden && Math.abs(place() - 8) < 1) run(0);
}
if (sugar) {
  label(apps.app);
  const unlabel = apps.on(({ app }) => label(app));
  const unpaint = apps.onFrame(({ app }) => {
    S.forage?.select(app);
    freshSugar();
  });
  sugar.addEventListener(
    'click',
    () => {
      S.forage?.act();
      freshSugar();
    },
    { signal },
  );
  signal.addEventListener(
    'abort',
    () => {
      unlabel();
      unpaint();
    },
    { once: true },
  );
}
if (pin != null) {
  await soil;
  while (!built) slice(1e4);
  show();
  const atStop = (at) => {
    const i = Math.floor(at);
    pin = u = mix(route[i] ?? 12, route[i + 1] ?? 12, at - i);
    if (!band)
      scrollTo({
        top: i >= route.length ? 1e7 : i === 0 ? 0 : mix(tops[i], tops[i + 1], TURN + at - i),
        behavior: 'instant',
      });
  };
  atStop(pin);
  run(+(query.get('warm') || 40));
  console.info(
    'tris',
    look.tris,
    'calls',
    look.calls,
    'animals',
    herd.total,
    'made in',
    Math.round(performance.now()),
  );
  document.title += ' ready';
  window.photograph = (at, warm = 20) => {
    atStop(at);
    run(warm);
    return [look.tris, look.calls, herd.total];
  };
} else {
  // a still page is drawn when it opens, when it's scrolled, and when a scene it was waiting for is finished
  let was = -9;
  const draw = () => {
    if (!ready || document.hidden || !inView) return;
    const at = place(),
      k = Math.round(at),
      fresh = !settled.has(k) && !waiting(at);
    if (at === was && !fresh) return;
    if (at === 0 && was !== 0) {
      mouse.on = false;
      world.name?.regroup();
    }
    was = at;
    if (fresh) settled.add(k);
    run(fresh && k !== 8 ? 12 : reduced ? 0 : 4);
  };
  const later = () => {
    if (document.hidden || !inView) return;
    cancelAnimationFrame(tick.r);
    tick.r = requestAnimationFrame(draw);
  };
  let warming = false,
    timer = 0,
    next = 0;
  let whole;
  if (!band) window.loading?.wait(new Promise((go) => (whole = go))); // the page opens once every stop is made
  signal.addEventListener('abort', () => whole?.(), { once: true });
  const make = async () => {
    next = timer = 0;
    if (document.hidden || !inView || built || warming) return;
    const held = window.loading?.on; // nobody scrolls yet, so there is more time for it
    const r = slice(held ? 24 : !ready || waiting(u) ? (lowPower ? 8 : 14) : lowPower ? 4 : 6);
    if (r === 'open') {
      warming = true;
      // The physical materials have a different program once the sky
      // lights them. Set that sky before asking for parallel compilation.
      await soil;
      if (signal.aborted) return;
      shoot(place(), 0);
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (signal.aborted) return;
      await look.begin(scene, cam);
      if (signal.aborted) return;
      warming = false;
      show();
      if (still) draw();
      else startFrame();
    } else if (still && (r || built)) later();
    if (r !== 'open' && (r || built)) {
      const warm = look.warm(scene, cam);
      if (built) Promise.resolve(warm).then(whole, whole);
    }
    if (!built && inView && !document.hidden) {
      if (ready) timer = setTimeout(make, held || waiting(u) ? 0 : 9);
      else next = requestAnimationFrame(make);
    }
  };
  resumeBuild = make;
  if (still) {
    addEventListener('scroll', later, { passive: true, signal });
    addEventListener(
      'resize',
      () => {
        was = -9;
        later();
      },
      { signal },
    );
  }
  function activity() {
    if (document.hidden || !inView) {
      if (frameId !== null) cancelAnimationFrame(frameId);
      paint.cancel();
      cancelAnimationFrame(next);
      cancelAnimationFrame(tick.r);
      clearTimeout(timer);
      frameId = null;
      next = timer = 0;
    } else {
      if (!next && !timer && !built) make();
      if (still) {
        was = -9;
        later();
      } else startFrame();
    }
  }
  document.addEventListener('visibilitychange', activity, { signal });
  const strip =
    band &&
    new IntersectionObserver(([entry]) => {
      if (signal.aborted) return;
      inView = entry.isIntersecting;
      activity();
    });
  if (strip) strip.observe(canvas);
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      const back = !band ? leaveScene() : null;
      inView = ready = false;
      controller.abort();
      activity();
      budget?.release();
      if (strip) strip.disconnect();
      logSize?.disconnect();
      crossing?.disconnect();
      opening = workpiece = resumeBuild = null;
      jobs.clear();
      herd.wanted.clear();
      root.removeAttribute('data-ant-letters');
      root.classList.remove('lit', 'js');
      back?.();
    },
    { once: true },
  );
  make();
}
