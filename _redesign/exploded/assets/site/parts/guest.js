/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who looks out of the window, where most watches have a moon: the featured app's own penguin if that is who it brings, and a moon if not.
import * as T from '../kit/three.min.js';
import { smin } from '../kit/shape.js';
import { plate, trace, disc, rod } from '../metal.js';
import { M } from '../finish.js';
import { guest } from '../speller.js';
import { MOON } from './where.js';
import { HANG } from './window.js';

const E = 33.5;
const cut = (f, r, z0, z1, b = 0.05) => {
  const q = trace(f, -r, -r, r, r, 0.045);
  return plate(q.outer[0], q.holes, z0, z1, b);
};

export const visitor = (add) => (guest === 'fizz' ? fizz(add) : moon(add));

function moon(add) {
  const p = add(
      'moon',
      cut((x, y) => Math.max(disc(x, y, 0, 0, 1.5), -disc(x, y, 0.72, 0.3, 1.18)), 2.3, 0, 0.3, 0.1),
      M.gold(),
      [MOON[0], MOON[1] - 0.1, 3.42],
      E,
      HANG,
    ),
    star = (x, y, r) => {
      const L = [];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + Math.PI / 2,
          k = i % 2 ? r * 0.45 : r;
        L.push([x + Math.cos(a) * k, y + Math.sin(a) * k]);
      }
      const m = new T.Mesh(plate(L, [], 0, 0.2, 0.04), M.gold());
      m.castShadow = m.receiveShadow = true;
      m.userData.part = p;
      p.mesh.add(m);
    };
  star(0.75, 0.45, 0.42);
  star(1.3, -0.45, 0.24);
}
function fizz(add) {
  const cut = (f, r, z0, z1, b = 0.05) => {
      const q = trace(f, -r, -r, r, r, 0.045);
      return plate(q.outer[0], q.holes, z0, z1, b);
    },
    body = (x, y) => smin(Math.hypot(x * 1.0, (y + 0.25) * 0.84) - 1.02, Math.hypot(x, y - 0.95) - 0.74, 0.5),
    g = new T.Group();
  const put = (f, mat, z0, z1, r = 2.3) => {
    const m = new T.Mesh(cut(f, r, z0, z1), mat);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const F = add(
    'fizz',
    cut(
      (x, y) => smin(body(x, y), rod(Math.abs(x), y, 0.85, 0.35, 1.42, -0.45, 0.3, 0.16), 0.12),
      2.3,
      0,
      0.28,
      0.09,
    ),
    M.fizz(),
    [MOON[0], MOON[1] - 0.1, 3.42],
    33.5,
    HANG,
  );
  put(
    (x, y) =>
      smin(
        Math.hypot(x * 1.12, (y + 0.35) * 0.92) - 0.78,
        Math.min(disc(x, y, -0.27, 1.0, 0.4), disc(x, y, 0.27, 1.0, 0.4)),
        0.2,
      ),
    M.white(),
    0.28,
    0.38,
  );
  for (const s of [-1, 1]) {
    put((x, y) => disc(x, y, s * 0.29, 1.08, 0.165), M.navy(), 0.2, 0.36);
    put((x, y) => disc(x, y, s * 0.29 + 0.055, 1.14, 0.062), M.white(), 0.3, 0.385);
    put((x, y) => Math.max(disc(x, y, s * 0.42, -1.42, 0.36), -(y + 1.5)), M.honey(), -0.02, 0.14);
  }
  put((x, y) => Math.max(Math.abs(x) * 0.95 - (y - 0.42) * 0.62, y - 0.8), M.honey(), 0.38, 0.52);
  for (const c of [...g.children]) {
    c.userData.part = F;
    F.mesh.add(c);
  }
}
