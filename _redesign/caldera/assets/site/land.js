/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The mountain as a net round its middle: at each point how high it is before it falls in, and after. The net has a double line
// where the ground breaks off, so that the cliff can open there.
import { before, after, ringAt, RING } from './island.js';
import { sin, cos, hypot, TAU, mix, clip } from './paintbox.js';

const SUN = [-0.82, 0.42, -0.36]; // where the morning light comes from, as steep as hours.js has it
export function* mountain(gl, { round, inner, outer }) {
  const rows = [];
  for (let i = 0; i <= inner; i++) rows.push([0, (i / inner) ** 0.86]);
  for (let i = 0; i <= outer; i++) rows.push([1, i / outer]);
  const N = rows.length,
    M = round + 1,
    spot = new Float32Array(N * M * 2),
    h0 = new Float32Array(N * M),
    h1 = new Float32Array(N * M);
  for (let i = 0; i < N; i++) {
    const [side, k] = rows[i];
    for (let j = 0; j < M; j++) {
      const a = ((j % round) / round) * TAU,
        q = ringAt(a > Math.PI ? a - TAU : a),
        r = side ? q + 0.02 + (430 - q) * k ** 2.1 : mix(4.4, q - 0.02, k),
        n = i * M + j;
      spot[n * 2] = r * sin(a);
      spot[n * 2 + 1] = r * cos(a);
      h0[n] = before(spot[n * 2], spot[n * 2 + 1]);
      h1[n] = after(spot[n * 2], spot[n * 2 + 1]);
    }
    if (i % 8 === 7) yield;
  }
  // which way the ground looks, from its neighbours. The two sides of the break don't know each other
  const slope = (h, i, j) => {
    const side = rows[i][0],
      up = i + 1 < N && rows[i + 1][0] === side ? i + 1 : i,
      low = i > 0 && rows[i - 1][0] === side ? i - 1 : i,
      l = i * M + ((j + round - 1) % round),
      r = i * M + ((j + 1) % round),
      a = up * M + j,
      b = low * M + j;
    const u = [spot[a * 2] - spot[b * 2], h[a] - h[b], spot[a * 2 + 1] - spot[b * 2 + 1]],
      v = [spot[r * 2] - spot[l * 2], h[r] - h[l], spot[r * 2 + 1] - spot[l * 2 + 1]];
    const n = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]],
      s = (n[1] < 0 ? -1 : 1) / (hypot(...n) || 1);
    return [n[0] * s, n[2] * s];
  };
  const data = new Float32Array(N * M * 12);
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) {
      const n = i * M + j,
        x = spot[n * 2],
        z = spot[n * 2 + 1],
        a = slope(h0, i, j),
        b = slope(h1, i, j);
      // does the morning sun get here, or is it behind a cliff?
      let sun = 1;
      for (let d = 5; d < 120; d *= 1.55) sun = Math.min(sun, clip(1 + (h1[n] + d * SUN[1] + 1 - after(x + d * SUN[0], z + d * SUN[2])) / (2 + d * 0.06))); // prettier-ignore
      data.set([x, z, h0[n], h1[n], a[0], a[1], b[0], b[1], (j * 7919) % 97 / 97, rows[i][0], sun, rows[i][1]], n * 12); // prettier-ignore
    }
    if (i % 3 === 2) yield;
  }
  const index = new Uint32Array((N - 1) * round * 6);
  let q = 0;
  for (let i = 0; i < N - 1; i++)
    for (let j = 0; j < round; j++) {
      const a = i * M + j,
        b = a + M;
      index[q++] = a;
      index[q++] = b;
      index[q++] = a + 1;
      index[q++] = a + 1;
      index[q++] = b;
      index[q++] = b + 1;
    }
  return { data, index, wall: inner, size: [N, M], reach: RING };
}
