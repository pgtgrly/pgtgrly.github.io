/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The game's letters on the shelf, and its penguin.
import * as T from '../kit/three.min.js';
import { clamp } from '../kit/shape.js';
import { at, ball, paint } from '../kit/geo.js';
import { guest, tiles as word } from '../speller.js';
import { brick } from './blocks.js';

export function tiles({ plan, things, SH, SZ }) {
  if (word.length) {
    // rounded tiles in golden and white, letters in navy; the letters come from the same alphabet as the name
    const [from, to, most] = plan.letters,
      pitch = Math.min(most, (to - from) / word.length),
      w = pitch * 0.885;
    plan.tile = w;
    const g = brick(w, w, w * 0.8, w * 0.16, 0.05),
      p = g.attributes.position,
      uv = g.attributes.uv,
      n = g.attributes.normal;
    for (let i = 0; i < p.count; i++)
      uv.setXY(i, n.getZ(i) > 0.55 ? p.getX(i) / w + 0.5 : -9, p.getY(i) / w + 0.5);
    word.forEach(({ i }) => {
      const h = g.clone(),
        a = h.attributes.uv;
      for (let k = 0; k < a.count; k++) if (a.getX(k) > -5) a.setX(k, clamp(a.getX(k), 0.02, 0.98) + i);
      things['tile' + i] = { tile: [h], solo: true };
    });
    plan.tileAt = (i) => [from + (i + 0.5) * pitch, SH + w / 2, SZ + 0.02, i % 2 ? 0.06 : -0.05];
  }
  // A single enamel toy whose screen print changes with the channel.
  const toy = brick(0.235, 0.235, 0.128, 0.034, 0.048);
  const { position: p, normal: n, uv: t } = toy.attributes;
  for (let i = 0; i < p.count; i++)
    t.setXY(i, n.getZ(i) > 0.55 ? p.getX(i) / 0.235 + 0.5 : -9, p.getY(i) / 0.235 + 0.5);
  things.toy = { tile: [toy], solo: true };
  plan.toy = [(plan.letters[0] + plan.letters[1]) * 0.5, SH + 0.118, SZ + 0.038];
  if (guest === 'fizz') {
    // the game's own penguin, who comes and goes with it
    const E = (r, x, y, z, s, c, ro = 0.45, rx = 0, rz = 0) =>
        paint(at(ball(r, 28, 20), x, y, z, rx, 0, rz, s), c, ro),
      B = '#2f86d6',
      g = [];
    g.push(
      E(0.09, 0, 0.1, 0, [1, 1.16, 0.94], B),
      E(0.075, 0, 0.19, 0.004, [1.02, 0.96, 0.96], B),
      E(0.076, 0, 0.088, 0.024, [0.92, 1.1, 0.92], '#f6fbff'),
      E(0.056, -0.026, 0.184, 0.034, [0.72, 0.84, 0.74], '#f6fbff'),
      E(0.056, 0.026, 0.184, 0.034, [0.72, 0.84, 0.74], '#f6fbff'),
      paint(at(new T.ConeGeometry(0.019, 0.042, 20), 0, 0.176, 0.092, Math.PI / 2 + 0.1), '#f7a820', 0.4),
      E(0.026, -0.04, 0.006, 0.045, [1.2, 0.5, 1.6], '#f7a820'),
      E(0.026, 0.04, 0.006, 0.045, [1.2, 0.5, 1.6], '#f7a820'),
      E(0.04, -0.094, 0.108, 0.004, [0.38, 1.35, 0.72], B, 0.45, 0, -0.42),
      E(0.04, 0.098, 0.118, 0.004, [0.38, 1.35, 0.72], B, 0.45, 0, 0.75),
    );
    for (const s of [-1, 1]) {
      g.push(
        E(0.0115, s * 0.027, 0.2, 0.0735, [1, 1.2, 0.5], '#14223f', 0.1),
        E(0.0036, s * 0.027 + 0.003, 0.2045, 0.0795, 1, '#ffffff', 0.2),
      );
    }
    things.fizz = { gloss: g, solo: true };
  }
}
