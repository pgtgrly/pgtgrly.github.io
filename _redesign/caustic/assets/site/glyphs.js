/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters that the light writes. Every one is a few strokes with a width that swells and thins, like a pen.
const T = 0.15,
  t = 0.068,
  F = 0.3;
const line = (x0, y0, x1, y1, w = T, f = F) =>
  Array.from({ length: 9 }, (_, i) => {
    const k = i / 8,
      e = Math.abs(2 * k - 1) ** 4;
    return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, (w * (0.92 + f * e)) / 2];
  });
const arc = (cx, cy, rx, ry, a, b, thick = T, thin = t, f = 0) =>
  Array.from({ length: 29 }, (_, i) => {
    const k = i / 28,
      g = ((a + (b - a) * k) * Math.PI) / 180,
      s = Math.abs(Math.cos(g - 0.22)) ** 1.35;
    return [
      cx + Math.cos(g) * rx,
      cy - Math.sin(g) * ry,
      ((thin + (thick - thin) * s) * (1 + f * Math.abs(2 * k - 1) ** 6)) / 2,
    ];
  });
const join = (...a) => a.flat();
// each glyph: how wide it is, then its strokes; 0 is the top of a capital and 1 the line it stands on
export const GLYPHS = {
  A: [
    0.78,
    line(0.39, 0.0, 0.05, 1, t, 0.5),
    line(0.38, -0.02, 0.73, 1, T),
    line(0.17, 0.66, 0.6, 0.66, t, 0.1),
  ],
  B: [
    0.62,
    line(0.1, 0, 0.1, 1),
    join(
      line(0.1, 0.02, 0.3, 0.02, t, 0),
      arc(0.3, 0.25, 0.2, 0.23, 90, -90),
      line(0.3, 0.48, 0.1, 0.48, t, 0),
    ),
    join(
      line(0.1, 0.48, 0.32, 0.48, t, 0),
      arc(0.32, 0.73, 0.24, 0.25, 90, -90),
      line(0.32, 0.98, 0.1, 0.98, t, 0),
    ),
  ],
  C: [0.8, arc(0.47, 0.5, 0.4, 0.51, 48, 312, T, t, 0.55)],
  D: [
    0.8,
    line(0.1, 0, 0.1, 1),
    join(
      line(0.1, 0.02, 0.28, 0.02, t, 0),
      arc(0.28, 0.5, 0.43, 0.48, 90, -90),
      line(0.28, 0.98, 0.1, 0.98, t, 0),
    ),
  ],
  E: [
    0.56,
    line(0.1, 0, 0.1, 1),
    line(0.1, 0.02, 0.5, 0.02, t, 0.7),
    line(0.1, 0.49, 0.44, 0.49, t, 0.5),
    line(0.1, 0.98, 0.53, 0.98, t, 0.7),
  ],
  F: [0.54, line(0.1, 0, 0.1, 1), line(0.1, 0.02, 0.5, 0.02, t, 0.7), line(0.1, 0.5, 0.43, 0.5, t, 0.5)],
  G: [
    0.88,
    arc(0.47, 0.5, 0.4, 0.51, 50, 316, T, t, 0.4),
    line(0.765, 0.57, 0.765, 0.88, T * 0.92, 0.1),
    line(0.55, 0.55, 0.88, 0.55, t, 0.3),
  ],
  H: [0.78, line(0.1, 0, 0.1, 1), line(0.68, 0, 0.68, 1), line(0.1, 0.48, 0.68, 0.48, t, 0)],
  I: [0.28, line(0.14, 0, 0.14, 1)],
  J: [0.44, join(line(0.32, 0, 0.32, 0.76, T, 0), arc(0.16, 0.76, 0.16, 0.23, 0, -140))],
  K: [0.7, line(0.1, 0, 0.1, 1), line(0.6, 0, 0.12, 0.56, t, 0.6), line(0.26, 0.4, 0.66, 1, T)],
  L: [0.56, line(0.1, 0, 0.1, 1), line(0.1, 0.98, 0.52, 0.98, t, 0.8)],
  M: [
    1.0,
    line(0.1, 1, 0.16, 0, t, 0.4),
    line(0.15, 0, 0.5, 0.92, T, 0.1),
    line(0.84, 0, 0.5, 0.92, t, 0.2),
    line(0.84, 0, 0.9, 1, T),
  ],
  N: [0.82, line(0.1, 1, 0.1, 0, t, 0.6), line(0.09, 0, 0.72, 1, T, 0.1), line(0.72, 1, 0.72, 0, t, 0.6)],
  O: [0.92, arc(0.46, 0.5, 0.4, 0.51, 0, 360)],
  P: [
    0.6,
    line(0.1, 0, 0.1, 1),
    join(
      line(0.1, 0.02, 0.3, 0.02, t, 0),
      arc(0.3, 0.29, 0.24, 0.27, 90, -90),
      line(0.3, 0.56, 0.1, 0.56, t, 0),
    ),
  ],
  Q: [0.92, arc(0.46, 0.5, 0.4, 0.51, 0, 360), line(0.52, 0.74, 0.88, 1.1, T)],
  R: [
    0.68,
    line(0.1, 0, 0.1, 1),
    join(
      line(0.1, 0.02, 0.3, 0.02, t, 0),
      arc(0.3, 0.27, 0.22, 0.25, 90, -90),
      line(0.3, 0.52, 0.1, 0.52, t, 0),
    ),
    line(0.31, 0.52, 0.65, 1, T),
  ],
  S: [
    0.56,
    join(
      arc(0.29, 0.255, 0.2, 0.265, 38, 200, 0.085, t, 0.5),
      line(0.105, 0.33, 0.455, 0.66, T, 0),
      arc(0.27, 0.745, 0.205, 0.265, 22, -142, 0.1, t, 0.5),
    ),
  ],
  T: [0.7, line(0.35, 0, 0.35, 1), line(0.03, 0.02, 0.67, 0.02, t, 0.9)],
  U: [
    0.8,
    join(line(0.1, 0, 0.1, 0.62, T, 0), arc(0.4, 0.64, 0.3, 0.35, 180, 360), line(0.7, 0.62, 0.7, 0, t, 0)),
  ],
  V: [0.76, line(0.05, 0, 0.39, 1.0, T), line(0.71, 0, 0.38, 1.0, t, 0.5)],
  W: [
    1.06,
    line(0.05, 0, 0.33, 1, T),
    line(0.55, 0.0, 0.32, 1, t, 0.3),
    line(0.53, 0, 0.79, 1, T),
    line(1.01, 0, 0.78, 1, t, 0.5),
  ],
  X: [0.72, line(0.06, 0, 0.66, 1, T), line(0.64, 0, 0.06, 1, t, 0.5)],
  Y: [0.72, line(0.05, 0, 0.36, 0.52, T), line(0.67, 0, 0.36, 0.52, t, 0.5), line(0.36, 0.5, 0.36, 1)],
  Z: [
    0.66,
    line(0.08, 0.02, 0.6, 0.02, t, 0.6),
    line(0.6, 0, 0.06, 1, T, 0.1),
    line(0.06, 0.98, 0.62, 0.98, t, 0.6),
  ],
  0: [0.76, arc(0.38, 0.5, 0.31, 0.51, 0, 360)],
  4: [
    0.72,
    line(0.52, 0, 0.52, 1),
    line(0.5, 0.02, 0.05, 0.68, t, 0.2),
    line(0.05, 0.68, 0.69, 0.68, t, 0.3),
  ],
};
// strokes of some lines of letters, fitted into a box w wide and 1 high
export function lay(lines, w, { gap = 0.1, lead = 1.26, pad = 0.09, tall = 9 } = {}) {
  const wide = lines.map((l) => [...l].reduce((a, c) => a + (c === ' ' ? 0.4 : GLYPHS[c][0] + gap), -gap)),
    most = Math.max(...wide),
    high = 1 + (lines.length - 1) * lead,
    k = Math.min((w - pad * 2) / most, (1 - pad * 2) / high, tall),
    out = [];
  lines.forEach((l, i) => {
    let x = (w - wide[i] * k) / 2;
    const y = (1 - high * k) / 2 + i * lead * k;
    [...l].forEach((c, n) => {
      if (c === ' ') {
        x += 0.4 * k;
        return;
      }
      for (const s of GLYPHS[c].slice(1))
        out.push(
          Object.assign(
            s.map(([a, b, r]) => [x + a * k, y + b * k, r * k]),
            { at: n, line: i },
          ),
        );
      x += (GLYPHS[c][0] + gap) * k;
    });
  });
  return Object.assign(out, { k });
}
