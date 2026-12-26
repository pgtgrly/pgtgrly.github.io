/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lamp over the desk, the camera, and how large the book is.
import { state } from './state.js';
import { q, canvas, still, root, band } from './page.js';
import { Look } from './kit/look.js';
import * as T from './kit/three.min.js';
import { V } from './kit/geo.js';

state.pin = q.has('u') ? +q.get('u') : null;
export const look = new Look(canvas, { still });
export const scene = new T.Scene();
export const cam = new T.PerspectiveCamera(21, 1, 4, 220);
const gl = look.r.getContext();
const info = gl.getExtension('WEBGL_debug_renderer_info');
export const soft = /swiftshader|llvmpipe|software|basic render/i.test(
  gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
);
export const phone = Math.min(innerWidth, innerHeight) < 560;
canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
canvas.addEventListener('webglcontextrestored', () => location.reload());
if (soft && !still && state.pin == null) look.scale = 0.5;
look.samples = soft && !still && state.pin == null ? 2 : 4;
export const tight = !band && innerWidth < innerHeight * 0.95;
// a phone gets a tall, narrow book
export const w = {
  phone,
  tight,
  PW: tight ? 7.4 : 10,
  PH: tight ? 27.4 : 13.2,
  S: tight ? 0.76 : 1,
  Z0: tight ? -5.6 : -0.5,
  thump: 0,
  jolt: 0,
  shake: (k) => {
    w.jolt = Math.max(w.jolt, k);
  },
  quiver: (k) => {
    wob.v += k * 5;
  },
};
export const wob = { x: 0, v: 0 };
export const { PW, PH, S, Z0 } = w;
/* light: one lamp with a real width, so shadows are sharp where things touch and soft where they don't */
look.sky({});
for (const [k, v] of [
  ['uZen', [0.05, 0.05, 0.07]],
  ['uHor', [0.1, 0.085, 0.08]],
  ['uLow', [0.3, 0.19, 0.11]],
  ['uDisc', [0, 0, 0]],
  ['uGlow', [0, 0, 0]],
])
  look.skyU[k].value.set(...v);
look.skyU.uCloud.value.w = 0;
scene.environment = look.envFor('room');
scene.environmentIntensity = 0.85;
const LP = tight ? V(-9, 31, 12) : V(-12, 27, 17);
export const lamps = [
  [0, 0],
  [1.1, 0.35],
  [-0.75, 0.85],
  [-0.2, -1.1],
]
  .slice(0, phone || soft ? 3 : 4)
  .map(([a, b], i, L) => {
    const l = new T.SpotLight('#ffd9a8', 1, 0, tight ? 0.6 : 0.56, 1, 0);
    l.position.set(LP.x + a, LP.y + b * 0.4, LP.z + b);
    l.castShadow = true;
    l.shadow.mapSize.setScalar(phone ? 1024 : 1536);
    l.shadow.bias = -0.0006;
    l.shadow.normalBias = 0.02;
    l.shadow.radius = 2.4;
    l.shadow.camera.near = 8;
    l.shadow.camera.far = 70;
    l.target.position.set(0, 0, tight ? 2 : 1.2);
    scene.add(l, l.target);
    l.userData.k = 7.0 / L.length;
    return l;
  });
export const fill = new T.HemisphereLight('#7f93c4', '#c98d5c', 0.55);
scene.add(fill);
w.dark = (v) => {
  state.night = v;
};
