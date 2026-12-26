/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words, lit by the same lamp.
import { state } from './state.js';
import { root, cv, band, $ } from './abyss.js';
import { vw, vh, lamp } from './stage.js';
import { proj } from './draw.js';

// ---- the words are lit by the same lamp ----
export const lines = $('.seen'),
  boxes = new Float32Array(8),
  texts = $('.stop > .words, .mast-in > *');
export function words() {
  boxes.fill(0);
  let bi = 0;
  const o = band ? cv.getBoundingClientRect().top : 0;
  for (const e of texts) {
    const b = e.getBoundingClientRect(),
      r = {
        left: b.left,
        right: b.right,
        width: b.width,
        height: b.height,
        top: b.top - o,
        bottom: b.bottom - o,
      };
    if (r.bottom > 0 && r.top < vh && bi < 2)
      boxes.set(
        [(r.left + r.right) / 2 / vw, 1 - (r.top + r.bottom) / 2 / vh, r.width / 2 / vw, r.height / 2 / vh],
        4 * bi++,
      );
  }
  if (!lines.length) return;
  const p = proj(lamp.aim),
    x = p[0] * vw,
    y = (1 - p[1]) * vh;
  for (const e of lines) {
    const r = e.getBoundingClientRect();
    if (r.bottom < -50 || r.top > vh + 50) continue;
    e.style.setProperty('--lx', (x - r.left).toFixed(0) + 'px');
    e.style.setProperty('--ly', (y - r.top).toFixed(0) + 'px');
  }
  root.style.setProperty('--lamp', (lamp.k * (1 - Math.min(1, state.inky))).toFixed(2));
}
