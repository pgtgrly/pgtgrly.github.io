// The name, laid out in bones. Every letter is put together from different parts of different animals.
import { clamp, mix, smooth, TAU } from '../kit/shape.js';
import { at, join, paint } from '../kit/geo.js';
import { K, long, vertebra, rib, skull, mandible, ammonite, hook } from './bones.js';

const PI = Math.PI, arc = (cx, cy, rx, ry, a, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });
const walk = pts => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { len: L[L.length - 1], at(s) { s = clamp(s, 0, L[L.length - 1]); let i = 1; while (i < L.length - 1 && L[i] < s) i++; const k = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), a = pts[i - 1], b = pts[i]; return [mix(a[0], b[0], k), mix(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; } }; };
const smoothTurn = (w, s, e) => { const a = w.at(s - e), b = w.at(s + e); return Math.atan2(b[1] - a[1], b[0] - a[0]); };

// a backbone along a line
function spine(pts, r, { size = () => 1, ribs = null, z = 3 } = {}) { const w = walk(pts), g = []; let s = 0; while (s < w.len) { const k = r * size(s / w.len), [x, y] = w.at(s + k * .45), a = smoothTurn(w, s + k * .45, k * .8); g.push(at(vertebra(), x, y, z + Math.sin(s * .3) * .6, 0, 0, a - PI / 2 + Math.sin(s * 1.7) * .05, [k, k * .98, k])); if (ribs) { const l = ribs(s / w.len) * r; if (l > r * .25) for (const q of [-1, 1]) { const n = a + q * PI / 2, c = Math.cos(n), d = Math.sin(n), bx = -Math.cos(a), by = -Math.sin(a); const p = (u, v, h) => [x + c * u + bx * v, y + d * u + by * v, h]; g.push(rib([p(k * .55, 0, z + 2), p(k * .8 + l * .45, l * .12, z + 5), p(k * .8 + l * .85, l * .42, z + 1), p(k * .75 + l, l * .85, z - 5)], r * .15, 12, 6)); } } s += k * .93; } return g; }
const bar = (ax, ay, bx, by, r, seed) => { const l = Math.hypot(bx - ax, by - ay); return at(long(l, r, seed), ax, ay, r * .22, 0, 0, Math.atan2(by - ay, bx - ax) - PI / 2); };

const BONE = ['#e2cfa6', '#d9c093', '#e8d9b6', '#cfb384', '#dcc7a0', '#e4d2ac'], tint = (g, i, gloss = .16) => paint(g.isBufferGeometry ? g : join(g), BONE[i % 6], K.bone, gloss);
// w and h are the middle line of the letter, r its half thickness
const MAKE = {
  P: (w, h, r, i) => { const m = h * .43, q = (h - m) / 2, x = Math.max(0, w - q); return [tint(bar(0, -r * .3, 0, h + r * .3, r, 3), i), tint(spine([[r * 1.2, h], [x, h], ...arc(x, h - q, Math.min(q, w), q, PI / 2, -PI / 2), [r * 1.1, m]], r * 1.22), i + 1)]; },
  R: (w, h, r, i, big) => { const m = h * .45, q = (h - m) / 2, x = Math.max(0, w - q * 1.05); return [tint(bar(0, -r * .3, 0, h + r * .3, r, 8), i), big ? paint(at(ammonite(Math.min(q + r * 1.05, w * .6)), Math.min(q + r * 1.05, w * .6) + r * .1, h - q * 1.02, r * .1, 0, 0, 2.2), '#b98f62', K.shell, .5) : tint(spine([[r * 1.2, h], [x, h], ...arc(x, h - q, Math.min(q, w), q, PI / 2, -PI / 2), [r * 1.1, m]], r * 1.22), i + 1), tint(bar(w * .97, 0, w * .44, m - r * .5, r * .92, 5), i + 2)]; },
  A: (w, h, r, i, big) => [tint(bar(0, 0, w / 2 - r * .42, h, r, 11 + i), i), tint(bar(w, 0, w / 2 + r * .42, h, r, 12 + i), i + 1), tint(bar(w * .2, h * .3, w * .8, h * .29, r * .62, 13 + i), i + 2)],
  N: (w, h, r, i) => [tint(bar(0, 0, 0, h, r, 21), i), tint(bar(w, h, w, 0, r, 22), i + 1), tint(spine([[r * .7, h - r * .5], [w - r * .7, r * .5]], r * 1.15), i + 3)],
  V: (w, h, r, i) => [paint(join(mandible(w, h, r)), '#dcc698', K.bone, .24)],
  G: (w, h, r, i, big) => { const rx = w / 2, ry = h / 2, line = [...arc(rx, ry, rx, ry, .78, TAU - .16, 40), [w * .93, h * .42]]; if (i > 7) { const c = [w * .56, h * .4], q = r * 1.05, coil = arc(c[0], c[1], q, q, PI * 1.5 - TAU * 1.35, PI * 1.5 - .1, 26).map(([x, y], k) => { const s = mix(.32, 1, k / 26); return [c[0] + (x - c[0]) * s, c[1] + (y - c[1]) * s]; }), path = [...coil, [w * .74, h * .4 - q * .98], [w * .93, h * .3], ...arc(rx, ry, rx, ry, TAU - .62, .74, 40)]; return [paint(hook(path, r * 1.12, 62), '#a5774e', K.shell, .5)]; }
    const body = t => .5 + .56 * smooth(0, .4, t), ribs = t => 1.25 * smooth(.2, .42, t) * smooth(.93, .72, t); return [tint(spine(line, r * .92, { size: body, ribs }), i), tint(at(skull(), w * .9, h * .425, r * .35, 0, 0, PI / 2 + .04, w * .62 / .95), i + 2, .24)]; }
};
// two rows, each set to the same width. Everything in pixels, y up, middle at 0,0
export function name(width, H, { small = false } = {}) {
  const rows = [{ t: 'PRANAV', h: H * (small ? .39 : .455), r: .1 }, { t: 'GARG', h: H * (small ? .52 : .455), r: .1 }], gapY = H * .09, out = [], boxes = []; let y = H / 2, k = 0; rows.forEach((row, ri) => { const n = row.t.length, r = Math.min(row.h * row.r, width / n * (small ? .168 : .145)), gap = r * (small ? 2.5 : 2.6) , wsum = width - 2 * r - gap * (n - 1), each = wsum / n; let x = -width / 2 + r; for (const c of row.t) { const h = row.h - 2 * r, w = each * (c === 'N' ? .94 : 1); const g = join(MAKE[c](w, h, r, k++, ri === 1).flat()); g.translate(x + (each - w) / 2, y - row.h + r, 0); out.push(g); boxes.push({ x0: x - r, x1: x + each + r, y0: y - row.h, y1: y }); x += each + gap; } y -= row.h + gapY; }); return { geometry: join(out), boxes, r: rows.map(q => q.h * q.r) };
}
