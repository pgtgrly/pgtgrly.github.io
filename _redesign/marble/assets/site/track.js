// The track: one closed loop. A marble's place is worked out once for every sixtieth of a second of the whole trip,
// so any number of marbles can share it, and the machine can be run backwards.
import { clamp, mix, smooth, TAU } from './kit/shape.js';

export const R = .36, GAUGE = .34, SEAT = .29, STEP = 1 / 60, G = 24, GAP = .3; // marble radius, half the width between rails, how far the rails sit behind the marble's middle, seconds between marbles
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* Letters bent out of one wire. x runs 0 to 1 of the letter's width, y 0 to 1 of its height, z is 0 in front and -1 behind, where the wire hides to get to its next stroke. */
const curve = (cx, cy, rx, ry, a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t), 0]; });
const bowl = [[.3, 1, 0], ...curve(.3, .72, .27, .28, 90, -90, 10).slice(1, -1), [.3, .44, 0]];
const LETTER = {
  P: [.57, [[0, 1, 0], [0, 0, 0], [0, 0, -1], [0, 1, -1], [.02, 1, 0], ...bowl, [.02, .44, 0], [.02, .44, -1]]],
  R: [.62, [[0, 1, 0], [0, 0, 0], [0, 0, -1], [0, 1, -1], [.02, 1, 0], ...bowl, [.08, .44, 0], [.08, .44, -1], [.27, .44, -1], [.27, .44, 0], [.62, 0, 0], [.62, 0, -1]]],
  A: [.82, [[0, 0, 0], [.41, 1, 0], [.82, 0, 0], [.82, 0, -1], [.69, .32, -1], [.67, .32, 0], [.15, .32, 0], [.15, .32, -1]]],
  N: [.68, [[0, 0, 0], [0, 1, 0], [.68, 0, 0], [.68, 1, 0], [.68, 1, -1]]],
  V: [.78, [[0, 1, 0], [.39, 0, 0], [.78, 1, 0], [.78, 1, -1]]],
  B: [.6, [[0, 1, 0], [0, 0, 0], [0, 0, -1], [0, 1, -1], [.02, 1, 0], ...curve(.28, .75, .26, .25, 90, -90, 10), [.02, .5, 0], ...curve(.3, .25, .3, .25, 90, -90, 10), [.02, 0, 0], [.02, 0, -1]]],
  L: [.52, [[0, 1, 0], [0, 0, 0], [.52, 0, 0], [.52, 0, -1]]],
  O: [.94, [...curve(.47, .5, .47, .5, 100, 440, 28), [.47, 1, -1]]],
  0: [.76, [...curve(.38, .5, .38, .5, 100, 440, 28), [.38, 1, -1]]],
  4: [.72, [[.52, 0, -1], [.52, 0, 0], [.52, 1, 0], [0, .3, 0], [.72, .3, 0], [.72, .3, -1]]],
  G: [.86, [[.9, .66, -1], ...curve(.48, .5, .47, .5, 42, 325, 22), [.86, .46, 0], [.5, .46, 0], [.5, .46, -1]]] };

// round the corners of a line, the way wire bends round a peg
function bend(pts, r) {
  const out = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const a = pts[i - 1], b = pts[i], c = pts[i + 1], u = sub(a, b), v = sub(c, b), lu = len(u), lv = len(v), k = Math.min(b[3] ?? r, lu * .48, lv * .48); if (k < .02 || lu < .02 || lv < .02) { out.push(b); continue; } const p = add(b, norm(u), k), q = add(b, norm(v), k); for (let j = 0; j <= 7; j++) { const t = j / 7; out.push([0, 1, 2].map(n => (1 - t) * (1 - t) * p[n] + 2 * t * (1 - t) * b[n] + t * t * q[n])); } } out.push(pts.at(-1)); return out;
}
const DS = .1;
function even(pts) { // equal steps along the line, then ironed a little
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + len(sub(pts[i], pts[i - 1]))); const n = Math.max(2, Math.round(L.at(-1) / DS)), out = []; let k = 1; for (let i = 0; i <= n; i++) { const s = L.at(-1) * i / n; while (k < L.length - 1 && L[k] < s) k++; const t = clamp((s - L[k - 1]) / (L[k] - L[k - 1] || 1)); out.push([0, 1, 2].map(j => mix(pts[k - 1][j], pts[k][j], t))); }
  for (let p = 0; p < 5; p++) for (let i = 1; i < out.length - 1; i++) for (let j = 0; j < 3; j++) out[i][j] = out[i][j] * .5 + (out[i - 1][j] + out[i + 1][j]) * .25; return out;
}

export class Track {
  constructor() { this.P = []; this.N = []; this.S = []; this.v = 6; this.s = 0; this.wires = []; this.marks = {}; this.last = null; this.nn = [0, 0, 1]; }
  get t() { return this.P.length * STEP; }
  mark(name) { this.marks[name] = this.t; return this; }
  push(p, n) { if (this.last) this.s += len(sub(p, this.last)); this.last = p; this.P.push(p); this.N.push(n); this.S.push(this.s); }
  // a stretch of rail. "face" true: the wire lies flat against the wall and the marble runs in front of it (the letters)
  rail(pts, { r = .7, face = false, vmin = 3.2, vmax = 17, drag = .012, style = 0, times = {} } = {}) {
    const q = even(bend(pts, r)), n = q.length, T = q.map((_, i) => norm(sub(q[Math.min(n - 1, i + 1)], q[Math.max(0, i - 1)]))), V = new Float32Array(n), N = []; let v = clamp(this.v, vmin, vmax), nn = this.nn;
    for (let i = 0; i < n; i++) { V[i] = v; if (i < n - 1) { const dy = q[i + 1][1] - q[i][1]; let e = v * v - 2 * G * (5 / 7) * dy - 2 * drag * v * v * DS; v = clamp(Math.sqrt(Math.max(e, 0)), vmin, vmax); } }
    for (let i = 0; i < n; i++) { const t = T[i]; let w; if (face) { w = [0, 0, nn[2] < -.05 ? -1 : 1]; if (q[i][2] > -.6) w = [0, 0, 1]; } else { const a = T[Math.max(0, i - 4)], b = T[Math.min(n - 1, i + 4)], ds = DS * (Math.min(n - 1, i + 4) - Math.max(0, i - 4)) || 1, k = V[i] * V[i] / ds; w = norm([(b[0] - a[0]) * k, (b[1] - a[1]) * k + G * .8, (b[2] - a[2]) * k]); } nn = add(nn, w, face ? .07 : .09); nn = add(nn, t, -dot(nn, t)); if (len(nn) < 1e-3) nn = Math.abs(t[2]) > .7 ? [0, 1, 0] : [0, 0, 1]; nn = norm(nn); N.push(nn); }
    this.nn = nn; this.wires.push({ q, N, T, face, style }); let s = 0, base = this.t; for (let guard = 0; guard < 36000; guard++) { const f = s / DS, i = f | 0; if (i >= n - 1) break; const k = f - i, vv = mix(V[i], V[i + 1], k); this.push([0, 1, 2].map(j => mix(q[i][j], q[i + 1][j], k)), norm([0, 1, 2].map(j => mix(N[i][j], N[i + 1][j], k)))); s += vv * STEP; } this.v = v; return { t0: base, t1: this.t, q, V };
  }
  // through the air to a place, arriving after "time" seconds
  fly(to, time) { const a = this.last, n = Math.max(1, Math.round(time / STEP)), T = n * STEP, vy = (to[1] - a[1] + .5 * G * T * T) / T; for (let i = 1; i <= n; i++) { const t = i * STEP; this.push([mix(a[0], to[0], t / T), a[1] + vy * t - .5 * G * t * t, mix(a[2], to[2], t / T)], [0, 1, 0]); } this.v = Math.hypot((to[0] - a[0]) / T, (to[2] - a[2]) / T); return this; }
  along(f, time) { const n = Math.max(1, Math.round(time / STEP)); for (let i = 1; i <= n; i++) { const [p, m = [0, 0, 1]] = f(i / n); this.push(p, m); } return this; }
  freeze() { const n = this.P.length, a = this.a = new Float32Array(n * 7); for (let i = 0; i < n; i++) { a.set(this.P[i], i * 7); a.set(this.N[i], i * 7 + 3); a[i * 7 + 6] = this.S[i]; } this.n = n; this.T = n * STEP; return this; }
  at(t, o) { const n = this.n; let f = (t / STEP) % n; if (f < 0) f += n; const i = f | 0, k = f - i, a = this.a, p = i * 7, q = (i + 1) % n * 7, j = i + 1 === n && Math.abs(a[p + 1] - a[q + 1]) > 3 ? 0 : k; o.x = a[p] + (a[q] - a[p]) * j; o.y = a[p + 1] + (a[q + 1] - a[p + 1]) * j; o.z = a[p + 2] + (a[q + 2] - a[p + 2]) * j; o.nx = a[p + 3]; o.ny = a[p + 4]; o.nz = a[p + 5]; o.i = i; return o; }
}

/* ---------- the machine's plan ---------- */
export const BACK = -1.5, WALL = -3.6;
export function plan(narrow) {
  const H = narrow ? 11 : 8, xs = narrow ? 5.7 : 7.7, gap = narrow ? 1.5 : 2.15, lead = H + (narrow ? 3 : 2.7), tr = new Track(), widths = w => [...w].reduce((a, c) => a + LETTER[c][0] * xs + gap, -gap), W = widths('PRANAV'), left = -W / 2, liftX = left - (narrow ? 1.5 : 2.6), M = { H, W, left, liftX, narrow, letters: [] };
  const word = (w, x, y) => { const out = []; for (const c of w) { const [wd, pts] = LETTER[c]; M.letters.push({ c, x: x + wd * xs / 2, y: y + H / 2, w: wd * xs }); for (const p of pts) out.push([x + p[0] * xs, y + p[1] * H, p[2] * -BACK]); x += wd * xs + gap; } return out; };
  const y1 = 0, y2 = -lead, gx = narrow ? left + W - widths('GARG') : left + W - widths('GARG'), top = y1 + H + 1.5; M.top = top; M.bottom = y2; M.gx = gx;
  /* the name */
  tr.v = 5; tr.mark('name'); const first = word('PRANAV', left, y1), second = word('GARG', gx, y2), over = first.at(-1);
  const a = tr.rail([[liftX, top, -.9], [liftX + .8, top - .1, -.9], [left - .1, y1 + H + .55, -.5], ...first, [left + W + .9, y1 + H - .8, BACK], [left + W + .9, y1 - .5, BACK - .3], [left + W - 1, y1 - 1.0, BACK - .3], [gx + 5.5 * (narrow ? .9 : 1), y1 - 1.35, BACK - .3], [gx + LETTER.G[0] * xs + .2, second[0][1] - .2, BACK], ...second], { r: .62, face: true, vmin: 4.2, drag: .004, style: 1 });
  tr.mark('named'); M.span = a;
  /* down the wall, station by station */
  const wide = !narrow, C = i => { const P = narrow ? 29 : 18.5; return [wide ? (i % 2 ? -1 : 1) * (i === 5 ? 5.7 : 6.6) : 0, y2 - (narrow ? 32 : 13.5) - (i - 1) * P - (narrow && i > 4 ? 6 : 0)]; }; M.C = [null, 1, 2, 3, 4, 5, 6].map(i => i && C(i)); const end = second.at(-1), ex = narrow ? .55 : 0, down = narrow ? [[15.2, y2 - 2.6, BACK], [15.2, C(1)[1] + 12, -1]] : [];
  // 1: round and round a walnut post
  { const [x, y] = M.C[1], rad = 3.1, turns = 5, h = 11.2, z = .1, pts = []; for (let i = 0; i <= turns * 16; i++) { const k = i / (turns * 16), t = k * turns * TAU + Math.PI; pts.push([x + Math.cos(t) * rad, y + 6.2 - h * k, z + Math.sin(t) * rad]); } M.post = { x, y, z, rad, h }; tr.rail([[end[0], end[1], end[2]], [end[0] - .2, end[1] - (narrow ? 1.2 : 2.4), BACK], ...down, [x - rad - (wide ? 3.4 : 1.5), y + 7.9, -.6], [x - rad - .3, y + 7.1, z - 1.4], ...pts], { r: 1.1, vmin: 3.4, drag: .05, vmax: 9 }); tr.nn = tr.nn; tr.mark('halfpost'); tr.marks.post = tr.t - 3.2; }
  // 2: a loop, and past the place where the bomb is stuck
  { const [x, y] = M.C[2], r = 3.3, l = [], p1 = tr.last, cy = y + 3; for (let i = 0; i <= 26; i++) { const t = -Math.PI / 2 + i / 26 * TAU; l.push([x + 1.2 * (wide ? -1 : 1) + (wide ? -1 : 1) * Math.cos(t) * r, cy + Math.sin(t) * r, -.95 + 1.5 * i / 26]); } const s = wide ? -1 : 1; tr.mark('loop0'); const o = tr.rail([p1, ...(wide ? [[p1[0] + 1.6, p1[1] - 1.1, 1]] : [[p1[0] - .3, p1[1] - .5, -1.3], [-6.9, p1[1] - 2.2, -1.4]]), [x - s * (6.4 + ex), y + 10.4, -.6], [x - s * (6.6 + ex), y + 7.6, -.9], [x - s * 5.2, cy - r + .5, -.95], [x - s * 2.4, cy - r, -.95], ...l, [x + s * 4.6, cy - r + .15, .55], [x + s * (6.3 + ex), cy - r - .7, 0], [x + s * (6.2 + ex * 1.4), y - 4.2, -.4]], { r: 1.4, vmin: 5, vmax: 15, drag: .004 }); M.loop = { x: x + 1.2 * s, y: cy, r, s }; tr.marks.studio = mix(o.t0, o.t1, .55); }
  // 3: over the tiles, there and back
  { const [x, y] = M.C[3], p = tr.last, s = wide ? 1 : -1; tr.rail([p, [p[0], p[1] - 1.6, -.6], [x - s * (5.9 + ex), y + 8.6, -.6], [x - s * (6.2 + ex), y + 6.7, -.6], [x + s * 5.4, y + 5.6, -.5], [x + s * 6.6, y + 4.7, -.6], [x + s * 5.4, y + 3.9, -.7], [x - s * 5.4, y + 3.1, -.6], [x - s * 6.6, y + 2.2, -.6], [x - s * 6.3, y - 2.6, -.8], [x - s * 5.2, y - 3.5, -.6], [x + s * 5.2, y - 4.5, -.5], [x + s * (6.4 + ex), y - 5.4, -.5]], { r: 1.2, vmin: 3.4, vmax: 10, drag: .05 }); tr.marks.words = tr.t - 3.4; M.tiles = { x, y: y - .5, s }; }
  // 4: the wheel. It has a cup for every marble
  { const [x, y] = M.C[4], rad = 4.7, cups = 18, p = tr.last, a0 = 2.05, a1 = -1.9, w = TAU / cups / GAP, s = -1, py = y + 1.2; const P = a => [x + Math.cos(a) * rad * -s, py + Math.sin(a) * rad, .25]; const e = P(a0); tr.rail([p, [p[0], p[1] - 2, -.5], [e[0] - 3.2, e[1] + 2.4, -.2], [e[0] - 1.2, e[1] + .55, .2], e], { r: 1.1, vmin: 4, vmax: rad * w, drag: .03 }); M.wheel = { x, y: py, rad, cups, w, a0, t0: tr.t }; tr.along(k => { const a = mix(a0, a1, k); return [P(a), [-Math.cos(a), -Math.sin(a), 0]]; }, (a0 - a1) / w); tr.v = rad * w * .8; tr.marks.job = tr.t - .8 * (a0 - a1) / w; tr.nn = [0, 1, 0]; }
  // 5: five bars, five posts
  { const [x, y] = M.C[5], p = tr.last, d = wide ? 1 : 1, w = narrow ? 13.4 : 14.6, bh = narrow ? 3.3 : 1.9, bars = M.bars = [], pitch = narrow ? 4.4 : 2.75; const top = y + (narrow ? 9.4 : 6.4); for (let i = 0; i < 5; i++) bars.push({ x: x + (i % 2 ? 1 : -1) * (narrow ? .35 : .8), y: top - i * pitch, w, h: bh, d: 1.9 }); const hit = i => [bars[i].x + (i % 2 ? 1 : -1) * w * .5 * (i % 2 ? .93 : .93), bars[i].y + bars[i].h / 2 + R, .2]; const h0 = hit(0); tr.rail([p, ...(wide ? [[p[0] - 1.5, p[1] - .6, 0], [mix(p[0], x, .4), p[1] - 1.7, .1]] : [[p[0] - 2, p[1] - .5, -.2], [-6.95, p[1] - 1.9, -.6]]), [h0[0] - .9, h0[1] + 3.4, .2], [h0[0] - .55, h0[1] + 2.2, .2]], { r: 1.2, vmin: 3.5, vmax: 9, drag: .03 }); tr.fly(h0, .3); M.hits = [tr.t]; for (let i = 0; i < 5; i++) { const b = bars[i], s = i % 2 ? -1 : 1, x0 = tr.last[0], x1 = b.x + s * (w / 2 + .75), top2 = b.y + b.h / 2 + R; const mid = mix(x0, x1, .22); tr.fly([mid, top2, .2], .32); tr.fly([mix(x0, x1, .4), top2, .2], .2); tr.along(k => [[mix(mix(x0, x1, .4), x1, k), top2, .2], [0, 1, 0]], Math.abs(x1 - x0) * .6 / 8.5); if (i < 4) { const h = hit(i + 1); tr.fly([h[0], h[1], .2], .36); M.hits.push(tr.t); } } tr.marks.writing = M.hits[2]; }
  // 6: round a brass funnel, down the hole, and off to the lift
  { const [x, y] = M.C[6], p = tr.last, R0 = 5.2, R1 = .62, fy = y + 2.6, prof = q => -1.55 * (1 / (q / R0 + .12) - 1 / 1.12); M.funnel = { x, y: fy, z: .6, R0, R1, prof }; const s = p[0] < x ? -1 : 1, th0 = s < 0 ? Math.PI : 0; tr.v = 4; const e = [x + Math.cos(th0) * R0, fy + prof(R0) + R * .9, .6]; tr.fly([p[0], p[1] - 1.3, .2], .3); tr.rail([tr.last, [p[0] + .1 * s, p[1] - 2.4, .1], [x + s * (R0 + 1.2), fy + 3.2, -1.2], [x + s * (R0 + .5), fy + 1.6, -1.3], [e[0], e[1] + .12, e[2]]], { r: 1.3, vmin: 4, vmax: 8, drag: .04 });
    const time = 8.4, om = []; let th = th0; const q = k => R0 * Math.pow(1 - k * .985, .62) * (1 - k * .02) + R1 * k * .6; let kk = 0; const n = Math.round(time / STEP); for (let i = 1; i <= n; i++) { const k = i / n, rr = Math.max(R1 * .7, q(k)), v = mix(7.5, 9.5, k) * (rr < 1.6 ? .82 : 1); th += -s * v / rr * STEP; const slope = 1.55 * .19 / Math.pow(rr / R0 + .12, 2) * .2; tr.push([x + Math.cos(th) * rr, fy + prof(rr) + R * .8, .6 + Math.sin(th) * rr], norm([-Math.cos(th) * slope * 2, 1, -Math.sin(th) * slope * 2])); }
    tr.marks.end = tr.t - time * .62; const b = tr.last, low = fy + prof(R1) - 2.4; tr.v = 6; M.low = low; tr.nn = [0, 1, 0]; tr.along(k => [[mix(b[0], x, k), mix(b[1], low + 1.2, k * k), mix(b[2], .6, k)], [0, 0, 1]], .35); tr.v = 7; tr.rail([[x, low + 1.2, .6], [x, low, .5], [x - 1.4, low - .5, .2], [liftX + 2.2, low - 1.5, -.7], [liftX + .1, low - 1.7, -.9]], { r: 1, vmin: 5, vmax: 9, drag: .03 }); }
  // and back up
  { const p = tr.last, h = top - p[1], v0 = 12.5; let time = h / v0; const cur = tr.t + time, n = Math.ceil(cur / GAP); time += n * GAP - cur; M.lift = { x: liftX, z: -.9, y0: p[1], y1: top, v: h / time, t0: tr.t, time }; tr.marks.lift = tr.t; tr.along(k => [[liftX, p[1] + h * k, -.9], [0, 0, 1]], time); }
  tr.freeze(); M.count = Math.round(tr.T / GAP); M.track = tr; return M;
}

// a short loop for the pages behind the front one: a word, or two slopes
export function mini(word) {
  const H = 8, xs = 7.7, gap = 2.15, tr = new Track(), W = word ? [...word].reduce((a, c) => a + LETTER[c][0] * xs + gap, -gap) : 30, left = -W / 2, M = { H, W, left, liftX: -40, narrow: false, letters: [], track: tr, bottom: 0, C: [] }, pts = []; let x = left; if (word) for (const c of word) { const [wd, p] = LETTER[c]; for (const q of p) pts.push([x + q[0] * xs, q[1] * H, q[2] * -BACK]); x += wd * xs + gap; }
  const y1 = word ? H + 2.4 : 8.6; tr.v = 6; tr.mark('name'); if (word) tr.rail([[-40, y1 + 2.6, -.9], [left - 3, y1 - .5, -.9], [left - .2, H + .6, -.5], ...pts, [left + W + 2.4, pts.at(-1)[1] > 4 ? H - 1.4 : -.6, -1.4], [42, pts.at(-1)[1] > 4 ? 4 : -2.4, -1.4], [44, -5, -1.4]], { r: .62, face: true, vmin: 4.2, drag: .004, style: 1 }); else tr.rail([[-40, 9.8, -.6], [27, 5.6, -.4], [31, 4.6, -.8], [27, 3.5, -1.2], [-26, .6, -.6], [-30, -.6, -.8], [-26, -1.8, -1.2], [42, -5.6, -.8]], { r: 1.6, vmin: 4, vmax: 11, drag: .03 });
  tr.mark('named'); const e = tr.last, y0 = tr.wires[0].q[0][1]; let time = 6; time += Math.ceil((tr.t + time) / GAP) * GAP - tr.t - time; tr.marks.lift = tr.t; tr.along(k => [[mix(60, -60, k), -30 + 0 * e[1], -1], [0, 0, 1]], time); M.top = y0 + 4; M.low = -10; tr.freeze(); M.count = Math.round(tr.T / GAP); return M;
}
