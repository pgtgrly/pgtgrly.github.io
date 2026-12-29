/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pages themselves. They swing when somebody lands on them.
import * as T from './kit/three.min.js';
import { clamp } from './kit/shape.js';
import { at, can, turn, mesh } from './kit/geo.js';
import { hear } from './noise.js';

const { sin, cos, abs, max, PI } = Math;

export function sheets({ D, scene, tall, ledge, boxed, P, topOf, cx, z }) {
  const w = P(7.9, 10.95),
    h = P(4.75, 3.99),
    kinds = [
      [[0.95, 0.945, 0.91], 1],
      [[0.98, 0.9, 0.5], 2],
      [[0.94, 0.94, 0.95], 3],
      [[0.8, 0.62, 0.42], 4],
      [[0.95, 0.945, 0.915], 2],
    ];
  const pos = P(
      [
        [cx - 8.65, 3.35],
        [cx + 0.05, 4.1],
        [cx + 8.7, 3.2],
        [cx - 4.3, -4.05],
        [cx + 4.7, -4.25],
      ],
      [
        [cx + 1.15, 9.35],
        [cx - 1.15, 5.15],
        [cx + 1.15, 0.95],
        [cx - 1.15, -3.25],
        [cx + 1.15, -7.45],
      ],
    ),
    order = P([3, 0, 1, 2, 4], [4, 3, 2, 1, 0]),
    pages = pos.map(([X, Y], i) => {
      const [c, pat] = kinds[i],
        zz = 0.1 + i * 0.05,
        m = D.paper(c, { pat, ox: X - w / 2, oy: Y + h / 2 - 0.35 }),
        ms = D.sheet(X, Y, w, h, zz, m, { lift: 0.35, corner: [i % 2 ? 1 : -1, -1] }),
        top = Y + h / 2,
        bx = X + w / 2 - P(1.35, 1.5),
        b = new T.Group();
      b.add(
        mesh(
          at(can(0.74, 0.8, 0.24, 40), 0, 0, 0.12, PI / 2),
          new T.MeshPhysicalMaterial({ color: '#23262c', roughness: 0.4 }),
        ),
        mesh(
          at(
            turn(
              [
                [0, -0.1],
                [0.56, -0.1],
                [0.56, 0.08],
                [0.5, 0.22],
                [0.3, 0.32],
                [0, 0.34],
              ],
              40,
            ),
            0,
            0,
            0.26,
            PI / 2,
          ),
          new T.MeshPhysicalMaterial({
            color: ['#e0301e', '#2a6fc4', '#e9a91c', '#3b9a55', '#ff5a1f'][i],
            roughness: 0.22,
            clearcoat: 1,
          }),
        ),
      );
      b.position.set(bx, top + 0.05, zz);
      b.scale.setScalar(P(1, 0.95));
      scene.add(b);
      const o = { i, X, Y, top, zz, m: ms, bx, b, press: 0, v: 0, up: 0, uv: 0 };
      ledge(z, topOf(X - w / 2 + 0.05, X + w / 2 - 0.05, top), {
        z: zz + 0.02,
        page: o,
        land: (x, G) => {
          o.uv -= 1.2;
        },
      });
      ledge(
        z,
        Array.from({ length: 7 }, (_, k) => {
          const a = PI * (0.86 - (0.72 * k) / 6);
          return [bx + cos(a) * 0.72, top + 0.05 + sin(a) * 0.72];
        }),
        {
          z: zz + 0.5,
          page: o,
          dip: () => -o.press * 0.12,
          press: () => {
            o.v += 90 * D.dt;
            o.hit = 1;
          },
          land: () => {
            o.v += 9;
            hear('key', bx, { pitch: 0.55 });
            o.uv += 3;
          },
        },
      );
      // Start the ink below the pin. On the shorter sheets, bring the
      // lines a little closer so three full-size lines and the date fit.
      const inset = P(0.95, 0.8);
      boxed(z, `.b-post${i + 1}`, X - w / 2 + 0.85, top - inset, w - P(1.5, 1.4), {
        z: zz + 0.006,
        fs: P(26, 35),
        ...(tall ? { lh: 0.73 } : {}),
        h: h - inset - P(0.25, 0.1),
        wait: 0.1 + i * 0.1,
      });
      return o;
    });
  const orig = pages.map((o) => o.m.geometry.attributes.position.array.slice());
  z.tick = (dt, G) => {
    for (const o of pages) {
      o.v += (-300 * o.press - 22 * o.v) * dt;
      o.press = clamp(o.press + o.v * dt, 0, 1);
      o.b.children[1].position.z = -o.press * 0.2;
      const want = o.hit ? 1 : 0;
      o.hit = 0;
      o.hold = want ? 0.5 : max(0, (o.hold || 0) - dt);
      o.uv += ((o.hold > 0 ? 0.9 : 0) - o.up) * 40 * dt - o.uv * 6 * dt;
      o.up += o.uv * dt;
      if (abs(o.up - (o.was || 0)) > 0.004) {
        o.was = o.up;
        const p = o.m.geometry.attributes.position,
          a = orig[o.i],
          sx = o.i % 2 ? 1 : -1;
        for (let k = 0; k < p.count; k++) {
          const x = a[k * 3],
            y = a[k * 3 + 1],
            d = max(0, (x * sx) / w - y / h - 0.42) / 0.58;
          p.setZ(k, a[k * 3 + 2] + d * d * o.up * 2.6);
        }
        p.needsUpdate = true;
        o.m.geometry.computeVertexNormals();
      }
    }
  };
  return { w, h, order, pages };
}
