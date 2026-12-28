/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The canvas, how fine the picture is, and the places you look at.
import { nameRows } from './words.js';
import { makeLight } from './light.js';
import { frame } from './see.js';
import * as SEEN from './mind.js';
import { KINDS } from './stuff.js';
import { shapes, settle, EYE, RAD } from './plant.js';
import { canvas, band, Q, pin, still, views } from './woods.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');
export const gl = canvas.getContext('webgl2', {
  antialias: false,
  alpha: false,
  powerPreference: lowPower ? 'low-power' : 'high-performance',
});
if (!gl) throw Error('no WebGL2');
export const info = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '',
  ),
  weak = lowPower || (soft && pin == null && !still);
if (!gl.getExtension('EXT_color_buffer_float')) throw Error('no float pictures');
export let vw = band == null ? innerWidth : canvas.clientWidth,
  vh = canvas.clientHeight || innerHeight,
  asp = vw / vh;
export const tall = band == null && asp < 0.8;
settle(tall);
export const phone = Math.min(vw, vh) < 700;
export const L = makeLight(gl, { big: lowPower ? 768 : weak ? 1024 : phone ? 1536 : 2048 }),
  M = shapes(L),
  V = views(tall);
// Turn a few extra degrees beside a narrow landscape caption. Keep
// the puffball, the five tiles and both friends clear of the bark.
export const shortBank = band == null && vw < 730 && vh < 470 && asp >= 1.26;
if (shortBank) {
  V[2].yaw -= 7.5 * RAD;
  V[2].fov = 36 * RAD;
}
if (tall) V[5].fov = 2 * Math.atan(Math.tan(28 * RAD) * Math.min(1, 0.462 / asp));
if (band != null) {
  const v = V[band];
  v.named = false;
  v.fov = Math.min(v.fov * 1.15, 2 * Math.atan(Math.tan(42 * RAD) / asp));
  v.pitch = [-14, -4, -27, -9, 85, -25][band] * RAD;
  v.yaw = [0, -58, -106, -176, -215, -257][band] * RAD;
}
export const HOME = { nameRows, eye: EYE, yaw: V[0].yaw, pitch: V[0].pitch, fov: V[0].fov, asp };
for (const v of V) {
  v.asp = asp;
  v.fr = frame(v.yaw, v.pitch);
}
HOME.fr = V[0].fr;
export const budget = weak ? 3.2e5 : band != null ? 9e5 : phone ? 1.15e6 : 1.7e6,
  dpr = Math.min(devicePixelRatio || 1, lowPower ? 1 : 2.5),
  full = Math.min(dpr, Math.sqrt(budget / (vw * vh))),
  W = Math.round(vw * full),
  H = Math.round(vh * full),
  WANT = +(Q.get('n') || (weak ? 10 : pin != null || still ? 22 : phone ? 40 : 56)),
  much = weak ? 0.35 : phone ? 0.8 : 1;
canvas.width = W;
canvas.height = H;
export const P = {
  dev: L.make(SEEN.QUAD, SEEN.DEVELOP, 'develop'),
  face: L.make(SEEN.QUAD, SEEN.FACE, 'face'),
  see: L.make(SEEN.QUAD, SEEN.SEE, 'see'),
  film: L.make(SEEN.QUAD, SEEN.FILM, 'film'),
  dots: L.make(SEEN.DOTS_V, SEEN.DOTS_F, 'dots'),
  leaf: L.make(KINDS.leaf.v, KINDS.leaf.f + SEEN.LIVE, 'live leaf'),
  solid: L.make(KINDS.solid.v, KINDS.solid.f + SEEN.LIVE, 'live solid'),
};
