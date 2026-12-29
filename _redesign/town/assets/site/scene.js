/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A town on a table, photographed with a tilted lens. The page is the map: scrolling flies between districts, a tap lifts a roof.
import { whileVisible } from './visible.js';
import * as T from './kit/three.min.js';
import { bookmark, readingApp } from './reader.js';
import { Look } from './kit/look.js';
import { clamp, mix, rng } from './kit/shape.js';
import { V } from './kit/geo.js';
import { skin, U, lampMap, inside } from './town/make.js';
import { layout, signs, ROAD, F } from './town/plan.js';
import { at, sunAt } from './town/hours.js';
import { look as spare } from './town/spare.js';
import { homes } from './town/homes.js';
import { ground } from './town/ground.js';
import { name } from './town/name.js';
import { blocks } from './town/blocks.js';
import { makeTrees } from './town/trees.js';
import { boards as hang } from './town/boards.js';
import { stand } from './town/stand.js';
import { studio } from './town/studio.js';
import { others } from './town/places.js';
import { sights } from './town/sights.js';
import { traffic } from './town/traffic.js';
import { people } from './town/people.js';
import { cattle } from './town/cows.js';
import { cricket } from './town/cricket.js';
import { sky } from './town/sky.js';
import { rooms } from './town/rooms.js';
import { hear } from './town/sound.js';
import { letters } from './town/letters.js';
import { crew } from './town/crew.js';
import { odd } from './town/odd.js';
import { bang } from './town/bang.js';
import { touch } from './town/touch.js';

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
canvas.addEventListener('webglcontextlost', () => root.classList.remove('js', 'lit'));
const lightDevice = document.documentElement.hasAttribute('data-low-power');
const software = lightDevice || (soft && !q.has('still') && !q.has('fine'));
if (software && !pinned) {
  if (still) look.pixels = 560000;
  else look.scale = 0.42;
}
look.samples = software ? 0 : small ? 2 : 4;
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
sun.shadow.mapSize.setScalar(software && !pinned ? 1024 : small ? 1536 : 2560);
sun.shadow.bias = -0.0005;
sun.target = aim;
scene.add(sun, aim);
const lifts = (town.lifts = new Float32Array(256 * 4)),
  liftT = (U.uLift.value = new T.DataTexture(lifts, 256, 1, T.RGBAFormat, T.FloatType));
liftT.needsUpdate = true;

/* ---- the hour ---- */
const dir = V();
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
    S.uSun.value.copy(sunAt(bucket % 100, dir));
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
  sunAt(h, dir);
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
  const menu = document.querySelector('.top').getBoundingClientRect();
  const desk = document.querySelector('.desk').getBoundingClientRect();
  const docked = desk.top < menu.bottom;
  const top = (docked ? Math.max(menu.bottom, desk.bottom) : menu.bottom) + 10;
  const bottom = docked ? innerHeight - 12 : desk.top - 10;
  views = secs.map((s) => {
    const id = s.dataset.stop,
      v = town.spotsAt?.[id];
    if (!v) {
      // Leave the lower-left G clear of the street notice.
      const wide = narrow
          ? L.name + 12
          : Math.max(L.name + 29, ((L.H * 2 + 34) * (innerHeight < 600 ? 1.31 : 1.1) * W) / innerHeight),
        S = W / wide;
      const yaw = narrow ? -9 : -19,
        pitch = narrow ? 58 : 54,
        B = basis(yaw, pitch),
        C = V(0, 3, (L.A0 + L.B1) / 2 + 1);
      C.addScaledVector(B.right, narrow ? -3.8 : -4);
      C.addScaledVector(
        B.up,
        ((innerHeight - H) / 2 - innerHeight * (narrow || innerHeight < 600 ? 0.07 : 0.04)) / S,
      );
      return { C, S, yaw, pitch, dead: 0.055, blur: 7 };
    }
    const b = boards.find((b) => b.id === id),
      w = b.el.offsetWidth,
      h = b.el.offsetHeight,
      // Stand the sign close to the roof on a sideways phone so the
      // wheel can be seen from the far end of the app bill.
      low = id === 'studio' && docked,
      base = v.at[1] - (low ? 3.9 : 0),
      S = narrow
        ? low
          ? clamp((W - w) * 0.112, 36, 50)
          : v.phone || 21
        : low
          ? clamp((W - w) * 0.089, 16, 25)
          : (v.scale || 27) * clamp(W / 1280, 0.8, 1.15),
      pitch = v.pitch || 34,
      yaw = v.yaw || 0,
      bw = w / S,
      bh = h / S / Math.cos(pitch * D2),
      P = V(v.at[0], base + bh / 2, v.at[2]),
      B = basis(yaw, pitch);
    Object.assign(b, { w, h, bw, bh, P, yaw, S, pitch, base, roof: docked ? top : 0 });
    town.fits?.[id]?.(bw, bh, b);
    if (id === 'studio') town.word.mount(low);
    // When a board is taller than the space between the two signs,
    // let the reader travel down it before moving to the next district.
    const spare = H - h,
      over = Math.max(0, top + h - bottom),
      // Allow the camera to look to either side only as far as
      // the boards fit. A sideways phone can have a very broad sign.
      edge = Math.max(0, (W - w) / 2 - 18),
      ox = narrow && !low ? 0 : clamp((v.shift || 0) * W, -edge, edge),
      rise = narrow ? -spare * 0.28 : (v.rise ?? -0.06) * H,
      oy = over ? (top + bottom - H) / 2 : clamp(rise, top - spare / 2, bottom - H + spare / 2),
      C = P.clone()
        .addScaledVector(B.right, -ox / S)
        .addScaledVector(B.up, oy / S);
    s.style.minHeight = over ? Math.ceil(Math.max((over + H * 0.6) / HOLD, innerHeight + over)) + 'px' : '';
    return { C, S, yaw, pitch, dead: 0.075, blur: 2, over, top, bottom };
  });
  tops = secs.map((s) => s.getBoundingClientRect().top + scrollY);
  tops.push(root.scrollHeight - innerHeight + 1);
}
const where = () => {
  const y = scrollY;
  let i = 0;
  while (i < secs.length - 1 && y >= tops[i + 1]) i++;
  return i + clamp((y - tops[i]) / Math.max(1, tops[i + 1] - tops[i]));
};
// each stop is held for a while, then the camera flies on
const HOLD = 0.64,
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
// Lift a long board just enough to keep the chosen link on the sign.
function readAt(i, control) {
  const { over } = views[i];
  const board = control?.closest('.board');
  if (!board || !over) return town.scrollFor(i);
  let y = control.offsetHeight;
  for (let el = control; el && el !== board; el = el.offsetParent) y += el.offsetTop;
  const part = clamp((y + 12 - board.offsetHeight + over) / over);
  return tops[i] + (tops[i + 1] - tops[i]) * (0.08 + part * (HOLD - 0.16));
}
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
  const S = (town.S = Math.exp(mix(Math.log(a.S), Math.log(b.S), t) - dip)),
    yaw = mix(a.yaw, b.yaw, t),
    pitch = clamp(mix(a.pitch, b.pitch, t) + dip * 9, 28, 66),
    B = (town.B = basis(yaw, pitch)),
    C = town.C.copy(a.C).lerp(b.C, t);
  if ((a.over || b.over) && pin == null) {
    const down = clamp((where() - i - 0.08) / (HOLD - 0.16));
    const lift = mix((0.5 - down) * (a.over || 0), 0.5 * (b.over || 0), t);
    C.addScaledVector(B.up, lift / S);
  }
  C.x = clamp(C.x, L.x[1][0], L.x[3][1]);
  C.z = clamp(C.z, L.z[1][1], L.z[6][0] + 20);
  if (Math.abs(u - 2) < 0.32) town.word.hoist(C, B.up);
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
    if (now === 2) {
      // The sign slides behind the street directions instead of printing
      // a fragment of an earlier line over the blue enamel.
      const cut = b.roof && Math.abs(cy) > 0.72 ? Math.max(0, Math.round((b.roof - p0.y) / cy + b.h / 2)) : 0;
      if (b.cut !== cut) {
        b.cut = cut;
        b.el.style.clipPath = cut ? 'inset(' + cut + 'px -24px -24px)' : '';
      }
    }
    const flush =
        still ||
        (Math.abs(u - Math.round(u)) < 0.001 &&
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
addEventListener('click', (event) => {
  if (!ready || event.target.closest?.('a, button, .board, .desk, .top')) return;
  tap(event.clientX, event.clientY);
});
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
function tick(dt, blind, elapsed = dt) {
  const to = place();
  u = seen < -1 || still ? to : u + (to - u) * Math.min(1, elapsed * 10);
  if (Math.abs(to - u) < 4e-4 || Math.abs(to - u) > 1.7) u = to;
  seen = town.u = u;
  town.t += dt;
  root.classList.toggle('away', u > 0.12);
  look.time = U.uTime.value = town.wind.value = town.t;
  light();
  shoot(dt);
  spare(cam, sun, town.S * sharp());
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
let advance = false;
const later = (action = true) => {
    advance ||= action;
    if (!queued)
      queued = requestAnimationFrame(() => {
        queued = 0;
        const act = advance;
        advance = false;
        if (ready) {
          if (act) run(8);
          else tick(0.016);
        }
      });
  },
  wake = () => {
    if (still) later();
  };
town.wake = wake;
const sharp = () => Math.min(devicePixelRatio, small ? 2 : 1.75);
function fit() {
  W = innerWidth;
  // Keep the render targets at the large viewport height while the browser bars move.
  H = canvas.clientHeight || innerHeight;
  if (!W || !H) return;
  town.W = W;
  town.H = H;
  look.size(W, H, sharp());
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
    adapt(raw); // before the picture: a new size empties the canvas
    tick(clamp(raw, 0.001, 0.05), false, raw);
  }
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
  g.dataset.far = '';
  for (const n of [g, ...g.querySelectorAll('*')])
    for (const a of ['id', 'href', 'data-do', 'aria-labelledby']) n.removeAttribute(a);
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
  // what one of them makes and the next one needs goes round in a bag
  const land = {};
  homes(town, land);
  yield* ground(town, land);
  yield* name(town, land);
  yield* blocks(town, land);
  const site = {};
  hang(town, site);
  yield* stand(town, site);
  yield* studio(town, site);
  yield* others(town, site);
  yield* sights(town, site);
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
  const life = {};
  yield* traffic(town, life);
  yield* people(town, life);
  cattle(town, life);
  yield* cricket(town, life);
  yield* sky(town, life);
  rooms(town);
  for (const f of [hear, odd, letters, crew, bang, touch]) f(town);
}
const work = make(),
  open = () => {
    const restore = bookmark();
    root.classList.add('lit');
    root.classList.toggle('still', still);
    W = 0;
    fit();
    ready = true;
    survey();
    restore((i, _stop, control) => scrollTo({ top: readAt(i, control), behavior: 'instant' }));
    town.opened?.();
  };
async function build() {
  for (;;) {
    const end = performance.now() + 20;
    let part;
    do {
      part = work.next();
    } while (!part.done && performance.now() < end);
    if (part.done) break;
    await new Promise(requestAnimationFrame);
  }
  light();
  await Promise.all([document.fonts.ready, look.warm(scene, cam)]);
  open();
  if (pinned) {
    run(+(q.get('warm') || 40));
    document.title += ' ready';
  } else if (still) {
    run(40);
  } else {
    tick(0.001);
    last = performance.now();
    whileVisible(frame, {
      resume(time) {
        last = time;
      },
    });
  }
}
window.photograph = (v, warm = 20) => {
  pin = u = v;
  seen = -9;
  survey();
  run(warm);
  return [look.tris, look.calls];
};
addEventListener('resize', () => {
  const i = Math.round(u);
  const turn = ready && pin == null && i > 0 && Math.abs(W - innerWidth) > 32;
  const part = turn ? clamp(where() - i, 0, HOLD) : 0;
  fit();
  if (turn) {
    const target = readingApp(false) ?? document.activeElement;
    const top = secs[i]?.contains(target) ? readAt(i, target) : tops[i] + part * (tops[i + 1] - tops[i]);
    scrollTo({ top, behavior: 'instant' });
  }
  if (ready && still) later(false);
  else if (ready) tick(0.001);
});
if (still)
  addEventListener(
    'scroll',
    () => {
      if (!ready || pin != null) return;
      const v = place();
      if (v !== u || views[Math.floor(v)]?.over) later(false);
    },
    { passive: true },
  );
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
  if (!s || !ready || pin != null || !root.classList.contains('lit')) return;
  const i = secs.indexOf(s);
  const { top, bottom } = views[i];
  const r = e.target.getBoundingClientRect();
  if (Math.abs(u - i) < 0.02 && r.top >= top - 4 && r.bottom <= bottom + 4) return;
  if (e.target.matches(':focus-visible')) seen = -9;
  scrollTo({ top: readAt(i, e.target), behavior: 'instant' });
});
fit();
await build();
