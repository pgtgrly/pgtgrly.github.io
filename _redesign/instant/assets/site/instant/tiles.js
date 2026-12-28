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
// A cast piece has its own silhouette. The open spaces go right through it.
const SWING = { attract: 1, orbit: 2, pour: 3 };
const SIZE = 3.72;

// The cut is independent of the flash, viewport and camera. Only its
// texture and dimensions survive, never a temporary canvas or distance map.
const cuts = new Map();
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
      draw(ctx, app, x, PX / 2, PX * 0.93);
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
function along(f, n, { out, at, from }) {
  at[0] = 0;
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
function away(pixels, w, h, invert, work) {
  const f = new Float32Array(w * h),
    column = work.column;
  for (let i = 0; i < f.length; i++) f[i] = pixels[i * 4 + 3] > 127 !== invert ? 0 : 1e6;
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) column[y] = f[y * w + x];
    const line = along(column, h, work);
    for (let y = 0; y < h; y++) f[y * w + x] = line[y];
  }
  for (let y = 0; y < h; y++) f.set(along(f.subarray(y * w, (y + 1) * w), w, work), y * w);
  return f;
}

// Signed distance to the nearest enamel edge, negative within.
export function cut(app) {
  if (!app) return none();
  if (cuts.has(app)) return { ...cuts.get(app) };
  const { before, after } = spelling(app),
    count = after.length || 1,
    early = after ? before.length : 1,
    w = PX * count;
  const px = drawn(app, after, count),
    work = {
      column: new Float32Array(PX),
      out: new Float32Array(w),
      at: new Int32Array(w),
      from: new Float32Array(w + 1),
    };
  const out = away(px, w, PX, false, work),
    inside = away(px, w, PX, true, work);
  const tL = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tL);
  const flipped = new Float32Array(w * PX);
  for (let y = 0; y < PX; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      flipped[(PX - 1 - y) * w + x] = ((Math.sqrt(out[i]) - Math.sqrt(inside[i])) * FACE) / PX;
    }
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, PX, 0, gl.RED, gl.FLOAT, flipped);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  const print = { count, early, tL, picture: !after, motion: SWING[app.motion] ?? 0 };
  if (cuts.size >= 5) {
    const [key, old] = cuts.entries().next().value;
    gl.deleteTexture(old.tL);
    cuts.delete(key);
  }
  cuts.set(app, print);
  return { ...print };
}

// where they are at a moment: the early ones are light and go up first, the others are after them.
// row: where the middle one flies to, and how far apart they are up there
const LEAN = [0.1, -0.16, 0.08, -0.12, 0.15];
export const tiles = (t, { count, early, picture, motion, turn = 0 }, [cx, cy, cz] = [11.6, 7.9, 2.9]) => {
  if (picture) {
    const s = Math.max(0, t - HIT.bomb);
    const f = 1 - Math.exp(-s * 65);
    const height = 1.37 + (cy - 1.96) * f - G * 0.33 * s * s;
    const x = 11.75 + (cx - 11.75) * f;
    const z = 0.1 + (cz - 0.1) * f;
    // A sideways pull, a wide arc or a falling drop as the flash changes.
    const a = turn * 2.45,
      side = motion === 1 ? turn * 2.1 : motion === 2 ? Math.sin(a) * 1.7 : 0;
    const jump = motion === 3 ? Math.abs(turn) * 2.3 : motion === 2 ? (1 - Math.cos(a)) * 1.15 : 0;
    return [
      {
        p: [x + side, Math.max(1.34, height + jump), z],
        q: both(spin([0, 1, 0.1], -0.22 + turn * 1.9), spin([0.2, 0, 1], 0.15 + Math.max(0, s - 0.06) * 8)),
        scale: SIZE,
      },
    ];
  }
  return Array.from({ length: count }, (_, i) => {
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
          TAU * (soon ? 1 - Math.pow(1 - f, 2) : 1 - Math.exp(-s * 87)) + turn * (2.2 - i * 0.16),
        ),
        both(spin([1, i - 2, 0.4], late * 5), spin([0, 1, 0], LEAN[i % 5] * (1 - f))),
      ),
    };
  });
};
