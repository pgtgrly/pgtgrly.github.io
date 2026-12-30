/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A way through places that somebody has set by hand: way([[u, [numbers], rests], …]).at(u). It never swings beyond a place, and
// where it `rests` it arrives and leaves softly.
export function way(keys) {
  const n = keys.length,
    many = keys[0][1].length,
    slope = keys.map(() => new Array(many).fill(0));
  for (let k = 1; k < n - 1; k++) {
    if (keys[k][2]) continue;
    const a = keys[k - 1],
      b = keys[k],
      c = keys[k + 1],
      h = b[0] - a[0],
      j = c[0] - b[0];
    for (let i = 0; i < many; i++) {
      const p = (b[1][i] - a[1][i]) / h,
        q = (c[1][i] - b[1][i]) / j;
      if (p * q <= 0) continue;
      const w = 2 * j + h,
        v = j + 2 * h;
      slope[k][i] = (w + v) / (w / p + v / q);
    }
  }
  return {
    at(u) {
      if (u <= keys[0][0]) return keys[0][1].slice();
      if (u >= keys[n - 1][0]) return keys[n - 1][1].slice();
      let k = 0;
      while (keys[k + 1][0] < u) k++;
      const [a, p] = keys[k],
        [b, q] = keys[k + 1],
        h = b - a,
        t = (u - a) / h,
        t2 = t * t,
        t3 = t2 * t,
        A = 2 * t3 - 3 * t2 + 1,
        B = (t3 - 2 * t2 + t) * h,
        C = 3 * t2 - 2 * t3,
        D = (t3 - t2) * h;
      return p.map((v, i) => A * v + B * slope[k][i] + C * q[i] + D * slope[k + 1][i]);
    },
  };
}
