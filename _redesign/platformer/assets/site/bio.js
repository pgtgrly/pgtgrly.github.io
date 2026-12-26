/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The second part: what he says about himself is a rope bridge over spilt coffee, one word to a plank.
import * as T from './kit/three.min.js';
import { clamp } from './kit/shape.js';
import { at, ball, can, Many, mesh } from './kit/geo.js';
import './pen.js';
import { planks } from './planks.js';
import { coffee } from './coffee.js';
import { cups } from './cup.js';

const { sin, cos, min, hypot, PI } = Math;

// the planks hang on each other: a step on one is felt by the next
const swing = (rows, dt, t) => {
  for (const row of rows) {
    const n = row.w.length;
    for (let i = 0; i < n; i++) {
      const w = row.w[i],
        l = row.w[i - 1]?.dy || 0,
        r = row.w[i + 1]?.dy || 0;
      w.vy += (-60 * w.dy + 34 * ((l + r) / 2 - w.dy) - w.vy * 3.0 + 0.8 * sin(t * 1.3 + i * 0.8)) * dt;
      w.dy += w.vy * dt;
      w.dy = clamp(w.dy, -0.6, 0.4);
      w.sp = (w.sp || 0) + (w.spin || 0) - ((w.da || 0) * 70 + (w.sp || 0) * 4) * dt;
      w.spin = 0;
      w.da += w.sp * dt;
    }
  }
};
// and the two ropes go from plank to plank
const tie = (rows, rope, knots, high) => {
  rope.clear();
  knots.clear();
  for (const row of rows) {
    for (const w of row.w) {
      w.G.position.set(w.cx, w.y0 + w.dy, high);
      w.G.rotation.z = w.a0 + w.da * 0.5;
      w.dm.position.copy(w.G.position);
      w.dm.position.z += 0.004;
      w.dm.rotation.z = w.G.rotation.z;
    }
    const ends = [
      row.A,
      ...row.w.flatMap((w) => {
        const c = cos(w.G.rotation.z),
          s = sin(w.G.rotation.z),
          X = w.G.position.x,
          Y = w.G.position.y,
          h = w.W / 2 - 0.06;
        return [
          [X - c * h, Y - s * h, s, c, w],
          [X + c * h, Y + s * h, s, c, w],
        ];
      }),
      row.B,
    ];
    for (let i = 0; i < ends.length; i += 2) {
      const a = ends[i],
        b = ends[i + 1],
        off = row.w[0].H * 0.32;
      for (const k of [-1, 1]) {
        const p = a[4] ? [a[0] - a[2] * off * k, a[1] + a[3] * off * k, high + 0.02] : [a[0], a[1], 0.82],
          q = b[4] ? [b[0] - b[2] * off * k, b[1] + b[3] * off * k, high + 0.02] : [b[0], b[1], 0.82],
          d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
          l = hypot(...d);
        rope.aim(...p, ...d, [1, 1, l]);
        for (const e of [p, q]) knots.put(e[0], e[1], e[2] + 0.02, 0, 0, 0, a[4] && b[4] ? 0.8 : 1);
      }
    }
  }
  rope.done();
  knots.done();
};
export function bio({ L, D, scene, tall, ledge, zone, boxed, zones, P, coin, clipG }) {
  const cx = P(30.6, 17),
    z = zone(cx, 0, P(27, 13.4), P(16.4, 27.4), { z: 0.9 }),
    Y0 = P(4.6, 8.6);
  z.floor = P(-6.6, -12);
  z.rest = P([cx + 7.4, 6.4], [cx - 3, 12.6]);
  const rows = [],
    rope = new Many(
      at(can(0.045, 0.045, 1, 7), 0, 0, 0.5, PI / 2),
      new T.MeshStandardMaterial({ color: '#c9a878', roughness: 0.95 }),
      150,
    ),
    knots = new Many(ball(0.085, 8, 6), rope.mesh.material, 90);
  scene.add(rope.mesh, knots.mesh);
  const paperM = D.paper([0.96, 0.95, 0.915], { pat: 1, cell: 0.07 });
  boxed(z, '.b-bio', P(cx - 11.6, cx - 5.45), P(Y0 + 2.5, Y0 + 2.6), P(23.4, 11.3), {
    fs: P(60, 55),
    lh: P(4.5, 4.15),
    own: 1,
    wait: 0.3,
  });
  planks({ L, D, scene, tall, ledge, P, clipG, cx, z, rows, paperM });
  z.tick = (dt) => {
    swing(rows, dt, D.t);
    tie(rows, rope, knots, z.z);
  };
  coffee({ scene, P, cx });
  cups({ D, scene, P, cx });
  // stepping stones up from the page
  const c1 = P(
    [
      [14.9, -6.6],
      [15.6, -4.0],
      [16.4, -1.6],
    ],
    [
      [8.7, -4.6],
      [9.6, -1.9],
      [8.9, 0.9],
    ],
  ).map(([a, b], i) => coin(z, a, b, i % 2 === 0, P(1, 0.85)));
  if (tall) {
    const y0 = 1.8,
      X = 9.55,
      n = 5;
    for (let i = 0; i < n; i++) {
      const m = mesh(clipG(['#d8322a', '#2a6fc4', '#e9a91c', '#3b9a55', '#d8322a'][i]), D.M);
      m.position.set(X, y0 + 0.95 + i * 1.42, 0.05);
      m.rotation.z = 0.1 * (i % 2 ? 1 : -1);
      scene.add(m);
    }
    L.ladders.push({ x: X, y0: 1.2, y1: Y0 + 0.35, zone: z });
  }
  z.path = (p) => {
    const led = (k) => rows[min(k, rows.length - 1)].led;
    if (!rows.length) return p.from(cx, 0).do('idle', 1);
    const pg = zones[0];
    p.from(pg.right - 0.15, pg.base)
      .jump(c1[0][0], c1[0][1], 0.7)
      .jump(c1[1][0], c1[1][1], 0.6)
      .jump(c1[2][0], c1[2][1], 0.6);
    if (!tall) {
      const l = led(1),
        u = led(0),
        X = z.chainX;
      p.jump(l.x0 + 0.3, l, 0.6)
        .mark('go')
        .walk(X, l, 5.2)
        .climb(u.at(u.x1) + 0.15, 4.4)
        .jump(u.x1 - 0.4, u, 0.35)
        .walk(cx + 3, u, 5)
        .do('stomp', 1.0, { f: -1 })
        .walk(cx - 6, u, 5)
        .do('look', 0.8, { f: -1 })
        .walk(u.x0 + 0.4, u, 5)
        .jump(l.x0 + 1.2, l, 0.4)
        .do('sit', 2.2, { f: 1 })
        .walk(l.x0 + 0.3, l)
        .mark('end')
        .walk(l.x1 - 0.2, l, 6.4);
    } else {
      p.jump(9.55, 2.2, 0.3).climb(Y0 + 0.4, 5);
      const run = () =>
        rows.forEach((q, i) => {
          const l = q.led,
            a = i % 2 ? l.x1 - 0.95 : l.x0 + 0.95,
            b = i % 2 ? l.x0 + 0.95 : l.x1 - 0.95;
          p.jump(a, l, i ? 0.35 : 0.5);
          if (i === 1) p.do('idle', 0.5, { f: -1 });
          p.walk(b, l, 5);
        });
      run();
      const l = rows[rows.length - 1].led;
      p.mark('go').do('look', 0.8, { f: 1 }).do('sit', 2.4, { f: 1 });
      const e0 = p.x,
        e1 = e0 < (l.x0 + l.x1) / 2 ? l.x1 - 0.95 : l.x0 + 0.95;
      p.walk(e1, l, 5).do('stomp', 1.0, { f: 1 }).walk(e0, l, 5).mark('end').walk(l.x1, l);
    }
  };

  z.exitY = P(1.65, 0);
  L.K1 = () => {
    const l = rows[rows.length - 1]?.led;
    return tall ? [l.x1, l.at(l.x1)] : [l.x1 - 0.3, l.at(l.x1 - 0.3)];
  };
}
