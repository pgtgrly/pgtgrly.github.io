/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the drink stands on: the graphics card’s programs, the size of the glass, the bubbles and the ice.
import { state } from './state.js';
import words from './words.js';
import { noise3 } from './glass.js';
import { FROTH, DEW } from './froth.js';
import { TOY, TOYV, CORD, CORDV, SPARK } from './toys.js';
import { QUAD } from './optics.js';
import { Fizz, rng } from './bubbles.js';
import { Flow } from './flow.js';
import { frozen, lime, sweet } from './pictures.js';
import { band, still, pinned, G } from './cola.js';

export const { gl, set, full, onto, P } = G,
  R = rng(11),
  rnd = (a, b) => a + (b - a) * Math.random();
Object.assign(P, {
  froth: G.prog(QUAD, FROTH),
  dew: G.prog(QUAD, DEW),
  toy: G.prog(TOYV, TOY),
  cord: G.prog(CORDV, CORD),
  spark: G.prog(TOYV, SPARK),
});
const card = (() => {
    const e = gl.getExtension('WEBGL_debug_renderer_info');
    return e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) : '';
  })(),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(card);
state.scale = soft && !still && !pinned && innerWidth > 700 ? 0.7 : 1;
state.fine = soft && !still && !pinned ? 1.3e5 : innerWidth < 700 ? 3.8e5 : 5.2e5;
state.pour = still || pinned || band ? 9 : 0;
export const cam = { x: 0, y: 2.5, w: 0.86, d: 7 },
  was = { x: 0, y: 2.5, w: 0.86 };
state.flow = new Flow(96, 60);
export const fizz = new Fizz(5200, 5200),
  beads = G.many(11500),
  tN = G.cloud(48, noise3(48, R)),
  tWord = G.picture(
    frozen(words.project || '', Math.min(320, Math.floor(gl.getParameter(gl.MAX_TEXTURE_SIZE) / 8))),
    true,
  ),
  tLime = G.picture(lime(R)),
  tMark = G.picture(sweet());
// --- the ice. Five little cubes carry letters, one big one the name of the thing I work on, two are only ice
export const cubes = Array.from({ length: 8 }, (_, i) => ({
  i,
  p: [0, 0, 0],
  h: 0.3,
  a: [0, 0, 0],
  o: [0, 0, 0],
  v: [0, 0, 0],
  r: [0, 0, 0],
  w: [0, 0, 0],
  s: i * 1.37 + 1,
  milk: i < 5 ? 0.12 : 0.75,
  crack: [0.18, 0, 0.2, 0, 0.15, 0.22, 1.2, 0.9][i],
  word: 0,
  beads: Array.from({ length: i < 5 ? 26 : 60 }, () => {
    const f = (R() * 5) | 0,
      a = R() * 1.7 - 0.85,
      b = R() * 1.7 - 0.85,
      r = 0.004 + 0.01 * R() ** 3;
    return f < 2 ? [a, b, 1.0, r] : f === 2 ? [a, 1.0, b, r] : f === 3 ? [-1.0, a, b, r] : [1.0, a, b, r];
  }),
}));
// how far the later letters are up; which drink it is
export const SIG = [
    [2.2, 3.7, 5.8],
    [2.9, 1.72, 4.9],
    [4.6, 2.35, 1.35],
    [1.32, 4.1, 3.5],
  ],
  TINT = [
    [1, 1, 1],
    [0.86, 1.06, 0.74],
    [0.72, 0.95, 1.32],
    [1.1, 0.8, 0.84],
  ],
  sig = [...SIG[0]],
  tint = [...TINT[0]];
