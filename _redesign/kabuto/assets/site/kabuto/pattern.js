/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name as a lacing pattern: which cords are bright. A laced row has two places for colour, the slanted stitch on top
// and the long cord under it, so a letter can step by less than half a row where its lines run at a slant.
import { SCALE } from './scales.js';
import { distance, GLYPH } from '../kit/strokes.js';

const { pitch, row: ROW } = SCALE;
const TALL = 10; // rows to a letter
const WEIGHT = 14.5; // half the width of a stroke, in mm
const STITCH = 7.5; // how far below the top of a row the stitch lies, and the middle of the long cord
const LONG = 17;

// lines: [{ text, wide, gap }], widths in cords. Gives { cols, rows, find(col, row, 'stitch' | 'long') -> null or { letter, down } }
export function pattern(lines, { above = 0, between = 1 } = {}) {
  const letters = [];
  let top = above,
    cols = 0;
  lines.forEach(({ text, wide, gap }, line) => {
    const all = text.length * wide + (text.length - 1) * gap;
    cols = Math.max(cols, all);
    [...text].forEach((c, i) => {
      const [w, strokes] = GLYPH[c],
        W = wide * pitch,
        H = TALL * ROW,
        x0 = (i * (wide + gap) - all / 2) * pitch;
      const fit = ([x, y]) => [WEIGHT + (x / w) * (W - 2 * WEIGHT), WEIGHT + (1 - y) * (H - 2 * WEIGHT)];
      letters.push({ line, top: top * ROW, x0, W, H, far: distance(strokes.map((s) => s.map(fit))) });
    });
    top += TALL + between;
  });
  return {
    cols,
    rows: top - between,
    letters,
    // x in mm from the middle of the panel
    find(x, r, part) {
      const y = r * ROW + (part === 'stitch' ? STITCH : LONG);
      for (let i = 0; i < letters.length; i++) {
        const l = letters[i],
          px = x - l.x0,
          py = y - l.top;
        if (px > 0 && px < l.W && py > 0 && py < l.H && l.far(px, py) < WEIGHT)
          return { letter: i, down: py / l.H, line: l.line };
      }
      return null;
    },
  };
}
