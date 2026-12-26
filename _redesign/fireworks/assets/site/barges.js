/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The barges: a hull, a deck of planks, racks of tubes, fuses, a crew, and the floats the name and the sign stand on.
import { S, PLACE } from './city.js';

export function barges({ r, put, lamp, RED, bar }) {
  const D = PLACE.deck,
    tubes = (PLACE.tubes = []);
  const barge = ([cx, cz, L, W], own) => {
    put('box', cx, -0.4, cz, 2 * L, D + 0.2, 2 * W, S.steel, { tone: 0.2, id: 0.1 });
    put('box', cx, D - 0.34, cz, 2 * L + 0.5, 0.3, 2 * W + 0.5, S.steel, { tone: 0.34, id: 0.2 });
    put('box', cx, D - 0.1, cz, 2 * L - 0.6, 0.13, 2 * W - 0.6, S.deck, { tone: 0.3 });
    for (const e of [-1, 1]) {
      for (let x = -L + 1; x < L; x += 6)
        put('drum', cx + x, D, cz + e * (W - 0.4), 0.28, 0.55, 0.28, S.steel, { tone: 0.3 });
      for (const q of [-1, 1]) {
        bar(
          [cx + q * (L - 0.6), D, cz + e * (W - 0.7)],
          [cx + q * (L - 0.6), D + 3.4, cz + e * (W - 0.7)],
          0.1,
          0.1,
          S.steel,
        );
        lamp(cx + q * (L - 0.6), D + 3.5, cz + e * (W - 0.7), 0.34, q < 0 ? RED : [0.2, 1, 0.35], -1);
      }
    }
    // racks: six tubes in a frame, a pale fuse tying them together
    const step = own ? 2.3 : 5;
    for (let x = own ? -L + 9 : -L + 5; x < L - 7; x += step)
      for (const e of [-1, 1]) {
        const big = r() < 0.22,
          n = big ? 3 : 6,
          wd = big ? 0.46 : 0.24,
          h = big ? 1.75 : 0.95 + r() * 0.35,
          z0 = cz + e * 2.1,
          gap = big ? 0.86 : 0.5,
          end = z0 + e * gap * (n - 0.2),
          id = r();
        if (own && x > -L + 13 && r() < 0.12) {
          for (let i = 0; i < 7; i++)
            put(
              'ball',
              cx + x + (r() - 0.5) * 1.5,
              D + (i > 4 ? 0.3 : 0),
              z0 + e * (0.6 + (i % 5) * 0.56),
              0.95,
              0.4,
              0.56,
              S.stone,
              { tone: 0.3 + 0.1 * r(), yaw: r() * 3 },
            );
          continue;
        }
        for (const y of [0.18, h * 0.72])
          for (const o of [-1, 1])
            bar(
              [cx + x + o * (wd * 0.5 + 0.05), D + y, z0 - e * 0.3],
              [cx + x + o * (wd * 0.5 + 0.05), D + y, end],
              0.05,
              0.13,
              S.deck,
              { tone: 0.42 },
            );
        for (const z of [z0 - e * 0.3, end])
          put('box', cx + x, D, z, wd + 0.42, h * 0.8, 0.07, S.deck, { tone: 0.4 });
        for (let i = 0; i < n; i++) {
          const z = z0 + e * (i * gap + 0.12),
            hh = h * (0.96 + 0.06 * r());
          put('tube', cx + x, D, z, wd, hh, wd, S.tube, { id, tone: 0.4 });
          if (own || i === 1) tubes.push([cx + x, D + hh, z, own ? 1 : 0]);
          if (own && i)
            bar(
              [cx + x + wd * 0.5, D + hh * 0.93, z - e * gap],
              [cx + x + wd * 0.5, D + hh * 0.93, z],
              0.035,
              0.035,
              S.stone,
              { tone: 0.75 },
            );
        }
        if (own) {
          bar(
            [cx + x + wd * 0.5, D + h * 0.9, z0],
            [cx + x + 0.2, D + 0.05, cz + e * 0.75],
            0.04,
            0.04,
            S.stone,
            { tone: 0.75 },
          );
        }
      }
    if (own) {
      for (const e of [-1, 1])
        for (let x = -L + 4; x < L - 7; x += 2.4)
          bar(
            [cx + x, D + 0.03, cz + e * (0.75 + 0.05 * Math.sin(x * 1.7))],
            [cx + x + 2.4, D + 0.03, cz + e * (0.75 + 0.05 * Math.sin((x + 2.4) * 1.7))],
            0.045,
            0.045,
            S.stone,
            { tone: 0.7 },
          );
    }
    put('box', cx + L - 3.6, D, cz, 4.4, 2.7, 6, S.steel, { tone: 0.42, id: 0.5 });
    put('box', cx + L - 3.6, D + 2.7, cz, 5, 0.16, 6.6, S.steel, { tone: 0.5 });
    for (const z of [-1.7, 1.7])
      put('box', cx + L - 5.85, D + 1.25, cz + z, 0.06, 0.8, 1.6, S.glow, { glow: 0.8 });
  };
  barge(PLACE.barge, true);
  for (const b of PLACE.more) barge(b, false);
  {
    const [cx, cz, L] = PLACE.barge,
      x = cx - L; // the firing desk near the stern, and two of the crew
    put('box', x + 6.1, D, cz - 1.75, 0.7, 0.86, 1.1, S.steel, { tone: 0.3, id: 0.7 });
    put('box', x + 6.1, D + 0.86, cz - 1.75, 0.82, 0.07, 1.2, S.steel, { tone: 0.5, id: 0.7 });
    for (let i = 0; i < 12; i++)
      put(
        'box',
        x + 5.93 + (i % 3) * 0.19,
        D + 0.93,
        cz - 2.18 + (i >> 2) * 0.28,
        0.09,
        0.025,
        0.13,
        S.glow,
        { glow: i % 4 ? 0.9 : 0.25 },
      );
    for (const [a, z, p] of [
      [14.5, 0.5, 'point'],
      [31, -0.35, 'rest'],
      [47, 0.3, 'near'],
    ]) {
      put(p, x + a, D, cz + z, 1.02, 1.02, 1.02, S.person, { yaw: 1.2 + r(), id: 0.93 });
      put('drum', x + a, D, cz + z, 0.34, 0.8, 0.26, S.person, { id: 0.93 });
      put('dome', x + a, D + 1.7, cz + z, 0.27, 0.16, 0.31, S.steel, { tone: 0.9, id: 0.6 });
    }
  }
  // the float the name stands on, and the one under the studio's sign
  {
    const [x, z] = PLACE.name;
    for (let i = -2; i <= 2; i++) {
      put('box', x + i * 41, -0.3, z, 34, 1.3, 6, S.steel, { tone: 0.2, id: 0.1 });
      put('box', x + i * 41, 1, z, 34.4, 0.14, 6.4, S.deck, { tone: 0.25 });
      for (const e of [-1, 1]) lamp(x + i * 41 + e * 16.6, 1.5, z - 3, 0.2, i % 2 ? [0.2, 1, 0.35] : RED, -1);
    }
  }
}
