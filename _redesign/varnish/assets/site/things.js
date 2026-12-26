/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What lies on the ledge: a laptop or the book it was going to be, a pear, a cable, white linen, a pewter dish, a lemon.
import * as T from './kit/three.min.js';
import { at, box, ball, turn, join, mesh, pipe, paint, painted, sheet, blob, drawn } from './kit/geo.js';
import { mix, noise, rng, smooth, smin, egg, TAU } from './kit/shape.js';
import { fetch, frozen } from './kit/mascot.js';
import { colours, lin, lerp } from './paints.js';
import { pear, OLD, pages } from './shapes.js';

export function* things({ tall, first, strip, S, plain, shiny, put }) {
  {
    const g = new T.Group();
    if (first) g.add(mesh(at(pages(), 0, 0.1, 0.2), painted({ side: T.DoubleSide, key: 'pg' })));
    else {
      const metal = [paint(at(box(4.8, 0.15, 3.3, 0.07), 0, 0.085, 0), '#c9c5ba', 0.32, 0.85)],
        keys = [];
      metal.push(paint(at(box(1.5, 0.01, 0.95), 0, 0.165, 1.08), '#b4b0a6', 0.3, 0.85));
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 14; i++)
          keys.push(
            paint(
              at(box(0.265, 0.05, 0.25, 0.03, 1), -1.98 + i * 0.305, 0.175, -1.12 + j * 0.3),
              '#17181b',
              0.5,
            ),
          );
      keys.push(paint(at(box(4.36, 0.012, 1.62), 0, 0.158, -0.52), '#232427', 0.5));
      g.add(mesh(join([...metal, ...keys]), plain));
      const lid = new T.Group();
      lid.add(
        mesh(
          join([
            paint(at(box(4.8, 3.2, 0.1, 0.05), 0, 1.6, 0), '#c3bfb4', 0.32, 0.85),
            paint(at(box(4.72, 3.12, 0.02), 0, 1.6, 0.055), '#050506', 0.15),
          ]),
          plain,
        ),
      );
      const code = drawn(1024, 660, (x, W, H) => {
        const q = x.createLinearGradient(0, 0, W, H);
        q.addColorStop(0, '#0f5a68');
        q.addColorStop(1, '#08303f');
        x.fillStyle = q;
        x.fillRect(0, 0, W, H);
        const R = rng(4),
          C = ['#ffd36b', '#ff7a4d', '#a8f0d8', '#e9fbff', '#6fd0ff'];
        x.lineCap = 'round';
        x.lineWidth = 17;
        for (let i = 0; i < 15; i++) {
          let a = 70 + [0, 1, 2, 2, 1, 2, 3, 3, 2, 1, 0, 0, 1, 2, 1][i] * 52;
          const n = 1 + ((R() * 4) | 0);
          for (let k = 0; k < n; k++) {
            const l = 40 + R() * 170;
            if (a + l > W - 60) break;
            x.strokeStyle = C[(R() * 5) | 0];
            x.beginPath();
            x.moveTo(a, 52 + i * 40);
            x.lineTo(a + l, 52 + i * 40);
            x.stroke();
            a += l + 38;
          }
        }
      });
      const s = new T.Mesh(
        new T.PlaneGeometry(4.5, 2.9),
        new T.MeshBasicMaterial({ map: code, color: new T.Color(1.35, 1.35, 1.35) }),
      );
      s.position.set(0, 1.62, 0.068);
      s.userData.glow = 1;
      lid.add(s);
      lid.position.set(0, 0.16, -1.62);
      lid.rotation.x = -0.3;
      g.add(lid);
      const p = new T.PointLight('#8fe0ff', 16, 9, 1.6);
      p.position.set(0, 1.5, 0.9);
      g.add(p);
    }
    tall ? put(g, -1.75, 1.42, -7.4, 0.3, 1.12) : put(g, -4.0, 0, -3.35, 0.4, 1.14);
    if (tall) {
      const B = [
        ['#5a2a17', 5.9, 0.55, 4.4, 0.1],
        ['#23402f', 5.6, 0.45, 4.2, 0.24],
        ['#7a5a22', 5.2, 0.42, 3.9, 0.34],
      ];
      let y = 0;
      for (const [c, a, h, d, ry] of B) {
        const q = join([
          paint(at(box(a, h * 0.16, d, 0.04), 0, h * 0.08, 0), c, 0.6),
          paint(at(box(a, h * 0.16, d, 0.04), 0, h * 0.92, 0), c, 0.6),
          paint(at(box(a - 0.25, h * 0.72, d - 0.25, 0.02), 0.05, h * 0.5, 0), '#d8c69a', 0.9),
          paint(at(box(0.18, h, d, 0.08), -a / 2 + 0.05, h / 2, 0), c, 0.55),
        ]);
        put(mesh(q, plain), -1.75, y, -7.4, ry);
        y += h;
      }
    }
  }
  yield;
  /* half a pear; or a whole one */
  put(
    mesh(pear(!first), plain),
    ...(tall ? [-0.35, 0, -3.5] : [-1.05, 0, -1.5]),
    first ? 0.4 : -0.25,
    tall ? 1.0 : 1.06,
  );
  yield;
  /* a cable, lying there like an eel */
  {
    const X = tall ? 3.75 : -6.95,
      d = tall ? -1 : 1,
      P = [],
      n = 46;
    P.push([X + d * 2.6, 0.1, -2.9], [X + d * 1.9, 0.1, -2.2]);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU * 2.6 + 1.0,
        q = 1.02 - (i / n) * 0.3;
      P.push([
        X + Math.cos(a) * q * 1.0,
        0.11 + (i / n) * 0.34 + 0.05 * Math.sin(i),
        -1.45 + Math.sin(a) * q * 0.8,
      ]);
    }
    const e = X - d * 0.52;
    if (tall) P.push([X - 0.2, 0.3, -0.45], [X - 0.75, 0.16, -0.38], [X - 1.25, 0.12, -0.55]);
    else
      P.push(
        [e, 0.4, -0.55],
        [e - d * 0.06, 0.16, -0.02],
        [e - d * 0.06, -0.16, 0.16],
        [e - d * 0.02, -0.36, 0.19],
        [e + d * 0.1, -0.52, 0.24],
      );
    const L = [
      paint(pipe(P, 0.092, 9, 300), '#101216', 0.22),
      ...(tall
        ? [
            paint(at(box(0.44, 0.24, 0.24, 0.07), X - 1.45, 0.14, -0.62, 0, 0.5), '#0c0d10', 0.3),
            ...[-1, 1].map((s) =>
              paint(
                at(box(0.26, 0.05, 0.05, 0.01), X - 1.77, 0.14, -0.8 + s * 0.07, 0, 0.5),
                '#d9cfae',
                0.2,
                1,
              ),
            ),
          ]
        : [
            paint(at(box(0.3, 0.44, 0.2, 0.07), e + d * 0.2, -0.68, 0.26, 0, 0, d * 0.5), '#0c0d10', 0.3),
            ...[-1, 1].map((s) =>
              paint(
                at(
                  box(0.045, 0.26, 0.05, 0.01),
                  e + d * 0.34 + s * 0.07,
                  -0.97 + s * d * 0.035,
                  0.26,
                  0,
                  0,
                  d * 0.5,
                ),
                '#d9cfae',
                0.2,
                1,
              ),
            ),
          ]),
    ];
    S.add(mesh(join(L), painted({ coat: 0.8, key: 'cb' })));
  }
  yield;
  /* white linen under the dish */
  {
    const cx = tall ? 1.7 : 1.5,
      cz = tall ? -4.6 : -2.9,
      a = tall ? 3.0 : 3.7,
      b = tall ? 2.6 : 2.5,
      h = (x, z) => {
        const u = x * 0.86 + z * 0.5,
          v = z * 0.86 - x * 0.5,
          q = 1 - Math.abs(noise(u * 1.05 + 3, v * 0.32, 5)),
          p = 1 - Math.abs(noise(u * 0.5 + 7, v * 1.3, 8)),
          m = Math.hypot(x / a, z / b),
          flat = smooth(0.42, 0.75, m);
        return 0.05 + flat * (Math.pow(q, 5) * 0.62 + Math.pow(p, 6) * 0.42) * smooth(1.08, 0.8, m);
      };
    const g = sheet(170, 130, (u, v) => {
      const X = (u - 0.5) * 2,
        Z = (v - 0.5) * 2,
        k = 1 + 0.12 * noise(X * 2, Z * 2, 9),
        sq = Math.max(Math.abs(X), Math.abs(Z)) || 1,
        m = Math.hypot(X, Z) / sq,
        x = (X / mix(1, m, 0.55)) * a * k,
        z = (Z / mix(1, m, 0.55)) * b * k;
      return [cx + x, Math.max(0.03, h(x, z)), cz + z];
    });
    S.add(
      mesh(
        colours(g, (x, y, z) => {
          const n = noise(x * 3, z * 3, 1) * 0.05;
          return [0.8 + n, 0.75 + n, 0.64 + n, 0.85];
        }),
        painted({ side: T.DoubleSide, key: 'ln' }),
      ),
    );
  }
  yield;
  /* a pewter dish, and somebody standing on it */
  {
    const [x, z] = tall ? [1.75, -4.7] : [1.35, -3.15],
      dish = turn(
        [
          [0, 0.1],
          [1.18, 0.1],
          [1.3, 0.15],
          [1.42, 0.3],
          [1.98, 0.4],
          [2.04, 0.45],
          [2.0, 0.48],
          [1.42, 0.39],
          [1.26, 0.26],
          [1.1, 0.2],
          [0, 0.2],
        ],
        72,
      );
    put(mesh(paint(dish, '#b9b5a8', 0.34, 0.45), plain), x, 0.06, z);
    if (!first) {
      const sat = fetch({ skin: OLD, seed: 3 }).look(-0.25, 0.1).pose('sit', { snap: true });
      put(mesh(frozen(sat), shiny), x, 0.2, z, 0.45, tall ? 1.7 : 1.75);
    } else {
      const L = [];
      for (let i = 0; i < 5; i++)
        L.push(
          paint(
            at(ball(0.52, 20, 14), Math.cos(i * 1.4) * 0.62, 0.55, Math.sin(i * 1.4) * 0.5),
            '#c07a2a',
            0.5,
          ),
        );
      L.push(paint(at(ball(0.52, 20, 14), 0, 1.15, 0), '#c07a2a', 0.5));
      put(mesh(join(L), plain), x, 0.1, z);
    }
  }
  yield;
  /* a lemon with its peel hanging over the edge */
  {
    const [x, z] = tall ? [1.95, -1.55] : [0.2, -0.95],
      yel = lin('#f0c010'),
      g = blob(
        (a, b, c) =>
          Math.max(
            smin(egg(a, b, c, 0, 0, 0, 0.66, 0.5, 0.5), egg(a, b, c, -0.62, 0, 0, 0.18, 0.13, 0.13), 0.16) +
              0.01 * noise(a * 16, b * 16, c * 16),
            a - 0.3,
          ),
        [-0.95, -0.6, -0.6],
        [0.5, 0.6, 0.6],
        0.04,
      );
    colours(g, (a, b, c) => {
      const cut = smooth(0.27, 0.295, a),
        q = Math.hypot(b, c),
        an = Math.atan2(c, b),
        seg = Math.abs(Math.sin(an * 4.5)),
        fl =
          q > 0.4
            ? lin('#f6eec8')
            : lerp(lin('#f2cf50'), lin('#fbf2c4'), smooth(0.22, 0.05, seg) * smooth(0.02, 0.1, q));
      return [...lerp(yel, fl, cut), mix(0.42, 0.3, cut)];
    });
    put(mesh(g, painted({ coat: 0.5, key: 'lm' })), x, 0.5, z, -0.55);
    const rib = (inner) =>
      sheet(90, 4, (u, v) => {
        const a = u * 7.5 + 0.6,
          k = smooth(0.0, 0.34, u),
          R = 0.5 * (1 - 0.15 * u),
          fall = Math.max(0, u - 0.3) * (tall ? 1.1 : 2.6),
          px = x + 0.52 + Math.cos(a) * R * 0.72 + u * 0.15,
          pz = Math.min(z + 0.3 + u * 2.4, 0.42) + Math.sin(a) * R * 0.55 * mix(1, 0.75, k),
          py = 0.42 - fall + (v - 0.5) * 0.26;
        return [
          px + (inner ? -Math.cos(a) * 0.03 : 0),
          Math.max(pz < -0.02 ? 0.06 : -9, py),
          pz + (inner ? -Math.sin(a) * 0.03 : 0),
        ];
      });
    if (!strip)
      S.add(
        mesh(
          join([paint(rib(false), '#eeb90e', 0.42), paint(rib(true), '#f4eac4', 0.8)]),
          painted({ side: T.DoubleSide, key: 'rb' }),
        ),
      );
  }
  yield;
}
