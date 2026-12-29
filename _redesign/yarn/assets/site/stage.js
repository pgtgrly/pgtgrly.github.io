/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What all of it stands on: the picture and its camera, the size of things, the colours of the wool, the hills and the table.
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { smooth, rng } from './kit/shape.js';
import { V, mesh } from './kit/geo.js';
import { Look } from './kit/look.js';
import { wood } from './make.js';
import { sounds } from './sound.js';

export const root = document.documentElement,
  cv = document.querySelector('.wool'),
  band = cv.dataset.wool === 'band',
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still'),
  pinned = q.has('u'),
  phone = Math.min(innerWidth, innerHeight) < 560,
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)];
export const look = new Look(cv, { still }),
  scene = new T.Scene(),
  FOV = 24,
  cam = new T.PerspectiveCamera(FOV, 1, 0.5, 260),
  rest = new T.PerspectiveCamera(FOV, 1, 0.5, 260),
  gl = look.r.getContext(),
  card = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
// A still view still needs to be re-rendered on a tap or a turn.
// Spend the available pixels on legible colour, not four MSAA samples.
state.light = root.hasAttribute('data-low-power') || (soft && !pinned);
if (state.light) {
  look.pixels = still ? 490000 : 370000;
  if (!still && soft) look.scale = 0.55;
}
look.samples = state.light ? 0 : phone ? 2 : 4;
cv.addEventListener('webglcontextlost', () => root.classList.remove('lit', 'drawn'));
export const snd = sounds(),
  r = rng(4),
  parts = $$('.part'),
  plots = parts.map((p) => $('.plot', p)),
  LAST = band ? 0 : parts.length - 1,
  tall = !band && innerWidth < innerHeight * 0.95,
  Z = band ? 0.8 : tall ? 0.52 : 1; // Z: how big loose things are
export const LEAN = band ? [40] : [28, 32, 38, tall ? 40 : 47, 26, 47].map((a) => a),
  GROUND = ['#1f7280', '#dc9c2a', '#86c3dc', '#96305c', '#6f7fbe', '#4f8240'],
  TRIM = ['#f3e4c4', '#d8321f', '#f7f0df', '#f6b52c', '#f3e4c4'],
  SEW = ['#f7ecd2', '#23407c', '#1b2f66', '#ffd9a0', '#fff3da', '#fff3da'];
state.pin = pinned ? +q.get('u') : null;
export const w = { T, look, scene, cam, t: 0, snd };
export const lin = (c) => new T.Color(c),
  UP = V(0, 1, 0),
  A = V(),
  B = V(),
  X = V(),
  mouse = { x: 0, y: 0, px: 0, py: 0, on: false, at: V(0, 0, 0), sx: 0, sy: 0 };

/* the dye: one long yarn whose colour drifts */
export const DYES = [
    ['#d8321f', '#e8543a', '#ea6f86', '#e0457b', '#f08a24', '#f6b52c', '#f3d9a4', '#ee7b53', '#d8321f'],
    ['#f6b52c', '#f3d9a4', '#ee7b9a', '#c93a78', '#e8543a', '#f08a24', '#f6b52c'],
    ['#f3ead6', '#f6c3cf', '#e0457b', '#d8321f', '#f6b52c', '#f3ead6'],
    ['#f08a24', '#d8321f', '#f3ead6', '#d8321f', '#f3ead6', '#f6b52c', '#f08a24'],
    ['#b8d86a', '#f6e27a', '#f6b52c', '#ee7b53', '#ea6f86', '#f3d9e8', '#b8d86a'],
  ].map((a) => a.map(lin)),
  _d = new T.Color();

export const dyeAt = (k, f, s = 0) => {
    const D = DYES[k];
    f = ((f % 1) + 1) % 1;
    if (s) f = (Math.floor(f * s) * 0.37) % 1;
    f *= D.length - 1;
    const i = Math.min(D.length - 2, Math.floor(f));
    return _d.copy(D[i]).lerp(D[i + 1], s ? 0 : smooth(0.1, 0.9, f - i));
  },
  dye = (f) => dyeAt(0, f);

/* light: a low window behind and to the left, with its bars */
export const dir = V(-0.6, 0.62, -0.6).normalize(),
  sun = new T.DirectionalLight('#ffdeb0', 8.6),
  aim = new T.Object3D(),
  bars = new T.Group();
scene.add(sun, aim, bars);
sun.target = aim;
sun.castShadow = true;
const SM = state.light ? 768 : phone ? 1024 : 2048;
sun.shadow.mapSize.set(SM, SM);
sun.shadow.bias = -0.0006;
sun.shadow.radius = 2.4;
sun.shadow.normalBias = 0.03;
{
  look.sky();
  const s = look.skyU;
  s.uSun.value.copy(dir);
  s.uZen.value.set(0.62, 0.5, 0.42);
  s.uHor.value.set(1.15, 0.86, 0.62);
  s.uLow.value.set(0.3, 0.16, 0.13);
  s.uDisc.value.set(6, 5, 3);
  s.uGlow.value.set(1.6, 1.0, 0.5);
  s.uCloud.value.set(0, 1, 0, 0);
  scene.environment = look.envFor('room');
  scene.environmentIntensity = 0.85;
  const m = new T.MeshBasicMaterial({ color: '#000' });
  for (const [x, y, a, b] of [
    [-17, 0, 2.2, 90],
    [15, 0, 1.0, 90],
    [0, 17, 90, 1.0],
    [46, 0, 2.4, 90],
    [-48, 0, 1, 90],
    [0, -22, 90, 1.0],
    [0, 58, 90, 2.4],
  ]) {
    const o = mesh(new T.BoxGeometry(a, b, 0.3), m, { receive: false });
    o.position.set(x, y, 0);
    bars.add(o);
  }
}
export const fill = new T.DirectionalLight('#ffe9d6', 0.8);
fill.position.set(12, 26, 40);
scene.add(fill);
look.U.uSunD.value.copy(dir);
look.U.uSunC.value.set(1, 0.82, 0.58);
Object.assign(look.lens, {
  exposure: 0.92,
  ao: [1.2, 1.1, 200],
  grain: 0.022,
  vignette: 0.9,
  sat: 1.08,
  glow: 0.7,
  high: [1.03, 1, 0.95],
  low: [0.96, 0.98, 1.05],
});

/* where things are: the ground, and the way from the page to it */
export const hillAt = (x, z) => {
  if (band || !state.stride) return 0;
  const c = LAST * state.stride - (tall ? 6 : 7),
    k = tall ? 0.62 : 1,
    d = Math.hypot((x - (tall ? 1.5 : 9)) / ((tall ? 19 : 17.5) * k), (z - c + 3) / (12.5 * k));
  return d < 1 ? (tall ? 3.0 : 5.4) * (1 - smooth(0, 1, d)) : 0;
};
export const stand = (c, z, lean, ox = 0, oy = 0) => {
  const p = (lean * Math.PI) / 180;
  c.position.set(ox, state.D * Math.cos(p) + oy, z + state.D * Math.sin(p));
  c.up.set(0, 1, 0);
  c.lookAt(ox * 0.3, 0, z);
  c.updateMatrixWorld();
  return c;
};
export const ray = new T.Raycaster(),
  nd = new T.Vector2(),
  flat = new T.Plane(V(0, 1, 0), 0),
  under = (c, x, y, h = 0, out = V()) => {
    nd.set((x / state.W) * 2 - 1, 1 - (y / state.H) * 2);
    ray.setFromCamera(nd, c);
    flat.constant = -h;
    return ray.ray.intersectPlane(flat, out) || out.set(0, h, c.position.z - 90);
  },
  pxAt = (c, p) =>
    state.H / 2 / Math.tan((FOV * Math.PI) / 360) / -A.copy(p).applyMatrix4(c.matrixWorldInverse).z,
  toScreen = (p, o) => {
    X.copy(p).project(cam);
    o.x = (X.x * 0.5 + 0.5) * state.W;
    o.y = (0.5 - X.y * 0.5) * state.H;
    return o;
  };
export const m3 = (e, q, w0, h0) => {
  // the one flat map that takes a w0 by h0 rectangle to these four corners
  const [a, b, c, d] = q.map((p) => {
      X.copy(p).project(cam);
      return [(X.x * 0.5 + 0.5) * state.W, (0.5 - X.y * 0.5) * state.H];
    }),
    dx1 = b[0] - c[0],
    dx2 = d[0] - c[0],
    sx1 = a[0] - b[0] + c[0] - d[0],
    dy1 = b[1] - c[1],
    dy2 = d[1] - c[1],
    sy1 = a[1] - b[1] + c[1] - d[1],
    den = dx1 * dy2 - dx2 * dy1 || 1e-9,
    g = (sx1 * dy2 - dx2 * sy1) / den,
    h = (dx1 * sy1 - sx1 * dy1) / den;
  return `matrix3d(${[(b[0] - a[0] + g * b[0]) / w0, (b[1] - a[1] + g * b[1]) / w0, 0, g / w0, (d[0] - a[0] + h * d[0]) / h0, (d[1] - a[1] + h * d[1]) / h0, 0, h / h0, 0, 0, 1, 0, a[0], a[1], 0, 1].map((v) => v.toFixed(7)).join()})`;
};

export const G = {},
  N = { value: 1e9 },
  floor = new T.Group();
export let ground = {};
export const table = () => {
  const n = 9;
  for (let i = 0; i < n; i++) {
    const m = wood(['#b98a62', '#c79a70', '#ad7f58'][i % 3], 0.25);
    m.map = m.map.clone();
    m.map.wrapS = m.map.wrapT = T.RepeatWrapping;
    m.map.repeat.set(1, 1);
    m.map.offset.set(i * 0.37, i * 0.21);
    const o = mesh(new T.PlaneGeometry(11.6, 90).rotateX(-Math.PI / 2), m, { cast: false });
    o.position.set((i - (n - 1) / 2) * 11.8, 0, 0);
    floor.add(o);
  }
  const u0 = mesh(
    new T.PlaneGeometry(200, 120).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: '#1a0d08' }),
  );
  u0.position.y = -0.2;
  floor.add(u0);
  floor.position.y = -2.4;
  scene.add(floor);
};
