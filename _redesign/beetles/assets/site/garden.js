/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands round the big one: hills further off, the leaf the talks lie on, and the leaves that brush past when it flies
import { gather, grid, ball, tube, at, on, roll, tilt, turn, scaled, SHELL, PAINT } from './forms.js';
import { sin, PI, max, min, abs, random } from './paintbox.js';

export function garden(shop, fine) {
  const g = gather();
  // the outline of a leaf: how far it reaches to each side, on the way from the stalk (0) to the tip (1)
  const wide = (v) => max(0, sin(PI * min(1, v ** 0.82))) ** 0.72 * (1 - 0.18 * v);
  const leafForm = (nu, nv, { bend = 0.2, fold = 0.16, wave = 0.03 } = {}) =>
    grid(
      nu,
      nv,
      (u, v) => {
        const a = u * 2 - 1,
          w = wide(0.004 + v * 0.992) * 0.5;
        return [
          a * w + 0.05 * sin(v * 2.6),
          v - 0.5,
          fold * abs(a) ** 1.3 * w * 2 - bend * (v - 0.45) ** 2 * 1.6 + wave * sin(v * 17 + a * 3) * a * a,
        ];
      },
      { flip: false },
    );
  const leaf = (look, how, form) => shop.build(g.put(form, at(0, 0, 0), look).done(), { kind: 'leaf', both: true, ...how }); // prettier-ignore
  const big = leaf({ dye: [0.7, 0.86, 0.36], gloss: 0.8, more: 0 }, { dim: false }, leafForm(fine ? 40 : 24, fine ? 70 : 40, { bend: 0.12, fold: 0.1, wave: 0.012 })), // prettier-ignore
    near = leaf({ dye: [0.42, 0.66, 0.2], gloss: 0.9, more: 0 }, { dim: false, after: true }, leafForm(14, 22, { bend: 0.5 })),
    blade = leaf(
      { dye: [0.5, 0.7, 0.22], gloss: 0.7, more: 1 },
      { dim: false, after: true },
      grid(6, 26, (u, v) => {
        const w = 0.035 * (1 - v ** 3) + 0.004;
        return [(u * 2 - 1) * w + 0.5 * v ** 2.4, v - 0.5, -0.25 * v * v];
      }),
    ); // prettier-ignore
  const stalk = shop.build(
    g.put(tube([[0, 0, 0], [0.1, -0.4, 0.05], [0.35, -0.9, 0.1], [0.8, -1.5, 0.1]], (v) => 0.022 + 0.012 * v, 8), at(0, 0, 0), { dye: [0.62, 0.74, 0.3], kind: PAINT, gloss: 0.6 }).done(), // prettier-ignore
    { dim: false },
  );
  // a hill that is only a hill. As far as anybody knows
  const hill = shop.build(
    g
      .put(
        ball(1, fine ? 44 : 26, fine ? 26 : 16, (x, y, z) => [x * (1 + 0.1 * z), max(-0.3, abs(y) ** 0.86 * Math.sign(y)), z]),
        at(0, 0, 0),
        { kind: SHELL, hue: 0.42, gloss: 0.75, more: 0.42, tile: [15, 10], shade: (x, y) => 0.3 + 0.7 * max(0, y) },
      )
      .done(),
    { dim: false },
  ); // prettier-ignore
  // what the hills stand on: moss, dark where it is far from any light
  const moss = shop.build(
    g.put(ball(1, 30, 12, (x, y, z) => [x, max(-0.2, y), z]), at(0, 0, 0), { kind: PAINT, dye: [0.10, 0.24, 0.17], gloss: 0.1, more: 0.5, tile: [60, 30] }).done(), // prettier-ignore
    { dim: false },
  );
  const dice = random(77),
    // the leaves in the way: where, how large, how it lies, when it is there
    passing = Array.from({ length: fine ? 22 : 12 }, (_, i) => ({
      side: i % 2 ? 1 : -1,
      x: 0.9 + dice() * 1.4,
      y: (dice() - 0.5) * 3,
      size: 1.6 + dice() * 2.6,
      a: dice() * 6.3,
      b: dice() * 2 - 1,
      z: i / (fine ? 22 : 12) + dice() * 0.05,
      hue: dice(),
      grass: dice() > 0.7,
    }));
  // what floats about: pollen in the sun, fireflies when it is dark
  const specks = Array.from({ length: fine ? 90 : 34 }, () => [dice(), dice(), dice(), dice() * 9]);
  return {
    // wind: 1 while the wings start and blow the dust off everything
    float({ lens }, t, { pollen = 0, flies = 0, wind = 0 }) {
      specks.forEach(([a, b, c, d], i) => {
        const far = 4 + c * 22,
          x = ((((a + 0.02 * sin(t * 0.4 + d) + t * 0.006) % 1) + 1) % 1) * 2 - 1,
          y = ((((b - t * 0.008 + 0.02 * sin(t * 0.6 + d * 2)) % 1) + 1) % 1) * 2 - 1;
        const p = [x * lens[0] * far * 1.1, y * lens[1] * far * 1.1, -far];
        if (pollen) shop.mote(...p, (0.05 + 0.10 * (i % 3)) * (far / 14), [1, 0.92, 0.55], pollen * (0.35 + 0.3 * sin(t + d)), 0); // prettier-ignore
        if (flies && i % 2)
          shop.mote(...p, 0.5 * (far / 14), [0.85, 1, 0.3], flies * max(0, sin(t * 0.9 + d * 4)) ** 3, 0);
        if (wind > 0) {
          // everything that lay on the glass flies at us
          const k = (c + t * 1.4 + a) % 1,
            q = 26 * (1 - k) + 1.5;
          shop.mote((a - 0.5) * 9 * (0.4 + k), (b - 0.6) * 7 * (0.4 + k), -q, 0.05 + 0.1 * a, [0.95, 0.85, 0.6], wind * min(1, k * 4) * 0.7, 3); // prettier-ignore
        }
      });
    },
    hills(m, t) {
      for (const [x, y, z, w, h, l, hue] of [
        [-11.2, -2.6, -4, 6.4, 5.2, 9, 0.05],
        [11.6, -2.8, -6, 6.6, 5.0, 9, -0.06],
        [-5.4, -3.6, -17, 8, 6.2, 9, 0.02],
        [7.6, -4.2, -19, 9, 7.2, 9, 0.1],
      ])
        // prettier-ignore
        shop.put(hill, on(m, at(x, y, z), scaled(w, h, l)), [1, 0, hue + 0.01 * sin(t * 0.2), 0]);
      shop.put(moss, on(m, at(0, -8.4, -4), scaled(60, 4.6, 46)));
    },
    hill: (m, hue = 0) => shop.put(hill, m, [1, 0, hue, 0]),
    leaf(m, own = [1, 0, 0, 0.3]) {
      shop.put(big, m, own);
      shop.put(stalk, on(m, at(0, -0.49, 0)));
    },
    // leaves come towards the eye and go by. p from 0 to 1 is the whole flight through them, `much`: how many are there
    pass(p, much, lens, blur, hue = 0) {
      if (much <= 0.01) return;
      for (const l of passing) {
        const q = (((l.z - p * 1.6) % 1) + 1) % 1,
          far = 3.2 + q * 30,
          here = min(1, q * 9) * min(1, (1 - q) * 5) * much;
        if (here < 0.02) continue;
        const x = l.side * (l.x + 0.4 * q) * (lens[0] * far * 0.55 + 1.2),
          y = l.y * lens[1] * far * 0.4 - 0.5,
          m = on(
            at(x, y, -far),
            roll(l.a),
            turn(l.b),
            tilt(l.b * 0.7),
            scaled(l.size * 1.5, l.size * 2.6, l.size * 1.6),
          );
        shop.put(l.grass ? blade : near, m, [here, blur * (0.12 + 0.55 * max(0, 1 - q * 2.4)), hue, l.hue]);
      }
    },
  };
}
