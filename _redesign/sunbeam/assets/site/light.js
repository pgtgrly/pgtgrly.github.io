/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one piece of light: a small white ball with a glow in steps, and the line it leaves behind.
import { TAU, disc, eyes, glow, line, thin, twinkle } from './draw.js';
import { LIGHT } from './colours.js';

export function light(c, x, y, r, time = 0, { look = [0, 0], shut = false, face = true } = {}) {
  glow(c, x, y, r, LIGHT[3], { steps: 3, strength: 0.18, far: 5 + Math.sin(time * 5) * 0.3 });
  glow(c, x, y, r, LIGHT[2], { steps: 2, strength: 0.4, far: 2.3 });
  for (let i = 0; i < 4; i++) {
    const a = time * 0.9 + (i / 4) * TAU,
      far = r * (2.3 + 0.35 * Math.sin(time * 4 + i * 2));
    twinkle(c, x + Math.cos(a) * far, y + Math.sin(a) * far, r * 0.34, LIGHT[1]);
  }
  disc(c, x, y, r * 1.22, LIGHT[1]);
  disc(c, x, y, r, LIGHT[0]);
  if (face) eyes(c, x, y + r * 0.02, r * 0.2, r * 0.36, '#7a2a10', time, { look, shut });
}

// the way it came, newest last: thin and faint where it is old
// what is left where somebody sent the light: a dot that stays lit, and breathes. `k` is how far the way on has begun
export function marks(c, s, i, lift, k = 0) {
  const gone = 1 - k * 14;
  if (gone <= 0) return;
  for (const q of s.taps) {
    if (q.at !== i) continue;
    const y = q.y - lift,
      born = Math.min(1, q.age * 5),
      r = 3.1 * Math.max(0.8, s.e) * born * (1 + 1.6 * Math.exp(-q.age * 5)),
      on = (0.82 + 0.18 * Math.sin(s.time * 1.9 + q.x)) * gone;
    if (y < -20 || y > s.H + 20) continue;
    glow(c, q.x, y, r, LIGHT[3], { steps: 3, strength: 0.2 * on, far: 4.6 });
    disc(c, q.x, y, r, thin(LIGHT[1], on));
    disc(c, q.x, y, r * 0.55, thin(LIGHT[0], on));
  }
}
export function trail(c, points, width, colours = [LIGHT[3], LIGHT[1]]) {
  const n = points.length;
  colours.forEach((colour, layer) => {
    for (let i = 1; i < n; i++) {
      const age = i / n;
      line(
        c,
        [points[i - 1], points[i]],
        width * (layer ? 0.4 : 1.25) * (0.3 + 0.7 * age),
        thin(colour, age * (layer ? 0.95 : 0.4)),
      );
    }
  });
}
