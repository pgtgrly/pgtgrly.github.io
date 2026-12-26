/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything on the page is, in the wall’s own measure.
import { clamp } from './kit/shape.js';
import { G, gl, set, full, onto, P, led, A, bake, RES } from './stage.js';

export function measure(p, i) {
  const r = RES,
    a = bake(p, r, 0),
    b = G.target(a.w, a.h, { byte: true, sharp: true }),
    px = new Uint8Array(a.w * a.h * 4);
  onto(b);
  set(P.names, { tA: a });
  full();
  gl.readPixels(0, 0, a.w, a.h, gl.RGBA, gl.UNSIGNED_BYTE, px);
  a.drop();
  b.drop();
  const { w, h } = b,
    M = new Map(),
    map = (p.map = new Uint16Array(w * h));
  p.mw = w;
  p.mh = h;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const k = y * w + x,
        id = (map[k] = px[k * 4] + px[k * 4 + 1] * 256);
      if (!id) continue;
      let m = M.get(id);
      if (!m)
        M.set(
          id,
          (m = {
            rows: new Float32Array(h),
            sx: new Float32Array(h),
            l: new Int32Array(h).fill(1e9),
            r: new Int32Array(h).fill(-1),
            n: 0,
          }),
        );
      m.rows[y]++;
      m.sx[y] += x;
      m.n++;
      if (x < m.l[y]) m.l[y] = x;
      if (x > m.r[y]) m.r[y] = x;
    }
  p.holds.forEach((_, n) => {
    const o = led.things[p.off + n + 1],
      m = M.get(o.id);
    o.seen = !!m;
    if (!m) {
      Object.assign(o, {
        x: A / 2,
        ox: A / 2,
        top: 0.5,
        bottom: 0.5,
        fall: 0.5,
        w: 0.1,
        x0: 0,
        x1: A,
        cap: 0,
        own: [0, 0, 0],
        want: [0, 0, 0],
        lit: undefined,
        spare: 0,
        area: 0,
        level: () => 0.5,
        at: () => 0.5,
      });
      return;
    }
    const R = m.rows;
    let a = 0,
      b = h - 1;
    while (!R[a]) a++;
    while (!R[b]) b--;
    // where a stream falls in, and where it runs out
    const row = Math.min(b, a + 2);
    let xs = 0,
      c = 0;
    for (let x = m.l[row]; x <= m.r[row]; x++)
      if (map[row * w + x] === o.id) {
        xs += x;
        c++;
      } else if (c > 3) break;
      else {
        xs = 0;
        c = 0;
      }
    let X = Math.round(xs / Math.max(1, c)),
      f = row;
    while (f < b && map[(f + 1) * w + X] === o.id) f++;
    const lo = Math.max(a, b - 2);
    let bx = m.sx[lo] / Math.max(1, R[lo]);
    if (o.calm) {
      bx = w * 0.72;
    }
    const cum = new Float32Array(h + 1);
    for (let y = h - 1; y >= 0; y--) cum[y] = cum[y + 1] + R[y];
    const at = (v) => {
      v = clamp(v) * m.n;
      if (v <= 0) return (b + 1.2) / r;
      let lo = a,
        hi = b + 1;
      while (hi - lo > 1) {
        const k = (lo + hi) >> 1;
        cum[k] >= v ? (lo = k) : (hi = k);
      }
      const d = cum[lo] - cum[hi];
      return (hi - clamp((v - cum[hi]) / (d || 1))) / r - (v >= m.n * 0.9995 ? 0.004 : 0);
    };
    let L = w,
      Q = 0;
    for (let y = a; y <= b; y++) {
      L = Math.min(L, m.l[y]);
      Q = Math.max(Q, m.r[y]);
    }
    Object.assign(o, {
      x: X / r,
      ox: bx / r,
      top: a / r,
      bottom: b / r,
      fall: f / r,
      x0: L / r,
      x1: Q / r,
      w: (Q - L) / r,
      area: m.n / r / r,
      at,
      level: (l) => at(l.total(o) / o.cap),
    });
  });
}
