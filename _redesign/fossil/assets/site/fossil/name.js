/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name, laid out in bones. Every letter is put together from different parts of different animals.
import person from '../words.js';
import { clamp, mix, smooth, TAU } from '../kit/shape.js';
import { at, join, paint } from '../kit/geo.js';
import { K, long, vertebra, rib, skull, mandible, ammonite, hook } from './bones.js';

const [firstName, lastName] = person.name.toUpperCase().split(/\s+/);

const PI = Math.PI,
  arc = (cx, cy, rx, ry, a, b, n = 16) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = a + ((b - a) * i) / n;
      return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry];
    });
const walk = (pts) => {
  const L = [0];
  for (let i = 1; i < pts.length; i++)
    L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return {
    len: L[L.length - 1],
    at(s) {
      s = clamp(s, 0, L[L.length - 1]);
      let i = 1;
      while (i < L.length - 1 && L[i] < s) i++;
      const k = (s - L[i - 1]) / (L[i] - L[i - 1] || 1),
        a = pts[i - 1],
        b = pts[i];
      return [mix(a[0], b[0], k), mix(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])];
    },
  };
};
const smoothTurn = (w, s, e) => {
  const a = w.at(s - e),
    b = w.at(s + e);
  return Math.atan2(b[1] - a[1], b[0] - a[0]);
};

let rough = 1; // on a phone the letters are small, and so many points would never be seen

// a backbone along a line
function spine(pts, r, { size = () => 1, ribs = null, z = 3 } = {}) {
  const w = walk(pts),
    g = [];
  let s = 0;
  while (s < w.len) {
    const k = r * size(s / w.len),
      [x, y] = w.at(s + k * 0.45),
      a = smoothTurn(w, s + k * 0.45, k * 0.8);
    g.push(
      at(
        vertebra(0.078 * rough),
        x,
        y,
        z + Math.sin(s * 0.3) * 0.6,
        0,
        0,
        a - PI / 2 + Math.sin(s * 1.7) * 0.05,
        [k, k * 0.98, k],
      ),
    );
    if (ribs) {
      const l = ribs(s / w.len) * r;
      if (l > r * 0.25)
        for (const q of [-1, 1]) {
          const n = a + (q * PI) / 2,
            c = Math.cos(n),
            d = Math.sin(n),
            bx = -Math.cos(a),
            by = -Math.sin(a);
          const p = (u, v, h) => [x + c * u + bx * v, y + d * u + by * v, h];
          g.push(
            rib(
              [
                p(k * 0.55, 0, z + 2),
                p(k * 0.8 + l * 0.45, l * 0.12, z + 5),
                p(k * 0.8 + l * 0.85, l * 0.42, z + 1),
                p(k * 0.75 + l, l * 0.85, z - 5),
              ],
              r * 0.15,
              12,
              6,
            ),
          );
        }
    }
    s += k * 0.93;
  }
  return g;
}
const bar = (ax, ay, bx, by, r, seed) => {
  const l = Math.hypot(bx - ax, by - ay);
  return at(
    long(l, r, seed, (r / 4.4) * rough),
    ax,
    ay,
    r * 0.22,
    0,
    0,
    Math.atan2(by - ay, bx - ax) - PI / 2,
  );
};

const BONE = ['#f4ead2', '#ecdfc0', '#f8f0dc', '#e8d8b6', '#f1e5ca', '#f5ecd5'],
  tint = (g, i, gloss = 0.16) => paint(g.isBufferGeometry ? g : join(g), BONE[i % 6], K.bone, gloss);
// w and h are the middle line of the letter, r its half thickness
const MAKE = {
  P: (w, h, r, i) => {
    const m = h * 0.43,
      q = (h - m) / 2,
      x = Math.max(0, w - q);
    return [
      tint(bar(0, -r * 0.3, 0, h + r * 0.3, r, 3), i),
      tint(
        spine(
          [[r * 1.2, h], [x, h], ...arc(x, h - q, Math.min(q, w), q, PI / 2, -PI / 2), [r * 1.1, m]],
          r * 1.22,
        ),
        i + 1,
      ),
    ];
  },
  R: (w, h, r, i, big) => {
    const m = h * 0.45,
      q = (h - m) / 2,
      x = Math.max(0, w - q * 1.05);
    return [
      tint(bar(0, -r * 0.3, 0, h + r * 0.3, r, 8), i),
      big
        ? paint(
            at(
              ammonite(Math.min(q + r * 1.05, w * 0.6)),
              Math.min(q + r * 1.05, w * 0.6) + r * 0.1,
              h - q * 1.02,
              r * 0.1,
              0,
              0,
              2.2,
            ),
            '#b98f62',
            K.shell,
            0.5,
          )
        : tint(
            spine(
              [[r * 1.2, h], [x, h], ...arc(x, h - q, Math.min(q, w), q, PI / 2, -PI / 2), [r * 1.1, m]],
              r * 1.22,
            ),
            i + 1,
          ),
      tint(bar(w * 0.97, 0, w * 0.44, m - r * 0.5, r * 0.92, 5), i + 2),
    ];
  },
  A: (w, h, r, i, big) => [
    tint(bar(0, 0, w / 2 - r * 0.42, h, r, 11 + i), i),
    tint(bar(w, 0, w / 2 + r * 0.42, h, r, 12 + i), i + 1),
    tint(bar(w * 0.2, h * 0.3, w * 0.8, h * 0.29, r * 0.62, 13 + i), i + 2),
  ],
  N: (w, h, r, i) => [
    tint(bar(0, 0, 0, h, r, 21), i),
    tint(bar(w, h, w, 0, r, 22), i + 1),
    tint(
      spine(
        [
          [r * 0.7, h - r * 0.5],
          [w - r * 0.7, r * 0.5],
        ],
        r * 1.15,
      ),
      i + 3,
    ),
  ],
  V: (w, h, r, i) => [paint(join(mandible(w, h, r, (r / 4.2) * rough)), '#efe2c4', K.bone, 0.24)],
  G: (w, h, r, i, big) => {
    const rx = w / 2,
      ry = h / 2,
      line = [...arc(rx, ry, rx, ry, 0.78, TAU - 0.16, 40), [w * 0.93, h * 0.42]];
    if (i > 7) {
      const c = [w * 0.56, h * 0.4],
        q = r * 1.05,
        coil = arc(c[0], c[1], q, q, PI * 1.5 - TAU * 1.35, PI * 1.5 - 0.1, 26).map(([x, y], k) => {
          const s = mix(0.32, 1, k / 26);
          return [c[0] + (x - c[0]) * s, c[1] + (y - c[1]) * s];
        }),
        path = [
          ...coil,
          [w * 0.74, h * 0.4 - q * 0.98],
          [w * 0.93, h * 0.3],
          ...arc(rx, ry, rx, ry, TAU - 0.62, 0.74, 40),
        ];
      return [paint(hook(path, r * 1.12, 62), '#a5774e', K.shell, 0.5)];
    }
    const body = (t) => 0.5 + 0.56 * smooth(0, 0.4, t),
      ribs = (t) => 1.25 * smooth(0.2, 0.42, t) * smooth(0.93, 0.72, t);
    return [
      tint(spine(line, r * 0.92, { size: body, ribs }), i),
      tint(
        at(skull(true, 0.0165 * rough), w * 0.9, h * 0.425, r * 0.35, 0, 0, PI / 2 + 0.04, (w * 0.62) / 0.95),
        i + 2,
        0.24,
      ),
    ];
  },
};
// two rows, each set to the same width. Everything in pixels, y up, middle at 0,0
export function name(width, H, { small = false } = {}) {
  rough = small ? 1.6 : 1;
  const rows = [
      { t: firstName, h: H * (small ? 0.39 : 0.455), r: 0.1 },
      { t: lastName, h: H * (small ? 0.52 : 0.455), r: 0.1 },
    ],
    gapY = H * 0.09,
    out = [],
    boxes = [];
  let y = H / 2,
    k = 0;
  rows.forEach((row, ri) => {
    const n = row.t.length,
      r = Math.min(row.h * row.r, (width / n) * (small ? 0.168 : 0.145)),
      gap = r * (small ? 2.5 : 2.6),
      wsum = width - 2 * r - gap * (n - 1),
      each = wsum / n;
    let x = -width / 2 + r;
    for (const c of row.t) {
      const h = row.h - 2 * r,
        w = each * (c === 'N' ? 0.94 : 1);
      const g = join(MAKE[c](w, h, r, k++, ri === 1).flat());
      g.translate(x + (each - w) / 2, y - row.h + r, 0);
      out.push(g);
      boxes.push({ x0: x - r, x1: x + each + r, y0: y - row.h, y1: y });
      x += each + gap;
    }
    y -= row.h + gapY;
  });
  return { geometry: join(out), boxes, r: rows.map((q) => q.h * q.r) };
}
