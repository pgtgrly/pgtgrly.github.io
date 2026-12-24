// What happens in the second. Lengths are in tenths of a metre, times in seconds, and everything that flies follows a plain throw,
// so any moment can be asked for in any order: that is what lets the page be scrolled both ways.
import { clamp, mix, spin, both } from './gl.js';
export const G = 98.1, NAME = .43;
export const WHERE = { balloon: [-10.8, 0, 0], bowl: [-5.2, 0, .1], glass: [-1.2, 0, .2], jar: [2.6, 0, -.7], bulb: [6.4, 8.1, -.9], toaster: [6.9, 0, -.5], bomb: [11.75, 0, .1], last: [-2.6, 0, -2.0], cat: [10.2, 0, -.9] };
export const HIT = { balloon: .0414, out: .0775, milk: .162, leave: .186, glass: .285, bulb: .52, jar: .385, toast: .215, leap: .16, bomb: .70 };
export const fly = (p, v, s) => [p[0] + v[0] * s, p[1] + v[1] * s - G / 2 * s * s, p[2] + v[2] * s];
export const aim = (p, to, s) => [(to[0] - p[0]) / s, (to[1] - p[1] + G / 2 * s * s) / s, (to[2] - p[2]) / s]; // the throw that gets from p to `to` in s seconds

// the ball, from hit to hit
const legs = (() => {
  const pts = [[0, [-15.2, 2.5, .25]], [HIT.balloon, [-12.05, 2.35, .2]], [HIT.out, [-9.75, 2.05, .15]], [HIT.milk, [-5.35, 1.02, .1]], [HIT.leave, [-4.75, 1.05, .1]], [HIT.glass, [-1.78, 1.95, .2]], [HIT.jar, [1.72, 2.45, -.5]], [HIT.bulb, [6.0, 7.5, -.85]], [.70, [7.0, 9.7, -.9]], [1.001, [-2.55, 3.02, -1.95]]];
  return pts.slice(0, -1).map(([t, p], i) => ({ t, p, v: aim(p, pts[i + 1][1], pts[i + 1][0] - t) }));
})();
export const ball = t => { t = clamp(t, 0, 1); let l = legs[0]; for (const k of legs) if (k.t <= t) l = k; return fly(l.p, l.v, t - l.t); };
export const turned = t => spin([.2, .35, -1], t * 31);

// thrown things that turn as they go
const thrown = (t0, p, v, axis, rate, q0 = [0, 0, 0, 1], floor = null) => t => { const s = Math.max(0, t - t0); let at = fly(p, v, s), a = rate * s; if (floor != null && at[1] < floor && s > 0) at = [at[0], floor, at[2]]; return { p: at, q: both(spin(axis, a), q0), up: s > 0 }; };
// one of them comes down where you would expect, the way you would expect
const T2 = { t0: HIT.toast + .004, p: [6.5, 1.5, -.78] }; T2.v = [-9.8, 23.4, 5.2]; T2.len = (T2.v[1] + Math.sqrt(T2.v[1] ** 2 + 2 * G * (T2.p[1] - .16))) / G;
export const toast = [thrown(HIT.toast, [6.5, 1.5, -.22], aim([6.5, 1.5, -.22], [8.7, 9.5, -.6], NAME - HIT.toast), [1, .12, .25], 8.2), t => { const s = clamp(t - T2.t0, 0, T2.len); return { p: s < T2.len ? fly(T2.p, T2.v, s) : [T2.p[0] + T2.v[0] * s, .16, T2.p[2] + T2.v[2] * s], q: both(spin([0, 1, 0], -.5 * s / T2.len), spin([1, 0, 0], 2.5 * Math.PI * s / T2.len)), up: t > T2.t0 }; }];
export const glass = t => { const s = Math.max(0, t - HIT.glass); const p = fly([-1.2, 0, .2], [15, 17, 2.4], s); return { p: [p[0], Math.max(p[1], .72), p[2]], q: spin([.12, .2, -1], Math.min(s * 9.5, 5.2)), up: s > 0 }; };
// the jar is knocked and goes over about the edge of its foot: solved step by step, once
const topple = (() => { const a = [0], dt = 1 / 2000; let th = 0, w = 2.6; for (let t = HIT.jar; t < 1.02; t += dt) { w += dt * 30 * (Math.sin(th - .42) * .9 + .12 * w * (th < .42 ? .4 : 0)); w = Math.max(w, .9); th += w * dt; if (th > Math.PI / 2 - .03) { th = Math.PI / 2 - .03; w = Math.abs(w) * -.22; } a.push(th); } return { a, dt }; })();
export const jar = t => { const s = (t - HIT.jar) / topple.dt, i = clamp(Math.floor(s), 0, topple.a.length - 2), th = s <= 0 ? 0 : topple.a[i] + (topple.a[i + 1] - topple.a[i]) * clamp(s - i), R = .86, c = Math.cos(th), n = Math.sin(th), w = WHERE.jar; return { p: [w[0] + R - R * c, w[1] + R * n, w[2]], q: spin([0, 0, 1], -th), th }; };

// the cat: joints of a body, in four positions, and the leap that joins them. x runs from tail to nose, z to its left side
const J = ['hip', 'mid', 'chest', 'neck', 'head', 'fl1', 'fl2', 'fl3', 'fr1', 'fr2', 'fr3', 'bl1', 'bl2', 'bl3', 'br1', 'br2', 'br3', 't1', 't2', 't3', 't4'];
const POSE = {
  sit:  [[-.75, .55, 0], [-.35, 1.05, 0], [.15, 1.55, 0], [.38, 1.98, 0], [.62, 2.42, .10], [.30, 1.15, .26], [.38, .62, .28], [.50, .12, .28], [.30, 1.15, -.26], [.38, .62, -.28], [.50, .12, -.28], [-.55, .50, .42], [-.05, .55, .50], [.05, .12, .48], [-.55, .50, -.42], [-.05, .55, -.50], [.05, .12, -.48], [-1.15, .28, 0], [-1.7, .22, .25], [-2.0, .22, .7], [-1.7, .24, 1.1]],
  duck: [[-.9, .75, 0], [-.2, .95, 0], [.55, .72, 0], [.92, .80, 0], [1.30, .98, .12], [.72, .45, .30], [.90, .25, .34], [1.15, .12, .34], [.72, .45, -.30], [.90, .25, -.34], [1.15, .12, -.34], [-.75, .55, .42], [-.45, .30, .48], [-.35, .12, .46], [-.75, .55, -.42], [-.45, .30, -.48], [-.35, .12, -.46], [-1.35, .70, 0], [-1.85, 1.0, 0], [-2.2, 1.3, 0], [-2.3, 1.8, 0]],
  air:  [[-1.12, .02, 0], [-.02, .62, 0], [1.02, .10, 0], [1.40, .34, .06], [1.80, .62, .28], [1.32, -.42, .34], [1.92, -.78, .62], [2.42, -.72, .84], [1.06, -.55, -.36], [1.22, -1.16, -.52], [1.58, -1.62, -.62], [-1.40, -.42, .38], [-1.98, -.70, .56], [-2.52, -1.18, .66], [-1.02, -.58, -.40], [-.86, -1.18, -.50], [-1.22, -1.70, -.52], [-1.62, .36, 0], [-2.12, .92, -.05], [-2.10, 1.62, -.05], [-1.70, 2.22, 0]],
  land: [[-.85, 1.10, 0], [-.05, 1.28, 0], [.70, .92, 0], [1.02, 1.02, .05], [1.36, 1.18, .30], [.82, .58, .36], [1.02, .34, .46], [1.30, .12, .50], [.82, .58, -.36], [1.06, .32, -.46], [1.36, .12, -.52], [-.95, .70, .42], [-.70, .42, .52], [-.72, .12, .54], [-.95, .70, -.42], [-.75, .42, -.52], [-.80, .12, -.54], [-1.32, 1.18, 0], [-1.78, 1.55, 0], [-2.0, 2.1, 0], [-1.75, 2.65, 0]],
};
const at = [[0, 'sit'], [.085, 'sit'], [.15, 'duck'], [.27, 'air'], [.70, 'air'], [.86, 'land'], [1, 'land']], ease = k => k * k * (3 - 2 * k);
export const cat = (t, small) => { const LEAP = small ? [[-.4, -2.6], [0, 34.5, 8.2]] : [[11.9, -.9], [-3.2, 34.5, 5.2]]; let i = 0; while (i < at.length - 2 && at[i + 1][0] <= t) i++; const k = ease(clamp((t - at[i][0]) / (at[i + 1][0] - at[i][0]))), a = POSE[at[i][1]], b = POSE[at[i + 1][1]], out = new Float32Array(J.length * 4); a.forEach((p, n) => { for (let c = 0; c < 3; c++) out[n * 4 + c] = p[c] + (b[n][c] - p[c]) * k; });
  const s = clamp(t - .165, 0, 2 * LEAP[1][1] / G - .012), air = s > 0 ? Math.min(1, s / .06) * (1 - clamp((t - .80) / .05)) : 0; return { joints: out, p: [LEAP[0][0] + LEAP[1][0] * s, Math.max(0, LEAP[1][1] * s - G / 2 * s * s), LEAP[0][1] + LEAP[1][2] * s], puff: clamp((t - .06) / .12) * (1 - .35 * clamp((t - .88) / .1)), wide: clamp((t - .05) / .05) }; };

// the blast: a ball of fire that slows as it grows, and the front of it, which follows the law real ones do (distance goes with time to the two fifths)
export const front = s => s <= 0 ? 0 : 4.6 * (s / .042) ** .4, fire = s => s <= 0 ? .01 : 2.75 * (1 - Math.exp(-s * 36)) + 3.2 * s;
export const B0 = [11.75, 1.24, .1], AWAY = (d => { const l = Math.hypot(...d); return d.map(v => v / l); })([.86, .40, .30]);
export const boom = s => [B0[0], B0[1] + 5.5 * s, B0[2]];
// a penguin, who lit it, and has been walking away since. After 0.700 it is always just ahead of the front
export const fizz = t => { const w = clamp((t - .30) / .40), hop = Math.abs(Math.sin(w * 15)), x = 13.75 + .75 * w, stand = [x, .14 * hop * (w > 0 && w < 1), 1.3 + .3 * w], s = t - HIT.bomb; if (s <= 0) return { p: stand, turn: mix(Math.PI + .5, -.25, clamp((t - .27) / .06)), q: null, fly: 0, kick: w * 15, cry: 0 };
  const from = Math.hypot(stand[0] - B0[0], stand[1] + .8 - B0[1], stand[2] - B0[2]), d = Math.max(from, front(s) + 1.05), k = clamp((d - from) / 2.2), dir = [0, 1, 2].map(i => { const a = (stand[i] + (i === 1 ? .8 : 0) - B0[i]) / from; return a + (AWAY[i] - a) * k; }), l = Math.hypot(...dir); return { p: B0.map((v, i) => v + dir[i] / l * d - (i === 1 ? .8 : 0)), turn: mix(-.25, -.62, k), fly: k, kick: 9 + s * 60, cry: k, tilt: -1.05 * k + s * 1.6 }; };
// five letters. Three are light and go up first; the other two are after them
const SET = [[8.75, 2.35, .10], [9.45, 2.5, -.16], [10.15, 2.45, .08], [11.15, 2.6, -.12], [11.85, 2.5, .15]];
export const tiles = (t, row = [9.9, 7.9, 2.9], pitch = .86) => SET.map(([x, z, a], i) => { const s = Math.max(0, t - HIT.bomb - .002), f = 1 - Math.exp(-s * (i < 3 ? 52 : 16)), late = Math.max(0, s - .19), to = [row[0] + i * pitch, row[1], row[2]], y = .32 + (to[1] - .32) * f - G * .30 * s * s; return { p: [x + (to[0] - x) * f + (i > 2 ? 5.6 * f * (1 - f) : 0), Math.max(.32, y), z + (to[2] - z) * f], q: both(spin([(i * 7 % 5) * .2 - .4, .5 - i * .22, (i % 2 ? 1 : -1)], TAU2 * (i < 3 ? f : 1 - Math.exp(-s * 58))), both(spin([1, i - 2, .4], late * 5), spin([0, 1, 0], a * (1 - f)))) }; });
const TAU2 = Math.PI * 2;
