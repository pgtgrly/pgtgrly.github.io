/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letter tiles beside the bomb: what is cut into them, and where they are at any moment.
// They carry the letters of the app being shown, or its picture when it has nothing to spell.
import { gl, spin, both, TAU } from './gl.js';
import { G, HIT } from './second.js';
import { spelling } from '../words.js';
import { draw } from '../marks.js';
import { font } from '../faces.js';

const PX = 128; // one tile's face, across
const FACE = 0.84; // the same in the tile's own measure
const PICTURES = { count: 5, early: 3 };

const none = () => ({ count: 0, early: 0, tL: null });

// a row of faces on one canvas, black on nothing
function drawn(app, letters, count) {
  const ctx = Object.assign(document.createElement('canvas'), { width: PX * count, height: PX }).getContext(
    '2d',
    { willReadFrequently: true },
  );
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5) * PX;
    if (!letters) {
      draw(ctx, app, x, PX / 2, PX * 0.72);
      continue;
    }
    ctx.font = font(100, 700);
    const m = ctx.measureText(letters[i]);
    const size = Math.min(108, (100 * PX * 0.8) / m.width);
    ctx.font = font(size, 700);
    ctx.fillText(
      letters[i],
      x,
      PX / 2 + ((m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * size) / 200,
    );
  }
  return ctx.getImageData(0, 0, PX * count, PX).data;
}

// how far each point of one line is from the nearest marked one, squared; `f` holds what is known so far
function along(f, n) {
  const out = new Float32Array(n),
    at = new Int32Array(n),
    from = new Float32Array(n + 1);
  const meet = (q, p) => (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p);
  let k = 0;
  from[0] = -1e9;
  from[1] = 1e9;
  for (let q = 1; q < n; q++) {
    let s = meet(q, at[k]);
    while (s <= from[k]) s = meet(q, at[--k]);
    at[++k] = q;
    from[k] = s;
    from[k + 1] = 1e9;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (from[k + 1] < q) k++;
    out[q] = (q - at[k]) ** 2 + f[at[k]];
  }
  return out;
}
function away(marked, w, h) {
  const f = Float32Array.from(marked, (m) => (m ? 0 : 1e6));
  for (let x = 0; x < w; x++) {
    const line = along(
      Float32Array.from({ length: h }, (_, y) => f[y * w + x]),
      h,
    );
    for (let y = 0; y < h; y++) f[y * w + x] = line[y];
  }
  for (let y = 0; y < h; y++) f.set(along(f.slice(y * w, (y + 1) * w), w), y * w);
  return f;
}

// the faces as distances to the edge, below nothing inside the shape: a cut made from them is clean at any size
export function cut(app, old) {
  if (old?.tL) gl.deleteTexture(old.tL);
  if (!app) return none();
  const { before, after } = spelling(app);
  const count = after.length || PICTURES.count,
    early = after ? before.length : PICTURES.early,
    w = PX * count;
  const px = drawn(app, after, count),
    inked = Array.from({ length: w * PX }, (_, i) => px[i * 4 + 3] > 127);
  const out = away(inked, w, PX),
    inside = away(
      inked.map((on) => !on),
      w,
      PX,
    );
  const d = out.map((v, i) => ((Math.sqrt(v) - Math.sqrt(inside[i])) * FACE) / PX);
  const tL = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tL);
  const flipped = new Float32Array(d.length); // a canvas counts down from the top, a texture up from the bottom
  for (let y = 0; y < PX; y++) flipped.set(d.subarray(y * w, (y + 1) * w), (PX - 1 - y) * w);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, PX, 0, gl.RED, gl.FLOAT, flipped);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  return { count, early, tL };
}

// where they are at a moment: the early ones are light and go up first, the others are after them.
// row: where the middle one flies to, and how far apart they are up there
const LEAN = [0.1, -0.16, 0.08, -0.12, 0.15];
export const tiles = (t, { count, early }, [cx, cy, cz] = [11.6, 7.9, 2.9]) =>
  Array.from({ length: count }, (_, i) => {
    const soon = i < early,
      s = Math.max(0, t - HIT.bomb - 0.002),
      f = 1 - Math.exp(-s * (soon ? 52 : 16)),
      late = Math.max(0, s - 0.19),
      step = Math.min(0.7, 3.6 / count);
    const x = 10.3 + (i - (count - 1) / 2) * step + (soon ? -0.15 : 0.15),
      z = 2.35 + ((i * 3) % 5) * 0.05,
      to = cx + (i - (count - 1) / 2) * Math.min(0.86, 4.6 / count);
    const y = 0.32 + (cy - 0.32) * f - G * 0.3 * s * s;
    return {
      p: [x + (to - x) * f + (soon ? 0 : 5.6 * f * (1 - f)), Math.max(0.32, y), z + (cz - z) * f],
      q: both(
        spin(
          [((i * 7) % 5) * 0.2 - 0.4, 0.5 - i * 0.22, i % 2 ? 1 : -1],
          TAU * (soon ? f : 1 - Math.exp(-s * 58)),
        ),
        both(spin([1, i - 2, 0.4], late * 5), spin([0, 1, 0], LEAN[i % 5] * (1 - f))),
      ),
    };
  });
