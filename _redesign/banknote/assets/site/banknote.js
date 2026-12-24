// An engraved sheet. Everything is a line: lacework from phase-shifted curves, lettering and medallions from parallel lines
// whose width carries the shade and whose path is pushed up by a relief. The loupe redraws the same lines larger, so it never blurs.

// A tab opened in the background can start with no size. Wait until there's something to measure.
if (!innerWidth || !innerHeight) await new Promise(go => { const look = () => { if (innerWidth && innerHeight) { removeEventListener('resize', look); go(); } }; addEventListener('resize', look); });
const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still/.test(location.search);
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, smooth = k => k * k * (3 - 2 * k);
const seedOf = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = s => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const INK = '#0b3a2d', RED = '#b8291b', RAINBOW = [[0, '#1f9c80'], [.3, '#4aa06a'], [.52, '#c79a3f'], [.72, '#c2657f'], [1, '#7450b4']];

// ---------------------------------------------------------------- roman capitals, cap height 100, thick 25, hair 5
const GL = {}; {
  const poly = (g, ...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  const foot = (g, a, b, x0, x1, up = 1) => { const y = v => up ? 100 - v : v; g.beginPath(); g.moveTo(a, y(0)); g.lineTo(b, y(0)); g.lineTo(b, y(4)); g.quadraticCurveTo(x1, y(4), x1, y(13)); g.lineTo(x0, y(13)); g.quadraticCurveTo(x0, y(4), a, y(4)); g.closePath(); g.fill(); };
  const stem = (g, x, w = 25, t = 1, b = 1, e = 8) => { g.fillRect(x, 0, w, 100); if (t) foot(g, x - e, x + w + e, x, x + w, 0); if (b) foot(g, x - e, x + w + e, x, x + w); };
  const bowl = (g, x, y0, y1, xr, th, a = 12) => { g.beginPath(); for (const [d, r] of [[0, xr], [5, xr - th]]) { const s = x + a, X = (r - .25 * s) / .75, m = (y1 - y0) * .06; g.moveTo(x, y0 + d); g.lineTo(s, y0 + d); g.bezierCurveTo(X, y0 + d + (d ? m : 0), X, y1 - d - (d ? m : 0), s, y1 - d); g.lineTo(x, y1 - d); g.closePath(); } g.fill('evenodd'); };
  const round = (g, cx, rx, ix, cut) => { g.save(); if (cut) { g.beginPath(); g.rect(-10, -10, 140, 140); g.rect(cut[0], cut[1], 90, cut[2]); g.clip('evenodd'); } g.beginPath(); g.ellipse(cx, 50, rx, 51.5, 0, 0, TAU); g.moveTo(cx + ix + (cut ? 6 : 0), 50); g.ellipse(cx + (cut ? 6 : 0), 50, ix, 46.5, 0, 0, TAU); g.fill('evenodd'); g.restore(); };
  const beak = (g, x, y, d, up) => { const s = up ? -1 : 1; poly(g, [x, y], [x, y + s * 32], [x - d * 4, y + s * 32], [x - d * 9, y + s * 16], [x - d * 24, y + s * 4], [x - d * 30, y]); };
  const serif = (g, a, b, top) => g.fillRect(a, top ? 0 : 96, b - a, 4);
  const spine = (g, pts) => { const L = [], R = []; const n = 60, m = pts.length - 1; for (let i = 0; i <= n; i++) { const t = i / n * m, k = Math.min(m - 1, t | 0), f = t - k, p = j => pts[clamp(k + j, 0, m)], c = a => .5 * (2 * p(0)[a] + (p(1)[a] - p(-1)[a]) * f + (2 * p(-1)[a] - 5 * p(0)[a] + 4 * p(1)[a] - p(2)[a]) * f * f + (3 * p(0)[a] - p(-1)[a] - 3 * p(1)[a] + p(2)[a]) * f ** 3); L.push([c(0), c(1), c(2)]); } L.forEach(([x, y, w], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; R.push([x - (b[1] - a[1]) / l * w / 2, y + (b[0] - a[0]) / l * w / 2, x + (b[1] - a[1]) / l * w / 2, y - (b[0] - a[0]) / l * w / 2]); }); poly(g, ...R.map(r => [r[0], r[1]]), ...R.reverse().map(r => [r[2], r[3]])); };
  Object.assign(GL, {
    A: [100, g => { poly(g, [41, 0], [58, 0], [92, 98], [63, 98]); poly(g, [41, 0], [49, 2], [17, 98], [11, 98]); g.fillRect(27, 63, 42, 5); foot(g, 0, 28, 11, 17); foot(g, 53, 101, 63, 91); }],
    B: [92, g => { stem(g, 8, 25, 0, 0); serif(g, 0, 34, 1); serif(g, 0, 34); bowl(g, 32, 0, 50, 80, 26); bowl(g, 32, 45, 100, 90, 28); }],
    C: [92, g => { round(g, 48, 47, 27, [64, 34, 36]); beak(g, 86, 1, 1, 0); g.fillRect(82, 0, 5, 36); spine(g, [[62, 96.5, 5], [76, 88, 6], [86, 70, 4]]); }],
    D: [102, g => { stem(g, 8, 25, 0, 0); serif(g, 0, 34, 1); serif(g, 0, 34); bowl(g, 32, 0, 100, 100, 29); }],
    E: [92, g => { stem(g, 8, 25, 0, 0); serif(g, 0, 84, 1); serif(g, 0, 88); g.fillRect(30, 0, 54, 5); g.fillRect(30, 95, 58, 5); beak(g, 84, 0, 1, 0); beak(g, 89, 100, 1, 1); g.fillRect(30, 47, 30, 5); poly(g, [50, 49.5], [60, 45], [63, 33], [67, 33], [67, 66], [63, 66], [60, 54]); }],
    F: [88, g => { stem(g, 8, 25, 0, 1); serif(g, 0, 84, 1); g.fillRect(30, 0, 54, 5); beak(g, 85, 0, 1, 0); g.fillRect(30, 49, 30, 5); poly(g, [50, 51.5], [60, 47], [63, 35], [67, 35], [67, 68], [63, 68], [60, 56]); }],
    G: [102, g => { round(g, 48, 47, 27, [64, 34, 40]); beak(g, 86, 1, 1, 0); g.fillRect(82, 0, 5, 36); g.fillRect(64, 58, 24, 34); foot(g, 52, 100, 64, 88, 0) || 0; g.clearRect(50, -1, 0, 0); poly(g, [54, 55], [98, 55], [98, 59], [88, 66], [64, 66], [54, 59]); poly(g, [64, 90], [88, 88], [84, 95], [60, 100], [52, 100.5]); }],
    H: [108, g => { stem(g, 8); stem(g, 75); g.fillRect(30, 47, 50, 5); }],
    I: [41, g => stem(g, 8)],
    K: [106, g => { stem(g, 8); poly(g, [32, 60], [32, 53], [77, 3], [84, 3]); poly(g, [43, 45], [62, 25], [97, 98], [68, 98]); foot(g, 60, 106, 68, 97); foot(g, 66, 98, 77, 84, 0); }],
    L: [88, g => { stem(g, 8, 25, 1, 0); serif(g, 0, 80); g.fillRect(30, 95, 52, 5); beak(g, 86, 100, 1, 1); g.fillRect(82, 66, 4, 34); }],
    M: [130, g => { stem(g, 13, 6, 0, 1, 11); serif(g, 0, 40, 1); poly(g, [12, 0], [41, 0], [71, 76], [61, 100]); poly(g, [61, 100], [66, 100], [100, 6], [96, 0]); stem(g, 96, 25, 1, 1); }],
    N: [110, g => { stem(g, 13, 6, 0, 1, 11); serif(g, 0, 40, 1); poly(g, [11, 0], [41, 0], [93, 86], [93, 100], [82, 100]); stem(g, 87, 6, 1, 0, 13); }],
    O: [102, g => round(g, 51, 49, 24)], 0: [92, g => round(g, 46, 43, 19)],
    P: [92, g => { stem(g, 8, 25, 0, 1); serif(g, 0, 34, 1); bowl(g, 32, 0, 55, 90, 28); }],
    R: [102, g => { stem(g, 8, 25, 0, 1); serif(g, 0, 34, 1); bowl(g, 32, 0, 52, 87, 27); poly(g, [40, 47], [62, 47], [80, 60], [96, 98], [68, 98], [57, 62]); foot(g, 60, 104, 68, 95); }],
    S: [82, g => { spine(g, [[70, 24, 3], [56, 5, 5], [36, 2.5, 6], [15, 13, 16], [17, 34, 24], [42, 50, 27], [67, 67, 24], [67, 88, 15], [44, 97.5, 6], [24, 95, 5], [9, 74, 3]]); poly(g, [70, 0], [74, 0], [76, 33], [72, 33], [62, 12]); poly(g, [5, 66], [9, 66], [20, 90], [9, 100], [5, 100]); }],
    T: [98, g => { stem(g, 36, 25, 0, 1); g.fillRect(0, 0, 97, 5); beak(g, 97, 0, 1, 0); beak(g, 0, 0, -1, 0); }],
    V: [100, g => { poly(g, [8, 2], [37, 2], [63, 80], [55, 100], [45, 100]); poly(g, [45, 100], [55, 100], [89, 2], [83, 2]); foot(g, 0, 46, 8, 37, 0); foot(g, 71, 101, 83, 89, 0); }],
    W: [150, g => { for (const x of [0, 50]) { poly(g, [x + 8, 2], [x + 35, 2], [x + 57, 78], [x + 50, 100], [x + 41, 100]); poly(g, [x + 41, 100], [x + 50, 100], [x + 82, 2], [x + 76, 2]); } foot(g, 0, 43, 8, 35, 0); foot(g, 50, 93, 58, 85, 0); foot(g, 115, 146, 126, 132, 0); }],
    X: [104, g => { poly(g, [9, 2], [39, 2], [96, 98], [66, 98]); poly(g, [80, 2], [87, 2], [23, 98], [16, 98]); foot(g, 1, 47, 9, 39, 0); foot(g, 68, 99, 80, 87, 0); foot(g, 58, 104, 66, 96); foot(g, 4, 36, 16, 23); }],
    Z: [92, g => { poly(g, [54, 2], [86, 2], [36, 98], [4, 98]); g.fillRect(6, 0, 80, 5); g.fillRect(4, 95, 84, 5); beak(g, 6, 0, -1, 0); beak(g, 88, 100, 1, 1); }],
    4: [98, g => { g.fillRect(50, 0, 25, 100); foot(g, 40, 86, 50, 75); poly(g, [50, 0], [56, 0], [8, 70], [2, 70]); g.fillRect(2, 67, 92, 5); }],
    '*': [70, g => { g.save(); g.translate(35, 30); for (let i = 0; i < 5; i++) { g.rotate(TAU / 5); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(16, -12, 14, -32, 0, -32); g.bezierCurveTo(-14, -32, -16, -12, 0, 0); g.fill(); } g.restore(); }],
  });
}
const TRACK = 5, measure = s => [...s].reduce((w, c) => w + (c === ' ' ? 34 : GL[c][0] + TRACK), -TRACK);
const setType = (g, s, x, y, kx, ky) => { for (const c of s) { if (c === ' ') { x += 34 * kx; continue; } g.save(); g.translate(x, y); g.scale(kx, ky); GL[c][1](g); g.restore(); x += (GL[c][0] + TRACK) * kx; } };

// ---------------------------------------------------------------- shapes to relief
function raster(w, h, paint) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; paint(g); const d = g.getImageData(0, 0, c.width, c.height).data, a = new Float32Array(c.width * c.height); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255; return { w: c.width, h: c.height, a }; }
function depth({ w, h, a }) { // distance to the nearest edge, inside only
  const f = new Float32Array(w * h), BIG = 1e9, line = (n, get, set) => { const v = new Int32Array(n), z = new Float32Array(n + 1), q = new Float32Array(n); for (let i = 0; i < n; i++) q[i] = get(i); let k = 0; z[0] = -BIG; z[1] = BIG; for (let i = 1; i < n; i++) { let s; do { s = (q[i] + i * i - q[v[k]] - v[k] * v[k]) / (2 * i - 2 * v[k]); } while (s <= z[k] && --k > -1); k++; v[k] = i; z[k] = s; z[k + 1] = BIG; } k = 0; for (let i = 0; i < n; i++) { while (z[k + 1] < i) k++; set(i, (i - v[k]) ** 2 + q[v[k]]); } };
  for (let i = 0; i < f.length; i++) f[i] = a[i] > .5 ? 1e7 : 0; for (let x = 0; x < w; x++) line(h, y => f[y * w + x], (y, v) => f[y * w + x] = v); for (let y = 0; y < h; y++) line(w, x => f[y * w + x], (x, v) => f[y * w + x] = v); for (let i = 0; i < f.length; i++) f[i] = Math.sqrt(f[i]) - .5 + (a[i] > .5 ? a[i] - .5 : 0); return f;
}
const blur = (f, w, h, r) => { for (let pass = 0; pass < 2; pass++) { const o = new Float32Array(f.length); for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += f[y * w + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x++) { o[y * w + x] = s / (2 * r + 1); s += f[y * w + Math.min(w - 1, x + r + 1)] - f[y * w + Math.max(0, x - r)]; } } const p = new Float32Array(f.length); for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += o[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { p[y * w + x] = s / (2 * r + 1); s += o[Math.min(h - 1, y + r + 1) * w + x] - o[Math.max(0, y - r) * w + x]; } } f = p; } return f; };
function contour(path, f, w, h, lv, ox, oy) { // marching squares
  const e = (a, b) => (lv - a) / (b - a); for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) { const a = f[y * w + x], b = f[y * w + x + 1], c = f[(y + 1) * w + x + 1], d = f[(y + 1) * w + x], k = (a > lv) | (b > lv) << 1 | (c > lv) << 2 | (d > lv) << 3; if (!k || k === 15) continue; const T = () => [x + e(a, b), y], R = () => [x + 1, y + e(b, c)], B = () => [x + e(d, c), y + 1], L = () => [x, y + e(a, d)], S = { 1: [L, T], 2: [T, R], 3: [L, R], 4: [R, B], 5: [L, T, R, B], 6: [T, B], 7: [L, B], 8: [B, L], 9: [B, T], 10: [T, R, B, L], 11: [B, R], 12: [R, L], 13: [R, T], 14: [T, L] }[k]; for (let i = 0; i < S.length; i += 2) { const p = S[i](), q = S[i + 1](); path.moveTo(ox + p[0], oy + p[1]); path.lineTo(ox + q[0], oy + q[1]); } }
}
// a line whose thickness follows the shade
function ribbon(path, pts) { let run = []; const flush = () => { if (run.length > 1) { run.forEach(([x, y, w], i) => i ? path.lineTo(x, y - w / 2) : path.moveTo(x, y - w / 2)); for (let i = run.length - 1; i >= 0; i--) path.lineTo(run[i][0], run[i][1] + run[i][2] / 2); path.closePath(); } run = []; }; for (const p of pts) p[2] > .06 ? run.push(p) : flush(); flush(); }

// ---------------------------------------------------------------- a sheet: a list of lines, drawn once at size and again under the loupe
class Sheet {
  constructor(el) { this.el = el; this.items = []; this.type = []; this.glow = []; this.canvas = document.createElement('canvas'); this.canvas.className = 'plate'; this.canvas.setAttribute('aria-hidden', 'true'); el.prepend(this.canvas); }
  add(p, o) { this.items.push({ p, ...o }); return p; }
  put(c) { c.lineJoin = 'round'; c.lineCap = 'round'; for (const { p, s, f, w = 1, a = 1, rule, cut } of this.items) { c.globalAlpha = a; c.globalCompositeOperation = cut ? 'destination-out' : 'source-over'; if (f) { c.fillStyle = f; c.fill(p, rule || 'nonzero'); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(p); } } c.globalAlpha = 1; for (const { t, x, y, z, f, b } of this.type) { c.fillStyle = f; c.font = `${b ? 700 : 400} ${z}px Arial, Helvetica, "Liberation Sans", sans-serif`; c.fillText(t, x, y); } }
}
let rainbow = '#4aa06a';
const lace = {
  // K copies of one wave, each a little later, held between two edges: every guilloche is this
  rosette(S, x, y, R, word, { ink = rainbow, w = .75, a = 1, hole = .16, dense = 1 } = {}) {
    const r = rng(seedOf(word)), petals = 6 + (word.replace(/\W/g, '').length % 7), turn = r() * TAU, w0 = .05 + r() * .05, span = 1 - hole, rings = [[1, hole + span * .60, 1], [hole + span * .66, hole + span * .30, 1], [hole + span * .36, hole, 2]];
    rings.forEach(([o, i, m], q) => { const n = petals * m, f = n * (2 + (r() * 3 | 0)) + 1 + q, K = Math.round((q === 1 ? 26 : 18) * dense), edge = (v, sgn, t) => v * (1 + sgn * w0 * (q === 2 && sgn < 0 ? .5 : 1) * Math.cos(n * t + turn * m)), p = new Path2D(), e = new Path2D();
      for (let k = 0; k < K; k++) { const ph = k / K * TAU; for (let j = 0, N = 900; j <= N; j++) { const t = j / N * TAU, A = edge(o, 1, t), B = edge(i, q === 1 ? -1 : 1, t), v = f * t + ph, rr = R / (1 + w0) * ((A + B) / 2 + (A - B) / 2 * (Math.sin(v) * .88 + .12 * Math.sin(3 * v))), X = x + Math.cos(t) * rr, Y = y + Math.sin(t) * rr; j ? p.lineTo(X, Y) : p.moveTo(X, Y); } }
      S.add(p, { s: ink, w, a }); for (const [v, g, off] of [[o, 1, 0], [o, 1, .012], [i, q === 1 ? -1 : 1, 0]]) for (let j = 0; j <= 480; j++) { const t = j / 480 * TAU, rr = R / (1 + w0) * (edge(v, g, t) + off), X = x + Math.cos(t) * rr, Y = y + Math.sin(t) * rr; j ? e.lineTo(X, Y) : e.moveTo(X, Y); } S.add(e, { s: ink, w: w * 1.6, a }); });
  },
  band(S, x0, y0, x1, y1, word, { ink = INK, w = .7, a = 1, K = 12, amp = 1, cell = 1 } = {}) { // along the longer side
    const v = y1 - y0 > x1 - x0, L = v ? y1 - y0 : x1 - x0, B = v ? x1 - x0 : y1 - y0, r = rng(seedOf(word)), n = Math.max(1, Math.round(L / (B * (1.5 + r()) * cell))), f = n * (2 + (r() * 2 | 0)) + 1, p = new Path2D(), N = Math.ceil(L / 2.4), at = (u, c) => v ? [x0 + c, y0 + u] : [x0 + u, y0 + c];
    const edge = u => .5 * (1 - .22 * amp + .22 * amp * Math.cos(n * u * TAU)); for (let k = 0; k < K; k++) for (let j = 0; j <= N; j++) { const u = j / N, e = edge(u), s = Math.sin(f * u * TAU + k / K * TAU), q = at(u * L, B / 2 + B * e * (s * .88 + .12 * Math.sin(3 * (f * u * TAU + k / K * TAU)))); j ? p.lineTo(...q) : p.moveTo(...q); } S.add(p, { s: ink, w, a });
    const g = new Path2D(); for (const s of [-1, 1]) for (const o of [0, 2.4]) for (let j = 0; j <= N; j++) { const u = j / N, q = at(u * L, B / 2 + s * (B * edge(u) + o)); j ? g.lineTo(...q) : g.moveTo(...q); } S.add(g, { s: ink, w: w * 1.5, a });
  },
  // two sets of slow waves crossing: the pale ground. top = where this piece sits on the page, so the pieces join
  ground(S, w, y0, y1, top, { ink = rainbow, a = .55, gap = 9, amp = 26 } = {}) { const p = new Path2D(), k1 = TAU / 345, k2 = TAU / 742; for (const s of [-1, 1]) for (let i = Math.floor((top + y0 - amp * 2) / gap); i * gap < top + y1 + amp * 2; i++) { const q = i * gap; let gone = true; for (let x = -10; x <= w + 12; x += 11) { const Y = q - top + s * (amp * Math.sin(x * k1 + q * .011) + amp * .8 * Math.sin(x * k2 - q * .017 * s)), out = Y < y0 || Y > y1; gone ? p.moveTo(x, Y) : p.lineTo(x, Y); gone = out; } } S.add(p, { s: ink, w: .7, a }); },
  margin(S, x, B, h, top, K) { const p = new Path2D(), g = new Path2D(), P = B * 2.15, e = y => .5 * (.78 + .22 * Math.cos(y / P * TAU)); for (let k = 0; k < K; k++) for (let y = -3; y <= h + 3; y += 2.4) { const v = (y + top) / P * TAU * 3 + k / K * TAU, X = x + B / 2 + B * e(y + top) * (Math.sin(v) * .88 + .12 * Math.sin(3 * v)); y < 0 ? p.moveTo(X, y) : p.lineTo(X, y); } for (const s of [-1, 1]) for (const o of [0, 2.6]) for (let y = -3; y <= h + 3; y += 3) { const X = x + B / 2 + s * (B * e(y + top) + o); y < 0 ? g.moveTo(X, y) : g.lineTo(X, y); } S.add(p, { s: INK, w: .65 }); S.add(g, { s: INK, w: 1 }); },
};

// lettering: relief-lit parallel lines, a cut outline, and a ruled shadow
function engrave(S, text, x, y, w, cap, { shadow = .1, gap = 3.1, ink = INK, gleam = true } = {}) {
  const kx = w / measure(text), ky = cap / 100, pad = Math.ceil(cap * shadow + 8), W = w + pad * 2, H = cap + pad * 2, m = raster(W, H, g => setType(g, text, pad, pad, kx, ky)), d = depth(m), D = Math.max(2.5, Math.min(kx, ky) * 11), W1 = m.w, H1 = m.h;
  const h = new Float32Array(d.length); for (let i = 0; i < h.length; i++) { const t = clamp(d[i] / D); h[i] = d[i] > 0 ? Math.sqrt(1 - (1 - t) ** 2) * D : 0; } const hs = blur(h, W1, H1, 1), at = (X, Y) => hs[clamp(Y | 0, 0, H1 - 1) * W1 + clamp(X | 0, 0, W1 - 1)];
  const sh = Math.round(cap * shadow), sm = sh > 1 ? raster(W, H, g => { for (let i = 1; i <= sh; i++) setType(g, text, pad + i, pad + i, kx, ky); }) : null;
  const body = new Path2D(), dark = new Path2D(), wipe = new Path2D(), cut = new Path2D(), x0 = x - pad, y0 = y - pad;
  // lift the letter off the lace first
  const soft = blur(m.a, W1, H1, 3), side = sm && blur(sm.a, W1, H1, 1), rim_ = new Path2D(), face = new Path2D(), paper = '#f4f5ec';
  // rows across a field, ending exactly where it crosses the level, so nothing steps
  const rows = (path, f, lv, pitch, tall) => { for (let Y = 0; Y < H1; Y += pitch) { const o = (Y | 0) * W1; let a = -1; for (let X = 0; X < W1; X++) { const v = f[o + X], on = v > lv; if (on && a < 0) { const u = X ? f[o + X - 1] : lv; a = X - (X ? (v - lv) / (v - u || 1) : 0); } if ((!on || X === W1 - 1) && a >= 0) { const u = f[o + X - 1], b = on ? X : X - 1 + (u - lv) / (u - v || 1); path.rect(x0 + a, y0 + Y - tall / 2, b - a, tall); a = -1; } } } };
  rows(wipe, sm ? soft.map((v, i) => Math.max(v * 8, side[i])) : soft.map(v => v * 8), .4, 1.5, 1.9); S.add(wipe, { f: paper });
  if (sm) { rows(dark, side, .5, 2, 1.35); contour(rim_, side, W1, H1, .5, x0, y0); S.add(dark, { f: ink }); S.add(rim_, { s: ink, w: 1.1 }); rows(face, soft, .06, 1, 1.3); S.add(face, { f: paper }); }
  for (let Y = 1; Y < H1; Y += gap) { const pts = []; for (let X = 0; X < W1; X += 1.5) { const i = (Y | 0) * W1 + (X | 0); if (m.a[i] < .5) { pts.push([0, 0, 0]); continue; } const gx = at(X + 1.5, Y) - at(X - 1.5, Y), gy = at(X, Y + 1.5) - at(X, Y - 1.5), nz = 1 / Math.hypot(gx / 3, gy / 3, 1), L = (-gx / 3 * -.55 + -gy / 3 * -.62 + .56) * nz, tone = clamp(.98 - L * 1.02 + .12 * Math.sin((X + Y * .4) * .012)); pts.push([x0 + X, y0 + Y - at(X, Y) * .22, gap * mix(.20, .93, tone)]); } ribbon(body, pts); }
  contour(cut, blur(m.a, W1, H1, 1), W1, H1, .5, x0, y0);
  S.add(body, { f: ink }); S.add(cut, { s: ink, w: Math.max(1, cap / 105) }); if (gleam) { const o = new Path2D(); contour(o, blur(m.a, W1, H1, 3), W1, H1, .06, x0, y0); S.add(o, { s: ink, w: .7 }); }
  S.glow.push({ m, x: x0, y: y0, c: '#ff7a3d' });
}

// medallions: parallel lines pushed up by a relief
const EMBLEM = { // [paint, bevel, lift] in a 200 x 200 box
  magnet: [[g => { g.lineWidth = 38; g.beginPath(); g.moveTo(58, 152); g.lineTo(58, 86); g.arc(100, 86, 42, Math.PI, 0); g.lineTo(142, 152); g.stroke(); }, 19, 6], [g => { g.fillRect(37, 128, 42, 26); g.fillRect(121, 128, 42, 26); }, 7, 17], ...[[24, 178], [48, 184], [76, 180], [100, 186], [126, 180], [152, 185], [177, 178]].map(([x, y]) => [g => { g.beginPath(); g.arc(x, y - 14, 6.5, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x, y + 4, 9, 13, 0, 0, TAU); g.fill(); }, 8, 0])],
  sand: [[g => { g.beginPath(); g.moveTo(38, 26); g.lineTo(162, 26); g.lineTo(109, 92); g.lineTo(109, 106); g.lineTo(91, 106); g.lineTo(91, 92); g.closePath(); g.fill(); }, 22, 4], [g => { g.fillRect(30, 18, 140, 12); }, 6, 12], [g => { g.beginPath(); g.moveTo(8, 190); g.bezierCurveTo(60, 180, 84, 130, 100, 128); g.bezierCurveTo(116, 130, 140, 180, 192, 190); g.fill(); }, 30, 0], ...[[100, 113, 3.4], [96, 121, 2.6], [104, 124, 2.8], [82, 128, 2.6], [120, 127, 2.4], [70, 140, 2.6], [131, 142, 2.8]].map(([x, y, r]) => [g => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }, 3, 2])],
  orbit: [[g => { g.beginPath(); g.arc(100, 102, 46, 0, TAU); g.fill(); }, 46, 0], [g => { g.save(); g.translate(100, 102); g.rotate(-.32); g.beginPath(); g.ellipse(0, 0, 88, 25, 0, 0, TAU); g.ellipse(0, 0, 70, 15, 0, 0, TAU); g.clip('evenodd'); g.fillRect(-100, -1, 200, 60); g.fillRect(-100, -60, 52, 80); g.fillRect(48, -60, 52, 80); g.restore(); }, 5, 13, 1], [g => { g.beginPath(); g.arc(166, 46, 12, 0, TAU); g.fill(); }, 12, 0], ...[0, 1, 2, 3].map(i => [g => { g.beginPath(); g.arc(150 - i * 17, 33 - i * 3.6 + i * i * .7, 5.6 - i * 1.1, 0, TAU); g.fill(); }, 5, 0])],
  words: [[g => { g.beginPath(); g.moveTo(100, 158); g.bezierCurveTo(74, 138, 40, 138, 14, 148); g.lineTo(14, 64); g.bezierCurveTo(42, 52, 76, 54, 100, 74); g.fill(); }, 16, 2], [g => { g.beginPath(); g.moveTo(100, 158); g.bezierCurveTo(126, 138, 160, 138, 186, 148); g.lineTo(186, 64); g.bezierCurveTo(158, 52, 124, 54, 100, 74); g.fill(); }, 16, 2], [g => { g.save(); g.translate(33, 78); g.scale(.46, .5); GL.A[1](g); g.restore(); }, 5, 15, 1], [g => { g.save(); g.translate(120, 78); g.scale(.46, .5); GL.Z[1](g); g.restore(); }, 5, 15, 1]],
};
function medal(S, name, x, y, w, h) {
  const R = Math.min(w, h) / 2, cx = x + w / 2, cy = y + h / 2, ox = w / 2, oy = h / 2, q = Math.min(w, h) * .74 / 200, in_ = .80, n = Math.ceil(w), nh = Math.ceil(h), H = new Float32Array(n * nh);
  const edges = new Path2D(); let glow = null; EMBLEM[name].forEach(([paint, bev, lift, over], i) => { const m = raster(w, h, g => { g.translate(w / 2 - 100 * q, h / 2 - 102 * q); g.scale(q, q); paint(g); }), d = depth(m), B = bev * q; for (let k = 0; k < H.length; k++) if (d[k] > 0) { const t = clamp(d[k] / B), z = lift * q + Math.sqrt(1 - (1 - t) ** 2) * B; H[k] = over ? z : Math.max(H[k], z); } contour(edges, blur(m.a, m.w, m.h, 1), m.w, m.h, .5, x, y - lift * q * .3); if (!glow) glow = m; else for (let k = 0; k < glow.a.length; k++) glow.a[k] = Math.max(glow.a[k], m.a[k]); });
  const hs = blur(H, n, nh, Math.max(1, Math.round(q))), at = (X, Y) => hs[clamp(Math.round(Y), 0, nh - 1) * n + clamp(Math.round(X), 0, n - 1)], gap = clamp(R / 62, 2.6, 4.4), body = new Path2D(), lift = .52;
  // front lines hide the ones behind: walk from the bottom up, keeping the highest edge so far
  for (let Y = h * (1 - in_) / 2 - R * .2; Y < h * (1 + in_) / 2; Y += gap) { const pts = [], ey = (Y - h / 2) / (oy * in_), half = Math.abs(ey) < 1 ? Math.sqrt(1 - ey * ey) * ox * in_ : 0; for (let X = w / 2 - half; X <= w / 2 + half; X += 1.6) { const z = at(X, Y), gx = (at(X + 2, Y) - at(X - 2, Y)) / 4, gy = (at(X, Y + 2) - at(X, Y - 2)) / 4, nz = 1 / Math.hypot(gx, gy, 1), L = (gx * .55 + gy * .6 + .58) * nz, bg = z < .4 ? .20 + .10 * Math.sin((X - w / 2) / ox * 2.2 + Y / h * 2) : 1.02 - L * 1.05; pts.push([x + X, y + Y - z * lift * .5, gap * clamp(mix(.16, .92, bg), .12, .94)]); } ribbon(body, pts); }
  S.add(body, { f: INK }); S.add(edges, { s: INK, w: 1.25 });
  // lace frame
  const f = new Path2D(), e = new Path2D(), K = 14, word = name, r = rng(seedOf(word)), lobes = 22 + (r() * 10 | 0), fr = lobes * 2 + 1; for (let k = 0; k < K; k++) for (let j = 0; j <= 1100; j++) { const t = j / 1100 * TAU, s = Math.sin(fr * t + k / K * TAU), m = .905, d = .078 + .016 * Math.cos(lobes * t), rr = m + d * (s * .86 + .14 * Math.sin(3 * (fr * t + k / K * TAU))); const X = cx + Math.cos(t) * ox * rr, Y = cy + Math.sin(t) * oy * rr; j ? f.lineTo(X, Y) : f.moveTo(X, Y); }
  for (const [m, w2] of [[in_ + .008, 0], [in_ + .022, 0], [1, 1]]) for (let j = 0; j <= 720; j++) { const t = j / 720 * TAU, rr = m + (w2 ? .016 * Math.cos(lobes * t) : 0); const X = cx + Math.cos(t) * ox * rr, Y = cy + Math.sin(t) * oy * rr; j ? e.lineTo(X, Y) : e.moveTo(X, Y); }
  S.add(f, { s: INK, w: .7 }); S.add(e, { s: INK, w: 1.5 }); S.glow.push({ m: glow, x, y, c: '#8dff5a' });
}
// lines of real words: heavy inside the letters, light outside
function micro(S, text, words, x, y, w, h) {
  const z = innerWidth < 700 ? 3.1 : 3.9, kx = w / measure(text), m = raster(w, h, g => setType(g, text, 0, h * .06, kx, h * .88 / 100)), probe = document.createElement('canvas').getContext('2d'), wd = {}; for (const b of [0, 1]) { probe.font = `${b ? 700 : 400} 40px Arial, Helvetica, "Liberation Sans", sans-serif`; wd[b] = c => (wd[b][c] ??= probe.measureText(c).width / 40); }
  const all = words.join('. ') + '. '; let i = 0; for (let Y = z; Y < h; Y += z * 1.12) { let X = 0; while (X < w) { let s = '', b = -1, X0 = X; while (X < w && s.length < 60) { const c = all[i % all.length], on = m.a[clamp(Math.round(Y - z * .35), 0, m.h - 1) * m.w + clamp(Math.round(X + z * .25), 0, m.w - 1)] > .5 ? 1 : 0; if (b < 0) b = on; if (on !== b) break; s += c; X += wd[b](c) * z; i++; } if (!s) break; S.type.push({ t: s, x: x + X0, y: y + Y, z, f: b ? INK : rainbow, b }); } i -= 7; }
}

// ---------------------------------------------------------------- laying out the page
const sheets = []; let dpr = 1;
function compose(S) {
  const el = S.el, box = el.getBoundingClientRect(), w = box.width, h = box.height; S.w = w; S.h = h; S.items = []; S.type = []; S.glow = []; const pos = e => { const r = e.getBoundingClientRect(); return [r.left - box.left, r.top - box.top, r.width, r.height]; };
  dpr = Math.min(devicePixelRatio || 1, 2); const c = S.canvas.getContext('2d'); S.canvas.width = Math.round(w * dpr); S.canvas.height = Math.round(h * dpr);
  rainbow = c.createLinearGradient(-box.left, 0, innerWidth - box.left, 0); for (const [o, k] of RAINBOW) rainbow.addColorStop(o, k); S.rainbow = rainbow;
  for (const e of el.querySelectorAll('[data-ground]')) { const [x, y, W, H] = pos(e); lace.ground(S, w, y, y + H, box.top + scrollY, { a: (+e.dataset.tone || .6) * (w < 700 ? .62 : 1) }); }
  for (const e of el.querySelectorAll('[data-rosette]')) { const [x, y, W, H] = pos(e); lace.rosette(S, x + W / 2, y + H / 2, W / 2, e.dataset.rosette, { ink: e.dataset.ink || rainbow, w: +e.dataset.w || .8, dense: +e.dataset.dense || 1, hole: +e.dataset.hole || .16 }); }
  for (const e of el.querySelectorAll('[data-band]')) { const [x, y, W, H] = pos(e); lace.band(S, x, y, x + W, y + H, e.dataset.band, { ink: e.dataset.ink || INK }); }
  for (const e of el.querySelectorAll('[data-emblem]')) medal(S, e.dataset.emblem, ...pos(e));
  for (const e of el.querySelectorAll('[data-micro]')) micro(S, e.dataset.micro, POSTS, ...pos(e));
  for (const e of el.querySelectorAll('[data-cut]')) { const rows = [...e.querySelectorAll('[data-row]')]; for (const r of rows.length ? rows : [e]) { const [x, y, W, H] = pos(r), t = (r.dataset.row || r.dataset.cut || r.textContent).trim().toUpperCase(); if (![...t].every(q => q === ' ' || GL[q])) continue; const nat = measure(t) / 100 * H, wide = Math.min(W, Math.max(nat, r.dataset.fit !== undefined ? W : 0)); engrave(S, t, x, y, wide, H, { gap: clamp(H / 44, 2.1, 3.6), shadow: H < 70 ? .07 : .085 }); } }
  // margin lace runs the whole length of the sheet
  const mg = parseFloat(getComputedStyle(root).getPropertyValue('--lace')) * parseFloat(getComputedStyle(root).fontSize); if (el.dataset.margin !== undefined && mg > 6) for (const x of [mg * .28, w - mg * 1.28]) lace.margin(S, x, mg, h, box.top + scrollY, mg < 24 ? 7 : 11);
  c.setTransform(dpr, 0, 0, dpr, 0, 0); S.put(c); S.drawn = true;
}
const POSTS = JSON.parse(document.querySelector('[data-posts]')?.textContent || '["Pranav Garg"]');

// ---------------------------------------------------------------- inks that change with the angle
const tilt = { x: 0, y: 0, tx: .12, ty: .1 }, turners = [];
class Shift { // colour-changing ink
  constructor(el) { this.el = el; this.c = document.createElement('canvas'); this.c.setAttribute('aria-hidden', 'true'); el.prepend(this.c); this.size(); }
  size() { const w = this.el.clientWidth, h = this.el.clientHeight, d = Math.min(devicePixelRatio || 1, 2); this.w = w; this.h = h; this.d = d; this.c.width = w * d; this.c.height = h * d; const m = this.m = document.createElement('canvas'); m.width = w * d; m.height = h * d; const S = { items: [], type: [], glow: [], add: Sheet.prototype.add }, t = this.el.dataset.shift, cap = h * .8, nat = measure(t) / 100 * cap, W = Math.min(w * .96, nat); engrave(S, t, (w - W) / 2, h * .08, W, cap, { gap: clamp(h / 60, 1.8, 3), shadow: .06, ink: '#000' }); S.items.shift(); for (const o of S.items) if (o.f === '#f4f5ec') o.cut = true; this.S = S; const g = m.getContext('2d'); g.scale(d, d); Sheet.prototype.put.call(S, g); }
  draw() { const c = this.c.getContext('2d'), { w, h, d, m } = this; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'copy'; c.drawImage(m, 0, 0); c.globalCompositeOperation = 'source-in'; const a = tilt.x * .9 + tilt.y * .6, g = c.createLinearGradient(-w * d * (.3 + a), 0, w * d * (1.4 - a), h * d * .9); const C = [[0, '#8f0f4d'], [.22, '#9a3506'], [.42, '#6d5f00'], [.6, '#04653a'], [.8, '#075a78'], [1, '#4a1f96']]; for (const [o, k] of C) g.addColorStop(o, k); c.fillStyle = g; c.fillRect(0, 0, w * d, h * d); }
}
class Latent { // same tone either way, until the light catches one set of lines and not the other
  constructor(el) { this.el = el; this.c = document.createElement('canvas'); this.c.setAttribute('aria-hidden', 'true'); el.prepend(this.c); this.size(); }
  size() { const w = this.w = this.el.clientWidth, h = this.h = this.el.clientHeight, d = this.d = Math.min(devicePixelRatio || 1, 2); this.c.width = w * d; this.c.height = h * d; const t = this.el.dataset.latent, W = w * .8, m = raster(w, h, g => setType(g, t, (w - W) / 2, h * .2, W / measure(t), h * .6 / 100)); this.up = []; this.flat = []; const G = 3.4; for (let y = 2; y < h; y += G) { let a = -1; for (let x = 0; x <= w; x++) { const out = x < w && m.a[(y | 0) * m.w + (x | 0)] < .5; if (out && a < 0) a = x; if (!out && a >= 0) { this.flat.push([a, y, x - a]); a = -1; } } } for (let x = 2; x < w; x += G) { let a = -1; for (let y = 0; y <= h; y++) { const on = y < h && m.a[(y | 0) * m.w + (x | 0)] > .5; if (on && a < 0) a = y; if (!on && a >= 0) { this.up.push([x, a, y - a]); a = -1; } } } }
  draw() { const c = this.c.getContext('2d'), { w, h, d } = this, k = clamp(tilt.x * 1.5, -1, 1), e = clamp(tilt.y * 1.5, -1, 1), a = 1.35 + Math.abs(k) * 1.25 - Math.abs(e) * .8, b = 1.35 + Math.abs(e) * 1.25 - Math.abs(k) * .8; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.fillStyle = INK; for (const [x, y, l] of this.flat) c.fillRect(x, y - b / 2, l, b); for (const [x, y, l] of this.up) c.fillRect(x - a / 2, y, a, l); }
}
class Thread { // a metal thread woven through the paper: one of these for each place it surfaces. Its asterisks slide sideways as the sheet tilts
  constructor(el, i) { this.el = el; this.i = i; this.c = document.createElement('canvas'); el.append(this.c); this.size(); }
  size() { this.w = this.el.clientWidth; this.h = this.el.clientHeight; this.d = Math.min(devicePixelRatio || 1, 2); this.c.width = this.w * this.d; this.c.height = this.h * this.d; }
  draw() { const c = this.c.getContext('2d'), { w, h, d } = this; if (!w) return; c.setTransform(d, 0, 0, d, 0, 0); const g = c.createLinearGradient(0, 0, w * 1.4, h); for (let k = 0; k <= 6; k++) { const v = .5 + .5 * Math.sin(k / 6 * 9 + tilt.x * 7 + tilt.y * 5 + this.i * 2); g.addColorStop(k / 6, `hsl(${166 + v * 104} ${36 + v * 34}% ${44 + v * 34}%)`); } c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(8,34,40,.85)'; const st = w * 1.3; for (let k = -1; k < h / st + 1; k++) { c.save(); c.translate(w / 2 + (k % 2 ? 1 : -1) * tilt.x * w * .2, (k + .5) * st + (((tilt.y * 34) % st) + st) % st); c.scale(w * .0105, w * .0105); c.translate(-35, -30); GL['*'][1](c); c.restore(); } }
}

// ---------------------------------------------------------------- loupe and lamp
const tool = { on: '', x: innerWidth * .6, y: innerHeight * .45, el: null }, rim = document.createElement('div'); rim.className = 'glass'; rim.hidden = true; rim.innerHTML = '<canvas></canvas>'; const lens = rim.firstChild;
function look() {
  if (!tool.on) return; const D = rim.offsetWidth, d = Math.min(devicePixelRatio || 1, 2); if (lens.width !== D * d) lens.width = lens.height = D * d; const c = lens.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, D, D); rim.style.transform = `translate(${tool.x - D / 2}px, ${tool.y - D / 2}px)`; const R = D / 2, lamp = tool.on === 'lamp', Z = lamp ? 1 : 5.5;
  c.save(); if (lamp) { c.fillStyle = '#170a4a'; c.globalAlpha = .955; c.fillRect(0, 0, D, D); c.globalAlpha = 1; } else { const g = c.createLinearGradient(0, 0, D, 0), at = tool.x / innerWidth; const P = [[0, [203, 232, 221]], [.5, [243, 240, 222]], [1, [226, 215, 240]]], k = at < .5 ? 0 : 1, f = (at - k * .5) * 2; c.fillStyle = `rgb(${P[k][1].map((v, i) => mix(v, P[k + 1][1][i], f) | 0)})`; c.fillRect(0, 0, D, D); }
  for (const S of sheets) { const b = S.el.getBoundingClientRect(); if (!S.drawn || b.bottom < tool.y - R || b.top > tool.y + R) continue; c.save(); c.translate(R, R); c.scale(Z, Z); c.translate(b.left - tool.x, b.top - tool.y); if (lamp) glow(c, S, b); else { const q = R / Z + 2; c.beginPath(); c.rect(tool.x - b.left - q, tool.y - b.top - q, q * 2, q * 2); c.clip(); S.put(c); } c.restore(); }
  if (!lamp) for (const o of turners) if (o instanceof Shift) { const b = o.el.getBoundingClientRect(); if (b.bottom < tool.y - R / Z || b.top > tool.y + R / Z) continue; c.save(); c.translate(R, R); c.scale(Z, Z); c.translate(b.left - tool.x, b.top - tool.y); c.drawImage(o.c, 0, 0, o.w, o.h); c.restore(); }
  c.restore(); c.globalCompositeOperation = 'destination-in'; const g = c.createRadialGradient(R, R, 0, R, R, R); g.addColorStop(0, '#000'); g.addColorStop(lamp ? .72 : .985, '#000'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(0, 0, D, D); c.globalCompositeOperation = 'source-over';
}
function glow(c, S, b) { // what the paper keeps for the lamp: silk fibres, the letters again, and five asterisks
  const r = rng(seedOf(S.el.dataset.sheet || 'x')), n = S.w * S.h / 5200, C = ['#ff4d6a', '#58a6ff', '#7dff6b', '#ffd84d']; c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = r() * S.w, y = r() * S.h, a = r() * TAU, k = r() - .5, l = 9 + r() * 14, q = r() * 4 | 0; if (Math.abs(x + b.left - tool.x) > 320 || Math.abs(y + b.top - tool.y) > 320) continue; c.strokeStyle = C[q]; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 - Math.sin(a) * k * l, y + Math.sin(a) * l * .5 + Math.cos(a) * k * l, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  for (const g of S.glow) { if (!g.img) { const e = g.img = document.createElement('canvas'); e.width = g.m.w; e.height = g.m.h; const q = e.getContext('2d'), I = q.createImageData(g.m.w, g.m.h), n2 = parseInt(g.c.slice(1), 16); for (let i = 0; i < g.m.a.length; i++) { I.data[i * 4] = n2 >> 16; I.data[i * 4 + 1] = n2 >> 8 & 255; I.data[i * 4 + 2] = n2 & 255; I.data[i * 4 + 3] = g.m.a[i] * ((i / g.m.w | 0) % 3 ? 255 : 120); } q.putImageData(I, 0, 0); } c.drawImage(g.img, g.x, g.y); }
  c.fillStyle = 'rgba(255,220,80,.85)'; const s = Math.min(1.7, S.w / 760); for (let i = 0; i < 5; i++) { c.save(); c.translate(S.w * (.14 + i * .165), S.h * (.5 + (i % 2 ? .22 : .06))); c.scale(s, s); GL['*'][1](c); c.restore(); } c.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- run
function boot() {
  const mast = document.querySelector('.inner .mast'); // inner pages: the title gets the same treatment, or a rosette of its own
  if (mast) { const h = mast.querySelector('h1'), t = h.textContent.trim(), add = (cls, d) => { const e = document.createElement('i'); e.className = cls; Object.assign(e.dataset, d); mast.append(e); }; mast.dataset.sheet = t; add('wash', { ground: '', tone: '.5' }); add('strip', { band: t }); if (t.length < 9 && [...t.toUpperCase()].every(c => GL[c])) { h.dataset.cut = ''; h.dataset.fit = ''; } else add('orn', { rosette: t, w: '.85', hole: '.2' }); }
  const T0 = performance.now(); root.classList.add('cut'); document.querySelectorAll('[data-sheet]').forEach(el => sheets.push(new Sheet(el)));
  // one sheet at a time, the nearest first, with a breath between them
  let due = 0; const far = S => { const b = S.el.getBoundingClientRect(); return Math.max(0, b.top - innerHeight, -b.bottom); }, later = () => { due ||= setTimeout(() => { due = 0; const S = sheets.filter(S => S.near && !S.drawn).sort((a, b) => far(a) - far(b))[0]; if (S) { compose(S); go(); later(); } }, 0); };
  const ready = new IntersectionObserver(es => es.forEach(e => { const S = sheets.find(s => s.el === e.target); S.near = e.isIntersecting; if (S.near && !S.drawn) later(); }), { rootMargin: '70% 0px' }); sheets.forEach(S => ready.observe(S.el));
  document.querySelectorAll('[data-shift]').forEach(e => turners.push(new Shift(e))); document.querySelectorAll('[data-latent]').forEach(e => turners.push(new Latent(e))); const th = document.querySelector('[data-thread]'); if (th && getComputedStyle(th).display !== 'none') for (let y = 150, i = 0, H = document.documentElement.scrollHeight; y < H - 200; y += 262, i++) { const e = document.createElement('i'); e.style.top = y + 'px'; th.append(e); turners.push(new Thread(e, i)); }
  const seen = new IntersectionObserver(es => es.forEach(e => { const o = turners.find(t => t.el === e.target); o.on = e.isIntersecting; if (o.on) o.draw(); })); turners.forEach(o => seen.observe(o.el));
  let raf = 0; const tick = () => { raf = 0; const px = tilt.x, py = tilt.y; tilt.x = mix(tilt.x, tilt.tx, still ? 1 : .12); tilt.y = mix(tilt.y, tilt.ty, still ? 1 : .12); if (Math.abs(px - tilt.x) + Math.abs(py - tilt.y) > .0006) { for (const o of turners) if (o.on) o.draw(); go(); } look(); }, go = () => { raf ||= requestAnimationFrame(tick); }; tilt.go = go; go();
  let roll = 0; addEventListener('pointermove', e => { if (e.pointerType !== 'touch' && (e.clientX || e.clientY)) { tilt.tx = e.clientX / innerWidth * 2 - 1; tilt.ty = e.clientY / innerHeight * 2 - 1 + roll; if (tool.on && !tool.held) { tool.x = e.clientX; tool.y = e.clientY; } go(); } }, { passive: true });
  addEventListener('scroll', () => { if (!still) { const r = Math.sin(scrollY / 420) * .8; tilt.ty += r - roll; roll = r; if (matchMedia('(hover: none)').matches) tilt.tx = Math.sin(scrollY / 300) * .8; } go(); }, { passive: true });
  addEventListener('deviceorientation', e => { if (e.gamma == null || still) return; tilt.tx = clamp(e.gamma / 28, -1, 1); tilt.ty = clamp((e.beta - 42) / 28, -1, 1); go(); });
  document.body.append(rim); const btn = [...document.querySelectorAll('[data-tool]')], set = k => { tool.on = tool.on === k ? '' : k; rim.hidden = !tool.on; rim.dataset.k = tool.on; btn.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tool === tool.on))); go(); }; tool.set = set;
  btn.forEach(b => b.addEventListener('click', () => { if (matchMedia('(hover: none)').matches && tool.on !== b.dataset.tool) { tool.x = innerWidth * .5; tool.y = innerHeight * .4; } set(b.dataset.tool); }));
  addEventListener('keydown', e => { if (!tool.on) return; if (e.key === 'Escape') return set(tool.on); const s = { ArrowLeft: [-18, 0], ArrowRight: [18, 0], ArrowUp: [0, -18], ArrowDown: [0, 18] }[e.key]; if (s && document.activeElement?.dataset?.tool) { tool.x = clamp(tool.x + s[0], 0, innerWidth); tool.y = clamp(tool.y + s[1], 0, innerHeight); e.preventDefault(); go(); } });
  rim.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; tool.held = [e.clientX - tool.x, e.clientY - tool.y]; rim.setPointerCapture(e.pointerId); }); rim.addEventListener('pointermove', e => { if (!tool.held) return; tool.x = e.clientX - tool.held[0]; tool.y = e.clientY - tool.held[1]; tilt.tx = tool.x / innerWidth * 2 - 1; go(); }); for (const k of ['pointerup', 'pointercancel']) rim.addEventListener(k, () => { tool.held = null; });
  let rs, lastW = innerWidth; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (innerWidth === lastW) return; lastW = innerWidth; sheets.forEach(S => { S.drawn = false; if (S.near) compose(S); }); turners.forEach(o => { o.size(); if (o.on) o.draw(); }); go(); }, 160); });
  window.__note = { tilt, tool, sheets, turners, ms: performance.now() - T0, ready: true };
}
boot();
