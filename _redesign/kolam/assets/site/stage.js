/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What everything is drawn with: the picture, the floor, the eye, the lights, and the lists others add to.
import { Look, Floor, Eye } from './floor/floor.js';
import { canvas, still, quiet } from './page.js';
import { T, Air } from './floor/things.js';
import { Flour } from './floor/flour.js';
import { live } from './live.js';

export const look = new Look(canvas, { still });
export const floor = new Floor(look, { still });
export const eye = new Eye();
export const scene = new T.Scene();
export const flour = new Flour(look);
export const F = floor.u;
export const time = F.uT;
look.mBlur = look.mat(
  'uniform sampler2D tH;void main(){gl_FragColor=vec4(texture2D(tH,vUv).rgb,0.);}',
  look.U,
);
look.mFinal.fragmentShader = look.mFinal.fragmentShader.replace('.0045', '.0012');
// no lens blur here, so skip that work
look.lens = {
  ...look.lens,
  blur: 0,
  ao: [0.05, 0.9, 9],
  fog: [0, 0, 0, 0],
  vignette: 0.55,
  sat: 1.04,
  grain: 0.018,
  exposure: 1,
};
look.sky({});
canvas.addEventListener('webglcontextlost', () => canvas.classList.add('wait'));
const gl = look.r.getContext();
const card = gl.getExtension('WEBGL_debug_renderer_info');
export const slowCard = /swiftshader|llvmpipe|software|basic render/i.test(
  gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
);
if (slowCard && !quiet) {
  look.scale = 0.5;
  look.samples = 0;
}
/* light */
export const sun = new T.DirectionalLight('#fff', 0);
export const aim = new T.Object3D();
sun.castShadow = true;
// A small device still has the same moving palm shadow. It needs no
// more resolution than the courtyard beneath it.
const side = look.low ? 1024 : 2048;
sun.shadow.mapSize.set(side, side);
sun.shadow.bias = -0.002;
sun.target = aim;
export const sky = new T.HemisphereLight('#5a78c8', '#0a0806', 0.3);
export const near = Array.from({ length: 3 }, () => new T.PointLight('#ff9a45', 0, 0, 2));
scene.add(sun, aim, sky, ...near);
/* the page, measured */
live.W = 0;
live.H = 0;
live.U = 0.07;
live.u = 0;
live.us = 0;
live.ppm = 600;
live.plan = null;
live.maker = null;
live.tiles = [];
live.morning = 0;
live.leg = [0, 0];
live.held = null;
live.spark = null;
live.movers = [];
live.lights = [];
live.home = null;
live.jolt = 0;
export const lamps = [];
export const every = [];
export const taps = [];
export const solids = [];
export const phone = () => live.W < live.H * 0.85; // held upright
export const view = { x: 0, z: 0, w: 2, h: 1.3, low: 0, turn: 0 };
export const air = new Air(5200, time);
export const puff = new Air(700, time, true);
scene.add(air.pts, puff.pts);
