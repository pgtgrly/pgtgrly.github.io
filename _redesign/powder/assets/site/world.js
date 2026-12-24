// The ground plan: one tall rock with chambers in it, filled in cell by cell before the first frame. The words on the page decide where
// everything goes: every chamber, letter, ledge and pool is measured from the HTML.
import { clamp, mix, smooth, rng, noise } from './kit/shape.js';
import { write, ink } from './kit/strokes.js';
import { M } from './rules.js';

const box = (x, y, r, k) => { const cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2, qx = Math.abs(x - cx) - (r.x1 - r.x0) / 2 + k, qy = Math.abs(y - cy) - (r.y1 - r.y0) / 2 + k; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - k; };
export function plan({ W, H, caves, slabs, texts, shafts, words, things, tall, band, S }) {
  const st = new Uint8Array(W * H * 4), home = new Uint8Array(W * H * 4), R = rng(20), Q = 4, qw = Math.ceil(W / Q) + 2, qh = Math.ceil(H / Q) + 2, open = new Float32Array(qw * qh), lamps = [], low = {}; let shade = 0;
  // which chamber a row belongs to: the border runs through the rock between two caves
  const cut = caves.slice(1).map((c, i) => Math.round((caves[i].y1 + c.y0) / 2)), of = y => { let i = 0; while (i < cut.length && y >= cut[i]) i++; return i; };
  for (let j = 0; j < qh; j++) { const y = j * Q, i0 = of(y); for (let i = 0; i < qw; i++) { const x = i * Q; let o = -99;
    for (let k = Math.max(0, i0 - 1); k <= Math.min(caves.length - 1, i0 + 1); k++) { const c = caves[k], h = c.y1 - c.y0, u = (y - c.y0) / h; if (u < -.2 || u > 1.2) continue; const d = -box(x, y, c, Math.min(h, c.x1 - c.x0) * .13), n = noise(x * .012 / S, y * .012 / S, k * 7.1) * 11 * S + noise(x * .045 / S, y * .045 / S, k) * 4 * S, tooth = Math.max(0, noise(x * .034 / S, k * 3.3, 2) - .12) ** 1.4 * 62 * S * (1 - smooth(0, .22, u)); o = Math.max(o, d + n * (u > .8 ? .35 : 1) - tooth); }
    for (const s of shafts) { if (y < s.y0 || y > s.y1) continue; const cx = s.x + noise(y * .02 / S, s.x, 5) * s.w * .8; o = Math.max(o, s.w - Math.abs(x - cx) + noise(x * .1, y * .06, 9) * 2); }
    for (const s of slabs) o = Math.min(o, box(x, y, s, 9 * S) + noise(x * .03 / S, y * .03 / S, 4) * 4 * S);
    for (const s of texts) o = Math.min(o, box(x, y, s, 4));
    open[i + j * qw] = o; } }
  const isOpen = (x, y) => { const a = x / Q, b = y / Q, i = a | 0, j = b | 0, u = a - i, v = b - j, n = i + j * qw; return (open[n] * (1 - u) + open[n + 1] * u) * (1 - v) + (open[n + qw] * (1 - u) + open[n + qw + 1] * u) * v; };
  for (let y = 0, n = 0; y < H; y++) { const ch = of(y); for (let x = 0; x < W; x++, n += 4) { shade = shade * 1103515245 + 12345 & 0x7fffffff; if (isOpen(x, y) < 0 || x < 2 || x > W - 3 || y < 2 || y > H - 3) { st[n] = home[n] = M.rock; st[n + 1] = home[n + 1] = shade >> 16 & 255; } home[n + 2] = ch; } }
  const put = (x, y, id, g = -1, a = 0, keep = true, b = 0) => { x |= 0; y |= 0; if (x < 2 || y < 2 || x > W - 3 || y > H - 3) return; const n = (x + y * W) * 4; if (st[n] === M.rock && id !== M.spout && id !== M.drain) return; if (g < 0) g = R() * 256 | 0; st[n] = id; st[n + 1] = g; st[n + 2] = b; st[n + 3] = a; if (keep) { home[n] = id; home[n + 1] = g; home[n + 3] = a; } };
  const at = (x, y) => st[((x | 0) + (y | 0) * W) * 4], each = (x0, y0, x1, y1, f) => { for (let y = Math.max(2, y0 | 0); y < Math.min(H - 2, y1); y++) for (let x = Math.max(2, x0 | 0); x < Math.min(W - 2, x1); x++) f(x, y); };
  const pool = (x0, x1, y0, y1, id, dye = 0) => each(x0, y0, x1, y1, (x, y) => { if (at(x, y) === 0) put(x, y, id, -1, dye << 1 | (R() * 2 | 0)); });
  const floor = (x, y0, y1) => { let y = y0 | 0; while (y < y1 && at(x, y) < M.sand) y++; return y; };
  const heap = (x, y0, y1, w, h, id, hue) => { for (let i = -w; i <= w; i++) { const X = x + i, f = floor(X, y0, y1), t = h * (1 - Math.abs(i) / w) ** 1.15 + noise(X * .08, 1, 3) * 2; for (let k = 1; k < t; k++) if (at(X, f - k) === 0) put(X, f - k, id, -1, clamp(hue + (t - k) * 1.2 + R() * 8, 0, 255), false); } };
  const spout = (x, y, id, rate, hue = 0) => put(x, y, M.spout, id, hue, true, rate);
  const line = (pts, w, id) => { for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.max(1, Math.hypot(bx - ax, by - ay)); for (let k = 0; k <= l * 2; k++) { const x = mix(ax, bx, k / l / 2), y = mix(ay, by, k / l / 2); for (let j = -w; j <= w; j++) for (let q = -w; q <= w; q++) if (j * j + q * q <= w * w + .5) put(x + j, y + q, id); } } };
  const stem = (x, y, h, hue) => { let px = x, a = 0; const fat = h > 40 ? 2 : 1; const g = hue ?? R() * 256 | 0; for (let k = 0; k < h; k++) { a += (R() - .5) * .5 - a * .06; px += a * .35; const Y = y - k; if (at(px, Y) >= M.wood) return; for (let q = 0; q < fat; q++) put(px + q, Y, M.plant, (g + R() * 40) | 0, 0, false); if (k > 5 && R() < .10) { const s = R() < .5 ? 1 : -1, n = 3 + R() * 5; for (let q = 1; q < n; q++) put(px + s * q, Y - q * .7, M.plant, (g + 60) & 255, 0, false); } } if (h > 14 && R() < .7) { const r = (1.6 + R() * 2.4) * Math.max(1, S), Y = y - h; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) put(px + i, Y + j, M.petal, g, 0, false); } };
  const meadow = (x0, x1, y0, y1, n, lo, hi) => { for (let i = 0; i < n; i++) { const x = mix(x0, x1, R()) | 0, f = floor(x, y0, y1); if (f < y1 - 1 && at(x, f - 2) === 0) stem(x, f - 1, mix(lo, hi, R() ** 1.8)); } };

  // the hollow of a glass letter: every place at least this far from its edge
  const thin = (a, w2, h2, k) => { const o = new Uint8ClampedArray(a.length), t = new Uint8Array(w2 * h2); for (let y = 0; y < h2; y++) { let run = 0; for (let x = 0; x < w2; x++) { run = a[(x + y * w2) * 4 + 3] > 127 ? run + 1 : 0; if (run > k * 2) t[x - k + y * w2] = 1; } } for (let x = 0; x < w2; x++) { let run = 0; for (let y = 0; y < h2; y++) { run = t[x + y * w2] ? run + 1 : 0; if (run > k * 2) o[(x + (y - k) * w2) * 4 + 3] = 255; } } return o; };
  // letters: each word box gives its size, each letter its own stuff
  const cv = document.createElement('canvas'), x2 = cv.getContext('2d', { willReadFrequently: true }), marks = {};
  for (const w of words) { const t = write([w.text], { height: 1, gap: w.gap ?? .2 }), bw = Math.ceil(w.x1 - w.x0), bh = Math.ceil(w.y1 - w.y0), wd = Math.min(bh * (w.thick || .21), bw / t.box.w * .24), sx = (bw - wd) / t.box.w, sy = bh - wd, wall = Math.max(4, Math.round(3.6 * S)); cv.width = bw + 4; cv.height = bh + 4;
    t.letters.forEach((l, k) => { const pick = t.strokes.map((s, i) => i).filter(i => t.of[i] === k), sub = { ...t, strokes: pick.map(i => t.strokes[i]), of: pick.map(() => k) }, draw = q => { x2.clearRect(0, 0, bw + 4, bh + 4); ink(x2, sub, bw / 2 + 2, bh / 2 + 2, sx, sy, q); return x2.getImageData(0, 0, bw + 4, bh + 4).data; }; const [id, fill, dye] = w.stuff[k % w.stuff.length], a = draw(wd), b = fill ? thin(a, bw + 4, bh + 4, wall) : null, X = w.x0 | 0, Y = w.y0 | 0; let lo = 1e9, hi = -1, top = 1e9, tx = 0;
      for (let y = 0; y < bh + 4; y++) for (let x = 0; x < bw + 4; x++) { const n = (x + y * (bw + 4)) * 4 + 3; if (a[n] < 128) continue; const wx = X + x - 2, wy = Y + y - 2, m = (wx + wy * W) * 4; if (st[m] === M.rock) { st[m] = home[m] = 0; } const inn = b && b[n] > 127; inn ? put(wx, wy, fill, -1, (dye || 0) << 1 | (R() * 2 | 0)) : put(wx, wy, id, id === M.petal ? k * 51 : -1); if (x < lo) lo = x; if (x > hi) hi = x; if (y < top) { top = y; tx = x; } }
      (marks[w.name] = marks[w.name] || []).push({ x0: X + lo - 2, x1: X + hi - 2, y0: Y, y1: Y + bh, cx: X + (lo + hi) / 2 - 2, wd, id }); }); }
  things({ put, at, each, pool, floor, heap, spout, line, meadow, stem, isOpen, lamps, low, marks, M, R, noise, caves, W, H, S, tall, band });
  // tops of letters in the cold get a little snow, tops of the rest a little dust
  return { st, home, lamps, low, marks, of };
}
