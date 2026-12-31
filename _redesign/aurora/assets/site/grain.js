/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One picture of chance for the whole world, worked out once: clouds (red), single grains (green), the fine rays of the
// curtain (blue) and long soft ripples with sharp backs (alpha). It repeats on all sides.
import { level } from './stage/levels.js';
import { random } from './paintbox.js';

export const SIDE = 256;
// smooth chance on a net that closes on itself, one line after the other: `line(y)` for how far down, then `at(x)`
function lattice(dice, nx, ny) {
  const v = Float32Array.from({ length: nx * ny }, dice),
    here = new Float32Array(nx + 1);
  return {
    line(y) {
      const j = Math.floor(y),
        b = y - j,
        w = b * b * (3 - 2 * b),
        p = (j % ny) * nx,
        q = ((j + 1) % ny) * nx;
      for (let i = 0; i < nx; i++) here[i] = v[p + i] * (1 - w) + v[q + i] * w;
      here[nx] = here[0];
    },
    at(x) {
      const i = Math.floor(x),
        a = x - i,
        k = i % nx,
        u = a * a * (3 - 2 * a);
      return here[k] * (1 - u) + here[k + 1] * u;
    },
  };
}

export function* grain(kit) {
  const { gl } = kit,
    dice = random(4021),
    N = SIDE,
    out = new Uint8Array(N * N * 4);
  const cloud = [4, 8, 16, 32, 64].map((n) => lattice(dice, n, n)),
    ray = [
      [16, 2],
      [44, 3],
      [128, 5],
    ].map(([a, b]) => lattice(dice, a, b)),
    drift = [
      [5, 9],
      [9, 21],
      [23, 46],
    ].map(([a, b]) => lattice(dice, a, b));
  yield;
  for (let j = 0; j < N; j++) {
    const y = j / N;
    cloud.forEach((f, n) => f.line(y * 4 * 2 ** n));
    [2, 3, 5].forEach((n, i) => ray[i].line(y * n));
    [9, 21, 46].forEach((n, i) => drift[i].line(y * n));
    for (let i = 0; i < N; i++) {
      const x = i / N,
        o = (j * N + i) * 4;
      let c = 0;
      for (let n = 0, k = 0.5; n < 5; n++, k /= 2) c += k * cloud[n].at(x * 4 * 2 ** n);
      const r = 0.42 * ray[0].at(x * 16) + 0.36 * ray[1].at(x * 44) + 0.3 * ray[2].at(x * 128);
      const bend = 0.12 * c;
      const back = (v) => 1 - Math.abs(2 * v - 1);
      const d =
        0.55 * back(drift[0].at((x + bend) * 5)) +
        0.3 * back(drift[1].at(x * 9)) +
        0.15 * drift[2].at(x * 23);
      out[o] = 255 * Math.min(1, Math.max(0, (c - 0.485) * 1.9 + 0.5));
      out[o + 1] = 255 * dice() ** 2.4;
      out[o + 2] = 255 * Math.min(1, Math.max(0, (r - 0.54) * 2.1 + 0.5));
      out[o + 3] = 255 * Math.min(1, Math.max(0, d));
    }
    if (j % 16 === 15) yield;
  }
  const t = kit.texture(true, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    level.now === 'full' ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR_MIPMAP_NEAREST,
  );
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, out);
  gl.generateMipmap(gl.TEXTURE_2D);
  return t;
}
