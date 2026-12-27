/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The desk, the level that lies on it, the runner, and everything the rest of the game may ask for.
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { clamp } from './kit/shape.js';
import { Look } from './kit/look.js';
import { Drawing, STYLES, setStyle } from './pen.js';
import { makeDesk } from './desk.js';
import { makeLevel } from './level.js';
import { addZones } from './zones.js';
import { Route } from './route.js';
import { Botch } from './botch.js';
import { Fetch } from './fetch.js';
import { root, canvas, band, q, still, touch, pinned } from './page.js';

export const look = new Look(canvas, { still }),
  gl = look.r.getContext(),
  info = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  ),
  preview = soft && !q.has('fine') && !q.has('still'),
  quick = preview && !still && pinned.at == null;
canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
if (preview && !quick && pinned.at == null) look.pixels = 650000;
if (quick) look.scale = 0.535;
look.samples = preview ? 0 : look.compact ? 2 : 4;
export const tall = !band && innerWidth < innerHeight * 0.92,
  scene = new T.Scene(),
  ink = new T.Scene(),
  cam = new T.PerspectiveCamera(24, 1, 8, 140);
setStyle(0, clamp(+(q.get('style') ?? 0), 0, STYLES.length - 1));
setStyle(1, 1);
state.style = +(q.get('style') ?? 0);
export const D = makeDesk(look, scene, { tall, soft: preview || tall });
D.ink = ink;
D.t = 0;
D.dt = 0.016;
const SIZE = tall ? 1.42 : 1.2; // how big the two of them are
D.hold = 1.7 * SIZE;
export const L = makeLevel(D, scene, { tall, soft });
if (!band) await addZones(L, D, scene, { tall, soft });
export const Z = L.zones,
  N = Z.length,
  hero = new Botch(look, scene, D, { still, size: SIZE }),
  dog = new Fetch(look, scene, D, { still, size: SIZE });
dog.mesh.renderOrder = 1;
for (const z of Z)
  for (const d of z.art)
    if (!d.m) {
      const m = d.mesh();
      m.renderOrder = z.i;
      ink.add(m);
    }
export const plan = () => {
  for (const z of Z) {
    const r = (z.route = new Route());
    band ? z.tour(r) : z.path?.(r);
    z.marks = { loop: 0, go: 0, end: r.t, ...r.marks };
    z.marks.splitL = r.marks?.split ?? z.marks.go;
  }
};
export const lines = new Drawing({ max: 3000, seed: 9 }),
  rubs = new Drawing({ max: 160, seed: 3 }),
  marks = new Drawing({ max: 900, seed: 21 });
rubs.boil = 0;
for (const [d, o] of [
  [rubs, 50],
  [lines, 60],
  [marks, 61],
]) {
  const m = d.mesh();
  m.renderOrder = o;
  ink.add(m);
  d.t = 1e6;
}
export const G = {
  look,
  scene,
  ink,
  cam,
  D,
  L,
  Z,
  hero,
  dog,
  tall,
  still,
  touch,
  time: 0,
  rubs,
  marks,
  say: () => {},
};
