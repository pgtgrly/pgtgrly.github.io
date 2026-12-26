/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name in the air: every stroke of every letter is a bundle of strands that follow it, twist round each other and curl at the ends.
import { clamp, rng } from '../kit/shape.js';
import { write } from '../kit/strokes.js';

const SPREAD = 0.37; // from one strand to the next in a bundle, in centimetres

// a point on a stroke, `d` centimetres from its start; it goes on straight past the ends
function walker(stroke) {
  const far = [0];
  for (let i = 1; i < stroke.length; i++)
    far.push(far[i - 1] + Math.hypot(stroke[i][0] - stroke[i - 1][0], stroke[i][1] - stroke[i - 1][1]));
  const length = far.at(-1);
  return {
    length,
    at(d) {
      let j = 1;
      while (j < stroke.length - 1 && far[j] < d) j++;
      const a = stroke[j - 1],
        b = stroke[j],
        l = far[j] - far[j - 1] || 1,
        f = (d - far[j - 1]) / l,
        dx = (b[0] - a[0]) / l,
        dy = (b[1] - a[1]) / l;
      return [a[0] + dx * l * f, a[1] + dy * l * f, dx, dy];
    },
  };
}
// places in a cross-section, packed like pipes
function packed(across, deep, spread) {
  const out = [];
  for (let j = -9; j <= 9; j++)
    for (let i = -12; i <= 12; i++) {
      const u = (i + (j & 1) * 0.5) * spread,
        v = j * spread * 0.87;
      if ((u / across) ** 2 + (v / deep) ** 2 <= 1) out.push([u, v]);
    }
  return out;
}

// lines: [{ text, x, y, height, wide }]. Adds the strands and says which letter each belongs to
export function throwName(strands, lines, { seed = 7, spread = SPREAD } = {}) {
  const r = rng(seed),
    of = [];
  let letter = 0;
  for (const line of lines) {
    const w = write([line.text], { height: 1, gap: 0.3 }),
      sx = line.wide / w.box.w,
      sy = line.height,
      across = line.height * 0.098,
      deep = line.height * 0.06;
    w.strokes.forEach((raw, k) => {
      // horizontal strokes hang a little, like the string between two hands
      const pts = raw.map(([x, y]) => [line.x + x * sx, line.y + y * sy]),
        flat =
          Math.abs(pts.at(-1)[0] - pts[0][0]) > 2.5 * Math.abs(pts.at(-1)[1] - pts[0][1]) && pts.length === 2;
      const path = walker(
        flat
          ? Array.from({ length: 9 }, (_, i) => {
              const f = i / 8;
              return [
                pts[0][0] + (pts[1][0] - pts[0][0]) * f,
                pts[0][1] + (pts[1][1] - pts[0][1]) * f - 4 * f * (1 - f) * line.height * 0.055,
              ];
            })
          : pts,
      );
      const turn = (r() - 0.5) * 1.6,
        spin = r() * 6.283;
      for (const [u, v] of packed(across, deep, spread)) {
        const before = 0.1 + r() ** 3 * 1.5,
          after = 0.1 + r() ** 3 * 1.5,
          loose = r() < 0.13 ? (0.5 + r()) * (r() < 0.7 ? 1 : -1) : 0,
          curl = [(r() - 0.5) * 1.8, (r() - 0.5) * 1.8, (r() - 0.5) * 1.8, (r() - 0.5) * 1.8],
          a = r() * 6.283,
          pts3 = [];
        for (let i = 0; i < strands.links; i++) {
          const f = i / (strands.links - 1),
            d = -before + (path.length + before + after) * f,
            [x, y, dx, dy] = path.at(d),
            out = Math.max(0, -d, d - path.length), // how far past the end of the stroke
            first = d < 0 ? 0 : 2,
            twist = turn * (f - 0.5) + 0.22 * Math.sin(f * 5 + spin),
            c = Math.cos(twist),
            s = Math.sin(twist),
            wave = 0.13 * Math.sin(f * 9 + a) + 0.1 * Math.sin(f * 21 + a * 3),
            p = u * c - v * s * 0.8 + wave + loose * Math.sin(Math.PI * clamp(f)) ** 2,
            q = u * s * 0.8 + v * c + 0.15 * Math.sin(f * 11 + a * 2);
          pts3.push([
            x - dy * p + out * out * curl[first] * -dy,
            y + dx * p + out * out * curl[first] * dx,
            q + out * out * curl[first + 1],
            out > 0 ? 0 : 0.3 * (loose ? 0.25 : 1),
          ]);
        }
        if (strands.add(pts3) >= 0) of.push(letter + w.of[k]);
      }
    });
    letter += w.letters.length;
  }
  return of;
}
