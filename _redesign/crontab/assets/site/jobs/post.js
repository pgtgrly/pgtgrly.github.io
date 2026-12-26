/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The post: three doves on wires, with a letter each.
import { rooms } from '../clock/rooms.js';
import { dove, letter } from '../parts/dolls.js';
import { W0, gold } from '../clock/stuffs.js';
import { mesh, can, join, at, ball } from '../kit/geo.js';
import { prop, pt, S0 } from './props.js';
import { mix } from '../kit/shape.js';

function post() {
  const R = rooms[4],
    hi = R.h / 2.1,
    B = [-0.72, 0, 0.72].map((x, i) => {
      const b = dove(W0, ['#fbf7ec', '#f7d9a8', '#dfe9f6'][i]);
      b.g.scale.setScalar(1.15);
      const l = mesh(letter(), W0);
      l.position.set(0.37, 0.0, 0);
      l.rotation.z = -0.2;
      b.g.add(l);
      const rod = mesh(can(0.013, 0.013, 2.1, 8), gold);
      rod.position.y = -1.15;
      b.g.add(rod);
      R.g.add(b.g);
      return b;
    });
  prop(
    R,
    join([
      ...[-0.9, -0.45, 0, 0.45, 0.9].map((x, i) =>
        pt(
          at(ball(0.3, 22, 16), x, 0.02 + (i % 2) * 0.05, -0.25 - (i % 2) * 0.2, 0, 0, 0, [1, 0.72, 0.6]),
          '#ffffff',
          0.7,
        ),
      ),
    ]),
  );
  R.act = (t) =>
    B.forEach((b, i) => {
      const k = S0(t, 0.1 + i * 0.25, 0.8 + i * 0.25),
        o = k * (1 + 0.12 * Math.sin((t - i * 0.25) * 9) * Math.exp(-Math.max(0, t - 0.6 - i * 0.25) * 3));
      b.g.position.set(
        [-0.72, 0, 0.72][i] + Math.sin(t * 0.9 + i * 2) * 0.06,
        mix(-0.3, [0.98, 1.42, 0.92][i] * hi, o) + Math.sin(t * 1.7 + i) * 0.05,
        -0.75 - (i % 2) * 0.15,
      );
      b.g.rotation.y = i === 2 ? Math.PI - 0.35 : 0.35;
      const f = Math.sin(t * 13 + i * 2);
      b.R.rotation.x = -0.35 - f * 0.65;
      b.L.rotation.x = 0.35 + f * 0.65;
    });
}
post();
