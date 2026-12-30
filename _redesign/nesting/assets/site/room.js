/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The workshop in the morning: a table, a painted wall with a shelf on it, and what somebody needs who paints dolls. All of it
// grows with the big doll, round the spot she stands on, when we go in.
import { sin, cos, PI, ease, clip, random, mix } from './paintbox.js';
import { sheet, skittle, SKIN, peg } from './lathe.js';
import { at, wide, turn, on, rod } from './place.js';
import { LAYERS } from './skins.js';
import { WHITE } from './atlas.js';

// boards side by side, with the grain up and down. One wide and high, seen from the front
function boards(n) {
  const corners = [],
    faces = [];
  for (let i = 0; i < n; i++) {
    const x0 = i / n - 0.5,
      w = 1 / n,
      e = w * 0.045,
      first = corners.length / 9;
    for (const [x, lean] of [[x0, -0.85], [x0 + e, -0.12], [x0 + w - e, 0.12], [x0 + w, 0.85]]) // prettier-ignore
      for (const y of [0.5, -0.5])
        corners.push(x, y, 0, lean, 0, Math.sqrt(1 - lean * lean), y * 1.7 + i * 0.37, (x - x0) / w / 5 + (i * 0.618) % 1, SKIN); // prettier-ignore
    for (let k = 0; k < 3; k++) faces.push(first + k * 2, first + k * 2 + 1, first + k * 2 + 2, first + k * 2 + 2, first + k * 2 + 1, first + k * 2 + 3); // prettier-ignore
  }
  return { corners, faces };
}
const PAINTS = [
  [0.86, 0.12, 0.12],
  [0.98, 0.66, 0.16],
  [0.12, 0.5, 0.52],
  [0.93, 0.9, 0.8],
  [0.16, 0.42, 0.2],
];

export function room(b, full, crew) {
  const { parts } = crew,
    n = full ? 32 : 18;
  const wall = b.shape(boards(44)),
    table = b.shape(sheet(SKIN, true, 1)),
    flat = b.shape(sheet(SKIN, true)),
    face = b.shape(sheet(SKIN)),
    pot = b.shape(skittle([[0.34, 0.9], [0.44, 1], [0.5, 0.97], [0.47, 0.88], [0.44, 0.5], [0.42, 0.08], [0.34, 0], [0, 0]], n, 0.05)), // prettier-ignore
    blank = b.shape(skittle([[0, 1.27], [0.17, 1.23], [0.31, 1.1], [0.35, 0.93], [0.32, 0.77], [0.35, 0.66], [0.47, 0.5], [0.5, 0.3], [0.45, 0.1], [0.36, 0], [0, 0]], n, 0.05)), // prettier-ignore
    bristle = b.shape(
      skittle(
        [
          [0, 1],
          [0.2, 0.8],
          [0.46, 0.4],
          [0.4, 0],
          [0, 0],
        ],
        10,
        0.1,
      ),
    ),
    dowel = b.shape(peg(0.05, 12));
  let d, R;
  const wood = { layer: LAYERS.wood, shine: 0.5, hall: 0 },
    paint = { layer: LAYERS.crew, cell: WHITE, shine: 1, hall: 0 };
  let g = 1,
    foot = 0,
    z0 = 0,
    far = 0;
  const place = (x, y, z, size = 1) => at(x * g, -foot + y * g, z0 + z * g, size * g);

  function brush(a, c, ink, look) {
    const k = R * 0.045;
    b.put(dowel, rod(place(...a).slice(0, 12).filter((_, i) => i % 4 === 3), place(...c).filter((_, i) => i % 4 === 3), k * g), { ...paint, ...look, dye: [0.8, 0.45, 0.18] }); // prettier-ignore
    const e = [0, 1, 2].map((i) => c[i] + (c[i] - a[i]) * 0.17),
      p = (q) => place(...q).filter((_, i) => i % 4 === 3);
    b.put(parts.peg, rod(p(c), p([0, 1, 2].map((i) => mix(c[i], e[i], 0.35))), k * 1.3 * g), {
      ...paint,
      ...look,
      dye: [0.95, 0.7, 0.28],
    });
    b.put(bristle, rod(p([0, 1, 2].map((i) => mix(c[i], e[i], 0.3))), p(e), k * 1.5 * g), {
      ...paint,
      ...look,
      dye: ink,
      shine: 0.3,
    });
  }
  const shade = (x, z, w, much = 0.55, y = 1) =>
    b.thin(flat, on(place(x + w * 0.24, y, z - w * 0.18), wide(turn(0, 0, 0, 1, 0.55), w * 2, 1, w * 1.05)), { dye: [0.09, 0.02, 0.035], much: much * (1 - far), kind: 0, add: 0 }); // prettier-ignore

  return {
    place,
    shade,
    get far() {
      return far;
    },
    size(doll) {
      d = doll;
      R = d.R;
    },
    // the window as the sun sees it: where its light falls
    pane(across, upright) {
      const p = [0.55 * R, -(d.S + 0.1 * R), -R],
        dot = (a) => a[0] * p[0] + a[1] * p[1] + a[2] * p[2];
      return [dot(across), dot(upright), R * 2.9, R * 2.6];
    },
    draw(s, o, p) {
      g = o ? o.cup.tall : 1;
      foot = o ? o.cup.y + d.deep * g : d.S + d.deep;
      z0 = o ? o.cup.z : -R;
      far = ease((p - 0.45) / 0.45);
      if (far >= 0.999) return;
      const put = (shape, x, y, z, w, h, look, base = paint) =>
        b.put(shape, wide(place(x, y, z), w, h, w), { ...base, far, ...look });
      b.put(wall, wide(place(0, 5 * R, -3.6 * R), 34 * R, 14 * R, R), {
        ...wood,
        far,
        dye: [0.24, 0.62, 0.62],
        shine: 0.35,
      });
      // a rail where the wall meets the table
      b.put(
        dowel,
        wide(on(place(-17 * R, 0.1 * R, -3.5 * R), turn(0, 0, 0, 1, 0, -PI / 2)), 0.34 * R, 34 * R, 0.34 * R),
        { ...wood, far, dye: [0.16, 0.42, 0.44] },
      );
      const above = p < 0.5; // later the table is out of sight
      if (above)
        b.put(table, wide(place(0, 0, 0.2 * R), 40 * R, R, 7.6 * R), {
          ...wood,
          far,
          dye: [1.02, 0.72, 0.44],
          cell: [0.1, 0, 7, 1.6],
          shine: 0.55,
        });
      if (above) shade(0, 0, R * 1.05, 0.7);

      // the shelf, a little out of focus because it is further away
      const haze = { far: Math.max(far, 0.16), soft: 0.3 },
        y = 1.98 * R,
        z = -3.1 * R;
      b.put(
        parts.peg,
        wide(on(place(-17 * R, y - 0.1 * R, z), turn(0, 0, 0, 1, 0, -PI / 2)), 0.13 * R, 34 * R, 0.8 * R),
        { ...wood, ...haze, dye: [0.86, 0.56, 0.33] },
      );
      const dice = random(12);
      for (let k = 0, x = -7.6 * R; x < 7.6 * R; k++) {
        const w = R * (0.36 + 0.2 * dice()),
          kind = dice();
        x += w * 0.75;
        if (Math.abs(x) > 0.2 * R) {
          if (kind < 0.42) {
            put(
              blank,
              x,
              y,
              z,
              w * 1.15,
              w * 1.35,
              { ...haze, dye: [1, 0.86, 0.64], cell: [0.2, 0.1 * k, 0.6, 0.5], shine: 0.3 },
              wood,
            );
          } else {
            const ink = PAINTS[k % 5];
            put(pot, x, y, z, w, w * 0.82, { ...haze, dye: kind < 0.75 ? ink : [0.9, 0.82, 0.7] });
            if (kind > 0.6)
              for (let j = 0; j < 3; j++) brush([x, y + w * 0.3, z], [x + (j - 1) * w * 0.4, y + w * (1.7 + 0.25 * dice()), z + (dice() - 0.5) * w * 0.3], PAINTS[(k + j) % 5], haze); // prettier-ignore
          }
        }
        x += w * 0.8;
      }
      if (!above) return;
      // on the table: what she was painted with
      for (const [x, z, w, k] of [
        [-1.72, -1.5, 0.5, 0],
        [-1.18, -1.95, 0.44, 1],
        [1.72, -1.9, 0.52, 2],
        [2.5, -1.2, 0.5, 3],
        [-2.6, -1.0, 0.56, 4],
        [3.3, -2.0, 0.6, 0],
        [-3.6, -1.8, 0.6, 2],
      ]) {
        // prettier-ignore
        shade(x * R, z * R, w * R * 0.55, 0.6);
        put(pot, x * R, 0, z * R, w * R, w * R * 0.7, { dye: [0.93, 0.86, 0.74] });
        b.put(parts.ball, wide(place(x * R, w * R * 0.6, z * R), w * R * 0.86, w * R * 0.14, w * R * 0.86), {
          ...paint,
          far,
          dye: PAINTS[k],
          shine: 1.5,
        });
      }
      brush([1.85 * R, 0.2 * R, -1.85 * R], [2.35 * R, 1.0 * R, -2.2 * R], PAINTS[2], { far });
      brush([-1.75 * R, 0.2 * R, -1.5 * R], [-2.2 * R, 0.98 * R, -1.8 * R], PAINTS[0], { far });
      brush([2.4 * R, 0.06 * R, 0.2 * R], [3.5 * R, 0.06 * R, -0.5 * R], PAINTS[1], { far });
    },
    // specks that only the sun shows. They hang in front of everything
    dust(s, n) {
      for (let i = 0; i < n; i++) {
        const a = (i * 0.618) % 1,
          t = s.t * (0.02 + 0.03 * a) + i * 0.37,
          x = (a - 0.5) * 6 * R + sin(t * 3 + i) * 0.3 * R,
          y = ((i * 0.37 + t) % 1) * 4.6 * R,
          z = (((i * 0.29) % 1) * 3 - 1) * R;
        const lit = clip(0.5 + 0.7 * cos(t * 9 + i * 2)) * sin(((i * 0.37 + t) % 1) * PI);
        b.thin(face, place(x, y, z, R * (0.018 + 0.026 * ((i * 0.77) % 1))), {
          dye: [1, 0.86, 0.6],
          much: 0.75 * lit * (1 - far),
          kind: 3,
          add: 1,
        });
      }
    },
  };
}
