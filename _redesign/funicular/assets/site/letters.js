/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Each enamel letter rides a little brass hook on the same wire. The lowest point of the catenary hangs over the valley.
import words from './words.js';
import { dry, proof, sin, min, max, place, line, ease, wash } from './paintbox.js';
import { bolt, pen, navy, gold, ivory, black } from './press.js';
const FACE = '900 196px "Big Shoulders"';
const HEIGHT = 187,
  TRACK = 9;
function make(glyph, c) {
  c.font = FACE;
  const m = c.measureText(glyph);
  const advance = m.width;
  if (glyph === ' ') return { advance: max(61, advance) };
  const width = Math.ceil(advance) + 36;
  let grip = advance / 2;
  const image = proof(width, HEIGHT + 52, (d) => {
    d.font = FACE;
    d.fillStyle = ivory;
    d.textBaseline = 'alphabetic';
    const dy = m.actualBoundingBoxAscent;
    d.translate(16, 14 + dy);
    d.fillText(glyph, 0, 0);
    // A hook must have metal to grip, even on an A, a V or a P.
    const y = 14 + Math.round(dy * 0.085);
    const row = d.getImageData(0, y, width, 1).data;
    let score = Infinity;
    for (let j = 4; j < width - 4; j++) {
      if (row[(j - 4) * 4 + 3] < 170 || row[(j + 4) * 4 + 3] < 170) continue;
      const distance = Math.abs(j - 16 - advance / 2);
      if (distance < score) {
        score = distance;
        grip = j - 16;
      }
    }
    d.lineWidth = 5;
    d.strokeStyle = black;
    d.strokeText(glyph, 8, 13);
    for (let i = 12; i >= 0; i--) {
      d.fillStyle = i > 4 ? navy : '#ba5924';
      d.fillText(glyph, i * 0.61, i);
    }
    d.fillStyle = wash(d, 0, -dy, 0, 0, '#fff9da', '#ffefc7', '#ffdd94');
    d.strokeStyle = '#ffe8a4';
    d.lineWidth = 2;
    d.strokeText(glyph, 0, 0);
    d.fillText(glyph, 0, 0);
    d.lineWidth = 1.6;
    d.strokeStyle = ivory;
    d.strokeText(glyph, 0, 0);
  });
  return { advance, grip, image: dry(image), width };
}
export function letters() {
  const glyphs = new Map();
  const probe = document.createElement('canvas').getContext('2d');
  const row = [...words.name.toUpperCase()].map((ch) => {
    if (!glyphs.has(ch)) glyphs.set(ch, make(ch, probe));
    return glyphs.get(ch);
  });
  const run = row.reduce((sum, l) => sum + l.advance + TRACK, 0) - TRACK;
  let last = -100;
  function swing(s) {
    last = s.t;
  }
  function draw(s) {
    const { c, W, H, u, t, narrow } = s;
    if (u >= 0.84) return;
    const box = s.frame(0),
      h = box.h;
    const base = box.y - h / 2 + min(h * 0.015, 7) - H * 0.74 * ease(u);
    const k = min(((narrow ? 0.891 : 0.81) * W) / run, (h * 0.204) / HEIGHT);
    const spread = k * run;
    const dip = min(h * 0.042, W * 0.037);
    const high = (x) => base + dip * (1 - ((x / W) * 2 - 1) ** 2);
    const rope = new Path2D();
    rope.moveTo(0, base);
    rope.quadraticCurveTo(W / 2, base + 2 * dip, W, base);
    line(c, rope, black, max(1.6, k * 3.8));
    let x = (W - spread) / 2;
    for (const [i, l] of row.entries()) {
      const X = x + l.grip * k;
      if (l.image) {
        const dt = t - last - i * 0.06;
        const arc = s.calm
          ? 0
          : 0.023 * sin(t * 1.63 + i * 0.56) + (dt >= 0 ? 0.22 * sin(dt * 7) * Math.exp(-dt * 1.41) : 0);
        place(c, X, high(X), arc, k, () => {
          pen(c, black, 6, 0, 0, 0, 45);
          pen(c, gold, 2.6, -1, 1, -1, 43);
          c.drawImage(l.image, -16 - l.grip, 14, l.width, HEIGHT + 52);
          bolt(c, 0, 0, 6);
          bolt(c, 0, 42, 4.6);
        });
      }
      x += (l.advance + TRACK) * k;
    }
  }
  return { draw, swing };
}
