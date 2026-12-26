/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What hangs in the air of it: sunlight through the windows, dust, brass chandeliers on long cables.
import * as T from './kit/three.min.js';
import { at, box, ball, turn, join, mesh, Many, pipe, paint, sheet, can } from './kit/geo.js';
import { mix, TAU } from './kit/shape.js';

export function air({ S, plain, BAY, N, side, DIR, dots }) {
  // the sun only gets in through the windows: a wall nobody sees, with holes in it, and the light hanging in the dust below each one
  {
    const L = [],
      x = -side,
      dust = [];
    for (let k = -2; k < N; k++) {
      const z = -1.8 - (k + 0.5) * BAY;
      L.push(at(box(0.1, 40, BAY - 2.7), x, 20, z - BAY / 2), at(box(0.1, 1.9, 2.7), x, 0.95, z));
      for (let i = 0; i < 10; i++) {
        const a = -1.35 + (i + 0.5) * 0.27,
          y = 6 + 1.9 * Math.sqrt(1 - (a / 1.35) ** 2);
        L.push(at(box(0.1, 32, 0.28), x, y + 16, z + a));
      }
      for (const y of [3.2, 4.7, 6.2]) L.push(at(box(0.1, 0.16, 2.7), x, y, z));
      L.push(at(box(0.1, 6, 0.16), x, 4.5, z));
      if (k >= 0 && k < 5)
        for (let i = 0; i < 6; i++) {
          const a = -1.2 + i * 0.48,
            q = (y) => {
              const t = y / DIR.y;
              return [x - DIR.x * t, 0, z + a - DIR.z * t];
            },
            lo = q(1.9),
            hi = q(7.4);
          dust.push(
            sheet(1, 1, (u, v) => {
              const y = mix(1.9, 7.4, v),
                g = v < 0.5 ? lo : hi;
              return u < 0.5 ? [x, y, z + a] : [g[0], 0, g[2]];
            }),
          );
        }
    }
    const m = mesh(
      join(L),
      new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }),
    );
    m.castShadow = true;
    S.add(m);
    S.userData.shut = m;
    const d = new T.Mesh(
      join(dust),
      new T.MeshBasicMaterial({
        color: new T.Color('#ffe2ae'),
        transparent: true,
        opacity: 0.02,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    d.renderOrder = 5;
    S.add(d);
  }
  const D = new Many(box(0.045, 0.03, 0.03), new T.MeshBasicMaterial({ color: '#fff' }), dots.length, {
    shadow: false,
    receive: false,
    colours: true,
  });
  dots.forEach(([x, y, z, k], i) => {
    D.put(x, y, z);
    D.mesh.instanceColor.setXYZ(
      i,
      ...(k < 0.5 ? [2.6, 1.5, 0.3] : k < 0.86 ? [0.3, 2.4, 0.9] : [0.5, 1.4, 2.8]),
    );
  });
  S.add(D.done().mesh);
  // brass chandeliers on long cables
  for (const [x, z, y] of [
    [-0.2, -13, 6.6],
    [0, -24.2, 6.2],
  ]) {
    const L = [
      paint(at(can(0.018, 0.018, 9, 6), 0, 5, 0), '#2a1d10', 0.8),
      paint(
        at(
          turn(
            [
              [0, -0.6],
              [0.22, -0.45],
              [0.28, -0.25],
              [0.1, -0.05],
              [0.12, 0.3],
              [0.2, 0.45],
              [0.05, 0.6],
              [0, 0.6],
            ],
            24,
          ),
          0,
          0,
          0,
        ),
        '#d9a336',
        0.25,
        1,
      ),
    ];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU,
        c = Math.cos(a),
        s = Math.sin(a);
      L.push(
        paint(
          pipe(
            [
              [0, -0.1, 0],
              [c * 0.4, -0.35, s * 0.4],
              [c * 0.8, -0.22, s * 0.8],
              [c * 0.95, 0.08, s * 0.95],
            ],
            0.025,
            6,
            12,
          ),
          '#d9a336',
          0.25,
          1,
        ),
        paint(at(can(0.03, 0.03, 0.22, 8), c * 0.95, 0.2, s * 0.95), '#f4ead2', 0.6),
        paint(at(ball(1, 8, 6), c * 0.95, 0.38, s * 0.95, 0, 0, 0, [0.03, 0.07, 0.03]), '#ffc766', 0.5, 0, 5),
      );
    }
    S.add(at(mesh(join(L), plain).translateX(x).translateY(y).translateZ(z)));
  }
}
