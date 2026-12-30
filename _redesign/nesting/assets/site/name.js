/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name. First it stands on the belly of the biggest doll in gold. Then she opens, and ten come out of her, each out of the
// one before: faster, smaller, a tone higher. After three seconds they stand in a row, and the row is the name.
import { sin, cos, clip, ease, max, min } from './paintbox.js';
import { sheet, SKIN } from './lathe.js';
import { at, turn, on, wide } from './place.js';
import { LAYERS } from './skins.js';
import { LETTERS, GLYPHS, SMALL, smallHalves, rock, lid, hop } from './ten.js';
import { nameRows } from './words.js';

export const KNOCKS = [0.18, 0.4],
  OPENS = 0.62; // seconds
export const START = LETTERS.map((_, i) => OPENS + 0.1 + (i ? 0.36 * ((1 - 0.86 ** i) / 0.14) : 0)); // when each one jumps
const LONG = (i) => max(0.2, 0.36 - i * 0.018);
export const DONE = START.at(-1) + LONG(LETTERS.length) + 0.25;
const SEAT = -SMALL.seam + SMALL.foot; // from her seam to her foot, below zero

export function ten(b, full) {
  const small = smallHalves(full ? 36 : 24),
    upper = b.shape(small.upper),
    lower = b.shape(small.lower),
    flat = b.shape(sheet(SKIN, true, 1)),
    patches = LETTERS.map(() => null);
  let slots = [],
    doll = null;

  // a letter that lies on her belly, bent like the wood
  function patch(line, x, y, w, h) {
    const corners = [],
      faces = [],
      n = 6;
    for (let j = 0; j <= n; j++)
      for (let i = 0; i <= n; i++) {
        const q = line.spot('belly', x + (i / n - 0.5) * w, y + (j / n - 0.5) * h),
          k = 1.004;
        corners.push(
          q.at[0] * k,
          q.at[1] - line.seam,
          q.at[2] * k,
          cos(q.tip) * sin(q.turn),
          sin(q.tip),
          cos(q.tip) * cos(q.turn),
          i / n,
          j / n,
          SKIN,
        );
      }
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const a = j * (n + 1) + i,
          c = a + n + 1;
        faces.push(a, c, a + 1, a + 1, c, c + 1);
      }
    return { corners, faces };
  }
  return {
    get slots() {
      return slots;
    },
    // where they stand on the table, seen from the spot of the big one. sy are heights in the window
    size(d, v) {
      doll = d;
      const { W, H } = v,
        table = d.S + d.deep,
        one = W > H * 0.95;
      const rows = one
        ? [LETTERS.map((l, i) => i)]
        : [0, 1].map((r) => LETTERS.map((l, i) => i).filter((i) => LETTERS[i].row === r));
      const feet = one ? [min(0.955, 0.9 + 0.05 * (H / 900))] : [0.848, 0.974];
      slots = [];
      rows
        .filter((r) => r.length)
        .forEach((row, j) => {
          const gap = one ? 0.7 : 0,
            many = row.length + gap,
            k = (feet[j] * H - v.low) / (table - v.low),
            z = v.D * (1 - 1 / k);
          const wide = min((W * (one ? 0.88 : 0.965)) / many, H * (one ? 0.2 : j ? 0.107 : 0.075)),
            size = (wide * 0.95) / k;
          let x = -wide * (many / 2 - 0.5);
          for (const i of row) {
            if (one && LETTERS[i].row === 1 && LETTERS[i - 1]?.row === 0) x += wide * gap;
            slots[i] = { x: x / k, z: z + d.R, size: size * (1 - 0.012 * (i % 6)) };
            x += wide;
          }
        });
      // and on her belly: the first name above the seam, the second below
      const { line, R } = d,
        seam = line.down(line.seam),
        top = line.down(line.neck - 0.62 * line.head),
        foot = seam + 0.62 * R;
      nameRows.forEach((word, r) => {
        const n = word.length,
          high = (r ? foot - seam : seam - top) * 0.8,
          y = r ? seam + (foot - seam) * 0.52 : top + (seam - top) * 0.46,
          each = min((1.72 * R) / max(1, n), high * 0.98);
        const from = r ? nameRows[0].length : 0;
        for (let i = 0; i < n; i++)
          patches[from + i] = b.shape(
            patch(line, (i - (n - 1) / 2) * each, y, each * 1.24, each * 1.24),
            patches[from + i],
          );
      });
    },
    // the letters on her. `m` are the places of her two halves
    painted(t, m, look) {
      LETTERS.forEach(({ letter, row }, i) => {
        const gone = clip((t - START[i]) / 0.22);
        if (gone >= 1) return;
        const c = 10 + GLYPHS.indexOf(letter);
        b.put(patches[i], row ? m.lower : m.upper, {
          layer: LAYERS.small,
          cell: [(c % 4) / 4, Math.floor(c / 4) / 4, 0.25, 0.25],
          far: 1 + gone,
          shine: 1,
          ...look,
        });
      });
    },
    // how she moves meanwhile: how high her upper half is, in half widths, and how she leans
    bigOne(t) {
      const up = ease((t - OPENS) / 0.16) * (1 - ease((t - DONE + 0.35) / 0.3)),
        shut = t - DONE + 0.05;
      return {
        up:
          0.62 * up * (1 + 0.05 * sin(t * 9)) +
          (shut > 0 ? 0.05 * Math.exp(-shut * 14) * Math.abs(sin(shut * 30)) : 0),
        tip: -0.16 * up,
        spin: 0,
        lean:
          KNOCKS.reduce((a, k, i) => a + rock(t - k, i ? -0.05 : 0.04, 15), 0) +
          rock(t - OPENS, 0.025, 20) +
          rock(shut, 0.02, 22),
      };
    },
    // place(x, y, z, size) says where a spot of the table is now. `knock` gives how a doll was hit: { t, much }
    draw(t, place, look, knock) {
      LETTERS.forEach((_, i) => {
        const s = slots[i];
        if (!s || t < START[i]) return;
        const from = i ? slots[i - 1] : { x: 0, z: 0, size: doll.R * 0.9 };
        const high = i ? 0.55 * from.size : doll.deep * 0.9;
        const h = hop(
          t - START[i],
          LONG(i),
          [from.x, high, from.z, i ? 0.55 : 0.8],
          [s.x, 0, s.z, 1],
          i ? s.size * 1.15 : doll.R * 1.5,
        );
        const landed = t - START[i] - LONG(i);
        const hit = knock?.(i),
          k = s.size * h.size;
        const lean = rock(landed, 0.1 * (i % 2 ? 1 : -1)) + (hit ? rock(hit.t, hit.much) : 0),
          up = hit ? Math.abs(rock(hit.t, 0.3 * Math.abs(hit.much), 9)) : 0;
        const [lift, spin, tip] = lid(
          i + 1 < LETTERS.length ? t - START[i + 1] + 0.05 : -1,
          0.85,
          max(0.2, 0.42 - i * 0.02),
        );
        const body = on(
          place(h.x, h.y + up * k, h.z, k),
          wide(
            turn(0, 0, 0, 1, (h.y > 1 ? sin(t * 9) * 0.3 : 0) - s.x * 0.0006, lean),
            1 - h.squash * 0.5,
            1 + h.squash,
            1 - h.squash * 0.5,
          ),
        );
        const cell = {
          layer: LAYERS.small,
          cell: [(i % 4) / 4, Math.floor(i / 4) / 4, 0.25, 0.25],
          marks: 12,
          wood: [1, 0.86, 0.66],
          soft: 0.12,
          ...look,
        };
        b.thin(
          flat,
          on(
            place(h.x + s.size * 0.24, 1.2, h.z - s.size * 0.16, 1),
            wide(turn(0, 0, 0, 1, 0.55), s.size * 2.1, 1, s.size * 1.1),
          ),
          { dye: [0.09, 0.02, 0.035], much: 0.62 * clip(1 - h.y / (s.size * 1.4)), kind: 0, add: 0 },
        );
        b.put(lower, on(body, at(0, -SEAT, 0)), cell);
        b.put(upper, on(body, turn(0, -SEAT + lift, 0, 1, spin, tip)), cell);
      });
    },
    DONE,
  };
}
