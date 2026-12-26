/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two halves of leather, bent as if there were a wrist, and a buckle.
import * as T from '../kit/three.min.js';
import { mix, clamp } from '../kit/shape.js';
import { join, pipe } from '../kit/geo.js';
import { plate, spin } from '../metal.js';
import { M } from '../finish.js';
import { rr, alongX } from './where.js';
export function strap(add) {
  /* strap: two halves of leather, bent as if there were a wrist */
  const bend = (g) => {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i),
        u = Math.max(0, y - 4) / 78;
      p.setXYZ(i, p.getX(i), y - u * u * u * 6, p.getZ(i) - u * u * 26);
    }
    g.computeVertexNormals();
    return g;
  };
  // a padded section, swept along: top, painted edge, lining
  const wide = (y, len, w0, w1, tip) => {
      let w = mix(w0, w1, clamp(y / 50));
      const a = w * 0.6;
      if (tip && y > len - a) w *= Math.sqrt(Math.max(0.0008, 1 - ((y - len + a) / a) ** 2));
      return w / 2;
    },
    top = (x, y, h, len) =>
      1.05 +
      1.25 *
        (1 - clamp((y - 8) / (len - 20)) * 0.72) *
        (1 - Math.min(1, Math.abs(x) / h) ** 3.2) *
        Math.min(1, h / 6);
  const strapOf = (len, w0, w1, tip) => {
    const P = [],
      K = [],
      U = [],
      I = [],
      prof = [];
    for (let i = 0; i <= 30; i++) prof.push([1 - i / 15, 0]);
    for (let i = 1; i < 6; i++) prof.push([-1, i / 6]);
    for (let i = 0; i <= 8; i++) prof.push([-1 + i / 4, 2]);
    for (let i = 1; i < 6; i++) prof.push([1, 1 - i / 6 + 1e-3, 1]);
    const n = prof.length,
      V = 150;
    for (let j = 0; j <= V; j++) {
      const v = j / V,
        y = len * (tip ? mix(v, 1 - (1 - v) ** 2.2, 0.55) : v),
        h = wide(y, len, w0, w1, tip);
      prof.forEach(([a, k], i) => {
        let x, z, kk;
        if (k === 0) {
          x = a * (h - 0.34 * Math.min(1, h));
          z = top(x, y, h, len);
          kk = 0;
        } else if (k === 2) {
          x = a * (h - 0.4 * Math.min(1, h));
          z = -1.1;
          kk = 2;
        } else {
          const f = k > 1 ? k - 1 : k,
            t = (f - 0.5) * Math.PI;
          x = a * (h - 0.34 * Math.min(1, h) + Math.cos(t) * 0.34 * Math.min(1, h));
          z = mix(1.05, -1.1, f);
          kk = 1;
        }
        P.push(x, y, z);
        K.push(kk);
        U.push(h - Math.abs(x), y);
      });
      if (j)
        for (let i = 0; i < n; i++) {
          const o = (j - 1) * n,
            q = (i + 1) % n;
          I.push(o + i, o + n + i, o + n + q, o + i, o + n + q, o + q);
        }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array(U), 2));
    g.setAttribute('aK', new T.BufferAttribute(new Float32Array(K), 1));
    g.setIndex(I);
    return g;
  };
  for (const s of [1, -1]) {
    const up = s > 0,
      len = up ? 66 : 92,
      w0 = 19.6,
      w1 = 16.4,
      st = [];
    for (const sx of [-1, 1])
      for (let y = 5.7; y < len - (up ? 4 : 12); y += 2.7) {
        const h = wide(y, len, w0, w1, !up),
          x = sx * (h - 1.7),
          g = new T.CapsuleGeometry(0.23, 1.75, 4, 8);
        g.rotateZ(sx * 0.14);
        g.rotateX(-0.02);
        g.translate(x, y, top(x, y, h, len) + 0.02);
        st.push(g);
      }
    const put = (g) => {
        bend(g);
        if (!up) g.rotateZ(Math.PI);
        return g;
      },
      o = { out: [0, s * 13], more: { front: false, strap: s } },
      y0 = s * 22.4;
    const strap = add(
        'strap',
        put(strapOf(len, w0, w1, !up)),
        up ? M.leather() : M.leather2(),
        [0, y0, -2.0],
        -78,
        o,
      ),
      th = new T.Mesh(put(join(st)), M.thread());
    th.castShadow = th.receiveShadow = true;
    th.userData.part = strap;
    strap.mesh.add(th);
    add(
      'bar',
      alongX(
        spin(
          [
            [0, -10.6],
            [0.25, -10.6],
            [0.25, -9.9],
            [0.62, -9.8],
            [0.62, -8.6],
            [0.5, -8.4],
            [0.5, 8.4],
            [0.62, 8.6],
            [0.62, 9.8],
            [0.25, 9.9],
            [0.25, 10.6],
            [0, 10.6],
          ],
          20,
        ),
      ),
      M.steel(),
      [0, s * 23.9, -2.2],
      -78,
      { out: [0, s * 5.5], more: { front: false, strap: s } },
    );
    if (up) {
      const zb = (u) => -2 - u * u * 26,
        B = pipe(
          [
            [-9.6, 0, 0],
            [-9.8, 6, 0],
            [-8, 8.6, 0.3],
            [0, 9.2, 0.5],
            [8, 8.6, 0.3],
            [9.8, 6, 0],
            [9.6, 0, 0],
            [0, -0.6, 0],
          ],
          0.85,
          12,
          120,
          true,
        );
      const y = 66,
        u = (y - 4) / 78,
        tilt = -Math.atan((u * 52) / 78);
      B.rotateX(tilt);
      add('buckle', B, M.steel(), [0, 22.4 + y - u ** 3 * 6, zb(u)], -78, {
        out: [0, 22],
        more: { front: false, strap: s },
      });
      const tg = pipe(
        [
          [0, -0.4, 0.6],
          [0, 4, 0.95],
          [0, 9.6, 1.25],
        ],
        0.55,
        10,
        24,
      );
      tg.rotateX(tilt);
      add('tongue', tg, M.steel(), [0, 22.4 + y - u ** 3 * 6, zb(u)], -78, {
        out: [0, 26],
        more: { front: false, strap: s },
      });
      for (const yy of [50, 57]) {
        const v = (yy - 4) / 78,
          k = plate(rr(9.2, 2.6, 1.2), [rr(8.5, 1.9, 0.8)], -1.6, 1.6, 0.3);
        k.rotateX(Math.PI / 2 - Math.atan((v * 52) / 78));
        add('keeper', k, M.keeper(), [0, 22.4 + yy - v ** 3 * 6, zb(v)], -78, {
          out: [0, 13],
          more: { front: false, strap: s },
        });
      }
    }
  }
}
