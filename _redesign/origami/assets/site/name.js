/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name on the front of the sheet, in letters that are folded strips of paper themselves.
import { nameRows } from './words.js';
import { trace } from './stamp.js';

/* letters made like a folded strip of paper: straight bands with their corners turned over. [points, is it the band on top] in a box w wide and h high, y down */
const LETTER = {
  P: (w, h, t, m = h * 0.58) => [
    [
      [0, 0],
      [t, 0],
      [t, h],
      [0, h],
    ],
    [[t, 0], [w - t, 0], [w, t], [w - t, t], [t, t], 1],
    [[w - t, 0], [w, t], [w, m - t], [w - t, m], 0],
    [[w, m - t], [w - t, m], [t, m], [t, m - t], [w - t, m - t], 1],
  ],
  R: (w, h, t, m = h * 0.55) => [
    [[w * 0.36, m - 1e-3], [w * 0.36 + t * 1.12, m - 1e-3], [w, h], [w - t * 1.12, h], 1],
    ...LETTER.P(w, h, t, m),
  ],
  A: (w, h, t, m = h * 0.6) => [
    [[0, t], [t, 0], [t, h], [0, h], 0],
    [[t, 0], [w - t, 0], [w, t], [w - t, t], [t, t], 1],
    [[w - t, 0], [w, t], [w, h], [w - t, h], 0],
    [[t, m], [w - t, m], [w - t, m + t], [t, m + t], 1],
  ],
  N: (w, h, t) => [
    [[0, 0], [t, 0], [t, h], [0, h], 0],
    [[w - t, 0], [w, 0], [w, h], [w - t, h], 0],
    [[0, 0], [t * 1.15, 0], [w, h], [w - t * 1.15, h], 1],
  ],
  V: (w, h, t, c = w / 2, s = t * 1.06) => [
    [[w - s, 0], [w, 0], [c + s * 0.5, h], [c - s * 0.5, h], 1],
    [[0, 0], [s, 0], [c + s * 0.5, h], [c - s * 0.5, h], 0],
  ],
  G: (w, h, t, m = h * 0.5) => [
    [[t, 0], [w - t, 0], [w, t], [w, t * 1.9], [w - t, t * 1.9], [w - t, t], [t, t], 1],
    [[t, 0], [0, t], [0, h - t], [t, h], 0],
    [[0, h - t], [t, h], [w - t, h], [w, h - t], [t, h - t], 1],
    [[w, h - t], [w - t, h], [w - t, m], [w, m], 0],
    [[w * 0.5, m], [w, m], [w, m + t], [w * 0.5, m + t], 1],
  ],
};
function word(c, text, x, y, w, h, t, gap) {
  if (!text) return;
  if (text.length > 7 || [...text].some((ch) => !LETTER[ch])) {
    // Set unfamiliar shapes as a two-tone impression on the same sheet.
    c.save();
    c.translate(x, y);
    c.font = '900 160px sans-serif';
    const measure = c.measureText(text),
      rise = measure.actualBoundingBoxAscent || 120;
    c.scale(w / measure.width, h / rise);
    c.fillStyle = '#ffdabc';
    c.fillText(text, 0, rise);
    c.fillStyle = '#fffdf8';
    c.fillText(text, -2, rise - 3);
    c.restore();
    return;
  }
  const lw = (w - gap * (text.length - 1)) / text.length;
  t = Math.min(t, lw * 0.37);
  [...text].forEach((ch, i) => {
    c.save();
    c.translate(x + i * (lw + gap), y);
    const D = LETTER[ch](lw, h, t).map((p) => [p.filter(Array.isArray), p.at(-1) === 1]);
    c.lineWidth = 0.0016;
    c.lineJoin = 'round';
    for (const [P, top] of D)
      if (!top) {
        trace(c, P);
        c.fillStyle = c.strokeStyle = '#ffe6ca';
        c.fill();
        c.stroke();
      }
    for (const [P, top] of D)
      if (top)
        for (const [Q, under] of D)
          if (!under) {
            c.save();
            trace(c, Q);
            c.clip();
            trace(c, P);
            c.shadowColor = 'rgba(176,58,16,.8)';
            c.shadowBlur = t * 0.42 * c.canvas.width;
            c.fillStyle = '#fff';
            c.fill();
            c.restore();
          } // the shade one band throws on the next
    for (const [P, top] of D)
      if (top) {
        trace(c, P);
        c.fillStyle = c.strokeStyle = '#fffdf8';
        c.fill();
        c.stroke();
      }
    c.restore();
  });
}
// the poster side. The canvas is the sheet, name the right way up
export function drawName(c, N) {
  c.clearRect(0, 0, N, N);
  c.save();
  c.scale(N, N);
  word(c, nameRows[0], 0.055, 0.07, 0.89, 0.415, 0.0445, 0.017);
  word(c, nameRows[1], 0.055, 0.515, 0.89, 0.415, 0.064, 0.024);
  c.restore();
}
