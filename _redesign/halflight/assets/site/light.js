// One day. Where the sun stands, when the lamps come on, and where the clouds put their edges.
import { clamp, mix, smooth, PI } from './gl.js';
// smooth through every key, without overshooting. A key is [stop, ...numbers]
export function lane(keys) { const n = keys.length, U = keys.map(k => k[0]), F = keys.map(k => k.slice(1).flat()), S = F.map((f, i) => f.map((v, j) => { if (!i || i === n - 1) return 0; const a = (v - F[i - 1][j]) / (U[i] - U[i - 1]), b = (F[i + 1][j] - v) / (U[i + 1] - U[i]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); })); return u => { let i = 0; while (i < n - 2 && u > U[i + 1]) i++; const h = U[i + 1] - U[i], t = clamp((u - U[i]) / h), t2 = t * t, t3 = t2 * t, a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = 1 - a, d = t3 - t2; return F[i].map((_, j) => F[i][j] * a + S[i][j] * h * b + F[i + 1][j] * c + S[i + 1][j] * h * d); }; }
//            stop  round  up     the light itself      the sky's own light   exposure  overhead            low down             round the sun
const DAY = [[0, 48, 24, [3.45, 2.72, 1.90], [.36, .48, .74], .54, [.075, .20, .50], [.60, .66, .70], [.9, .62, .34]],
  [1, 46, 40, [3.45, 3.05, 2.45], [.36, .50, .76], .50, [.055, .19, .54], [.46, .64, .82], [.6, .5, .35]],
  [1.5, 0, 60, [3.4, 3.1, 2.6], [.38, .52, .78], .48, [.05, .18, .54], [.42, .62, .82], [.5, .45, .35]],
  [2, -56, 31, [3.6, 2.75, 1.85], [.36, .46, .70], .52, [.07, .19, .48], [.66, .66, .62], [1, .66, .32]],
  [2.45, -74, 10, [3.9, 2.05, .95], [.34, .38, .58], .56, [.09, .15, .38], [1.05, .62, .34], [1.5, .7, .2]],
  [2.68, -80, -1, [3.4, 1.35, .5], [.28, .30, .5], .58, [.07, .10, .28], [.95, .42, .24], [1.2, .45, .12]],
  [3, -84, -8, [3, 1, .4], [.2, .22, .4], .58, [.03, .05, .16], [.34, .16, .16], [.3, .1, .05]]];
const day = lane(DAY), moon = lane([[3.18, 62, 2], [3.6, 48, 20], [4, 36, 33]]);
export function hour(st, u) { const v = day(Math.min(u, 3)), night = u > 3, m = night ? moon(Math.max(u, 3.18)) : v, a = m[0] * PI / 180, e = m[1] * PI / 180; st.key = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; st.isSun = !night; st.keyOn = m[1] > .6 && (!night || u > 3.18); st.sunC = v.slice(2, 5); st.skyC = v.slice(5, 8); st.exp = v[8]; st.zen = v.slice(9, 12); st.hor = v.slice(12, 15); st.glow = v.slice(15, 18); if (st.key[1] < .02) st.key[1] = .02; const n = smooth(2.70, 3.0, u); st.night = u < 2.7 ? -9 : mix(-1.5, 34, n * n * .7 + n * .3); }
// The rim of a cloud's shadow, laid so that it goes through one point of the square exactly. n: which way the lit side is, along the ground
export function rim(draw, key, P, n, i, R = 46) { const k = Math.max(.12, key[1]), q = [P[0] - key[0] / k * P[1], P[2] - key[2] / k * P[1]], l = Math.hypot(n[0], n[1]) || 1, x = n[0] / l, z = n[1] / l, s = R / Math.hypot(x / .72, z), w = draw.wobble(q[0], q[1], i); return [q[0] - x * s / .5184, q[1] - z * s, R - w * 2.2, R - w * 2.2]; }
// the direction along the ground that makes that rim lean as far as you want on a wall. Walls look down the square, or across it
export const leanN = (key, s) => { const k = Math.max(.12, key[1]); return [1, (s - key[0] / k) / (key[2] / k)]; }, leanE = (key, s) => { const k = Math.max(.12, key[1]), a = key[0] / k; return [(s - key[2] / k) / (Math.abs(a) < .05 ? .05 : a), 1]; };
