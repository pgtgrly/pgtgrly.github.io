// The animals, as distance functions: how far any point is from the skin. The same functions carve the mesh,
// shade the folds, comb the hair, and tell the page where you are touching.
import { clamp, mix, smooth, noise } from './kit/shape.js';
import { smin, smax, len, egg, bone, lin, lay } from './sdf.js';
import { leopard, HEAD, CAT } from './leopard.js';
import { zebra, ZEYE } from './zebra.js';

const { sqrt, abs, min, max, sin, cos, atan2, PI } = Math;
export { HEAD, CAT, ZEYE };

/* ---------- the studio's bomb, if it were a pufferfish ---------- */
const puffer = {
  lo: [-1.9, -1.8, -2.3], hi: [1.9, 1.8, 1.9], cell: .034, wave: .33, ao: .4, hairs: 0, grows: 3,
  f(x, y, z) { const X = abs(x); let d = egg(X, y, z, 1.3, 1.24, 1.3); d = smin(d, bone(X, y, z, 0, .05, -.9, 0, .1, -1.75, .55, .16), .4); // body and tail root
    d = smin(d, egg(X - .55, y + .16, z - .86, .42, .36, .4), .2); d = smin(d, egg(X, y + .12, z - 1.2, .27, .2, .24), .14); // cheeks and mouth
    { const m = sqrt(X * X + ((y + .1) * 1.35) ** 2), t = sqrt((m - .145) ** 2 + (z - 1.44) ** 2) - .062; d = smin(d, t, .05); d = smax(d, -egg(X, y + .1, z - 1.5, .12, .07, .2), .03); }
    d = smin(d, egg(X - .56, y - .42, z - .92, .33, .33, .28), .1); d = smax(d, -(len(X - .6, y - .44, z - 1.02) - .275), .04); return d; },
  paint(x, y, z, nx, ny, nz, o) { const X = abs(x), c = o.c, K = lin('#111215'); c[0] = K[0]; c[1] = K[1]; c[2] = K[2]; const m = sqrt(X * X + ((y + .1) * 1.35) ** 2), lips = smooth(.24, .19, m) * smooth(1.2, 1.36, z); lay(c, lin('#3b3e47'), lips); o.rough = mix(.5, .32, lips); const e = len(X - .6, y - .44, z - 1.02); o.mask = (1 - lips) * smooth(.3, .42, e); o.scale = 1; o.w[0] = smooth(-1.1, -1.7, z); o.w[1] = smooth(.55, .3, e); o.w[2] = smooth(.7, .3, len(X, y + .1, z - 1.4)); o.w[3] = 1; const g = o.comb; g[0] = 0; g[1] = 0; g[2] = -1; o.hair = 0; },
  grain: () => 0,
};

/* ---------- boxfish: five in one go, side by side, a letter on each ---------- */
export const GAP = 3;
const box = {
  lo: [-7.4, -1.15, -.95], hi: [7.4, 1.15, .95], cell: .034, wave: .3, ao: .3, hairs: 0, grows: 2.6, keep: (x, y, z) => z > -.75,
  words: [0, 1, 2, 3, 4].map(i => ({ at: [(i - 2) * GAP + .14, -.02], z: .2, height: .74, weight: .25, sx: 1, gap: .2, halo: .3, lines: ['CATER'[i]] })),
  f(x, y, z) { const i = clamp(Math.round(x / GAP), -2, 2); x -= i * GAP; const tz = 1 - .1 * smooth(0, 1, x), q0 = abs(x - .04) - .52, q1 = abs(y) / tz - .42, q2 = abs(z) / tz - .36, r = .3; let d = len(max(q0, 0), max(q1, 0), max(q2, 0)) + min(max(q0, q1, q2), 0) - r; d *= .95;
    d = smin(d, bone(x, y, z, -.72, -.12, 0, -.98, -.14, 0, .3, .12), .2); { const m = sqrt((y + .14) ** 2 + z * z), t = sqrt((m - .085) ** 2 + (x + 1.08) ** 2) - .045; d = smin(d, t, .05); } // snout and lips
    d = smin(d, bone(x, y, z, .75, .02, 0, 1.12, .03, 0, .2, .1), .16); d = smin(d, egg(x + .5, y - .3, abs(z) - .56, .2, .2, .16), .08); d = smax(d, -(len(x + .52, y - .3, abs(z) - .66) - .165), .03); return d; },
  paint(x, y, z, nx, ny, nz, o) { const i = clamp(Math.round(x / GAP), -2, 2), c = o.c; x -= i * GAP; const K = lin(i === 0 || i === -2 || i === 2 ? '#ffbe1a' : '#fff8ea'); c[0] = K[0]; c[1] = K[1]; c[2] = K[2]; lay(c, lin('#ff9a1a'), smooth(-.3, -.8, y) * (i & 1 ? .25 : .6)); const m = len(x + 1.08, y + .14, z); lay(c, lin('#ff7f50'), smooth(.2, .12, m)); const e = len(x + .52, y - .3, abs(z) - .62); o.mask = smooth(.22, .3, e) * smooth(.2, .32, m); o.rough = .34; o.scale = 1; o.hair = 0; o.w[0] = (i + 2) / 4; o.w[1] = smooth(.7, 1.1, x); o.w[2] = smooth(-.8, -1.1, x); o.w[3] = 1; const g = o.comb; g[0] = 1; g[1] = g[2] = 0; },
  grain: () => 0,
};

/* ---------- chameleon, facing left, on a branch ---------- */
export const CHAM = { eye: [-1.93, .47, .3], r: .235 };
const BR = (x) => [-1.5 + .1 * sin(x * .9 + .6) + .03 * x, -.05 + .1 * sin(x * .7)]; // where the branch is
const spiral = (x, y, z) => { const X = x - 2.72, Y = y + .98, rho = sqrt(X * X + Y * Y), th = atan2(Y, X); let m = 1e9, at = 0; for (let k = 0; k < 4; k++) { const a = 2.15 - th + k * 2 * PI, t = a < 0 ? a + 2 * PI : a; if (t > 15) continue; const r = .98 - .062 * t, w = max(.045, .2 - .0115 * t), d = sqrt((rho - r) ** 2 + z * z) - w; if (d < m) { m = d; at = t; } } const ex = X - (.98 - .93) * cos(2.15 - 15), ey = Y - .05 * sin(2.15 - 15); return [max(m, 0) === 0 ? m : m * .95, at]; };
const cham = {
  lo: [-4.2, -2.15, -.95], hi: [6.2, 1.75, .95], cell: .033, wave: .36, ao: .35, hairs: 0, grows: 3.4, keep: (x, y, z) => z > -.72,
  f(x, y, z) {
    const X = -x, Z = abs(z), side = z < 0 ? .42 : 0; let d = egg(X + .02, y + .03 + .03 * X * X, z, 1.5, .84, .42); d = smin(d, egg(X + .12, y + .42, z, 1.05, .56, .46), .3); // ribs, and a belly that hangs between the legs
    d = smin(d, egg(X - .98, y + .12, Z - .2, .4, .5, .26), .16); d = smin(d, egg(X + 1.02, y + .12, Z - .16, .42, .42, .26), .16); d += .011 * sin(X * 19 + y * 3) * smooth(1.0, .5, abs(X + .05)) * smooth(-.75, -.2, y) * smooth(.6, .2, y); // shoulder and hip
    d = smin(d, egg(X - .1, y - .42, z, 1.15, .42, .2), .3); d = smin(d, bone(X, y, z, 1.0, .1, 0, 1.65, .25, 0, .4, .36), .25);
    d = smin(d, egg(X - 1.8, y - .3, z, .56, .4, .34), .16); d = smin(d, bone(X, y, z * 1.05, 1.95, .28, 0, 2.52, .14, 0, .3, .15), .14); d = smin(d, bone(X, y, z, 1.5, -.02, 0, 2.44, .0, 0, .26, .12), .1); d = smin(d, egg(X - 1.72, y + .12, z, .48, .3, .2), .16); // head, snout, jaw, and the loose skin of the throat
    d = smin(d, bone(X, y, z * 1.7, 1.74, .55, 0, 1.12, 1.16, 0, .35, .06), .14); d = smin(d, bone(X, y, Z, 2.45, .3, .1, 1.7, .72, .24, .06, .07), .07); // the helmet and its ridge
    if (X > .5) { d = smax(d, -bone(X, y, Z, 2.72, .07, .0, 2.3, .055, .24, .012, .012), .03); d = smax(d, -bone(X, y, Z, 2.3, .055, .24, 1.62, .13, .36, .012, .01), .03); d = smax(d, -(len(X + CHAM.eye[0], y - CHAM.eye[1], Z - CHAM.eye[2]) - CHAM.r * .93), .05); }
    { const t = X * 9.5, k = abs(t - Math.round(t)) * 2, top = -1.55 < X && X < 1.3 ? 1 : 0; if (top && y > .3) { const ridge = y - (.02 + .93 * sqrt(max(0, 1 - ((X + .02) / 1.62) ** 2))); const e = smooth(1.42, .8, abs(X + .1)); d = smin(d, max(ridge + (.06 * k - .07) * e + (1 - e) * .05, Z - .045 * (1.1 - k * .8), abs(X + .1) - 1.4), .05); } } // small spines
    const leg = (hx, hy, kx, ky, kz, fx) => { const [by, bz] = BR(-fx); let l = bone(X, y, Z, hx, hy, .2, kx, ky, kz, .3, .165); l = smin(l, bone(X, y, Z, kx, ky, kz, fx, by + .22, .2, .165, .11), .07); l = smin(l, bone(X, y, Z, fx - .06, by + .2, .17, fx - .19, by - .1, .2, .115, .08), .05); return smin(l, bone(X, y, Z, fx + .06, by + .2, .17, fx + .19, by - .08, .21, .115, .08), .05); };
    d = smin(d, leg(.95 - side, -.3, 1.42 - side, -.84, .56, 1.0 - side), .14); d = smin(d, leg(-1.0 - side, -.3, -.62 - side, -.9, .6, -1.02 - side), .14);
    if (x > 1.1) d = smin(d, bone(X, y, z, -1.25, .0, 0, -2.16, -.16, 0, .3, .19), .12); if (x > 1.5) { const [s, t] = spiral(x, y, z); d = smin(d, s, .06); }
    const [by, bz] = BR(x), b = sqrt((y - by) ** 2 + (z - bz) ** 2) - .17 * smooth(-3.95, -2.6, x) - .02 * noise(x * 3, y * 6, z * 6); return min(d, b * .85);
  },
  paint(x, y, z, nx, ny, nz, o) {
    const X = -x, [by, bz] = BR(x), b = sqrt((y - by) ** 2 + (z - bz) ** 2) - .17 * smooth(-3.95, -2.6, x), bark = smooth(.045, .025, b), c = o.c; c[0] = c[1] = c[2] = .5; const e = len(X + CHAM.eye[0], y - CHAM.eye[1], abs(z) - CHAM.eye[2]); if (bark > .5) { const K = lin('#6b4630'); c[0] = K[0]; c[1] = K[1]; c[2] = K[2]; lay(c, lin('#2e1c12'), .5 + .5 * noise(x * 2.2, y * 14, z * 14)); }
    const lip = min(bone(X, y, abs(z), 2.72, .07, 0, 2.3, .055, .24, .012, .012), bone(X, y, abs(z), 2.3, .055, .24, 1.62, .13, .36, .012, .01)); o.mask = (1 - bark) * smooth(.24, .34, e) * smooth(.01, .06, lip); if (bark < .5) { const k = 1 - .75 * smooth(.035, .0, lip); c[0] *= k; c[1] *= k; c[2] *= k; }
    o.w[3] = bark; o.w[0] = smooth(1.15, 1.75, X) * (1 - bark); o.w[1] = (1 - bark) * max(smooth(.25, -.5, y) * smooth(1.0, .35, abs(X + .1)) * smooth(-1.3, -1.0, y + abs(z) * .2), smooth(.05, -.12, y) * smooth(.5, .2, abs(X - 1.75))); o.w[2] = bark ? 0 : clamp((x + 2.7) / 6.6); o.rough = mix(.5, .85, bark); o.scale = mix(1, .5, o.w[0]) * mix(1, .45, smooth(1.9, 2.3, x)); o.hair = 0; const g = o.comb; g[0] = 1; g[1] = g[2] = 0;
  },
  phase: (x, y, z) => (x + .35 * y * sin(x)) * 2 * PI / .42,
  grain: () => 0,
};

/* ---------- a python. Its skin is worked out on a straight tube; the page lays the tube along a winding line ---------- */
const along = A => d => { for (let i = 1; i < A.length; i++) if (d < A[i][0]) return mix(A[i - 1][1], A[i][1], smooth(A[i - 1][0], A[i][0], d)); return A[A.length - 1][1]; }, wide = along([[0, .02], [.03, .14], [.12, .215], [.36, .31], [.72, .5], [1.0, .56], [1.32, .42], [1.65, .33]]), high = along([[0, .02], [.03, .1], [.12, .16], [.36, .23], [.72, .33], [1.0, .34], [1.32, .3], [1.65, .3]]), bell = (x, w) => Math.exp(-((x / w) ** 2));
export const PY = { L: 31, n: 740, m: 72, w: d => d < 1.65 ? wide(d) : mix(.33, .5, smooth(1.65, 6, d)) * smooth(31.2, 20, d) + .012, h: d => d < 1.65 ? high(d) : mix(.3, .43, smooth(1.65, 6, d)) * smooth(31.2, 20, d) + .012,
  bump: (s, t) => { if (s > 1.6) return 1; const a = Math.abs(Math.atan2(cos(t), sin(t))); return 1 + .2 * bell(s - .56, .16) * bell(a - .72, .26) - .12 * bell(s - .36, .16) * bell(a - .95, .25) - .07 * bell(s - .8, .4) * bell(a, .3) + .07 * bell(s - 1.02, .22) * bell(a - 1.0, .4) + .05 * bell(s - .1, .07) * bell(a - .5, .3); } }; // a brow, a dip before the eye, a groove down the crown, the jaw muscles
const python = {
  wave: .62, ao: .3, hairs: 0, grows: 3.6, cell: .045, tube: PY,
  paint(x, y, z, nx, ny, nz, o) { const c = o.c, K = lin('#fff3cf'); c[0] = K[0]; c[1] = K[1]; c[2] = K[2]; const belly = smooth(-.2, -.8, nz); lay(c, lin('#ffffff'), belly); o.mask = (1 - belly * .8) * smooth(.12, .5, x) * smooth(.15, .24, len(x - .5, abs(y) - .3, z - .2)); o.rough = .34; o.scale = x < 1.4 ? .5 : 1; o.hair = 0; o.w[0] = smooth(1.5, .9, x); o.w[1] = o.w[2] = 0; o.w[3] = 1; const g = o.comb; g[0] = -1; g[1] = g[2] = 0; },
  phase: x => x * 2 * PI / .7, grain: () => 0,
};
export const FORMS = { leopard, zebra, puffer, box, cham, python };
