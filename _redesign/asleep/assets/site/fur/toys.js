/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Soft toys for the sleeper. Cut felt to the outline, stuff it, and bind the two
// faces with contrasting thread. A pair of distance sweeps rounds the edge of the seam.
import { draw } from '../marks.js';
import { Solid } from './coat.js';
import { Heap } from './heap.js';
import { frame, clamp, TAU } from './gl.js';

const N = 80,
  L = 2.84;
const gold = [1, 0.72, 0.24],
  linen = [1, 0.94, 0.75],
  indigo = [0.08, 0.18, 0.38],
  poppy = [0.94, 0.185, 0.095],
  pool = [0.18, 0.76, 0.87];
function pattern(app) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = N;
  const ctx = tile.getContext('2d', { willReadFrequently: true });
  draw(ctx, app, N / 2, N / 2, N - 5);
  const pixels = ctx.getImageData(0, 0, N, N).data;
  const mask = new Uint8Array(N * N);
  const dist = new Float32Array(N * N);
  for (let i = 0; i < mask.length; i++) mask[i] = +(pixels[i * 4 + 3] > 127);
  dist.fill(99);
  for (let i = N + 1; i < mask.length - N - 1; i++) {
    if (
      mask[i] !== mask[i - 1] ||
      mask[i] !== mask[i + 1] ||
      mask[i] !== mask[i - N] ||
      mask[i] !== mask[i + N]
    )
      dist[i] = 0.5;
    else
      dist[i] = Math.min(dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.414, dist[i - N + 1] + 1.414);
  }
  for (let i = mask.length - N - 2; i > N; i--) {
    dist[i] = Math.min(
      dist[i],
      dist[i + 1] + 1,
      dist[i + N] + 1,
      dist[i + N + 1] + 1.414,
      dist[i + N - 1] + 1.414,
    );
  }
  for (let i = 0; i < mask.length; i++) dist[i] *= ((mask[i] ? -1 : 1) * L) / N;
  return (x, y) => {
    const u = clamp((0.5 + x / L) * N - 0.5, 0, N - 1.001);
    const v = clamp((0.5 - y / L) * N - 0.5, 0, N - 1.001);
    const i = (u | 0) + (v | 0) * N,
      dx = u % 1,
      dy = v % 1;
    const top = (1 - dx) * dist[i] + dx * dist[i + 1];
    const side = (1 - dx) * dist[i + N] + dx * dist[i + N + 1];
    return top * (1 - dy) + side * dy;
  };
}
function cloth(m, x, y) {
  if (m === 'attract') return y > 0.47 ? linen : x < 0 ? poppy : [0.09, 0.43, 0.83];
  if (m === 'orbit') return y > 0.44 || Math.hypot(x, y) < 0.48 ? gold : [0.55, 0.28, 0.81];
  if (m === 'pour') return y < -0.5 ? gold : pool;
  return pool;
}
const sewn = new Map();
function sewing(app) {
  if (sewn.has(app)) return sewn.get(app);
  const dist = pattern(app);
  const shape = (x, y, z) => {
    const edge = dist(x, y);
    const high = 0.12 + 0.115 * Math.min(1, -edge * 3);
    const side = edge + 0.053,
      face = Math.abs(z) - high;
    const d = Math.hypot(Math.max(0, side), Math.max(0, face)) + Math.min(0, Math.max(side, face)) - 0.053;
    return Math.min(d, Math.hypot(edge, z) - 0.022);
  };
  const colour = (x, y, z) => {
    const d = dist(x, y),
      seam = Math.abs(z);
    const c =
      seam < 0.044
        ? gold
        : seam < 0.095
          ? indigo
          : d > -0.073 && Math.sin(47 * (x + y)) > 0
            ? linen
            : cloth(app.motion, x, y);
    return [...c, 6];
  };
  const stuffed = new Solid(
    new Heap().shape(shape, [-1.45, -1.45, -0.36], [1.45, 1.45, 0.36], 0.043, colour).done(),
  );
  if (sewn.size >= 3) {
    const old = sewn.keys().next().value;
    sewn.get(old).free();
    sewn.delete(old);
  }
  sewn.set(app, stuffed);
  return stuffed;
}

let button;
// Glazed beads and stars threaded onto the toys. These cast the same shadows on the
// pile as the animals do. A tap shakes them loose for the length of one breath.
export function toys(I, star, app, x, y, z, t, k, phase) {
  const m = app.motion;
  const lift = 0.23 * Math.sin(phase) + 0.65 * k;
  const z0 = z + 0.66 + lift;
  const w = 0.09 * Math.sin(t * 0.82) + k * 0.54;
  I(sewing(app), frame([x, y + 0.43 + lift, z0], 1.06, w, -0.17, 0.045 * Math.sin(t * 1.93) + k * 0.25));
  button ??= new Solid(
    new Heap()
      .shape(
        (x, y, z) => Math.hypot(x, y, z) - 1,
        [-1.25, -1.25, -1.25],
        [1.25, 1.25, 1.25],
        0.22,
        () => [1, 0.84, 0.45, 3],
      )
      .done(),
  );
  const bead = (p, r, c, twinkle) =>
    I(twinkle ? star : button, frame(p, r, 0, 0, t + phase), { uTint: [...c, 1] });
  for (let i = 0; i < 12; i++) {
    const j = i % 2 ? 1 : -1;
    if (m === 'attract') {
      const u = (i * 0.37 + t * 0.52 + phase) % 1;
      const a = 0.63 + 1.24 * (1 - u) ** 2;
      bead(
        [x + j * a, y + 1.36 + 0.65 * Math.sin(Math.PI * u) - 0.47 * (1 - u) + k, z0 + (1 - u) * 0.87],
        0.045 + 0.058 * (1 - u),
        i % 3 ? gold : linen,
        false,
      );
    } else if (m === 'pour') {
      const u = (t * 0.47 + i * 0.392 + phase) % 1;
      const a = 1.1 + 0.46 * Math.sin(i + u * 1.8);
      bead(
        [x + j * a, y + 2.05 - u * 2.74 + k, z0 + u * 0.46],
        [0.072, 0.134, 0.074],
        i % 3 ? [0.085, 0.61, 1] : linen,
        false,
      );
    } else {
      const a = t * 0.68 + (i / 12) * TAU + phase;
      bead(
        [x + 1.94 * Math.cos(a), y + 0.36 + 0.71 * Math.sin(a) + 0.53 * Math.cos(a), z0 + 0.94 * Math.sin(a)],
        i % 3 ? 0.069 : 0.23,
        i % 3 ? gold : linen,
        i % 3 === 0,
      );
    }
  }
}
