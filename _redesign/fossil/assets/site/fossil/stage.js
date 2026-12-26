/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The card that draws, the layers of earth with their colours, and what all the shaders share.
import * as T from '../kit/three.min.js';
import { NS, NT } from './ground.js';
import { V } from '../kit/geo.js';
import { skin, tall, cast, heights, light, reach, Dust } from './look.js';
import { dig } from './state.js';

export const root = document.documentElement;
export const $ = (s) => document.querySelector(s);
export const $$ = (s) => [...document.querySelectorAll(s)];
export const q = new URLSearchParams(location.search);
export const canvas = $('.world');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const still = reduced || q.has('still');
export const pinned = q.has('u');
export const any = Math.random;
export const PI = Math.PI;
export const r = new T.WebGLRenderer({
  canvas,
  antialias: false,
  alpha: true,
  premultipliedAlpha: true,
  powerPreference: 'high-performance',
});
r.autoClear = false;
r.outputColorSpace = T.LinearSRGBColorSpace;
r.toneMapping = T.NoToneMapping;
r.setClearColor(0, 0);
export const gl = r.getContext();
const card = gl.getExtension('WEBGL_debug_renderer_info');
export const soft = /swiftshader|llvmpipe|software|basic render/i.test(
  gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '',
);
canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
canvas.addEventListener('webglcontextrestored', () => location.reload());
/* ---- the layers, from the top down ---- */
export const lin = (h) => {
  const c = new T.Color(h);
  return new T.Vector3(c.r, c.g, c.b);
};
export const layers = [
  {
    sand: '#cf9f66',
    earth: '#4e2c1a',
    rock: '#452717',
    sandy: 5.4,
    dirt: 6,
    rough: 1.15,
    cover: 6.5,
    slab: 0.1,
  }, // desert
  {
    sand: '#c9965c',
    earth: '#5a3220',
    rock: '#4d2a1a',
    sandy: 6.5,
    dirt: 9,
    rough: 0.9,
    cover: 15,
    slab: 0.2,
  }, // the studio
  {
    sand: '#d9cdb4',
    earth: '#93a5ab',
    rock: '#7d959e',
    sandy: 5.5,
    dirt: 6,
    rough: 0.6,
    cover: 14,
    slab: 0.3,
  }, // blue clay, the game
  { sand: '#cf8250', earth: '#6b2c1b', rock: '#552216', sandy: 7, dirt: 9, rough: 1, cover: 19, slab: 0.3 }, // red beds, the big one
  {
    sand: '#ada18d',
    earth: '#7a7265',
    rock: '#86806f',
    sandy: 3.4,
    dirt: 2.4,
    rough: 0.55,
    cover: 9,
    slab: 1,
  }, // shale, forest and pond
  {
    sand: '#e0cfa6',
    earth: '#4d5a58',
    rock: '#566462',
    sandy: 6,
    dirt: 5,
    rough: 0.9,
    cover: 15,
    slab: 0.5,
  },
];
// sea bed
while (layers.length < NS) layers.push(layers[5]);
const each = (f) => layers.map(f);
export const grain = each((l) => lin(l.sand).toArray());
export const land = {
  uNz: { value: null },
  uPage: { value: new T.Vector2(1, 1) },
  uCell: { value: 2 },
  uStep: { value: Array.from({ length: NS }, () => new T.Vector4(0, 0, 1, 0)) },
  uTag: { value: Array.from({ length: NT }, () => new T.Vector4()) },
  uTagA: { value: Array.from({ length: NT }, () => new T.Vector4(1, 0, 0, 0)) },
  u_sandy: { value: each((l) => l.sandy) },
  u_earth: { value: each((l) => l.dirt) },
  u_rough: { value: each((l) => l.rough) },
  u_cover: { value: each((l) => l.cover) },
};
export const u = {
  ...land,
  uT: { value: 0 },
  uBend: { value: new T.Vector2() },
  uSun: { value: V(-0.6, 0.5, 0.5).normalize() },
  uSunC: { value: V(3, 2.6, 2) },
  uS: { value: null },
  uB: { value: null },
  uH: { value: null },
  uReach: { value: null },
  uMask: { value: null },
  uG0: { value: null },
  uG1: { value: null },
  uView: { value: new T.Vector2() },
  uBase: { value: 0 },
  uPix: { value: new T.Vector2(1, 1) },
  uGrid: { value: new T.Vector4(100, 320, 100, 320) },
  uFlash: { value: 0 },
  uBoom: { value: new T.Vector4() },
  cSand: { value: [] },
  cEarth: { value: [] },
  cRock: { value: [] },
  uSlab: { value: V() },
  uNear: { value: [new T.Vector4(), new T.Vector4()] },
  uTop: { value: new T.Vector2() },
  uTags: { value: new T.Vector2() },
};
export const hues = ['sand', 'earth', 'rock'].map((k) => each((l) => lin(l[k])));
export const onGround = skin(u, 0);
export const over = skin(u, 1);
export const mTall = tall(u);
export const mCast = cast(u);
export const mHeights = heights(u);
export const mLight = light(u);
export const mReach = reach(u, soft ? 9 : 14);
export const scene = new T.Scene();
export const air = new T.Scene();
export const cam = new T.OrthographicCamera(0, 1, 0, -1, 1, 2400);
export const whole = new T.OrthographicCamera(0, 1, 0, -1, 1, 2400);
cam.position.z = whole.position.z = 1200;
export const lying = new T.Group();
export const loose = new T.Group();
scene.add(lying, loose);
export const dust = new Dust(u, soft ? 700 : 1500);
air.add(dust.mesh);
export const lite = soft && !pinned && !q.has('still');
// no graphics card
dig.W = 0;
dig.H = 0;
dig.D = 0;
dig.CH = 0;
dig.y0 = 0;
dig.y = 0;
dig.pr = 1;
dig.scale = lite ? (still ? 0.7 : 0.5) : 1;
dig.t = 0;
dig.G = null;
dig.ready = false;
dig.small = false;
dig.tops = [];
dig.opens = [];
