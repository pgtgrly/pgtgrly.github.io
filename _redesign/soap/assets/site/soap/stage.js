/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wash house itself: the renderer, the light and film every part shares, the rooms and the foam.
import * as T from '../kit/three.min.js';
import { RIPS, house } from './house.js';
import { colours, Views, solid } from './optics.js';
import { V, paint } from '../kit/geo.js';
import { Flow } from './flow.js';
import { Foam, Drops } from './foam.js';
import { props } from './props.js';
import { sounds } from './sound.js';
import { Lens } from './lens.js';
import { it } from './state.js';

export const root = document.documentElement;
export const $ = (s) => document.querySelector(s);
export const $$ = (s) => [...document.querySelectorAll(s)];
export const q = new URLSearchParams(location.search);
const canvas = $('.world');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const still = reduced || q.has('still');
export const pinned = q.has('u');
export const any = Math.random;
export const tall = () => innerWidth < innerHeight * 0.9;
export const r = new T.WebGLRenderer({
  canvas,
  antialias: false,
  alpha: false,
  powerPreference: 'high-performance',
});
r.setClearColor(0, 0);
r.autoClear = false;
r.outputColorSpace = T.LinearSRGBColorSpace;
r.toneMapping = T.NoToneMapping;
r.setPixelRatio(1);
export const gl = r.getContext();
const card = gl.getExtension('WEBGL_debug_renderer_info');
export const lowPower = root.hasAttribute('data-low-power');
export const soft =
  /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '',
  ) && !q.has('fine');
canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
export const val = (v) => ({ value: v });
export const rip = Array.from({ length: RIPS }, () => new T.Vector4(0, 0, 9, 0));
export const blank = new T.DataTexture(new Uint8Array(4), 1, 1);
blank.needsUpdate = true;
// what everything in the room shares
export const u = {
  uLut: val(colours()),
  uGain: val(4.2),
  uHue: val(0.94),
  uTime: val(3),
  uOpen: val(0),
  uCast: val(0),
  uThread: val(4.6),
  uFloor: val(-1e5),
  uClip: val(-1e5),
  uMirror: val(null),
  uMirOn: val(0),
  uMirY: val(0),
  uMVP: val(new T.Matrix4()),
  uLight: val(blank),
  uLV: val(new T.Matrix4()),
  uFocus: val(V()),
  uNear: val(-20),
  uGarden: val(blank),
  uGard: val(0),
  uRip: val(rip),
  uFill: val(1),
};
export const HANG = { name: tall() ? 1700 : 1590 };
export const SPOT = [
  [0, HANG.name, -1000],
  [-2450, 1310, 3450],
  [1180, 1400, -900],
  [3590, 1330, -1300],
  [7050, 1720, 2950],
  [8700, 1350, -1000],
];
export const V0 = new Views(r, u, lowPower || soft ? 1024 : 2048);
export const views = SPOT.map((p, i) => V0.at(p, i !== 1));
export const sheet = new Flow(r, 192, 192, null, { rounds: 8, bulge: false });
export const uSoap = val(sheet.thick);
export const steels = views.map((v) => solid({ ...u, ...v }));
export const back = new T.Scene();
export const front = new T.Scene();
export const cam = new T.PerspectiveCamera(30, 1, 60, 60000);
const light = lowPower || soft;
export const H0 = house(u, { cells: light ? 200 : 300, layers: light ? 2 : 3, leaves: light ? 0.7 : 1 });
const env = { uEnv: val(null), uEnvP: val(V()), uEnvS: val(new T.Vector2()) };
export const foam = new Foam({ ...u, ...env, uGain: val(3), uHue: val(0.86) }, uSoap);
export const suds = new Foam({ ...u, ...views[0], uGain: val(1.9), uThread: val(2.2) }, uSoap);
export const drops = new Drops(u);
export const P = props({ ...u, ...views[2] });
export const say = sounds();
export const lens = new Lens(r, u, { soft: light });
back.add(H0.F, H0.G, H0.B, H0.tw, H0.pool, H0.fan, ...H0.doors);
front.add(foam.mesh, suds.mesh, drops.mesh);
suds.up = 0;
suds.mesh.renderOrder = 2;
it.W = 0;
it.H = 0;
it.scale = soft && !still && !pinned ? 0.5 : 1;
it.t = 0;
it.ready = false;
it.down = 1;
it.turned = false;
it.shown = 0;
export const metal = (g) => paint(g, '#c3ccd2', 0.16, 0.86);
