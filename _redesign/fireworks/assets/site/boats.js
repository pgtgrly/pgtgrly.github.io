/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Boats that came to watch, the rail in front of the terrace and a train on the bridge.
import { LAND, HERE } from './land.js';
import { bend, S, PLACE } from './city.js';

export function boats({ g, put, lamp, BULB, bar, B }) {
  // boats that came to watch
  for (const [x, z, L, a] of [
    [-92, 214, 11, 0.3],
    [-240, 150, 9, -0.5],
    [66, 238, 8, 0.9],
    [-330, 300, 12, 0.1],
    [300, 330, 10, -0.7],
    [-128, 86, 7, 0.7],
    [430, 210, 11, 0.3],
    [-560, 210, 12, 0],
    [150, 74, 6.5, -0.2],
  ]) {
    const c = Math.cos(a),
      s = Math.sin(a),
      p = (u, v = 0) => [x + c * u + s * v, z - s * u + c * v];
    put('box', x, -0.2, z, L * 2, 1.7, L * 0.5, S.steel, { yaw: a, tone: 0.5 });
    put('box', ...[p(-L * 0.15)[0], 1.5, p(-L * 0.15)[1]], L * 1.1, 1.9, L * 0.36, S.train, {
      yaw: a,
      tone: 0.5,
      glow: 0.6,
    });
    put('box', p(-L * 0.15)[0], 3.4, p(-L * 0.15)[1], L * 1.2, 0.14, L * 0.42, S.steel, {
      yaw: a,
      tone: 0.6,
    });
    for (let u = -L; u <= L; u += 1.6) {
      const [q, w] = p(u, L * 0.24);
      lamp(q, 2.3, w, 0.16, BULB, -1);
      const [q2, w2] = p(u, -L * 0.24);
      lamp(q2, 2.3, w2, 0.16, BULB, -1);
    }
  }
  // the rail in front of the terrace
  {
    const at = (x) => bend(x) - 0.6;
    for (let x = HERE.x - 24; x <= HERE.x + 24; x += 2) {
      bar([x, LAND, at(x)], [x, LAND + 1.0, at(x)], 0.05, 0.05, S.steel, { tone: 0.2 });
      for (const h of [0.35, 0.68, 1.0])
        bar(
          [x, LAND + h, at(x)],
          [x + 2, LAND + h, at(x + 2)],
          h > 0.9 ? 0.075 : 0.03,
          h > 0.9 ? 0.05 : 0.03,
          S.steel,
          { tone: 0.3 },
        );
    }
  }
  const T = (PLACE.train = { f: B.f, first: 0 });
  T.first = g.list.box.copies.length / 16;
  for (let i = 0; i < 7; i++)
    bar(B.at(i * 15.6, 0, B.y + 2.3), B.at(i * 15.6 + 15, 0, B.y + 2.3), 3, 3.5, S.train, {
      tone: 0.4,
      glow: 1,
      id: 0.99,
    });
}
