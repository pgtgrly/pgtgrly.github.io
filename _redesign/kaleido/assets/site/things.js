// What is in the end cap. Cut stones are true solids, kept as lists of planes so that light can be followed through them.
// Everything else is drawn here as a flat shape, given a height, and kept as a small picture of which way its surface faces.
import { MARK } from './mark.js';

export const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* cut stones: an outline, a flat table on top, a sloping crown, a narrow girdle and a point underneath */
function stone(edges, { crown = .62, table = .34, girdle = .07, keel = .78, pit = .66, turn = 0 } = {}) { // edges: [angle, distance]
  const P = [[0, 0, 1, table]]; for (const [a, d, k = 1] of edges) { const c = Math.cos(a), s = Math.sin(a); P.push([c, s, 0, d]); const u = Math.cos(crown), v = Math.sin(crown), e = (a0, d0, q, w, sgn) => [Math.cos(a0) * w, Math.sin(a0) * w, sgn * q, d0 * w + girdle * q]; P.push(e(a, d, u, v, 1)); P.push(e(a + turn, d * (turn ? 1.03 : 1), Math.cos(keel), Math.sin(keel), -1)); } if (pit) P.push([0, 0, -1, pit]); return P;
}
const reg = (n, r = .92, o = 0) => Array.from({ length: n }, (_, i) => [i / n * TAU + o, r]);
const prism = () => { const P = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; P.push([0, Math.cos(a), Math.sin(a), .34]); for (const s of [-1, 1]) { const k = .62; P.push([s * Math.sin(k), Math.cos(a) * Math.cos(k), Math.sin(a) * Math.cos(k), Math.sin(k) * .98]); } } return P; };
export const GEMS = [
  stone(reg(8), { turn: Math.PI / 8, crown: .60, keel: .75 }), // round
  stone([[0, .92], [TAU / 4, .62], [TAU / 2, .92], [TAU * .75, .62], ...[1, 3, 5, 7].map(i => [i * TAU / 8 + (i % 4 === 1 ? -.12 : .12), .98])], { crown: .70, keel: .80, table: .30, pit: .46 }), // long, with its corners cut
  stone([...reg(3, .56, TAU / 12), ...reg(3, .84, TAU / 12 + TAU / 6)], { crown: .58, keel: .74, table: .30 }), // three sided
  stone(reg(4, .72, TAU / 8), { crown: .56, keel: .80, table: .30, pit: .72, turn: 0 }), // square
  stone(reg(6, .86), { turn: 0, crown: .66, keel: .70, table: .30, pit: .5 }), // six sided
  stone([[.62, .64], [-.62, .64], [Math.PI - .62, .64], [Math.PI + .62, .64], [TAU / 4, .52], [-TAU / 4, .52]].map(([a, d]) => [a + TAU / 4, d]), { crown: .62, keel: .76, table: .28 }), // a leaf
  prism(), // rough quartz
];
export const TINT = { ruby: [.93, .02, .07], sapphire: [.02, .10, .92], emerald: [.01, .66, .20], amethyst: [.52, .06, .86], topaz: [1, .55, .03], aqua: [.05, .72, .90], rose: [1, .12, .46], clear: [.93, .95, 1], lime: [.55, .90, .05], orange: [1, .26, .02] };

/* letters, cut from flat sheet: heavy, plain, one unit high */
const poly = (x, ...p) => { p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); }, ring = (x, cx, cy, rx, ry, ix, iy) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.ellipse(cx, cy, ix, iy, 0, 0, 7); x.fill('evenodd'); };
export const GLYPH = {
  P: [.68, x => { x.beginPath(); poly(x, [0, 0], [.25, 0], [.25, 1], [0, 1]); x.fill(); x.beginPath(); x.moveTo(.1, 0); x.lineTo(.36, 0); x.arc(.36, .32, .32, -TAU / 4, TAU / 4); x.lineTo(.1, .64); x.closePath(); x.moveTo(.24, .21); x.lineTo(.345, .21); x.arc(.345, .32, .11, -TAU / 4, TAU / 4); x.lineTo(.24, .43); x.closePath(); x.fill('evenodd'); }],
  R: [.74, x => { GLYPH.P[1](x); x.beginPath(); poly(x, [.24, .56], [.50, .54], [.75, 1], [.47, 1]); x.fill(); }],
  A: [.86, x => { x.beginPath(); poly(x, [.29, 0], [.57, 0], [.86, 1], [.60, 1], [.545, .80], [.315, .80], [.26, 1], [0, 1]); poly(x, [.43, .30], [.375, .60], [.485, .60]); x.fill('evenodd'); }],
  N: [.80, x => { x.beginPath(); poly(x, [0, 0], [.26, 0], [.55, .55], [.55, 0], [.80, 0], [.80, 1], [.54, 1], [.25, .45], [.25, 1], [0, 1]); x.fill(); }],
  V: [.84, x => { x.beginPath(); poly(x, [0, 0], [.27, 0], [.42, .62], [.57, 0], [.84, 0], [.56, 1], [.28, 1]); x.fill(); }],
  G: [.82, x => { ring(x, .43, .5, .43, .5, .18, .26); x.clearRect(.45, .345, .5, .155); x.fillRect(.43, .49, .39, .185); x.fillRect(.60, .49, .22, .36); }],
  B: [.70, x => { x.beginPath(); x.roundRect(0, 0, .64, .54, [0, .26, .26, 0]); x.roundRect(0, .46, .70, .54, [0, .27, .27, 0]); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.roundRect(.24, .18, .18, .19, [0, .09, .09, 0]); x.roundRect(.24, .62, .22, .20, [0, .10, .10, 0]); x.fill(); x.globalCompositeOperation = 'source-over'; }],
  L: [.60, x => { x.fillRect(0, 0, .25, 1); x.fillRect(0, .78, .60, .22); }],
  O: [.90, x => ring(x, .45, .5, .45, .5, .20, .27)],
  0: [.80, x => ring(x, .40, .5, .40, .5, .15, .27)],
  4: [.80, x => { x.beginPath(); poly(x, [.36, 0], [.68, 0], [.68, .58], [.80, .58], [.80, .78], [.68, .78], [.68, 1], [.44, 1], [.44, .78], [0, .78], [0, .60]); poly(x, [.44, .28], [.24, .58], [.44, .58]); x.fill('evenodd'); }],
  C: [.78, x => { ring(x, .43, .5, .43, .5, .18, .26); x.clearRect(.45, .36, .5, .28); }],
  T: [.72, x => { x.fillRect(0, 0, .72, .22); x.fillRect(.235, 0, .25, 1); }],
  E: [.62, x => { x.fillRect(0, 0, .25, 1); x.fillRect(0, 0, .62, .21); x.fillRect(0, .40, .56, .20); x.fillRect(0, .79, .62, .21); }],
};
const glyph = (x, l, cx, cy, h) => { const [w, f] = GLYPH[l]; x.save(); x.translate(cx - w * h / 2, cy - h / 2); x.scale(h, h); f(x); x.restore(); };

/* baking. Every thing gets one square of a big picture: normal x, normal y, height, cover; and a second one: colour, material */
export const M = { metal: 1, glass: 2, enamel: 3, foil: 4, cloth: 5, gloss: 6 };
export const SIDE = 8, CELL = 256; // 8 by 8 squares
const FAR = 1e9;
function edt(f, w, h) { // exact squared distance to the nearest zero
  const n = Math.max(w, h), d = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1), g = new Float32Array(n);
  const one = (get, set, m) => { for (let i = 0; i < m; i++) g[i] = get(i); let k = 0; v[0] = 0; z[0] = -FAR; z[1] = FAR; for (let q = 1; q < m; q++) { let s; do { const r = v[k]; s = ((g[q] + q * q) - (g[r] + r * r)) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = FAR; } k = 0; for (let q = 0; q < m; q++) { while (z[k + 1] < q) k++; set(q, (q - v[k]) ** 2 + g[v[k]]); } };
  for (let x = 0; x < w; x++) one(y => f[y * w + x], (y, a) => { d[y] = a; f[y * w + x] = a; }, h); for (let y = 0; y < h; y++) one(x => f[y * w + x], (x, a) => { f[y * w + x] = a; }, w); return f;
}
const cv = (w = CELL) => { const c = document.createElement('canvas'); c.width = c.height = w; return c.getContext('2d', { willReadFrequently: true }); };
export class Bench {
  constructor() { const n = SIDE * CELL; this.A = new Uint8Array(n * n * 4); this.B = new Uint8Array(n * n * 4); this.at = {}; this.n = 0; for (let i = 0; i < n * n; i++) { this.A[i * 4] = this.A[i * 4 + 1] = 128; } }
  // parts: [{ draw, h: (distance in, x, y) => height, mat, col }], painted one over another. Units: the square runs from -1 to 1
  make(name, parts) {
    const n = CELL, H = new Float32Array(n * n), nx = new Float32Array(n * n), ny = new Float32Array(n * n), al = new Float32Array(n * n), rgb = new Float32Array(n * n * 3), mt = new Uint8Array(n * n), px = 2 / n;
    for (const p of parts) { const x = cv(); x.translate(n / 2, n / 2); x.scale(n / 2, n / 2); x.fillStyle = x.strokeStyle = '#fff'; p.draw(x); const m = x.getImageData(0, 0, n, n).data, f = new Float32Array(n * n); for (let i = 0; i < n * n; i++) { const a = m[i * 4 + 3] / 255; f[i] = a > .5 ? FAR : 0; } edt(f, n, n); const cut = p.inset || 0; if (cut) for (let i = 0; i < n * n; i++) m[i * 4 + 3] = clamp((Math.sqrt(f[i]) * px - cut) / px + .5) * 255; const h = new Float32Array(n * n), c = p.paint && (() => { const y = cv(); y.translate(n / 2, n / 2); y.scale(n / 2, n / 2); p.paint(y); return y.getImageData(0, 0, n, n).data; })();
      for (let i = 0; i < n * n; i++) { const a = m[i * 4 + 3] / 255; const d = Math.max(0, (Math.sqrt(f[i]) + (cut ? 0 : a - 1)) * px - cut); h[i] = a > 0 ? p.h(d, (i % n + .5) * px - 1, ((i / n | 0) + .5) * px - 1) : 0; }
      if (p.soft) for (let k = 0; k < p.soft; k++) { const q = h.slice(); for (let y = 1; y < n - 1; y++) for (let u = 1; u < n - 1; u++) { const i = y * n + u; if (m[i * 4 + 3] > 8) h[i] = (q[i] * 2 + q[i - 1] + q[i + 1] + q[i - n] + q[i + n]) / 6; } }
      for (let y = 0; y < n; y++) for (let u = 0; u < n; u++) { const i = y * n + u, a = m[i * 4 + 3] / 255; if (a < .01) continue; const at = j => m[j * 4 + 3] > 100 ? h[j] : h[i], gx = (at(y * n + Math.min(n - 1, u + 1)) - at(y * n + Math.max(0, u - 1))) / (2 * px), gy = (at(Math.min(n - 1, y + 1) * n + u) - at(Math.max(0, y - 1) * n + u)) / (2 * px), L = Math.hypot(gx, gy, 1), keep = p.over || 1, k = a * keep;
        nx[i] = mix(nx[i], -gx / L, k); ny[i] = mix(ny[i], gy / L, k); H[i] = mix(H[i], h[i] + (p.up || 0), k); al[i] = al[i] + (1 - al[i]) * a; const C = c && c[i * 4 + 3] > 0 ? [c[i * 4] / 255, c[i * 4 + 1] / 255, c[i * 4 + 2] / 255] : p.col || [1, 1, 1]; for (let j = 0; j < 3; j++) rgb[i * 3 + j] = mix(rgb[i * 3 + j], C[j], al[i] > a ? k : 1); if (a > .45 && p.mat) mt[i] = p.mat; else if (!mt[i]) mt[i] = p.mat; } }
    const k = this.n++, X = k % SIDE * CELL, Y = (k / SIDE | 0) * CELL, N = SIDE * CELL; for (let y = 0; y < n; y++) for (let u = 0; u < n; u++) { const i = y * n + u, o = ((Y + y) * N + X + u) * 4; this.A[o] = 128 + nx[i] * 127; this.A[o + 1] = 128 + ny[i] * 127; this.A[o + 2] = clamp(H[i]) * 255; this.A[o + 3] = al[i] * 255; this.B[o] = clamp(rgb[i * 3]) * 255; this.B[o + 1] = clamp(rgb[i * 3 + 1]) * 255; this.B[o + 2] = clamp(rgb[i * 3 + 2]) * 255; this.B[o + 3] = mt[i] * 32; }
    this.at[name] = [k % SIDE / SIDE, (k / SIDE | 0) / SIDE]; return this;
  }
}
const round = r => d => d >= r ? r : Math.sqrt(Math.max(0, r * r - (r - d) ** 2)), bevel = (b, k = 1) => d => Math.min(d, b) * k, disc = (r, cx = 0, cy = 0) => x => { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
const GOLD = [1, .70, .28], IVORY = [.955, .925, .84], NAVY = [.03, .07, .24], ORANGE = [1, .235, .035], INK = [.012, .013, .018];
const mark = (i, s = 1) => x => { x.save(); x.scale(s / 32, s / 32); x.translate(-32, -32); x.fill(new Path2D(MARK[i][1])); x.restore(); };

// a letter of the name: a gold frame, and in it a piece of glass cut to a ridge
export const setLetter = (b, l) => b.make('L' + l, [
  { draw: x => glyph(x, l, 0, 0, 1.86), h: round(.045), mat: M.metal, col: GOLD, soft: 1 },
  { draw: x => glyph(x, l, 0, 0, 1.86), inset: .072, h: d => Math.min(d, .5) * 1.05 + .02, mat: M.glass, col: [1, 1, 1] }]);
const cog = (teeth, r, hole, spokes) => x => { x.beginPath(); for (let i = 0; i < teeth; i++) { const a = i / teeth * TAU, w = TAU / teeth; for (const [q, k] of [[-.30, .84], [-.17, 1], [.17, 1], [.30, .84]]) x.lineTo(Math.cos(a + q * w) * r * k, Math.sin(a + q * w) * r * k); } x.closePath(); x.fill(); x.globalCompositeOperation = 'destination-out'; disc(hole)(x); if (spokes) { for (let i = 0; i < spokes; i++) { const a = i / spokes * TAU; x.beginPath(); x.arc(0, 0, r * .66, a + .20, a + TAU / spokes - .20); x.arc(0, 0, r * .34, a + TAU / spokes - .36, a + .36, true); x.closePath(); x.fill(); } } x.globalCompositeOperation = 'source-over'; };
export const RECIPES = [
  ['mark', b => b.make('mark', [ // the studio's mark: a bomb on an orange disc in an ivory ring. The spark is a cron star
    { draw: disc(.985), h: round(.07), mat: M.enamel, col: IVORY }, { draw: disc(.815), h: () => .02, mat: M.enamel, col: [.3, .05, .0] }, { draw: disc(.80), h: (d, x, y) => .03 + .10 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / .66)), mat: M.gloss, col: ORANGE },
    { draw: mark(5), h: (d, x, y) => { const u = x + .11, v = y - .125; return .10 + Math.sqrt(Math.max(.001, .275 - u * u - v * v)) * .95; }, mat: M.gloss, col: INK, up: .1 }, { draw: x => { mark(3)(x); mark(4)(x); }, h: round(.06), mat: M.gloss, col: [.05, .045, .045], up: .2 }, { draw: mark(7), h: () => .3, mat: M.enamel, col: IVORY, up: .2 }, { draw: mark(8), h: round(.05), mat: M.gloss, col: INK, up: .2 }, { draw: mark(9), h: round(.05), mat: M.enamel, col: [1, .96, .88], up: .3 }])],
  ['bomb', b => b.make('bomb', [ // the same bomb, loose
    { draw: x => { x.lineWidth = .10; x.lineCap = 'round'; x.beginPath(); x.moveTo(.32, -.42); x.bezierCurveTo(.45, -.75, .62, -.70, .72, -.66); x.stroke(); }, h: round(.05), mat: M.cloth, col: [.62, .42, .22] }, { draw: x => { x.save(); x.translate(.27, -.42); x.rotate(.55); x.fillRect(-.20, -.13, .40, .30); x.restore(); }, h: round(.09), mat: M.gloss, col: [.05, .045, .045] },
    { draw: disc(.72, -.10, .20), h: (d, x, y) => Math.sqrt(Math.max(.002, .5184 - (x + .1) ** 2 - (y - .2) ** 2)) * .9, mat: M.gloss, col: INK, up: .1 }, { draw: x => { x.save(); x.translate(-.10 - .02, .20); x.scale(1.38, 1.38); x.translate(.11, -.125); mark(7)(x); x.restore(); }, h: () => .4, mat: M.enamel, col: IVORY, up: .3 },
    { draw: x => { x.lineWidth = .075; x.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI + .5, r = .15; x.beginPath(); x.moveTo(.76 - Math.cos(a) * r, -.68 - Math.sin(a) * r); x.lineTo(.76 + Math.cos(a) * r, -.68 + Math.sin(a) * r); x.stroke(); } }, h: round(.03), mat: M.enamel, col: [1, .96, .88], up: .3 }])],
  ...[...'CATER'].map((l, i) => ['T' + l, b => b.make('T' + l, [ // letter tiles
    { draw: x => { x.beginPath(); x.roundRect(-.86, -.86, 1.72, 1.72, .34); x.fill(); }, h: d => { const r = .20; return d >= r ? r : Math.sqrt(r * r - (r - d) ** 2); }, mat: M.enamel, col: i > 2 ? [1, .62, .06] : IVORY, soft: 1 }, { draw: x => glyph(x, l, 0, 0, 1.05), h: d => .20 - Math.min(d, .03), mat: M.enamel, col: NAVY }])]),
  ['fizz', b => { const e = (cx, cy, a, c, r = 0) => x => { x.beginPath(); x.ellipse(cx, cy, a, c, r, 0, 7); x.fill(); }, dome = (cx, cy, a, c, k) => (d, x, y) => k * Math.sqrt(Math.max(0, 1 - ((x - cx) / a) ** 2 - ((y - cy) / c) ** 2)); b.make('fizz', [ // the penguin
    { draw: x => { e(-.68, .18, .15, .42, .35)(x); e(.68, .02, .15, .42, -2.7)(x); }, h: round(.12), mat: M.gloss, col: [.03, .16, .66] }, { draw: x => { e(-.28, .90, .24, .09)(x); e(.28, .90, .24, .09)(x); }, h: round(.08), mat: M.gloss, col: [1, .55, .05] }, { draw: e(0, .06, .64, .86), h: dome(0, .06, .64, .86, .5), mat: M.gloss, col: [.07, .43, .93] }, { draw: e(0, .32, .45, .54), h: dome(0, .06, .64, .86, .5), mat: M.gloss, col: IVORY }, { draw: x => { e(-.23, -.36, .19, .19)(x); e(.23, -.36, .19, .19)(x); }, h: dome(0, 0, 1, 1, .5), mat: M.enamel, col: [1, 1, 1], up: .1 }, { draw: x => { e(-.18, -.34, .085, .095)(x); e(.18, -.34, .085, .095)(x); }, h: round(.08), mat: M.gloss, col: INK, up: .1 }, { draw: e(0, -.13, .17, .085), h: round(.09), mat: M.gloss, col: [1, .55, .05], up: .2 }]); }],
  ['cog1', b => b.make('cog1', [{ draw: cog(16, .97, .13, 5), h: bevel(.035, 1.1), mat: M.metal, col: [1, .66, .27], soft: 1 }, { draw: x => { ring(x, 0, 0, .25, .25, .13, .13); }, h: round(.05), mat: M.metal, col: [1, .74, .36], up: .1 }])],
  ['cog2', b => b.make('cog2', [{ draw: cog(11, .97, .22, 0), h: bevel(.05, 1), mat: M.metal, col: [.95, .55, .30], soft: 1 }, { draw: x => ring(x, 0, 0, .56, .56, .44, .44), h: round(.06), mat: M.metal, col: [1, .74, .36], up: .1 }])],
  ['cog3', b => b.make('cog3', [{ draw: cog(24, .97, .10, 3), h: bevel(.03, 1.2), mat: M.metal, col: [.86, .87, .90], soft: 1 }, { draw: x => ring(x, 0, 0, .22, .22, .10, .10), h: round(.05), mat: M.metal, col: [.9, .9, .94], up: .1 }])],
  ['wire1', b => b.make('wire1', [{ draw: x => { x.lineWidth = .085; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i <= 150; i++) { const t = i / 150, a = t * TAU * 2.6; x.lineTo(Math.cos(a) * (.08 + t * .80), Math.sin(a) * (.08 + t * .80)); } x.stroke(); }, h: round(.042), mat: M.metal, col: [1, .48, .26] }])],
  ['wire2', b => b.make('wire2', [{ draw: x => { x.lineWidth = .08; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i <= 220; i++) { const t = i / 220, a = t * TAU * 5; x.lineTo(-.72 + t * 1.44 + Math.cos(a) * .19, Math.sin(a) * .40); } x.stroke(); }, h: round(.04), mat: M.metal, col: [1, .80, .42] }])],
  ['feather', b => { const g = rng(4), S = x => .16 * Math.sin((x + 1) * 1.1) - .07; b.make('feather', [{ draw: x => { x.lineWidth = .014; for (let i = 0; i < 190; i++) { const t = i / 190, u = -.93 + t * 1.55, w = .30 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.04 + .02)), .55); for (const s of [-1, 1]) { if (g() < .06) continue; const l = w * (.86 + .14 * g()) * (Math.abs(t - .42) < .02 && s > 0 ? .5 : 1); x.beginPath(); x.moveTo(u, S(u)); x.quadraticCurveTo(u - l * .35, S(u) + s * l * .55, u - l * .95, S(u) + s * l); x.stroke(); } } }, h: (d, x, y) => .10 - Math.abs(y - S(x)) * .22, mat: M.cloth, col: [.02, .55, .62], paint: x => { const q = x.createLinearGradient(-.9, 0, .7, 0); q.addColorStop(0, '#0b1f9e'); q.addColorStop(.30, '#0aa6b8'); q.addColorStop(.55, '#37c46a'); q.addColorStop(1, '#f2f7e6'); x.fillStyle = q; x.fillRect(-1, -1, 2, 2); x.fillStyle = '#ff8a1c'; x.beginPath(); x.ellipse(-.52, -.0, .19, .14, 0, 0, 7); x.fill(); x.fillStyle = '#1a0f8c'; x.beginPath(); x.ellipse(-.50, -.0, .10, .08, 0, 0, 7); x.fill(); } }, { draw: x => { x.lineWidth = .028; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i <= 40; i++) { const u = -.86 + i / 40 * 1.82; x.lineTo(u, S(u)); } x.stroke(); }, h: round(.014), mat: M.enamel, col: [.96, .94, .86], up: .1 }]); }],
  ['foil', b => b.make('foil', [{ draw: x => { x.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 2 ? .52 : .96; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); }, h: (d, x, y) => { const a = Math.atan2(y, x), k = Math.abs(((a / TAU * 6 % 1) + 1.5) % 1 - .5) * 2; return .22 * (1 - Math.hypot(x, y)) + .10 * k * Math.hypot(x, y); }, mat: M.foil, col: [.9, .5, 1] }])],
  ['moon', b => b.make('moon', [{ draw: x => { disc(.95)(x); x.globalCompositeOperation = 'destination-out'; disc(.78, .42, -.16)(x); x.globalCompositeOperation = 'source-over'; }, h: round(.24), mat: M.foil, col: [1, .8, .4] }])],
  ['arrow', b => { const A = (x, g) => { x.lineWidth = g; x.lineJoin = 'round'; x.beginPath(); poly(x, [-.50, -.86], [-.50, .50], [-.20, .24], [.02, .80], [.26, .70], [.04, .15], [.44, .13]); if (g) x.stroke(); x.fill(); }; b.make('arrow', [{ draw: x => A(x, .16), h: round(.08), mat: M.gloss, col: INK }, { draw: x => A(x, 0), h: bevel(.07, .9), mat: M.enamel, col: [1, 1, 1], up: .1 }]); }],
];
export const NAME = [...'PRANVG'];
