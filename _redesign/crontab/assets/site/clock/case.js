/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The case: green lacquer, gilded frames, screws, and the two plates by the name.
import { rounded, bezel, lathe as turn, barley } from '../parts/shapes.js';
import { pillow, enamel, kiln } from '../parts/enamel.js';
import { L } from './places.js';
import * as T from '../kit/three.min.js';
import { add, green, gold, blued, dark, wall, plateMat, steel } from './stuffs.js';
import { at, ring, box, join, Many, ball, can } from '../kit/geo.js';
import { tall, r, band, phone } from './page.js';
import { scene } from './workshop.js';
import { TAU } from '../kit/shape.js';

function build() {
  const s = rounded(0, (L.top + L.bottom) / 2, L.half * 2, L.top - L.bottom, 0.28),
    hole = (x, y, a, b, c) => s.holes.push(new T.Path(rounded(x, y, a, b, c).getPoints(10)));
  hole(...L.win, 0.32);
  for (const [x, y, a, b] of L.cells) hole(x, y, a, b, 0.02);
  for (const x of L.ports) hole(x, L.dials[0][1], 0.92, 0.92, 0.459);
  const g = new T.ExtrudeGeometry(s, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 10,
  });
  g.translate(0, 0, -0.37);
  add(T.toCreasedNormals(g, 0.5), green);
  const b = [
    bezel(...L.win, 0.32, 0.0, 0.055),
    bezel(L.win[0], L.win[1], L.win[2] + 0.34, L.win[3] + 0.34, 0.46, 0, 0.02),
    bezel(0, (L.top + L.bottom) / 2, L.half * 2 - 0.22, L.top - L.bottom - 0.22, 0.2, 0, 0.035),
    ...L.cells.flatMap(([x, y, a, b]) => [
      bezel(x, y, a + 0.06, b + 0.06, 0.06, 0.0, 0.05),
      bezel(x, y, a + 0.34, b + 0.3, 0.14, 0, 0.014),
    ]),
    ...L.ports.map((x) => at(ring(0.5, 0.06, 48, 12), x, L.dials[0][1], 0)),
    ...L.dials.map(([x, y]) =>
      at(
        turn(
          [
            [L.R * 0.955, 0.16],
            [L.R * 0.985, 0.2],
            [L.R * 1.04, 0.19],
            [L.R * 1.09, 0.1],
            [L.R * 1.12, 0],
            [L.R * 0.9, -0.02],
          ],
          80,
        ),
        x,
        y,
        0,
        Math.PI / 2,
      ),
    ),
    at(box(L.half * 2 + 0.5, 0.26, 0.95, 0.06), 0, L.top + 0.1, -0.2),
    at(box(L.half * 2 + 0.26, 0.12, 0.75, 0.04), 0, L.top - 0.09, -0.15),
    at(box(L.half * 2 + 0.3, 0.16, 0.75, 0.05), 0, L.bottom - 0.03, -0.15),
  ];
  add(join(b), gold);
  const beads = new Many(ball(0.055, 12, 8), gold, 400);
  for (let x = -L.half - 0.1; x < L.half + 0.12; x += 0.19) beads.put(x, L.top - 0.2, 0.26);
  if (!tall)
    for (let x = -L.half + 0.3; x < L.half - 0.2; x += 0.155) beads.put(x, 5.18 - 0.06, 0.02, 0, 0, 0, 0.55);
  beads.done();
  scene.add(beads.mesh);
  // screws, each turned to a different place
  const hd = at(
      turn(
        [
          [0, 0.05],
          [0.07, 0.048],
          [0.092, 0.03],
          [0.1, 0],
        ],
        24,
      ),
      0,
      0,
      0,
      Math.PI / 2,
    ),
    slot = box(0.17, 0.022, 0.02),
    S = new Many(hd, blued, 120),
    Sl = new Many(slot, new T.MeshStandardMaterial({ color: '#05070f', roughness: 0.6 }), 120),
    screw = (x, y, z = 0.0, s = 1) => {
      const a = r() * 3;
      S.put(x, y, z, 0, 0, a, s);
      Sl.put(x, y, z + 0.048 * s, 0, 0, a, s);
    };
  for (const x of [-1, 1])
    for (const y of [L.top - 0.5, L.bottom + 0.28, L.win[1] - L.win[3] / 2 - 0.02])
      screw(x * (L.half - 0.34), y, 0, 1.2);
  for (const [x, y] of L.dials)
    for (const a of [1, 3, 5, 7])
      screw(
        x + Math.cos((a * TAU) / 8) * L.R * 1.3,
        y + Math.sin((a * TAU) / 8) * L.R * 1.3,
        0,
        tall ? 0.5 : 0.85,
      );
  for (const p of band ? [] : [L.bio, L.how])
    for (const a of [-1, 1])
      for (const c of [-1, 1]) screw(p[0] + a * (p[2] / 2 - 0.14), p[1] + c * (p[3] / 2 - 0.14), 0.13, 0.62);
  S.done();
  Sl.done();
  scene.add(S.mesh, Sl.mesh);
  add(new T.PlaneGeometry(L.half * 2 + (band ? 9 : -0.5), L.win[3] + 0.9), dark, L.win[0], L.win[1], -2.25);
  add(new T.PlaneGeometry(120, 90), wall, 0, 6, -3.4, { cast: false });
  if (!tall) {
    add(new T.PlaneGeometry(L.half * 2, 3), dark, 0, L.dials[0][1], -1.6);
    for (const x of [-1, 1])
      add(
        join([
          at(barley(0.2, L.top - L.bottom - 0.5), 0, 0, 0),
          at(ball(0.24, 20, 14), 0, -0.05, 0),
          at(ball(0.24, 20, 14), 0, L.top - L.bottom - 0.45, 0),
        ]),
        gold,
        x * (L.half + 0.02),
        L.bottom + 0.25,
        0.16,
      );
  }
  for (const p of band ? [] : [L.bio, L.how]) {
    add(box(p[2] + 0.16, p[3] + 0.16, 0.1, 0.05), gold, p[0], p[1], 0.05);
    add(box(p[2], p[3], 0.06, 0.03), plateMat, p[0], p[1], 0.1);
    add(
      pillow(p[2] - 0.03, p[3] - 0.03, 0.012),
      enamel(kiln(p[2], p[3], p === L.bio ? 3 : 8, { size: phone ? 768 : 1024, chips: 5 }), {
        roughness: 0.2,
      }),
      p[0],
      p[1],
      0.1302,
    );
    if (!tall)
      for (const a of [-1, 1])
        add(at(can(0.06, 0.06, 1.1, 14), 0, 0, 0, Math.PI / 2), steel, p[0] + a * p[2] * 0.4, p[1], -0.5);
  }
}
build();
