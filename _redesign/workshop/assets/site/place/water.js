/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Water: a stream in the grass that goes over the edge, and the fall itself, which is drawn again for every picture.
import { P } from '../art/paints.js';
import { clamp, hash } from '../art/sheet.js';

// the still part: from its spring at (x, y) to the edge at (tox, toy), wide where it leaves
export function stream(sheet, x, y, tox, toy, wide) {
  const n = Math.max(1, toy - y);
  for (let j = 0; j <= n; j++) {
    const t = j / n;
    const mid = x + (tox - x) * t * t * (3 - 2 * t);
    const w = 3 + (wide - 3) * t;
    const slack = Math.round((1 - t) * 9);
    for (let i = -Math.ceil(w / 2) - 1; i <= w / 2 + slack + 1; i++) {
      const edge = i < -w / 2 || i > w / 2 + slack;
      const light = edge ? 2 : hash((i + j * 3) >> 2, j, 3) > 0.6 ? 6 : 4;
      sheet.put(mid + i, y + j, P.teal, light, 0, -0.9);
    }
  }
}

// one waterfall: its upper left corner, how wide, how far down. Strands of different speed, white where they catch the light.
export function fall(sheet, t, { x, y, w, h }) {
  for (let i = 0; i < w; i++) {
    const speed = 34 + hash(i >> 1, 5) * 26;
    const edge = i === 0 || i === w - 1;
    const strand = Math.round((hash(i, 7) - 0.4) * 2);
    for (let j = 0; j < h; j++) {
      const run = Math.floor((j - t * speed) / (7 + hash(i, 2) * 9));
      const glint = hash(i >> 1, run, 9);
      let light = 5 + strand + (glint > 0.72 ? 2 : glint < 0.24 ? -1 : 0);
      if (edge) light = 2;
      else if (j < 2) light = 7;
      sheet.put(x + i, y + j, P.teal, clamp(light, 2, 7), 0, 0);
    }
  }
}

// where it lands: a foot of foam and drops thrown up
export function splash(sheet, t, { x, y, w, h }) {
  const [mid, foot] = [x + w / 2, y + h];
  for (let i = -w; i <= w; i++) {
    const u = Math.abs(i / w);
    const high = Math.round(
      (1 - u) * 2 + (hash(i >> 1, Math.floor(t * 8), 4) > 0.5 ? 5 * (u > 0.25 ? 1 - u : 0.4) : 0),
    );
    for (let j = -high; j <= 2; j++)
      if (j < 1 || u < 0.94 - j * 0.12)
        sheet.put(mid + i, foot + j, P.teal, j > 1 ? 2 : j > 0 ? 4 : j < -2 ? 6 : 7);
  }
  for (let k = 0; k < 14; k++) {
    const a = (t * (0.9 + hash(k, 1) * 0.7) + hash(k, 2)) % 1;
    const way = (hash(k, 3, Math.floor(t * 1.3 + k)) - 0.5) * 2;
    const up = 8 + hash(k, 4) * 9;
    sheet.put(
      mid + way * (w * 0.4 + a * w * 0.9),
      foot - up * 4 * a * (1 - a),
      P.teal,
      7 - Math.round(a * 2),
    );
  }
}
