/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lift that takes the marbles back up to the first letter.
import { at, box, join, Many, turn } from '../kit/geo.js';
import { GAP } from '../run/track.js';
import { WALL } from '../run/lay.js';

export function lift(w, { put, walnutV, brass }) {
  const { M, scene, acts } = w;
  const L = M.lift,
    H = L.y1 - L.y0,
    sp = L.v * GAP,
    n = Math.ceil(H / sp) + 1;
  put(at(box(2.4, H + 5, 0.5, 0.1), L.x, (L.y0 + L.y1) / 2, WALL + 0.4), walnutV);
  const belt = [];
  for (const s of [-1, 1])
    belt.push(at(box(0.12, H + 2, 0.3, 0.03), L.x + s * 0.75, (L.y0 + L.y1) / 2, L.z - 0.5));
  put(join(belt), brass);
  const cup = new Many(
    join([
      at(
        turn(
          [
            [0, -0.42],
            [0.3, -0.38],
            [0.47, -0.1],
            [0.5, 0.06],
            [0.44, 0.06],
            [0.4, -0.1],
            [0.25, -0.32],
            [0, -0.34],
          ],
          20,
        ),
      ),
      at(box(1.4, 0.14, 0.2, 0.03), 0, -0.2, -0.5),
    ]),
    brass,
    n,
  );
  scene.add(cup.mesh);
  const pul = [];
  for (const h of [L.y0 - 1.2, L.y1 + 1]) {
    const p = put(
      at(
        turn(
          [
            [0, -0.3],
            [1, -0.3],
            [1.05, -0.2],
            [0.9, 0],
            [1.05, 0.2],
            [1, 0.3],
            [0, 0.3],
          ],
          36,
        ),
        0,
        0,
        0,
        Math.PI / 2,
      ),
      brass,
    );
    p.position.set(L.x, h, L.z - 0.6);
    pul.push(p);
  }
  acts.push(() => {
    const ph = (((w.clock - L.t0) % GAP) + GAP) % GAP;
    for (let i = 0; i < n; i++)
      cup.put(L.x, Math.min(L.y1 + 0.6, L.y0 + (i * GAP + ph) * L.v), L.z, 0, 0, 0, 1, 1, 1, i);
    cup.done();
    for (const p of pul) p.rotation.z = -w.clock * 5;
  });
  acts.at(-1)();
}
