// The name in drops. Every drop is given the one throw that takes it from where it was spilled, at the time it was spilled,
// through its place in a letter at 0.430 s. Before and after that it is a drop like any other.
import { rng, clamp } from './gl.js';
import { WHERE, HIT, NAME, aim } from './second.js';
const ell = (cx, cy, rx, ry, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
const bowl = [[0, 1], [.40, 1], ...ell(.40, .725, .30, .275, 90, -90, 9), [0, .45]];
const SHAPE = { P: [[[0, 0], [0, 1]], bowl], R: [[[0, 0], [0, 1]], bowl, [[.34, .45], [.72, 0]]], A: [[[0, 0], [.39, 1], [.78, 0]], [[.13, .30], [.65, .30]]], N: [[[0, 0], [0, 1], [.68, 0], [.68, 1]]], V: [[[0, 1], [.39, 0], [.78, 1]]], G: [[...ell(.42, .5, .42, .5, 42, 325, 18), [.80, .47], [.47, .47]]] };
const WIDE = { P: .72, R: .74, A: .78, N: .68, V: .78, G: .82 };
export const KIND = { water: 0, milk: 1, juice: 2, crumb: 3, loop: 4, sugar: 5, shard: 6, spark: 7, iron: 8 };
export function letters({ rows, k, thin = 1, seed = 5 }) { // rows: { text, from, x, y, w (pitch), h, spill: [kind for each letter] }
  const r = rng(seed), out = [], sizes = [.285, .235, .185, .14, .10, .068, .042].map(v => v * k / .52);
  for (const row of rows) [...row.text].forEach((ch, i) => {
    const w = row.w * .80 * (WIDE[ch] / .76), x0 = row.x + i * row.w + (row.w * .84 - w) / 2, segs = SHAPE[ch].flatMap(line => line.slice(1).map((b, j) => [line[j], b].map(([x, y]) => [x0 + k + x / WIDE[ch] * (w - 2 * k), row.y + k + y * (row.h - 2 * k)])));
    const far = (x, y) => { let d = 1e9; for (const [[ax, ay], [bx, by]] of segs) { const vx = bx - ax, vy = by - ay, s = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy + 1e-9)); d = Math.min(d, Math.hypot(x - ax - vx * s, y - ay - vy * s)); } return d - k; };
    const cell = sizes[0] * 2, grid = new Map(), key = (a, b) => a * 4096 + b, mine = [], bw = w, bh = row.h;
    sizes.forEach((s, n) => { const tries = Math.min(14000, bw * bh / (s * s) * (n < 2 ? 9 : 13) * thin); for (let t = 0; t < tries; t++) { const x = x0 + r() * bw, y = row.y + r() * bh, z = s * (.86 + r() * .24); if (far(x, y) > -z * .70) continue; const gx = Math.floor(x / cell), gy = Math.floor(y / cell); let ok = true; for (let a = -1; a < 2 && ok; a++) for (let b = -1; b < 2 && ok; b++) for (const q of grid.get(key(gx + a, gy + b)) || []) if ((q[0] - x) ** 2 + (q[1] - y) ** 2 < (q[2] + z) ** 2 * .76) { ok = false; break; } if (!ok) continue; const q = [x, y, z], g = key(gx, gy); grid.has(g) ? grid.get(g).push(q) : grid.set(g, [q]); mine.push(q); } });
    const kind = row.spill[i]; for (const [x, y, z] of mine) out.push(spill(kind, deep(x, y, z, r), r));
  });
  return out;
}
// one drop: 12 numbers. Where from, when, how fast, how big, what of
const FROM = {
  water: r => { const t = .098 + r() * .062, a = r() * 6.283, b = Math.acos(r() * 1.7 - .7), k = .5 + .6 * r() ** .5 + (t - .09) * 5; return [[WHERE.balloon[0] + .15 + Math.sin(b) * Math.cos(a) * k, 1.35 + Math.cos(b) * k * 1.05, Math.sin(b) * Math.sin(a) * k], t]; },
  milk: r => { const s = .035 + r() * .10, a = r() * 6.283, h = 1.55 * Math.max(0, 1 - ((s - .125) / .15) ** 2), R = .42 + .78 * (1 - Math.exp(-s * 15)) + .45 * (.35 + s * 4) + .25; return [[-5.15 + Math.cos(a) * R, .74 + h + .15 + r() * .3, .1 + Math.sin(a) * R], HIT.milk + s]; },
  loop: r => { const a = r() * 6.283; return [[-5.15 + Math.cos(a) * .9, .95, .1 + Math.sin(a) * .9], HIT.milk + .002 + r() * .04]; },
  juice: r => { const s = r() * .035; return [[-1.2 + s * 15 + (r() - .5) * .9, 1.6 + s * 10 + r() * .7, .2 + (r() - .5) * .9], HIT.glass + .001 + s]; },
  crumb: r => [[6.9 + (r() - .5) * 1.7, 1.85, -.5 + (r() < .5 ? -.28 : .28)], HIT.toast + r() * .03],
};
// sugar runs out of the jar for as long as it goes over; the bulb goes all at once
export function pour(n, r, jar) { const out = []; for (let i = 0; i < n; i++) { const t = .53 + r() ** .8 * .47, j = jar(t), c = Math.cos(j.th), s = Math.sin(j.th), a = r() * 6.283, k = Math.sqrt(r()) * .5, big = r() < .10; out.push([j.p[0] + s * 2.35 + c * Math.cos(a) * k * .4 - .1, j.p[1] + c * 2.35 - s * .42 + r() * .25, j.p[2] + Math.sin(a) * k, t, 4 + r() * 11, (c * 9 + r() * 3) * r(), (r() - .5) * 5, big ? .15 : .035 + r() * .035, KIND.sugar, r() * 100, (r() - .5) * 26, 0]); } return out; }
export function burst(kind, n, r, at, t0, speed, size, up = 0) { const out = []; for (let i = 0; i < n; i++) { const a = r() * 6.283, y = r() * 2 - 1, q = Math.sqrt(1 - y * y), d = [Math.cos(a) * q, y, Math.sin(a) * q], v = speed * (.25 + .75 * r()); out.push([at[0] + d[0] * .55, at[1] + d[1] * .55, at[2] + d[2] * .55, t0 + r() * .001, d[0] * v, d[1] * v + up, d[2] * v, size * (.2 + .8 * r() ** 2.2), KIND[kind], r() * 100, (r() - .5) * 60, 0]); } return out; }

// they hang at different depths, each on the straight line to the camera, so it only reads from one place at one time
let eye = [0, 5.6, 34]; export const seen = e => { eye = e; };
const deep = (x, y, z, r) => { const d = (r() - .5) * 3.4, k = (eye[2] - d) / eye[2]; return [[eye[0] + (x - eye[0]) * k, eye[1] + (y - eye[1]) * k, d], z * k]; };
export const spill = (kind, [to, size], r) => { const [p, t0] = FROM[kind](r), v = aim(p, to, NAME - t0); return [...p, t0, ...v, size, KIND[kind], r() * 100, (r() - .5) * 30, 0]; };
// drops that belong to no letter
export function spray(kind, n, r, speed, size, up = .5, box = null) { const out = []; for (let i = 0; i < n; i++) { const [p, t0] = FROM[kind](r), a = r() * 6.283, e = Math.asin(clamp(up + (1 - up) * r() - (r() < .2 ? up : 0), -1, 1)), s = speed * (.25 + .75 * r() ** 1.5); out.push([...p, t0, Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s, Math.sin(a) * Math.cos(e) * s, size * (.25 + .75 * r() ** 3), KIND[kind], r() * 100, (r() - .5) * 40, 0]); } return out; }
