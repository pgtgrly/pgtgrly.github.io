/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Grapes, with a phone left among them, the studio’s bomb, the game’s letter blocks, and a candle just put out.
import * as T from './kit/three.min.js';
import {
  V,
  at,
  box,
  ball,
  turn,
  join,
  mesh,
  Many,
  pipe,
  paint,
  painted,
  sheet,
  drawn,
  can,
} from './kit/geo.js';
import { noise, rng, TAU } from './kit/shape.js';
import { bomb } from './kit/studio.js';
import { tiles } from './speller.js';
import { skull, block } from './shapes.js';

export function* grapes({ tall, first, S, hit, plain, shiny, put }) {
  {
    const [x, z] = tall ? [3.6, -8.2] : [4.55, -4.3],
      G = new Many(
        ball(0.29, 22, 16),
        new T.MeshPhysicalMaterial({
          roughness: 0.22,
          clearcoat: 0.6,
          clearcoatRoughness: 0.3,
          color: '#fff',
        }),
        130,
        { colours: true },
      );
    const R = rng(31),
      P = [];
    for (let t = 0; t < 5000 && P.length < 104; t++) {
      const a = R() * TAU,
        q = Math.sqrt(R()),
        py = 0.27 + R() * 1.9,
        lim = 1.85 * (1 - py / 2.75),
        px = Math.cos(a) * q * lim * 1.18,
        pz = Math.sin(a) * q * lim * 0.85;
      if (P.every((o) => Math.hypot(o[0] - px, o[1] - py, o[2] - pz) > 0.43)) P.push([px, py, pz]);
    }
    P.forEach(([a, b, c], i) => {
      G.put(x + a, b, z + c, R() * 3, R() * 3, 0, 0.92 + R() * 0.2, 1 + R() * 0.12, 0.95);
      const dark = a + noise(a, b, c) * 0.8 > -0.1;
      G.tint(
        i,
        new T.Color().setRGB(
          ...(dark
            ? [0.055 + R() * 0.06, 0.012, 0.055 + R() * 0.05]
            : [0.42 + R() * 0.12, 0.5 + R() * 0.1, 0.07]),
        ),
      );
    });
    S.add(G.done().mesh);
    S.add(
      mesh(
        paint(
          pipe(
            [
              [x, 1.9, z],
              [x + 0.1, 2.4, z - 0.1],
              [x + 0.5, 2.75, z - 0.2],
              [x + 0.95, 2.7, z - 0.3],
            ],
            0.055,
            7,
            12,
          ),
          '#4a3216',
          0.8,
        ),
        plain,
      ),
    );
    const leaf = (s, lx, ly, lz, ry, rx, c) => {
      const g = sheet(26, 26, (u, v) => {
        const a = (u - 0.5) * TAU,
          rr = v * (0.62 + 0.3 * Math.abs(Math.cos(a * 2.5)) ** 0.8 + 0.07 * Math.sin(a * 17));
        return [Math.sin(a) * rr, Math.cos(a) * rr + 0.2, -0.25 * rr * rr + 0.06 * Math.cos(a * 5) * v];
      });
      return at(paint(g, c, 0.55), lx, ly, lz, rx, ry, 0, s);
    };
    S.add(
      mesh(
        join([
          leaf(1.25, x - 1.0, 2.0, z + 0.5, -0.4, -0.5, '#3f6a1c'),
          leaf(1.0, x + 1.25, 1.7, z + 0.5, 0.6, -0.7, '#7d7a1e'),
          leaf(0.9, x + 0.4, 2.55, z - 0.1, 0.2, -0.3, '#527a24'),
        ]),
        painted({ side: T.DoubleSide, key: 'lf' }),
      ),
    );
    if (!first) {
      const g = new T.Group();
      g.add(mesh(join([paint(box(1.06, 2.1, 0.11, 0.09, 3), '#0d0e11', 0.15, 0.3)]), shiny));
      const t = drawn(256, 520, (q, W, H) => {
        const l = q.createLinearGradient(0, 0, 0, H);
        l.addColorStop(0, '#ff8f5a');
        l.addColorStop(0.5, '#e7466f');
        l.addColorStop(1, '#4b2a86');
        q.fillStyle = l;
        q.fillRect(0, 0, W, H);
        q.fillStyle = 'rgba(255,248,235,.94)';
        q.beginPath();
        q.roundRect(20, 118, W - 40, 88, 22);
        q.fill();
        q.fillStyle = '#ff5a1f';
        q.beginPath();
        q.arc(62, 162, 24, 0, 7);
        q.fill();
        q.fillStyle = '#5a4a44';
        q.fillRect(100, 142, 110, 11);
        q.fillRect(100, 166, 78, 11);
      });
      const s = new T.Mesh(
        new T.PlaneGeometry(0.94, 1.95),
        new T.MeshBasicMaterial({ map: t, color: new T.Color(1.15, 1.15, 1.15) }),
      );
      s.position.z = 0.058;
      s.userData.glow = 1;
      g.add(s);
      g.rotation.set(-0.32, -0.22, 0.16);
      const o = new T.Group();
      o.add(g);
      put(o, x - 0.25, 1.72, z + 1.02);
    }
  }
  yield;
  /* the bomb from the studio; there was a skull in that corner before it */
  {
    const [x, z] = tall ? [-3.0, -3.7] : [6.35, -2.75],
      s = tall ? 1.22 : 1.28;
    if (first) put(mesh(skull(), plain), x, 0, z, tall ? 0.35 : -0.35, 1.12);
    else {
      const b = bomb({ fine: 1.4 }),
        g = new T.Group();
      g.add(
        mesh(join([paint(b.body, '#0a0b0e', 0.16), paint(b.cap, '#15171c', 0.28, 0.5)]), shiny),
        mesh(join([paint(b.fuse, '#b98a4e', 0.85), paint(b.crack, '#f4f0e6', 0.5)]), plain),
      );
      const st = new T.Mesh(b.star, new T.MeshBasicMaterial({ color: new T.Color(3.2, 2.5, 1.5) }));
      st.geometry.translate(-b.end.x, -b.end.y, 0);
      st.scale.setScalar(1.15);
      st.position.copy(b.end);
      st.userData.glow = 1;
      g.add(st);
      const l = new T.PointLight('#ffb45a', 9, 6, 1.6);
      l.position.copy(b.end).add(V(0, 0.1, 0.3));
      g.add(l);
      put(g, x, s, z, tall ? 0.2 : -0.35, s);
      hit.bomb = [x, s, z];
      hit.spark = [x + b.end.x * s * 0.94, s + b.end.y * s, z];
    }
  }
  yield;
  /* the word game's letter blocks. The late ones were painted out: only a cleaning or a bang shows them */
  {
    const n = tiles.length,
      few = Math.min(1, 5 / Math.max(1, n)),
      mid = tall ? -1.505 : 4.605,
      z = tall ? -0.95 : -0.85;
    S.userData.er = new T.Group();
    hit.late = [];
    tiles.forEach(({ letter, late }, i) => {
      const b = block(letter, i % 2 === 1),
        x = mid + (i - (n - 1) / 2) * 1.1225 * few;
      b.position.set(x, 0, z + (i % 2 ? 0.08 : 0));
      b.rotation.y = [0.16, -0.12, 0.1, -0.17, 0.12][i % 5];
      b.scale.setScalar(few);
      (late ? S.userData.er : S).add(b);
      if (late) hit.late.push([x, 0.5 * few, z]);
    });
    hit.block = few; // how big they are: 1 is the size of five in a row
    S.add(S.userData.er);
    S.userData.er.visible = first;
  }
  /* a brass candlestick, just put out */
  if (!tall) {
    const g = join([
      paint(
        turn(
          [
            [0, 0],
            [0.72, 0],
            [0.78, 0.07],
            [0.7, 0.16],
            [0.24, 0.3],
            [0.14, 0.5],
            [0.26, 0.66],
            [0.13, 0.84],
            [0.1, 1.5],
            [0.22, 1.72],
            [0.12, 1.9],
            [0.17, 2.2],
            [0.42, 2.34],
            [0.44, 2.42],
            [0.16, 2.44],
            [0, 2.44],
          ],
          36,
        ),
        '#d9a23c',
        0.24,
        1,
      ),
      paint(at(can(0.145, 0.155, 1.5, 18), 0, 3.15, 0), '#ece0be', 0.6),
      paint(
        pipe(
          [
            [0, 3.88, 0],
            [0.01, 4.0, 0],
            [0.05, 4.1, 0.01],
          ],
          0.018,
          5,
          5,
        ),
        '#120d08',
        0.9,
      ),
    ]);
    put(mesh(g, plain), -7.25, 0, -5.0);
  }
}
