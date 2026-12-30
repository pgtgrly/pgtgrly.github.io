/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What each hollow holds. A ramp winds down inside every shell like the groove of a screw, and somebody lives on it: the
// audience of a talk, or whoever came to see the end.
import { sin, cos, TAU, PI, random, mix, min } from './paintbox.js';
import { CUT, facing } from './lathe.js';
import { turn, on, at, wide } from './place.js';
import { LAYERS } from './skins.js';
import { cell } from './atlas.js';
import { rock, person } from './ten.js';

const TURNS = 2.6,
  FALL = 0.23, // of a radius, with each turn
  INNER = 0.8,
  OUTER = 0.945,
  THICK = 0.035;
const FIRST = -0.16; // the ramp starts so far below the rim
const height = (a) => FIRST - ((a + PI) / TAU) * FALL; // a = 0 is straight behind

// one unit is the radius. Its axis is upright through 0
function ramp(around) {
  const corners = [],
    faces = [],
    n = Math.round(TURNS * around);
  const strip = (p0, p1, normal, kind) => {
    const first = corners.length / 9;
    for (let i = 0; i <= n; i++) {
      const a = -PI + (i / n) * TURNS * TAU,
        y = height(a),
        s = sin(a),
        c = -cos(a);
      for (const [[r, dy], v] of [
        [p0, 0],
        [p1, 1],
      ])
        // prettier-ignore
        corners.push(r * s, y + dy, r * c, normal[0] * s, normal[1], normal[0] * c, (a / TAU) * 6, v * 0.16, kind);
      if (i < n) {
        const q = first + i * 2;
        faces.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
      }
    }
  };
  strip([INNER, 0], [OUTER, 0], [0, 1], CUT);
  strip([INNER, -THICK], [INNER, 0], [-1, 0], CUT);
  strip([OUTER, -THICK], [INNER, -THICK], [0, -1], CUT);
  // a rail that keeps a dog from falling
  for (const [y, t] of [[0.045, 0.008]]) strip([INNER + 0.008, y - t], [INNER + 0.008, y + t], [-1, 0], CUT); // prettier-ignore
  return facing({ corners, faces });
}

export function halls(b, full) {
  const spiral = b.shape(ramp(full ? 72 : 44)),
    body = b.shape(person(full ? 20 : 12));
  const dice = random(9);
  const people = Array.from({ length: 64 }, () => ({
    a: dice(),
    size: 0.1 + 0.035 * dice(),
    who: Math.floor(dice() * 4),
    beat: dice(),
    dye: dice(),
  }));
  // a spot on the ramp of shell o. up is one unit of its radius
  const spot = (o, a, size = 1) => {
    const r = o.cup.r,
      k = (INNER + OUTER) / 2;
    return turn(r * k * sin(a), -o.cup.y + r * height(a), o.cup.z - r * k * cos(a), size * r, -a);
  };
  return {
    spot,
    draw(i, o, { bark, look, t, q, cheer = 0, wave = -1 }) {
      if (q < 0.12) return;
      const r = o.cup.r;
      b.put(spiral, wide(at(0, -o.cup.y, o.cup.z), r), {
        layer: LAYERS.wood,
        wood: bark,
        marks: 0,
        shine: 0.3,
        ...look,
      });
      if (i !== 1 && i !== 3) return;
      const n = min(people.length, full ? 64 : 30);
      for (let j = 0; j < n; j++) {
        const p = people[j],
          a = -1.75 + ((j + 0.3 * p.a) / n) * TAU * 2.1;
        // only the far side is ever seen
        const near = Math.abs(((a + PI) % TAU) - PI);
        if (near > 1.7) continue;
        const beat = Math.abs(sin(t * (3 + p.beat * 2) + p.beat * 9)) * cheer,
          hit = wave >= 0 ? rock(wave - j * 0.02, 0.3) : 0;
        const m = on(
          spot(o, a, p.size),
          turn(
            0,
            0.43 + 0.16 * beat,
            0,
            1,
            mix(-0.3, 0.3, p.a) + sin(t * 0.6 + j) * 0.2,
            0.05 * sin(t * 1.3 + j * 2) + hit,
            0,
          ),
        );
        const skin = {
          layer: LAYERS.crew,
          cell: cell(p.who),
          wood: bark,
          shine: 0.8,
          dye: p.dye < 0.5 ? [1, 1, 1] : [0.86, 0.9, 1],
          ...look,
        };
        b.put(body, m, skin);
      }
    },
  };
}
