/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first door, in the morning: a lock cut open, with the name in it. The key turns, the barrel shoots back like a bolt, and
// the housing parts above and below, with all its pins.
import { mat, rgb } from './metal.js';
import { LEAVES, BRUSHED } from './finish.js';
import * as lock from './lock.js';
import { china, under, GOLD, PALE } from './trim.js';
import { clip, ease, mix, PI, cos } from './art.js';

const { SHEAR, MORNING } = lock;
export const TURN = 0.2; // so far you scroll until the key has turned

export const moves = (w) => ({
  turn: (ease(clip(w / TURN)) * PI) / 2,
  shoot: clip((w - TURN + 0.02) / 0.15) ** 1.7,
  part: ease(clip((w - 0.24) / 0.5)),
});

export function first(pick) {
  const it = {
    goes: 0.38,
    runs: 0.38,
    light: {
      sun: [1, 0.95, 0.82],
      sky: [0.82, 0.95, 1.12],
      low: [0.95, 0.75, 0.5],
      mood: [1.2, 0.95, 0.85, 0.0001],
      far_: [0.75, 0.95, 0.95, 0],
      beam: 0.45,
    },
    // where the two halves are, in px of the page
    gap: (s, w) => moves(w).part * s.H * 0.66,
    // what can be seen of the next door: left, top, right, bottom
    hole(s, w, go) {
      if (moves(w).shoot <= 0) return null;
      const far = SHEAR * s.unit + it.gap(s, w) + 4,
        y = s.high * (1 - go);
      return [-s.W, y - far, s.W, y + far];
    },
    draw(b, o, { s, w, z, go }) {
      const { W, H, unit } = s,
        { turn, shoot, part } = moves(w),
        wide = (W / 2 / unit) * 1.04,
        rise = (H / unit) * 0.7,
        apart = (part * s.H * 0.66) / unit;
      const base = mat.mul(mat.move(0, s.high * (1 - go), z), mat.size(unit));
      const how = { wide, rise, up: pick.up, skin: MORNING };
      // the barrel has four sides. Two of them are seen while it turns
      if (shoot < 1) {
        const run = shoot * wide * 2.3;
        const face = (a, draw) => {
          if (cos(a) < 0.02) return;
          b.m = mat.mul(base, mat.move(run, 0, -SHEAR), mat.roll(a), mat.move(0, 0, SHEAR));
          draw();
        };
        const back = () => {
          b.plate(0, 0, wide * 2, SHEAR * 2, { bevel: 5, ink: GOLD, grain: BRUSHED, deep: 0.5, gloss: 0.8 });
          b.plate(0, 0, wide * 2, SHEAR * 1.5, {
            bevel: 4,
            ink: GOLD,
            grain: LEAVES,
            deep: 0.9,
            fine: 256 / (SHEAR * 1.5),
            gloss: 0.9,
          });
          b.plate(0, 0, wide * 2, SHEAR * 0.62, {
            bevel: 4,
            ink: PALE,
            grain: BRUSHED,
            deep: 0.4,
            gloss: 0.8,
            shade: 5,
          });
        };
        const name = () => lock.barrel(b, o.lock, { ...how, wide: wide * 1.3, away: pick.away + pick.shake });
        if (turn > PI / 4) {
          face(turn, name);
          face(turn - PI / 2, back);
        } else {
          face(turn - PI / 2, back);
          face(turn, name);
        }
      }
      // the housing: the upper half with the menu, the lower one with the first words
      for (const half of [-1, 1]) {
        const place = mat.mul(base, mat.move(0, half * apart, 0));
        b.m = place;
        if (apart > 1) under(b, 0, half * SHEAR, wide * 2.2, SHEAR * 1.3, -half, { ink: rgb('#ffd27a') });
        if (apart > 1 || turn > 0.01) b.fog(0, half * (SHEAR - 8), wide * 2.4, 50, { soft: 24, alpha: 0.35 });
        lock.housing(b, o.lock, {
          ...how,
          only: half,
          reach: pick.reach,
          bright: (pick.lit ?? 1) * clip(1 - w * 6),
          flash: pick.flash,
          star: pick.star,
        });
        const f = half < 0 ? s.frames[0].menu : s.frames[0].plate;
        b.m = mat.move(0, -s.high * go + half * apart * unit, z);
        china(b, f.x + f.w / 2 - W / 2, f.y + f.h / 2 - H / 2, f.w, f.h, { round: 14 });
      }
    },
    words(s, { w, k, go }, show) {
      const y = it.gap(s, w);
      const f = s.frames[0];
      show(f.menu.e, { k, y: k * (-y - s.high * go), box: f.menu });
      show(f.plate.e, { k, y: k * (y - s.high * go), box: f.plate });
      return w < 0.25;
    },
    // Fetch and Botch sit on the lower plate and look up
    seats(s, w = 0) {
      const f = s.frames[0].plate,
        y = f.y - s.H / 2 - 4,
        size = mix(0.62, 0.95, clip((s.H - 640) / 400)),
        mid = f.x + f.w / 2 - s.W / 2,
        x = f.w / 2 - 54 * size;
      // when the housing opens they jump up onto its edge
      const down = it.gap(s, w),
        lip = s.high + SHEAR * s.unit + down + 2,
        // beside a wide lock the plate goes down with them
        leap = s.wide ? 0 : ease(clip((w - 0.27) / 0.09)),
        up = mix(y + down, lip, leap) - Math.sin(leap * PI) * 40;
      return { dog: [mid + x - leap * 30, up, size, -1], man: [mid - x - 14 + leap * 30, up, size * 0.9, 1] };
    },
  };
  return it;
}
