/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letters as lines. No font file: every letter is a few strokes. This part needs nothing else, so flat designs can use it alone.
import { clamp } from './shape.js';

const arc = (x, y, rx, ry, a, b, n = 14) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
    return [x + rx * Math.cos(t), y + ry * Math.sin(t)];
  });
const bowl = (y0, y1, w, x0 = 0) => {
  const r = (y1 - y0) / 2,
    k = Math.max(0, w - r);
  return [[x0, y1], [x0 + k, y1], ...arc(x0 + k, (y0 + y1) / 2, r, r, 90, -90, 14), [x0, y0]];
};
export const GLYPH = {
  ' ': [0.34, []],
  A: [
    0.74,
    [
      [
        [0, 0],
        [0.37, 1],
        [0.74, 0],
      ],
      [
        [0.13, 0.34],
        [0.61, 0.34],
      ],
    ],
  ],
  B: [
    0.6,
    [
      [
        [0, 0],
        [0, 1],
      ],
      bowl(0.52, 1, 0.52),
      bowl(0, 0.52, 0.6),
    ],
  ],
  C: [0.74, [arc(0.5, 0.5, 0.5, 0.5, 48, 312, 26)]],
  D: [
    0.72,
    [
      [
        [0, 0],
        [0, 1],
      ],
      [[0, 1], [0.22, 1], ...arc(0.22, 0.5, 0.5, 0.5, 90, -90, 22), [0, 0]],
    ],
  ],
  E: [
    0.54,
    [
      [
        [0.54, 1],
        [0, 1],
        [0, 0],
        [0.54, 0],
      ],
      [
        [0, 0.52],
        [0.46, 0.52],
      ],
    ],
  ],
  F: [
    0.52,
    [
      [
        [0.52, 1],
        [0, 1],
        [0, 0],
      ],
      [
        [0, 0.5],
        [0.44, 0.5],
      ],
    ],
  ],
  G: [0.82, [[...arc(0.5, 0.5, 0.5, 0.5, 45, 318, 26), [0.87, 0.165], [0.87, 0.46], [0.55, 0.46]]]],
  H: [
    0.66,
    [
      [
        [0, 0],
        [0, 1],
      ],
      [
        [0.66, 0],
        [0.66, 1],
      ],
      [
        [0, 0.52],
        [0.66, 0.52],
      ],
    ],
  ],
  I: [
    0.02,
    [
      [
        [0, 0],
        [0, 1],
      ],
    ],
  ],
  J: [0.46, [[[0.46, 1], [0.46, 0.24], ...arc(0.23, 0.24, 0.23, 0.24, 0, -165, 14)]]],
  K: [
    0.62,
    [
      [
        [0, 0],
        [0, 1],
      ],
      [
        [0.6, 1],
        [0, 0.4],
      ],
      [
        [0.2, 0.6],
        [0.62, 0],
      ],
    ],
  ],
  L: [
    0.5,
    [
      [
        [0, 1],
        [0, 0],
        [0.5, 0],
      ],
    ],
  ],
  M: [
    0.84,
    [
      [
        [0, 0],
        [0, 1],
        [0.42, 0.28],
        [0.84, 1],
        [0.84, 0],
      ],
    ],
  ],
  N: [
    0.68,
    [
      [
        [0, 0],
        [0, 1],
        [0.68, 0],
        [0.68, 1],
      ],
    ],
  ],
  O: [0.98, [[...arc(0.49, 0.5, 0.49, 0.5, 90, 450, 40)]]],
  P: [
    0.56,
    [
      [
        [0, 0],
        [0, 1],
      ],
      bowl(0.44, 1, 0.56),
    ],
  ],
  Q: [
    0.98,
    [
      [...arc(0.49, 0.5, 0.49, 0.5, 90, 450, 40)],
      [
        [0.6, 0.26],
        [0.94, -0.04],
      ],
    ],
  ],
  R: [
    0.58,
    [
      [
        [0, 0],
        [0, 1],
      ],
      bowl(0.46, 1, 0.56),
      [
        [0.3, 0.46],
        [0.58, 0],
      ],
    ],
  ],
  S: [0.56, [[...arc(0.28, 0.75, 0.26, 0.25, 30, 270, 18), ...arc(0.28, 0.25, 0.28, 0.25, 90, -155, 18)]]],
  T: [
    0.62,
    [
      [
        [0, 1],
        [0.62, 1],
      ],
      [
        [0.31, 1],
        [0.31, 0],
      ],
    ],
  ],
  U: [0.66, [[[0, 1], [0, 0.33], ...arc(0.33, 0.33, 0.33, 0.33, 180, 360, 20), [0.66, 1]]]],
  V: [
    0.72,
    [
      [
        [0, 1],
        [0.36, 0],
        [0.72, 1],
      ],
    ],
  ],
  W: [
    1.04,
    [
      [
        [0, 1],
        [0.26, 0],
        [0.52, 0.82],
        [0.78, 0],
        [1.04, 1],
      ],
    ],
  ],
  X: [
    0.66,
    [
      [
        [0, 1],
        [0.66, 0],
      ],
      [
        [0.66, 1],
        [0, 0],
      ],
    ],
  ],
  Y: [
    0.68,
    [
      [
        [0, 1],
        [0.34, 0.46],
        [0.68, 1],
      ],
      [
        [0.34, 0.46],
        [0.34, 0],
      ],
    ],
  ],
  Z: [
    0.6,
    [
      [
        [0, 1],
        [0.6, 1],
        [0, 0],
        [0.6, 0],
      ],
    ],
  ],
  0: [0.62, [arc(0.31, 0.5, 0.31, 0.5, 90, 450, 32)]],
  1: [
    0.26,
    [
      [
        [0, 0.8],
        [0.24, 1],
        [0.24, 0],
      ],
    ],
  ],
  2: [0.56, [[...arc(0.28, 0.72, 0.27, 0.28, 165, -30, 16), [0, 0], [0.56, 0]]]],
  3: [0.56, [arc(0.26, 0.75, 0.25, 0.25, 150, -90, 16), arc(0.26, 0.25, 0.29, 0.25, 90, -150, 18)]],
  4: [
    0.62,
    [
      [
        [0.46, 0],
        [0.46, 1],
        [0, 0.28],
        [0.62, 0.28],
      ],
    ],
  ],
  5: [0.56, [[[0.5, 1], [0.08, 1], [0.04, 0.56], ...arc(0.26, 0.32, 0.29, 0.32, 120, -150, 18)]]],
  6: [0.58, [[[0.42, 1], ...arc(0.29, 0.3, 0.29, 0.3, 165, 525, 26)]]],
  7: [
    0.56,
    [
      [
        [0, 1],
        [0.56, 1],
        [0.18, 0],
      ],
    ],
  ],
  8: [0.56, [arc(0.28, 0.76, 0.23, 0.24, -90, 270, 24), arc(0.28, 0.26, 0.28, 0.26, 90, 450, 26)]],
  9: [0.58, [[[0.16, 0], ...arc(0.29, 0.7, 0.29, 0.3, -15, 345, 26)]]],
  '.': [
    0.02,
    [
      [
        [0, 0.02],
        [0.01, 0.02],
      ],
    ],
  ],
  '-': [
    0.34,
    [
      [
        [0, 0.46],
        [0.34, 0.46],
      ],
    ],
  ],
  '+': [
    0.5,
    [
      [
        [0, 0.46],
        [0.5, 0.46],
      ],
      [
        [0.25, 0.2],
        [0.25, 0.72],
      ],
    ],
  ],
  '/': [
    0.4,
    [
      [
        [0, 0],
        [0.4, 1],
      ],
    ],
  ],
  ':': [
    0.02,
    [
      [
        [0, 0.12],
        [0.01, 0.12],
      ],
      [
        [0, 0.62],
        [0.01, 0.62],
      ],
    ],
  ],
  "'": [
    0.02,
    [
      [
        [0, 1],
        [0, 0.8],
      ],
    ],
  ],
  '!': [
    0.02,
    [
      [
        [0, 1],
        [0, 0.32],
      ],
      [
        [0, 0.02],
        [0.01, 0.02],
      ],
    ],
  ],
  '&': [
    0.7,
    [
      [
        [0.7, 0],
        [0.16, 0.7],
        ...arc(0.32, 0.8, 0.18, 0.2, 200, -20, 12),
        [0.08, 0.4],
        ...arc(0.28, 0.24, 0.27, 0.24, 150, 350, 14),
        [0.68, 0.5],
      ],
    ],
  ],
};

// text -> { strokes: [[[x, y], ...]], of: [letter number of each stroke], letters: [{ c, x, y, w }], box: { w, h } }, centred on 0,0
export function write(lines, { height = 1, gap = 0.24, lead = 1.45 } = {}) {
  lines = [].concat(lines);
  const strokes = [],
    of = [],
    letters = [],
    box = { w: 0, h: height * (1 + (lines.length - 1) * lead) };
  lines.forEach((s, li) => {
    s = s.toUpperCase();
    const wide = [...s].reduce((a, c) => a + (GLYPH[c] || GLYPH[' '])[0], 0) + (s.length - 1) * gap;
    let x = -wide / 2;
    const y = ((lines.length - 1) / 2 - li) * lead - 0.5;
    box.w = Math.max(box.w, wide * height);
    for (const c of s) {
      const [w, st] = GLYPH[c] || GLYPH[' '];
      if (c !== ' ') {
        for (const t of st) {
          strokes.push(t.map((p) => [(x + p[0]) * height, (y + p[1]) * height]));
          of.push(letters.length);
        }
        letters.push({ c, x: (x + w / 2) * height, y: (y + 0.5) * height, w: w * height });
      }
      x += w + gap;
    }
  });
  return { strokes, of, letters, box, height };
}
export const nameLines = (w) =>
  w.word ? [w.word] : w.narrow ? ['PRANAV', 'GARG'] : w.oneLine ? ['PRANAV GARG'] : ['PRANAV', 'GARG'];
// evenly spaced places along the strokes: [x, y, direction, letter, how far along 0..1]
export function beads(t, gap) {
  const out = [];
  t.strokes.forEach((s, k) => {
    const L = [0];
    for (let i = 1; i < s.length; i++)
      L.push(L[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
    const len = L.at(-1),
      n = Math.max(1, Math.round(len / gap));
    let j = 1;
    for (let i = 0; i <= n; i++) {
      const d = (len * i) / n;
      while (j < s.length - 1 && L[j] < d) j++;
      const a = s[j - 1],
        b = s[j] || a,
        f = clamp((d - L[j - 1]) / (L[j] - L[j - 1] || 1));
      out.push([
        a[0] + (b[0] - a[0]) * f,
        a[1] + (b[1] - a[1]) * f,
        Math.atan2(b[1] - a[1], b[0] - a[0]),
        t.of[k],
        d / (len || 1),
      ]);
    }
  });
  return out;
}
// how far a point is from the nearest stroke
export function distance(strokes) {
  const seg = [];
  for (const s of strokes)
    for (let i = 1; i < s.length; i++)
      seg.push([s[i - 1][0], s[i - 1][1], s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]]);
  for (const s of seg) s.push(s[2] * s[2] + s[3] * s[3] || 1e-9);
  return (x, y) => {
    let m = 1e9;
    for (const [a, b, dx, dy, l] of seg) {
      const px = x - a,
        py = y - b,
        t = clamp((px * dx + py * dy) / l),
        ex = px - dx * t,
        ey = py - dy * t,
        d = ex * ex + ey * ey;
      if (d < m) m = d;
    }
    return Math.sqrt(m);
  };
}

// paint written letters on a flat canvas, with square corners and feet cut level. t is what write() returned for height 1; it is centred on cx,cy
export function ink(x, t, cx, cy, sx, sy, width) {
  const H = width / 2,
    far = width * 1.6;
  x.save();
  x.beginPath();
  x.rect(cx - t.box.w * sx - width, cy - sy / 2 - H, (t.box.w * sx + width) * 2, sy + width);
  x.clip();
  x.lineWidth = width;
  x.lineCap = 'butt';
  x.lineJoin = 'miter';
  for (const [k, s] of t.strokes.entries()) {
    x.miterLimit = 'GCS'.includes(t.letters[t.of[k]].c) ? 1.7 : 9;
    const p = s.map(([a, b]) => [cx + a * sx, cy - b * sy]),
      n = p.length;
    if (n < 2) continue;
    const shut = Math.hypot(p[0][0] - p[n - 1][0], p[0][1] - p[n - 1][1]) < 0.5;
    // an end that stands on the baseline or touches the top runs on past it, and the clip cuts it flat
    const run = (e, q) => {
      const dx = e[0] - q[0],
        dy = e[1] - q[1],
        l = Math.hypot(dx, dy) || 1,
        edge = Math.abs(Math.abs(e[1] - cy) - sy / 2) < sy * 0.02;
      if (!edge) return e;
      const k = Math.abs(dy) > l * 0.5 ? far : H;
      return [e[0] + (dx / l) * k, e[1] + (dy / l) * k];
    };
    if (!shut) {
      const a = run(p[0], p[1]),
        b = run(p[n - 1], p[n - 2]);
      p[0] = a;
      p[n - 1] = b;
    }
    x.beginPath();
    p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q));
    if (shut) x.closePath();
    x.stroke();
  }
  x.restore();
}
