/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cage round the star.
import * as T from './kit/three.min.js';
import { mix, TAU } from './kit/shape.js';
import { V, at, pipe, turn } from './kit/geo.js';
import { box, faces, thin } from './lean.js';
import { ngon, mould, cornice, column, plate, spire, rect } from './shapes.js';
import { STAR } from './place.js';

/* what holds it: eight stone ribs that bend like a Gothic vault, on a drum of lotus columns, with brass rings that used to turn */
export function cage(bag) {
  const b = bag.in(0, 0, 0),
    C = STAR[1];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + TAU / 16,
      q = b.in(0, 0, 0, a),
      pts = [];
    for (let k = 0; k <= 16; k++) {
      const t = k / 16,
        th = mix(-1.02, 1.36, t),
        r = 15.2 + 1.4 * Math.cos(th * 2);
      pts.push(V(Math.cos(th) * r, C + Math.sin(th) * r * 1.06, 0));
    }
    const rib = pipe(pts, (t) => 0.95 * mix(1.1, 0.55, t), 6, 32),
      line = pipe(
        pts.map((p) => p.clone().add(V(-0.75, 0, 0))),
        0.16,
        4,
        28,
      );
    q.pair('pale', rib, thin(rib, 4, 3));
    q.pair('gold', line, thin(line, 3, 4));
    q.in(9.6, 0, 0).pair('pale', column('lotus', 7.2, 1.15), column('lotus', 7.2, 1.15, 0));
    q.put('carve', at(box(5.2, 1.2, 3.2, 0.08, 1), 9.4, 7.7, 0));
    q.in(17.2, 0, 0).put(
      'sand',
      mould(rect(3.4, 3), [
        [0.8, 0],
        [0.8, 1.6],
        [0.3, 2.2],
        [0, 14],
        [-0.4, 15],
        [-0.6, 22],
      ]),
    );
    q.in(17.2, 22, 0).put('pale', spire(1.1, 7, 4));
    q.put(
      'sand',
      plate(
        ((p) => [...p, ...p.map(([x, y]) => [x, y + 1.1]).reverse()])(
          Array.from({ length: 9 }, (_, k) => {
            const t = k / 8;
            return [mix(16, 13.2, t), mix(8, 13.5, Math.sin((t * Math.PI) / 2))];
          }),
        ),
        1.1,
      ).translate(0, 0, 0.55),
    );
  }
  b.put('pale', at(new T.TorusGeometry(7.6, 0.7, 6, 40), 0, 8.6, 0, Math.PI / 2));
  b.in(0, 36.2, 0).put(
    'gold',
    turn(
      [
        [0, -1],
        [2.4, -0.6],
        [2.6, 0],
        [1.2, 0.5],
        [0.5, 1.6],
        [0.9, 2.4],
        [0.3, 3.4],
        [0.12, 7],
        [0, 7.2],
      ],
      20,
    ),
  );
  b.put('verd', mould(ngon(16, 4.6), cornice(1.2, 0.8)).translate(0, 35, 0));
}
// one of the rings, with its rivets. From further off it is a plain hoop
export function ring(bag, [r, t]) {
  const n = 72,
    L = [
      new T.TorusGeometry(r, t, 5, 80),
      at(new T.TorusGeometry(r, t * 0.5, 4, 72), 0, 0, 1),
      at(new T.TorusGeometry(r, t * 0.5, 4, 72), 0, 0, -1),
    ];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU,
      q = k % 6 ? 0.12 : 0.4;
    L.push(at(faces(q, q, 2.1, 'rltb'), Math.cos(a) * r, Math.sin(a) * r, 0, 0, 0, a));
  }
  bag.pair('gold', L, new T.TorusGeometry(r, t * 1.8, 4, 40));
}
