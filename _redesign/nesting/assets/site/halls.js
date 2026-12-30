/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What each hollow holds. A ramp winds down inside every shell like the groove of a screw, and somebody is on it: the ten with
// their letters, the audience of a talk, a library, and in the last one everybody.
import { sin, cos, TAU, PI, random, mix, min, max, clip, ease } from './paintbox.js';
import { CUT, SKIN, facing, sheet, moulding, block } from './lathe.js';
import { turn, on, at, wide, point } from './place.js';
import { LAYERS } from './skins.js';
import { cell, WHITE, FLOWERS } from './atlas.js';
import { rock, person, smallHalves, LETTERS } from './ten.js';

const TURNS = 2.6,
  FALL = 0.25, // of a radius, with each turn
  INNER = 0.79,
  OUTER = 0.945,
  THICK = 0.05,
  FIRST = -0.13; // so far below the rim the ramp starts
const WHITES = [1, 1, 1];
const opened = (h, b) => ({ upper: b.shape(h.upper), lower: b.shape(h.lower) });
const ROW = 17; // people in one round
const height = (a) => FIRST - ((a + PI) / TAU) * FALL; // a = 0 is straight behind
const EDGES = [
  [0.86, 0.2, 0.14],
  [0.1, 0.42, 0.46],
  [0.97, 0.74, 0.3],
  [0.16, 0.5, 0.38],
]; // the painted edge of the ramp in each of them
const COVERS = [[0.1, 0.36, 0.4], [0.96, 0.72, 0.26], [0.22, 0.2, 0.5], [0.95, 0.88, 0.72], [0.12, 0.4, 0.24]]; // prettier-ignore

// one unit is the radius. The axis is upright through 0
function strips(around, list) {
  const corners = [],
    faces = [],
    n = Math.round(TURNS * around);
  for (const [p0, p1, normal, kind] of list) {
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
        corners.push(r * s, y + dy, r * c, normal[0] * s, normal[1], normal[0] * c, kind === SKIN ? 0.5 : (a / TAU) * 6, kind === SKIN ? 0.5 : v * 0.16, kind);
      if (i < n) {
        const q = first + i * 2;
        faces.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
      }
    }
  }
  return facing({ corners, faces });
}
export function halls(b, crew, full) {
  const { parts } = crew,
    around = full ? 80 : 44;
  const boards = b.shape(strips(around, [
      [[INNER, 0], [OUTER, 0], [0, 1], CUT],
      [[OUTER, -THICK], [INNER, -THICK], [0, -1], CUT],
    ])), // prettier-ignore
    edge = b.shape(strips(around, [[[INNER, -THICK], [INNER, 0.004], [-1, 0], SKIN]])),
    rail = b.shape(strips(around, [[[INNER + 0.008, 0.052], [INNER + 0.008, 0.064], [-0.8, 0.6], SKIN], [[INNER + 0.008, -THICK * 0.62], [INNER - 0.002, -THICK * 0.42], [-1, 0], SKIN]])), // prettier-ignore
    body = b.shape(person(full ? 20 : 12)),
    { upper, lower } = opened(smallHalves(full ? 20 : 12), b),
    book = b.shape(block()),
    face = b.shape(sheet(SKIN)),
    curl = b.shape(moulding(Array.from({ length: 13 }, (_, i) => [cos(i * 0.62) * (0.5 - i * 0.02), sin(i * 0.62) * (0.5 - i * 0.02), i * 0.05 - 0.3]), 0.1, 0, 4, false)); // prettier-ignore
  const dice = random(9),
    people = Array.from({ length: 2 * ROW }, () => ({ a: dice(), size: 0.078 + 0.05 * dice(), who: Math.floor(dice() * 4), beat: dice(), dye: dice() })); // prettier-ignore
  const spot = (o, a, size = 1, k = (INNER + OUTER) / 2) => {
    const r = o.cup.r;
    return turn(r * k * sin(a), -o.cup.y + r * height(a), o.cup.z - r * k * cos(a), size * r, -a);
  };
  // only the far side is ever seen
  const behind = (a) => Math.abs(((a + PI) % TAU) - PI) < 1.7;

  const furnish = [
    // the ten come along: the first name on the upper round, the second below it
    (o, base, { t }) =>
      LETTERS.forEach(({ row }, i) => {
        const word = LETTERS.filter((l) => l.row === row).length,
          k = i - (row ? LETTERS.length - word : 0),
          a = row * TAU + (k - (word - 1) / 2) * 0.092 - 0.02;
        const hop = max(0, sin(t * 3.2 - i * 0.7)) ** 2;
        const m = on(
          spot(o, a, 0.088, 0.85),
          turn(0, 0.43 + 0.22 * hop, 0, 1, 0, 0.07 * sin(t * 3.2 - i * 0.7)),
        );
        b.put(body, m, {
          ...base,
          layer: LAYERS.small,
          cell: [(i % 4) / 4, Math.floor(i / 4) / 4, 0.25, 0.25],
        });
      }),
    // whoever came for the talk
    audience,
    // a library. The books come out to have a look, and three of them fly away
    (o, base, how) => {
      const roll = random(23);
      flock(o, base, how);
      for (let i = 0, a = -1.5; a < TAU + 1.6; i++) {
        const w = 0.018 + 0.016 * roll(),
          h = 0.1 + 0.06 * roll();
        a += (w + 0.004) * 1.15;
        if (behind(a)) {
          const lean = i % 9 === 8 ? 0.2 : 0,
            round = a > PI ? 1 : 0,
            way = a - round * TAU - (round ? -1 : 1) * mix(-0.75, 0.75, (how.pass - 0.3) / 0.5),
            out = ease(1 - Math.abs(way) / 0.13);
          b.put(
            book,
            wide(
              on(spot(o, a, 1, 0.885 - 0.05 * out), turn(0, 0.03 * out, 0, 1, 0, -lean, 0.16 * out)),
              w,
              h,
              0.075,
            ),
            {
              ...base,
              dye: COVERS[i % 5],
              shine: 0.7,
            },
          );
          b.put(
            book,
            wide(
              on(
                on(spot(o, a, 1, 0.8845 - 0.05 * out), turn(0, 0.03 * out, 0, 1, 0, -lean, 0.16 * out)),
                at(0, h * 0.72, 0),
              ),
              w * 1.02,
              h * 0.07,
              0.077,
            ),
            { ...base, dye: [0.97, 0.76, 0.34], shine: 1.2 },
          );
        }
        if (i % 9 === 8) {
          // a gap with a candle in it
          a += 0.1;
          if (behind(a)) {
            b.put(parts.peg, wide(spot(o, a, 1, 0.85), 0.034, 0.07, 0.034), { ...base, dye: [1, 0.94, 0.8] });
            b.put(parts.ball, on(spot(o, a, 1, 0.85), wide(at(0, 0.09, 0), 0.022, 0.046, 0.022)), {
              ...base,
              dye: [1, 0.8, 0.4],
              glow: 0.9,
            });
            b.thin(face, on(spot(o, a, 1, 0.83), at(0, 0.09, 0, 0.34)), {
              dye: [1, 0.62, 0.24],
              much: 0.5 * (1 - base.far),
              kind: 1,
              add: 1,
            });
          }
          a += 0.07;
        }
      }
    },
    // everybody, and flowers
    (o, base, how) => {
      audience(o, base, { ...how, cheer: max(how.cheer, 0.5), pass: 0 });
      const roll = random(4);
      for (let i = 0; i < (full ? 34 : 20); i++) {
        const a = -1.5 + i * 0.47 + 0.2 * roll();
        if (behind(a))
          b.put(face, on(spot(o, a, 1, 0.93), at(0, 0.14 + 0.05 * roll(), 0, 0.1 + 0.08 * roll())), {
            ...base,
            cell: cell(FLOWERS[i % 6]),
            shine: 0.3,
          });
      }
    },
  ];
  function flock(o, base, { t, pass, v }) {
    for (let n = 0; n < 3; n++) {
      const f = (pass - 0.4 - 0.06 * n) / 0.42;
      if (f <= 0 || f >= 1) continue;
      const r = o.cup.r,
        side = n % 2 ? 1 : -1,
        from = point(spot(o, -side * 0.2 + 0.1 * n, 1, 0.8), 0, 0.06, 0),
        z = from[2] + 0.42 * r * f,
        edge = (0.62 * v.W * (v.D - z)) / v.D;
      const flap = 0.5 + 0.6 * sin(t * 9 + n * 2 + f * 14),
        fade = f > 0.86 ? 1 + (f - 0.86) / 0.14 : 0;
      const bird = turn(mix(from[0], side * edge, f * f), from[1] + r * (0.1 * sin(f * PI) - 0.1 * f), z, r * 0.13 * min(1, f * 7), side * 0.5, -side * 0.25, 0.75); // prettier-ignore
      for (const q of [-1, 1]) {
        const wing = on(bird, turn(0, 0, 0, 1, 0, q * flap));
        b.put(book, wide(on(wing, at(q * 0.3, 0, 0)), 0.6, 0.05, 0.86), { ...base, dye: COVERS[n], shine: 0.7, far: fade }); // prettier-ignore
        b.put(book, wide(on(wing, at(q * 0.28, 0.05, 0)), 0.54, 0.05, 0.78), { ...base, dye: [1, 0.95, 0.84], shine: 0.2, far: fade }); // prettier-ignore
      }
    }
  }
  // side by side all along the ramp, two rounds of them
  function audience(o, base, { t, cheer, wave, pass }) {
    for (let j = 0; j < 2 * ROW; j++) {
      const p = people[j],
        a = Math.floor(j / ROW) * TAU + ((j % ROW) - ROW / 2 + 0.5 + 0.3 * p.a) * 0.128;
      const beat = Math.abs(sin(t * (3 + p.beat * 2) + p.beat * 9)) * cheer,
        hit = rock(wave - Math.abs((j % ROW) - ROW / 2) * 0.05, 0.3);
      // once we have gone past they lean over the rail and look after us
      const after = 0.34 * ease((pass - 1.02 - 0.012 * (j % ROW)) / 0.12);
      const m = on(spot(o, a, p.size * 1.1, 0.862), turn(0, 0.43 + 0.16 * beat, 0, 1, mix(-0.3, 0.3, p.a) + sin(t * 0.6 + j) * 0.2, 0.05 * sin(t * 1.3 + j * 2) + hit, after)); // prettier-ignore
      const look = { ...base, cell: cell(p.who), shine: 0.8, dye: p.dye < 0.5 ? [1, 1, 1] : [0.86, 0.9, 1] };
      // while we go by they open one after the other, and out looks a smaller one: to the right above, to the left below
      const at = ROW / 2 + (Math.floor(j / ROW) % 2 ? -1 : 1) * mix(-5.5, 5.5, (pass - 0.36) / 0.5),
        up = ease(1 - Math.abs((j % ROW) - at) / 2.6);
      if (up < 0.02) {
        b.put(body, m, look);
        continue;
      }
      b.put(lower, m, look);
      b.put(body, on(m, turn(0, mix(-0.12, 0.2, up), 0, 0.6)), {
        ...look,
        cell: cell((p.who + 1) % 4),
        dye: WHITES,
      });
      b.put(upper, on(m, turn(0, 0.78 * up, 0, 1, up * 2, 0.2 * up)), look);
    }
  }
  return {
    // pass: from 0 to 1 while this shell opens, and on to 2 while the next one does
    draw(i, o, { bark, look, t, q, cheer = 0, wave = 99, pass = q, v }) {
      if (q < 0.1) return;
      const r = o.cup.r,
        m = wide(at(0, -o.cup.y, o.cup.z), r),
        base = { layer: LAYERS.crew, cell: WHITE, shine: 1, wood: bark, far: 0, ...look };
      b.put(boards, m, { ...base, layer: LAYERS.wood, marks: 0, shine: 0.3, cell: [0, 0, 1, 1] });
      b.put(edge, m, { ...base, dye: EDGES[i] });
      b.put(rail, m, { ...base, dye: [0.94, 0.64, 0.2] });
      for (let a = -1.7; a < TAU * 1.5; a += 0.16)
        if (behind(a))
          b.put(parts.peg, wide(spot(o, a, 1, INNER + 0.008), 0.011, 0.06, 0.011), { ...base, dye: [0.94, 0.64, 0.2] }); // prettier-ignore
      furnish[i]?.(o, base, { t, cheer, wave, pass, v });
    },
    // shavings that come loose when she opens, and specks where the light comes in
    air(o, v, { q, t, look, day }) {
      const { H, W } = v,
        seen = clip(q * 12) * clip((0.95 - q) * 5);
      for (let j = 0; j < (full ? 20 : 11) && seen > 0; j++) {
        const f = (t * 0.13 + q * 1.4 + j * 0.31) % 1,
          x = sin(j * 2.4) * W * 0.55 + sin(t + j) * 14,
          z = -240 - 60 * (j % 4),
          s = H * (0.02 + 0.016 * ((j * 0.37) % 1)) * seen * min(1, f * 6, (1 - f) * 6);
        if (s > 0.5) b.put(curl, turn(x, -(o.lid.y + (o.cup.y + 0.4 * H - o.lid.y) * f), z, s, t * 1.3 + j, t * 0.9 + j * 2, j), { layer: LAYERS.crew, cell: WHITE, dye: [1, 0.85, 0.6], shine: 0.3, ...look }); // prettier-ignore
      }
      const n = full ? 46 : 18;
      for (let j = 0; j < n; j++) {
        const f = (t * 0.02 + j * 0.618) % 1,
          y = o.cup.y - 0.1 * H + ((j * 0.37 + t * 0.012) % 1) * 0.9 * H,
          x = (f - 0.5) * 1.5 * W,
          z = -500 + 420 * ((j * 0.29) % 1);
        b.thin(face, at(x, -y, z, H * (0.004 + 0.006 * ((j * 0.77) % 1))), { dye: day, much: 0.5 * clip(q * 4) * sin(f * PI) * clip(0.5 + sin(t * 0.7 + j * 3)), kind: 3, add: 1 }); // prettier-ignore
      }
    },
  };
}
