/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one piece of light: a small white ball with a glow in steps, and the line it leaves behind.
import { TAU, disc, eyes, glow, thin, twinkle } from './draw.js';
import { LIGHT } from './colours.js';

export function light(c, x, y, r, time = 0, { look = [0, 0], shut = false, face = true } = {}) {
  glow(c, x, y, r, LIGHT[3], { steps: 3, strength: 0.13, far: 4.2 + Math.sin(time * 5) * 0.3 });
  glow(c, x, y, r, LIGHT[2], { steps: 2, strength: 0.3, far: 2 });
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
export function trail(c, points, width, colours = [LIGHT[3], LIGHT[1]]) {
  c.lineCap = c.lineJoin = 'round';
  const n = points.length;
  colours.forEach((colour, layer) => {
    for (let i = 1; i < n; i++) {
      const age = i / n;
      c.strokeStyle = thin(colour, age * (layer ? 0.95 : 0.4));
      c.lineWidth = width * (layer ? 0.4 : 1.25) * (0.3 + 0.7 * age);
      c.beginPath();
      c.moveTo(...points[i - 1]);
      c.lineTo(...points[i]);
      c.stroke();
    }
  });
}
