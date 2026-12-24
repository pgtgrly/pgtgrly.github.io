// Roman capitals the way an engraver cuts them: heavy and hair strokes, serifs. Each stroke is points with widths.
// They become a field of stars (points inside the strokes) and a hairline outline.
import { clamp, mix, TAU } from './kit/shape.js';
const H = .15, h = .03, ln = (x0, y0, x1, y1, w, w2 = w) => [[x0, y0, w], [x1, y1, w2]], foot = (a, b) => ln(a, .013, b, .013, h), top = (a, b) => ln(a, .987, b, .987, h);
const arc = (cx, cy, rx, ry, a, b, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t), mix(h, H, Math.abs(Math.cos(t)) ** 1.4)]; });
const bowl = (y0, y1, x) => [[.16, y1, h], [x, y1, h], ...arc(x, (y0 + y1) / 2, .25, (y1 - y0) / 2, 90, -90, 20), [.16, y0, h]];
export const ROMAN = {
  P: [.7, [ln(.16, 0, .16, 1, H), foot(0, .34), top(0, .2), bowl(.47, .987, .33)]], R: [.84, [ln(.16, 0, .16, 1, H), foot(0, .34), top(0, .2), bowl(.5, .987, .33), ln(.36, .5, .72, .02, H * .92), foot(.6, .86)]],
  A: [.9, [ln(.11, 0, .43, 1, h * 1.3), ln(.41, 1, .76, 0, H), ln(.21, .32, .65, .32, h), foot(0, .24), foot(.6, .92)]], N: [.86, [ln(.13, 0, .13, 1, h * 1.3), ln(.13, 1, .73, 0, H), ln(.73, 0, .73, 1, h * 1.3), foot(0, .27), top(0, .16), top(.59, .87)]],
  V: [.88, [ln(.15, 1, .47, 0, H), ln(.47, 0, .78, 1, h * 1.3), top(0, .32), top(.64, .91)]], G: [.96, [arc(.47, .5, .4, .487, 47, 312, 44), ln(.8, .1, .8, .42, H * .9), ln(.65, .42, .94, .42, h), ln(.79, .7, .79, .95, h)]],
  C: [.84, [arc(.47, .5, .4, .487, 47, 313, 44), ln(.78, .7, .78, .95, h)]], T: [.8, [ln(.4, 0, .4, 1, H), top(.02, .78), ln(.03, .76, .03, .99, h), ln(.77, .76, .77, .99, h), foot(.23, .57)]],
  E: [.7, [ln(.16, 0, .16, 1, H), top(0, .61), ln(.61, .77, .61, .99, h), ln(.16, .52, .45, .52, h), ln(.45, .41, .45, .63, h), foot(0, .65), ln(.65, .01, .65, .25, h)]], ' ': [.4, []],
};
// lines of text -> strokes placed on a plane, centred, one unit per capital
export function lay(lines, { gap = .13, lead = 1.3 } = {}) {
  const out = [], W = []; lines.forEach((s, li) => { let x = 0; const row = []; for (const c of s) { const [w, st] = ROMAN[c]; row.push([x, st, c]); x += w + gap; } x -= gap; W.push(x); const y0 = ((lines.length - 1) / 2 - li) * lead - .5; for (const [x0, st, c] of row) { const l = out.at(-1)?.l + 1 || 0; for (const s2 of st) out.push({ c, l, li, p: s2.map(([a, b, w]) => [a + x0 - x / 2, b + y0, w]) }); } }); return { strokes: out, w: Math.max(...W), h: 1 + (lines.length - 1) * lead };
}
// sideways offset of a stroke's edge: straight slanted strokes are cut level, like the serifs they stand on
const side = (ax, ay, bx, by, two) => { const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1; return two && dx && dy ? [-d / Math.abs(dy) * Math.sign(dy), 0] : [-dy / d, dx / d]; };
// n places spread evenly over the area of the strokes: [x, y, letter]
export function fill(strokes, n, R) {
  const seg = []; let sum = 0; for (const s of strokes) for (let i = 1; i < s.p.length; i++) { const [ax, ay, aw] = s.p[i - 1], [bx, by, bw] = s.p[i], len = Math.hypot(bx - ax, by - ay); if (!len) continue; sum += len * Math.max(.05, (aw + bw) / 2); seg.push([sum, ax, ay, aw, bx, by, bw, side(ax, ay, bx, by, s.p.length === 2), s.l]); }
  const out = []; for (let i = 0; i < n; i++) { const k = (i + R()) / n * sum; let a = 0, b = seg.length - 1; while (a < b) { const m = a + b >> 1; seg[m][0] < k ? a = m + 1 : b = m; } const [, ax, ay, aw, bx, by, bw, d, l] = seg[a], t = R(), e = R() * 2 - 1, o = Math.sign(e) * Math.abs(e) ** .8 * .47 * mix(aw, bw, t); out.push([mix(ax, bx, t) + d[0] * o, mix(ay, by, t) + d[1] * o, l]); } return out;
}
// the hairline round each letter: the edges of its strokes, without the parts that run inside another stroke
export function outline(strokes) {
  const near = (x, y, p) => { let m = -1; for (let i = 1; i < p.length; i++) { const [ax, ay, aw] = p[i - 1], [bx, by, bw] = p[i], dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)); let k = mix(aw, bw, t) / 2 - Math.hypot(x - ax - dx * t, y - ay - dy * t); if ((t === 0 && i === 1 || t === 1 && i === p.length - 1) && (x - ax) * dx + (y - ay) * dy > 0 !== t > 0) k = -1; m = Math.max(m, k); } return m; };
  const out = []; for (const s of strokes) { const { p, l, c } = s, L = [], Q = []; p.forEach(([x, y, w], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], d = side(a[0], a[1], b[0], b[1], p.length === 2), k = w / 2; L.push([x + d[0] * k, y + d[1] * k]); Q.push([x - d[0] * k, y - d[1] * k]); }); const all = [...L, ...Q.reverse(), L[0]], rest = strokes.filter(o => o !== s && o.l === l); let run = null;
    for (let i = 1; i < all.length; i++) { const [ax, ay] = all[i - 1], [bx, by] = all[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / .02)); for (let j = 0; j < n; j++) { const a = [mix(ax, bx, j / n), mix(ay, by, j / n)], b = [mix(ax, bx, (j + 1) / n), mix(ay, by, (j + 1) / n)], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; if (rest.some(o => near(x, y, o.p) > .002)) { run = null; continue; } if (!run) out.push({ l, c, p: run = [a] }); run.push(b); } } }
  for (const o of out) { const q = [o.p[0]]; for (let i = 1; i < o.p.length - 1; i++) { const a = q.at(-1), b = o.p[i], c = o.p[i + 1]; if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) > 2e-5) q.push(b); } q.push(o.p.at(-1)); o.p = q; } return out;
}
const ring = (x, y, r, n = 48, a = 0, b = TAU, ry = r) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(a + (b - a) * i / n) * r, y + Math.sin(a + (b - a) * i / n) * ry]);
// the studio's bomb: a cracked ball, a cap, a fuse, and an asterisk for a spark. Radius 1
export const STAR = [1.36, 1.72];
export function bomb(n, R) {
  const s = [], w = (p, k) => s.push({ l: 0, p: p.map(q => [...q, k]) }), [sx, sy] = STAR, lines = []; w(ring(0, 0, .97), .09); const cap = [[.36, .98], [.73, .74], [.86, .94], [.49, 1.18], [.36, .98]]; w(cap, .07); w([[.62, .86], [.6, 1.06]], .24); const fuse = [[.7, 1.09], [.84, 1.3], [1.0, 1.4], [1.14, 1.44]]; w(fuse, .06);
  const crack = [[.16, .58], [-.02, .34], [.2, .2], [.02, -.06], [.24, -.2], [.1, -.42]]; w(crack, .05); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + .3, c = Math.cos(a) * .3, d = Math.sin(a) * .3; w([[sx - c, sy - d], [sx + c, sy + d]], .11); lines.push([[sx - c, sy - d], [sx + c, sy + d]]); }
  const pts = fill(s, Math.round(n * .74), R); while (pts.length < n) { const a = R() * TAU, r = Math.sqrt(R()) * .93, x = Math.cos(a) * r, y = Math.sin(a) * r; if (R() < clamp(.12 + .5 * (-x * .6 - y * .5 + .2)) || Math.hypot(x + .42, y - .42) < .2) pts.push([x, y, 0]); }
  lines.push(ring(0, 0, 1.03), ring(0, 0, .9), cap, fuse, crack, ring(-.42, .42, .22, 16, 1.2, 3.6)); for (let i = 0; i < 26; i++) { const a = 3.5 + i * .075, r0 = .9, r1 = .9 - .34 * Math.sin((i + .5) / 26 * Math.PI); lines.push([[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a + .05) * r1, Math.sin(a + .05) * r1]]); } return { pts, lines, w: 2.9, h: 3 };
}
// Fizz, a penguin who drops letters
export const fizz = (x, y, k) => [...Array.from({ length: 9 }, (_, i) => ring(0, -.02 - i * .012, .5 - i * .017, 9, -1.25 + i * .06, .55 - i * .04, .68 - i * .02)), ring(-.13, .33, .035, 6), ring(.13, .33, .035, 6), [[-.2, -.2], [-.14, -.24], [-.08, -.2]], [[.02, -.32], [.08, -.36], [.14, -.32]], [[-.18, -.44], [-.12, -.48], [-.06, -.44]], ring(0, 0, .5, 30, 0, TAU, .68), ring(0, -.12, .34, 24, -.5, Math.PI + .5, .5), ring(-.15, .34, .09, 14), ring(.15, .34, .09, 14), [[-.08, .22], [0, .1], [.08, .22], [-.08, .22]], [[-.48, .15], [-.74, -.2], [-.45, -.22]], [[.48, .15], [.74, -.2], [.45, -.22]], [[-.26, -.64], [-.34, -.76], [-.08, -.74], [-.12, -.66]], [[.26, -.64], [.34, -.76], [.08, -.74], [.12, -.66]]].map(l => l.map(([a, b]) => [x + a * k, y + b * k]));
