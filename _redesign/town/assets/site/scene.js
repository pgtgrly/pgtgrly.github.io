// A town on a table, photographed with a tilted lens. The page is the map: scrolling flies between districts, dragging moves the map.
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { clamp, mix, smooth, rng } from './kit/shape.js';
import { V } from './kit/geo.js';
import { skin, U, lampMap, inside } from './town/make.js';
import { layout, build, signs, ROAD, F } from './town/plan.js';
import { makeTrees } from './town/trees.js';
import { places } from './town/places.js';
import { streets } from './town/streets.js';
import { rooms } from './town/rooms.js';
import { fun } from './town/fun.js';

const root = document.documentElement,
  canvas = document.querySelector('.world'),
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = q.has('still') || reduced,
  pinned = q.has('u'),
  narrow = innerWidth < innerHeight * 0.9,
  small = Math.min(innerWidth, innerHeight) < 560,
  FOV = 13;
const look = new Look(canvas, { still }),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(FOV, 1, 10, 900),
  gl = look.r.getContext(),
  card = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
canvas.addEventListener('webglcontextrestored', () => location.reload());
if (soft && !still && !pinned) look.scale = 0.42;
look.samples = soft && !still ? 0 : 4;
look.sky({});
// a real tilted lens keeps a band sharp and lets go of everything above and below it
look.U.uDead = { value: 0.012 };
look.mDown.fragmentShader = look.mDown.fragmentShader
  .replace('float coc(', 'uniform float uDead;float coc(')
  .replace('-.012,0.)', '-uDead,0.)');

const L = layout(narrow),
  town = (window.world = {
    T,
    L,
    scene,
    cam,
    look,
    still,
    small,
    narrow,
    soft,
    U,
    t: 0,
    hour: 12,
    party: 0,
    rand: rng(5),
    tasks: [],
    taps: [],
    every: (f) => town.tasks.push(f),
    onTap: (f) => town.taps.push(f),
    C: V(),
    S: 9,
    wind: { value: 0 },
    F,
    ROAD,
  });
const sun = new T.DirectionalLight('#fff', 4),
  aim = new T.Object3D();
sun.castShadow = true;
sun.shadow.mapSize.setScalar(small ? 1536 : 2560);
sun.shadow.bias = -0.0005;
sun.target = aim;
scene.add(sun, aim);
const lifts = (town.lifts = new Float32Array(256 * 4)),
  liftT = (U.uLift.value = new T.DataTexture(lifts, 256, 1, T.RGBAFormat, T.FloatType));
liftT.needsUpdate = true;

/* ---- the hour ---- */
const HOURS = [
  // hour, sun colour, strength, sky above, sky low, ground light, env strength, night, exposure, warm, shade tint, light tint
  [
    0,
    [0.35, 0.48, 0.85],
    0.42,
    [0.012, 0.02, 0.055],
    [0.03, 0.045, 0.1],
    [0.02, 0.02, 0.03],
    0.75,
    1,
    1.5,
    0,
    [0.82, 0.92, 1.2],
    [1.04, 1, 0.96],
  ],
  [
    4.6,
    [0.35, 0.48, 0.85],
    0.42,
    [0.012, 0.02, 0.055],
    [0.035, 0.05, 0.11],
    [0.02, 0.02, 0.03],
    0.75,
    1,
    1.5,
    0,
    [0.82, 0.92, 1.2],
    [1.04, 1, 0.96],
  ],
  [
    5.8,
    [0.6, 0.5, 0.65],
    0.3,
    [0.06, 0.1, 0.24],
    [0.5, 0.3, 0.28],
    [0.08, 0.07, 0.08],
    0.8,
    0.75,
    1.25,
    0.1,
    [0.85, 0.93, 1.16],
    [1.05, 1, 0.95],
  ],
  [
    6.5,
    [1, 0.56, 0.3],
    2.6,
    [0.14, 0.26, 0.52],
    [0.95, 0.62, 0.42],
    [0.14, 0.12, 0.11],
    0.75,
    0.25,
    1.05,
    0.25,
    [0.88, 0.95, 1.12],
    [1.06, 1, 0.93],
  ],
  [
    8,
    [1, 0.8, 0.58],
    4.5,
    [0.14, 0.31, 0.62],
    [0.8, 0.8, 0.8],
    [0.28, 0.22, 0.17],
    0.85,
    0,
    1.06,
    0.16,
    [0.93, 0.98, 1.08],
    [1.04, 1, 0.96],
  ],
  [
    12,
    [1, 0.95, 0.86],
    4.7,
    [0.14, 0.32, 0.66],
    [0.7, 0.8, 0.92],
    [0.3, 0.25, 0.2],
    0.85,
    0,
    1,
    0.05,
    [0.94, 0.98, 1.08],
    [1.03, 1, 0.97],
  ],
  [
    15.6,
    [1, 0.86, 0.66],
    4.8,
    [0.14, 0.3, 0.6],
    [0.78, 0.8, 0.82],
    [0.3, 0.24, 0.18],
    0.85,
    0,
    1.04,
    0.14,
    [0.92, 0.97, 1.1],
    [1.05, 1, 0.95],
  ],
  [
    17.2,
    [1, 0.68, 0.38],
    5,
    [0.16, 0.28, 0.52],
    [1, 0.78, 0.56],
    [0.3, 0.22, 0.16],
    0.95,
    0.06,
    1.2,
    0.24,
    [0.86, 0.94, 1.14],
    [1.07, 1, 0.92],
  ],
  [
    18.1,
    [1, 0.46, 0.2],
    2.4,
    [0.1, 0.17, 0.4],
    [1, 0.5, 0.3],
    [0.14, 0.1, 0.1],
    0.8,
    0.5,
    1.12,
    0.2,
    [0.84, 0.92, 1.18],
    [1.07, 1, 0.93],
  ],
  [
    18.8,
    [0.5, 0.5, 0.85],
    0.5,
    [0.05, 0.09, 0.26],
    [0.5, 0.26, 0.3],
    [0.06, 0.05, 0.07],
    0.95,
    0.92,
    1.32,
    0.05,
    [0.82, 0.92, 1.2],
    [1.05, 1, 0.95],
  ],
  [
    20,
    [0.35, 0.48, 0.85],
    0.42,
    [0.014, 0.025, 0.07],
    [0.05, 0.06, 0.13],
    [0.02, 0.02, 0.03],
    0.8,
    1,
    1.5,
    0,
    [0.82, 0.92, 1.2],
    [1.04, 1, 0.96],
  ],
  [
    24,
    [0.35, 0.48, 0.85],
    0.42,
    [0.012, 0.02, 0.055],
    [0.03, 0.045, 0.1],
    [0.02, 0.02, 0.03],
    0.75,
    1,
    1.5,
    0,
    [0.82, 0.92, 1.2],
    [1.04, 1, 0.96],
  ],
];
const lerp = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : mix(a, b, k)),
  at = (h) => {
    let i = 0;
    while (i < HOURS.length - 2 && h > HOURS[i + 1][0]) i++;
    const a = HOURS[i],
      b = HOURS[i + 1],
      k = smooth(a[0], b[0], h);
    return a.map((v, j) => lerp(v, b[j], k));
  },
  dir = V();
const sunAt = (h) => {
  const day = h > 5.9 && h < 18.35,
    a = day ? ((h - 12) / 6.2) * 86 : 38 + (h > 12 ? h - 21 : h + 3) * 5,
    el = day ? 8 + 56 * Math.pow(Math.max(0, Math.cos((((h - 12) / 6.4) * Math.PI) / 2)), 0.85) : 46,
    z = (-a * Math.PI) / 180,
    e = (el * Math.PI) / 180;
  return dir.set(Math.sin(z) * Math.cos(e), Math.sin(e), Math.cos(z) * Math.cos(e));
};
let envAt = null;
function light() {
  const h = ((town.hour % 24) + 24) % 24,
    S = look.skyU,
    bucket = ((Math.round(h * 2) / 2) % 24) + (town.wet > 0.5 ? 100 : 0);
  const wet = town.wet || 0;
  if (bucket !== envAt) {
    envAt = bucket;
    const k = at(bucket % 100),
      g = wet > 0.5 ? 0.55 : 0,
      grey = (v) => v.map((x) => mix(x, ((v[0] + v[1] + v[2]) / 3) * 0.8, g));
    S.uSun.value.copy(sunAt(bucket % 100));
    S.uZen.value.set(...grey(k[3]));
    S.uHor.value.set(...grey(k[4]));
    S.uLow.value.set(...k[5]);
    S.uGlow.value.set(...k[1].map((v) => v * 0.32 * Math.min(1, k[2] / 3) * (1 - g)));
    S.uDisc.value.set(...k[1].map((v) => v * k[2]));
    S.uCloud.value.set(0.5 + 0.4 * g, 1, 0.004, 1);
    S.uCloudC.value.set(...k[4].map((v) => v * 1.15));
    S.uCloudD.value.set(...k[3].map((v, i) => mix(v, k[4][i], 0.5) * 0.8));
    scene.environment = look.envFor(bucket);
  }
  const k = at(h),
    l = look.lens;
  sunAt(h);
  sun.color.setRGB(...k[1]);
  sun.intensity = k[2] * mix(1, 0.16, wet);
  scene.environmentIntensity = k[6] * mix(1, 0.95, wet);
  U.uNight.value = Math.max(k[7], wet * 0.35);
  l.exposure = k[8] * mix(1, 1.12, wet);
  l.warm = k[9] * (1 - wet * 0.8);
  l.low = k[10];
  l.high = k[11];
  l.sat = 1.1;
  l.vignette = 0.8;
  l.glow = mix(0.9, 1.7, k[7]);
  l.grain = 0.022;
  l.ao = [1.5, 1.05, 5000];
  town.night = U.uNight.value;
  root.style.setProperty('--dim', (1 - k[7] * 0.1).toFixed(3));
}

/* ---- where the camera stands. A stop is a place on the map, how close, and from which side ---- */
const secs = [...document.querySelectorAll('.stop')],
  boards = [];
town.stops = secs.map((s) => s.dataset.stop);
let W = 0,
  H = 0,
  tops = [],
  u = 0,
  seen = -9,
  pin = pinned ? +q.get('u') : null,
  views = [];
const D2 = Math.PI / 180,
  basis = (yaw, pitch) => {
    const a = yaw * D2,
      b = pitch * D2;
    return {
      back: V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)),
      right: V(Math.cos(a), 0, -Math.sin(a)),
      up: V(-Math.sin(a) * Math.sin(b), Math.cos(b), -Math.cos(a) * Math.sin(b)),
    };
  };
function survey() {
  // measure the boards and work out every view again
  const y = scrollY;
  tops = secs.map((s) => s.getBoundingClientRect().top + y);
  tops.push(root.scrollHeight - H + (tops.length > 1 ? 1 : 0));
  views = secs.map((s) => {
    const id = s.dataset.stop,
      v = town.spotsAt?.[id];
    if (!v) {
      const wide = narrow ? L.name + 9 : Math.max(L.name + 23, ((L.H * 2 + 34) * 0.97 * W) / H),
        S = W / wide;
      const yaw = narrow ? -9 : -19,
        pitch = narrow ? 58 : 54,
        B = basis(yaw, pitch),
        C = V(0, 3, (L.A0 + L.B1) / 2 + 1);
      C.addScaledVector(B.up, narrow ? (-H / S) * 0.07 : (-H / S) * 0.015);
      return { C, S, yaw, pitch, dead: 0.055, blur: 7 };
    }
    const b = boards.find((b) => b.id === id),
      w = b.el.offsetWidth,
      h = b.el.offsetHeight,
      S = narrow ? v.phone || 21 : (v.scale || 27) * clamp(W / 1280, 0.8, 1.15),
      pitch = v.pitch || 34,
      yaw = v.yaw || 0,
      bw = w / S,
      bh = h / S / Math.cos(pitch * D2),
      P = V(v.at[0], v.at[1] + bh / 2, v.at[2]),
      B = basis(yaw, pitch);
    Object.assign(b, { w, h, bw, bh, P, yaw, S, pitch });
    town.fits?.[id]?.(bw, bh, b);
    const spare = H - h,
      ox = narrow ? 0 : (v.shift || 0) * W,
      oy = narrow
        ? Math.max(20 + h / 2, H * 0.5 - spare * 0.28) - H / 2
        : clamp((v.rise ?? -0.06) * H, 24 + h / 2 - H / 2, H / 2 - 40 - h / 2) || 0,
      C = P.clone()
        .addScaledVector(B.right, -ox / S)
        .addScaledVector(B.up, oy / S);
    return { C, S, yaw, pitch, dead: 0.075, blur: 2, over: Math.max(0, h + 60 - H) };
  });
}
const where = () => {
  const y = scrollY;
  let i = 0;
  while (i < secs.length - 1 && y >= tops[i + 1]) i++;
  return i + clamp((y - tops[i]) / Math.max(1, tops[i + 1] - tops[i]));
};
// each stop is held for a while, then the camera flies on
const HOLD = 0.42,
  along = (p) => {
    const i = Math.min(secs.length - 1, Math.floor(p)),
      f = p - i;
    return i + (i === secs.length - 1 ? 0 : f < HOLD ? 0 : (f - HOLD) / (1 - HOLD));
  };
town.scrollFor = (v) => {
  const i = Math.min(secs.length - 1, Math.floor(v + 1e-4)),
    f = v - i;
  return tops[i] + (tops[i + 1] - tops[i]) * (f < 1e-3 ? 0.16 * (i > 0) : HOLD + f * (1 - HOLD));
};
const pan = (town.pan = { x: 0, z: 0, k: 0, vx: 0, vz: 0, held: false });
function shoot(dt) {
  const i = clamp(Math.floor(u), 0, views.length - 1),
    a = views[i],
    b = views[Math.min(i + 1, views.length - 1)],
    f = u - i,
    t = f * f * f * (f * (f * 6 - 15) + 10),
    far = Math.hypot(b.C.x - a.C.x, b.C.z - a.C.z),
    dip =
      clamp(Math.log(Math.max(1, (far * Math.sqrt(a.S * b.S)) / (W * 1.05))), 0, 1.15) *
      Math.pow(Math.sin(Math.PI * t), 1.2);
  const S = (town.S = Math.exp(mix(Math.log(a.S), Math.log(b.S), t) - dip + pan.k)),
    yaw = mix(a.yaw, b.yaw, t),
    pitch = clamp(mix(a.pitch, b.pitch, t) + dip * 9 - pan.k * 6, 28, 66),
    B = (town.B = basis(yaw, pitch)),
    C = town.C.copy(a.C).lerp(b.C, t);
  let over = 0;
  if (a.over && f === 0 && pin == null) {
    const p = where();
    over = clamp((p - Math.floor(p)) / HOLD);
    C.addScaledVector(B.up, (-(over - 0.5) * a.over) / S);
  }
  if (!pan.held) {
    pan.x += pan.vx * dt;
    pan.z += pan.vz * dt;
    pan.vx *= Math.exp(-dt * 4);
    pan.vz *= Math.exp(-dt * 4);
  }
  const [x0, x1, z0, z1] = [L.x[1][0], L.x[3][1], L.z[1][1], L.z[6][0] + 20];
  C.x += pan.x;
  C.z += pan.z;
  const cx = clamp(C.x, x0, x1),
    cz = clamp(C.z, z0, z1);
  pan.x += cx - C.x;
  pan.z += cz - C.z;
  C.x = cx;
  C.z = cz;
  const d = H / 2 / Math.tan((FOV * D2) / 2) / S;
  town.d = d;
  const sway = still ? 0 : i === 0 ? 1 - Math.min(1, t * 1.2) : Math.sin(Math.PI * t);
  cam.position.copy(C).addScaledVector(B.back, d);
  cam.position
    .addScaledVector(B.right, sway * d * 0.003 * Math.sin(town.t * 0.31))
    .addScaledVector(B.up, sway * d * 0.002 * Math.sin(town.t * 0.43));
  if (town.shake > 0.01) {
    cam.position
      .addScaledVector(B.right, d * 0.004 * town.shake * Math.sin(town.t * 57))
      .addScaledVector(B.up, d * 0.004 * town.shake * Math.sin(town.t * 63 + 1));
    town.shake *= Math.exp(-dt * 3.4);
  }
  cam.up.set(0, 1, 0);
  cam.lookAt(C);
  cam.near = Math.max(1, d * 0.45);
  cam.far = d * 1.9 + 60;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  town.yaw = yaw;
  town.pitch = pitch;
  look.lens.focus = d;
  look.lens.blur = mix(a.blur, b.blur, t);
  look.U.uDead.value = mix(a.dead, b.dead, t);
  const sp = Math.sin(pitch * D2),
    gw = W / S,
    gd = H / S / sp,
    rad = Math.min(130, Math.hypot(gw, gd) * 0.5 + 9),
    s = sun.shadow.camera,
    gy = Math.max(0, C.y) / sp,
    gx = C.x - B.back.x * gy,
    gz = C.z - B.back.z * gy,
    tex = (rad * 2) / sun.shadow.mapSize.x;
  town.eye = { x: gx, z: gz, w: gw * 0.5 + 5, d: gd * 0.5 + 9, c: Math.cos(yaw * D2), s: Math.sin(yaw * D2) };
  aim.position.set(gx, 0, gz);
  sun.position.copy(dir).multiplyScalar(190).add(aim.position);
  if (Math.abs(s.right - rad) > 0.01) {
    Object.assign(s, { left: -rad, right: rad, top: rad, bottom: -rad, near: 20, far: 380 });
    s.updateProjectionMatrix();
  }
  sun.shadow.normalBias = tex * 1.3;
}
town.sees = (x, z, r = 0) => {
  const e = town.eye;
  if (!e) return true;
  const dx = x - e.x,
    dz = z - e.z;
  return Math.abs(dx * e.c - dz * e.s) < e.w + r && Math.abs(dx * e.s + dz * e.c) < e.d + r;
};
// the words are painted on boards that stand in the town, so they move with it
const p0 = V(),
  p1 = V(),
  p2 = V(),
  scr = (v, o) => {
    o.copy(v).project(cam);
    o.x = (o.x * 0.5 + 0.5) * W;
    o.y = (0.5 - o.y * 0.5) * H;
    return o;
  };
function pin2() {
  for (const b of boards) {
    if (!b.P) continue;
    const y = b.yaw * D2;
    scr(p0.copy(b.P), p0);
    const rx = (Math.cos(y) * b.bw) / 2,
      rz = (-Math.sin(y) * b.bw) / 2;
    scr(p1.set(b.P.x + rx, b.P.y, b.P.z + rz), p1);
    scr(p2.set(b.P.x, b.P.y - b.bh / 2, b.P.z), p2);
    const ax = ((p1.x - p0.x) / b.w) * 2,
      ay = ((p1.y - p0.y) / b.w) * 2,
      cx = ((p2.x - p0.x) / b.h) * 2,
      cy = ((p2.y - p0.y) / b.h) * 2,
      big = Math.hypot(ax, ay),
      on = p0.x > -b.w && p0.x < W + b.w && p0.y > -b.h && p0.y < H + b.h && big > 0.05;
    const now = !on ? 0 : big < 0.7 ? 1 : 2;
    if (now !== b.on) {
      b.on = now;
      b.g.style.visibility = now === 1 ? 'visible' : 'hidden';
      b.el.classList.toggle('gone', now !== 2);
      if (now !== 2) b.el.style.transform = 'translate(0,84px)';
    }
    if (!on) continue;
    const flush =
        still ||
        (Math.abs(u - Math.round(u)) < 0.001 &&
          !pan.k &&
          Math.abs(ax - 1) < 0.03 &&
          Math.abs(ay) < 0.035 &&
          Math.abs(cx) < 0.035 &&
          Math.abs(cy - 1) < 0.035),
      r = (v) => v.toFixed(4);
    (now === 1 ? b.g : b.el).style.transform =
      flush && Math.abs(big - 1) < 0.03
        ? `translate(${Math.round(p0.x - b.w / 2)}px,${Math.round(p0.y - b.h / 2)}px)`
        : `matrix(${r(ax)},${r(ay)},${r(cx)},${r(cy)},${(p0.x - b.w / 2).toFixed(2)},${(p0.y - b.h / 2).toFixed(2)})`;
  }
}

/* ---- hands on the map ---- */
const ray = new T.Raycaster(),
  ndc = new T.Vector2(),
  flat = new T.Plane(V(0, 1, 0), 0);
town.ray = (x, y) => {
  ndc.set((x / W) * 2 - 1, 1 - (y / H) * 2);
  ray.setFromCamera(ndc, cam);
  return ray.ray;
};
town.ground = (r, y = 0) => {
  flat.constant = -y;
  return r.intersectPlane(flat, V());
};
const zoom = (town.zoom = (f, x = W / 2, y = H / 2) => {
  const was = pan.k,
    lim = [Math.log(0.62), Math.log(4.5)],
    base = town.S / Math.exp(pan.k),
    max = Math.log(46 / base),
    k = clamp(
      pan.k + Math.log(f),
      Math.max(lim[0], Math.log((narrow ? 3 : 6.4) / base)),
      Math.min(lim[1], Math.max(0.2, max)),
    );
  if (Math.abs(k - was) < 1e-4) return;
  const a = town.ground(town.ray(x, y));
  pan.k = k;
  shoot(0);
  const b = town.ground(town.ray(x, y));
  if (a && b) {
    pan.x += a.x - b.x;
    pan.z += a.z - b.z;
  }
  wake();
});
const fingers = new Map();
let moved = 0,
  gap = 0;
const target = (e) => !e.target.closest?.('a, button, input, .board, .desk, .top');
addEventListener('pointerdown', (e) => {
  if (!target(e) || e.button) return;
  fingers.set(e.pointerId, [e.clientX, e.clientY]);
  moved = 0;
  pan.vx = pan.vz = 0;
  pan.held = true;
  gap = 0;
  if (e.pointerType === 'mouse') root.classList.add('grab');
});
addEventListener(
  'pointermove',
  (e) => {
    town.mouse = [e.clientX, e.clientY];
    const f = fingers.get(e.pointerId);
    if (!f) return;
    const dx = e.clientX - f[0],
      dy = e.clientY - f[1];
    f[0] = e.clientX;
    f[1] = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    if (fingers.size === 2) {
      const [a, b] = [...fingers.values()],
        g = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (gap) zoom(g / gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      gap = g;
    }
    if (moved > 6) {
      const k = fingers.size,
        sp = Math.sin(town.pitch * D2),
        a = town.yaw * D2,
        r = -dx / town.S / k,
        d = -dy / town.S / sp / k,
        x = Math.cos(a) * r + Math.sin(a) * d,
        z = -Math.sin(a) * r + Math.cos(a) * d;
      pan.x += x;
      pan.z += z;
      const n = performance.now(),
        dt = clamp((n - (pan.at || 0)) / 1000, 0.004, 0.1);
      pan.at = n;
      pan.vx = mix(pan.vx, x / dt, 0.4);
      pan.vz = mix(pan.vz, z / dt, 0.4);
      if (still) pan.vx = pan.vz = 0;
      wake();
    }
  },
  { passive: true },
);
const up = (e) => {
  const had = fingers.delete(e.pointerId);
  if (fingers.size) {
    gap = 0;
    return;
  }
  pan.held = false;
  root.classList.remove('grab');
  if (performance.now() - (pan.at || 0) > 90) pan.vx = pan.vz = 0;
  if (had && moved < 9 && e.type === 'pointerup') tap(e.clientX, e.clientY);
};
addEventListener('pointerup', up);
addEventListener('pointercancel', up);
addEventListener(
  'wheel',
  (e) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    zoom(Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY);
  },
  { passive: false },
);
town.house = (r) => {
  // which building is under the finger
  let best = null,
    bt = 1e9;
  const o = r.origin,
    d = r.direction;
  for (const b of town.homes) {
    if (!b.id) continue;
    const top = (b.h + 0.9 - o.y) / d.y,
      bot = (0 - o.y) / d.y;
    if (top > bt) continue;
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const t = mix(top, bot, i / n),
        x = o.x + d.x * t,
        z = o.z + d.z * t;
      if (t < bt && inside(b.outer, x, z) && !b.holes.some((h) => inside(h, x, z))) {
        best = b;
        bt = t;
        break;
      }
    }
  }
  return best && { b: best, t: bt };
};
function tap(x, y) {
  const r = town.ray(x, y);
  for (const f of town.taps) if (f(r, x, y) === true) break;
  wake();
  if (still) later();
}
town.tap = tap;

/* ---- every frame ---- */
let queued = 0,
  last = 0,
  ready = false,
  slow = 0;
const place = () => {
  const v = pin ?? along(where());
  return reduced && pin == null ? Math.round(v) : v;
};
function tick(dt, blind) {
  const to = place(),
    was = u;
  u = seen < -1 || still ? to : u + (to - u) * Math.min(1, dt * 8);
  if (Math.abs(to - u) < 4e-4) u = to;
  if (Math.abs(to - u) > 1.7) u = to;
  const go = Math.abs(u - was);
  if (go > 0 && !pan.held) {
    const e = Math.exp(-go * 9);
    pan.x *= e;
    pan.z *= e;
    pan.k *= e;
    if (Math.abs(pan.k) < 0.003 && go) pan.k = 0;
    if (Math.hypot(pan.x, pan.z) < 0.02) pan.x = pan.z = 0;
  }
  seen = town.u = u;
  town.t += dt;
  root.classList.toggle('away', u > 0.12);
  look.time = U.uTime.value = town.wind.value = town.t;
  light();
  shoot(dt);
  for (const f of town.tasks) f(dt, town.t);
  if (town.moved) {
    town.moved = false;
    liftT.needsUpdate = true;
  }
  if (blind) return;
  pin2();
  scene.updateMatrixWorld();
  look.render(scene, cam);
}
const run = (town.run = (n) => {
  for (let i = 0; i < n; i++) tick(0.05, true);
  tick(0.016);
});
const later = () => {
    if (!queued)
      queued = requestAnimationFrame(() => {
        queued = 0;
        if (ready) run(8);
      });
  },
  wake = () => {
    if (still) later();
  };
town.wake = wake;
function fit() {
  W = innerWidth;
  H = innerHeight;
  if (!W || !H) return;
  town.W = W;
  town.H = H;
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  look.size(W, H, Math.min(devicePixelRatio, small ? 2 : 1.75));
  cam.aspect = W / H;
  if (ready) survey();
}
function adapt(raw) {
  if (still || pinned || document.hidden || raw > 1.5) return;
  raw = Math.min(raw, 0.5);
  slow = raw > 1 / 38 ? slow + raw : Math.max(0, slow - raw * 0.5);
  if (slow > 1.3 && look.scale > 0.42) {
    slow = -1;
    look.scale = Math.max(0.42, look.scale * 0.8);
    if (look.scale < 0.7) look.samples = Math.min(look.samples, 2);
    fit();
  }
}
const frame = (now) => {
  const raw = Math.max(0, now - last) / 1000;
  last = now;
  if (!document.hidden) {
    tick(clamp(raw, 0.001, 0.05));
    adapt(raw);
  }
  requestAnimationFrame(frame);
};

/* ---- making it ---- */
const now = new Date(),
  clock = q.has('hour')
    ? +q.get('hour')
    : pinned || q.has('still')
      ? 17.1
      : now.getHours() + now.getMinutes() / 60;
town.hour = clock;
town.wet = 0;
town.shake = 0;
for (const el of document.querySelectorAll('.board')) {
  // far away, a picture of the board takes its place; the real one keeps its size and stays in reach of the keyboard
  const g = el.cloneNode(true);
  g.classList.add('far');
  g.inert = true;
  g.setAttribute('aria-hidden', 'true');
  for (const n of [g, ...g.querySelectorAll('*')])
    for (const a of ['id', 'href', 'data-do', 'aria-labelledby', 'alt']) n.removeAttribute(a);
  for (const n of g.querySelectorAll('button, h1, h2, h3, a')) {
    const o = document.createElement('span');
    o.className = 'was-' + n.localName;
    o.innerHTML = n.innerHTML;
    n.replaceWith(o);
  }
  el.after(g);
  boards.push({ el, g, id: el.closest('.stop').dataset.stop, on: null });
}
town.boards = boards;
function* make() {
  const s = skin();
  town.skin = s;
  U.uSigns.value = signs();
  yield;
  yield* build(town);
  yield* places(town);
  U.uSpan.value = Math.max(...L.end.map(Math.abs));
  U.uLamps.value = lampMap(town.lamps, U.uSpan.value);
  for (const h of town.heaps.values())
    if (h.size) {
      const m = h.mesh(s.mat, s.depth);
      scene.add(m);
    }
  yield;
  makeTrees(town, town.wind, town.bark, small);
  yield;
  yield* streets(town);
  rooms(town);
  fun(town);
}
const work = make(),
  open = () => {
    root.classList.add('lit');
    W = 0;
    fit();
    ready = true;
    survey();
    town.opened?.();
  };
const step = () => {
  const end = performance.now() + (pinned || still ? 1e5 : 26);
  let r;
  do {
    r = work.next();
  } while (!r.done && performance.now() < end);
  if (!r.done) return requestAnimationFrame(step);
  open();
  if (pinned) {
    run(+(q.get('warm') || 40));
    console.info('tris', look.tris, 'calls', look.calls, 'made in', Math.round(performance.now()));
    document.title += ' ready';
  } else if (still) {
    run(40);
  } else {
    last = performance.now();
    requestAnimationFrame(frame);
  }
};
window.photograph = (v, warm = 20) => {
  pin = u = v;
  seen = -9;
  pan.x = pan.z = pan.k = 0;
  survey();
  run(warm);
  return [look.tris, look.calls];
};
addEventListener('resize', () => {
  const y = scrollY;
  fit();
  if (ready && still) later();
  else if (ready) tick(0.001);
});
if (still) addEventListener('scroll', later, { passive: true });
document.addEventListener('visibilitychange', () => (last = performance.now()));
document.fonts?.ready.then(() => ready && survey());
// a link inside a board that is somewhere else on the map brings the map to it
town.taps.unshift((r, x, y) => {
  for (const b of boards)
    if (b.on === 1) {
      const q = b.g.getBoundingClientRect();
      if (x > q.left && x < q.right && y > q.top && y < q.bottom) {
        scrollTo({ top: town.scrollFor(town.stops.indexOf(b.id)), behavior: still ? 'instant' : 'smooth' });
        return true;
      }
    }
});
addEventListener('focusin', (e) => {
  const s = e.target.closest?.('.board')?.closest('.stop');
  if (s && ready && Math.abs(u - secs.indexOf(s)) > 0.02)
    scrollTo({ top: town.scrollFor(secs.indexOf(s)), behavior: still ? 'instant' : 'smooth' });
});
fit();
step();
