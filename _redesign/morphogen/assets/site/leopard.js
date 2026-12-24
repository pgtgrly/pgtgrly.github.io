// The leopard, lying along the edge of a wall. Built from the inside out: spine, ribs, hips, shoulder blades, then the
// muscles over them. It lies on its elbows and one hip; whatever hangs over the edge hangs from a joint.
import { clamp, mix, smooth, noise } from './kit/shape.js';
import { smin, smax, len, egg, bone, lin, lay, chain, curve, inside, frame, eyeOf } from './sdf.js';

const { abs, min, max, sqrt, sin, cos } = Math;
export const HEAD = { x: 3.3, y: 1.02, z: .5, k: 1.16 }; // where the head sits, and how much bigger than one it is
export const CAT = { at: [.375, .2, .60], r: .2, lid: 1.07, yaw: .3, tilt: .2, open: [.9, .3, .46] };
const eye = eyeOf(CAT);

/* ---------- the head, looking along +z, about 1.9 wide ---------- */
function head(x, y, z) {
  const X = abs(x); let d = egg(X, y - .22, z + .34, .76, .64, .84); // the skull, long and low
  d = smin(d, egg(X - .2, y - .4, z - .16, .44, .3, .5), .3); // forehead, nearly flat
  d = smin(d, egg(X - .55, y + .06, z + .02, .36, .34, .5), .28); // cheekbones
  d = smin(d, egg(X - .5, y + .42, z + .3, .43, .44, .5), .34); // the heavy jaw muscle behind them
  d = smin(d, bone(X, y, z, 0, .36, .46, 0, .02, 1.12, .3, .2), .2); // a long straight nose
  d = smin(d, egg(X - .13, y - .02, z - 1.0, .16, .14, .34), .12);
  d = smin(d, egg(X, y + .28, z - .8, .43, .3, .5), .2); // muzzle
  d = smin(d, egg(X - .2, y + .27, z - 1.06, .25, .215, .28), .09); // whisker pads
  d = smin(d, egg(X, y + .55, z - .86, .23, .15, .3), .1); // chin
  d = smin(d, egg(X, y + .055, z - 1.3, .185, .1, .12), .055); // nose leather
  { const e = eye(X, y, z), r = CAT.r * CAT.lid; if (e[0] < r * 3) { d = smax(d, -(e[0] - r * 1.18), .16); d = smin(d, e[0] - r, .045); } } // a socket, and the lid stretched over the ball in it
  d = smin(d, bone(X, y, z, .2, .43, .8, .62, .4, .46, .09, .1), .17); // the ridge over the eye: this is where the opinion is
  if (y < .2 && z > .4) {
    d = smax(d, -egg(X - .1, y + .1, z - 1.41, .05, .032, .07), .03); d = smax(d, -bone(X, y, z, .14, -.075, 1.38, .19, -.02, 1.25, .012, .018), .03); // nostrils
    d = smax(d, -bone(X, y, z, 0, -.15, 1.42, 0, -.36, 1.36, .008, .014), .04);
    d = smax(d, -min(bone(X, y, z, 0, -.37, 1.35, .2, -.47, 1.22, .012, .016), bone(X, y, z, .2, -.47, 1.22, .5, -.35, .74, .016, .008)), .05); } // a mouth that goes up at the ends, only just
  { const ex = X - .66, ey = y - .72, ez = z + .42, c = cos(.5), s = sin(.5), a = ex * c - ez * s, b = ex * s + ez * c, t = cos(.72), w = sin(.72), p = a * t - ey * w, q = a * w + ey * t; let ear = egg(p, q, b, .27, .31, .15); ear = smax(ear, -egg(p, q - .05, b - .13, .2, .25, .15), .045); d = smin(d, ear, .17); }
  return d;
}
/* a paw: forward, up, and to the side of the wrist */
function paw(p, spread = 1, k = 1) { const f = p[0] / k, u = p[1] / k, s = p[2] / k; let d = egg(f - .18, u, s, .5, .24, .36); for (let i = 0; i < 4; i++) { const a = i - 1.5, o = abs(a) > 1 ? 1 : 0; d = smin(d, egg(f - .62 + o * .12, u + .015, s - a * .185 * spread, .2, .165, .115), .045); } return d * k; }

const LEDGE = -3, // it lies on this
  FL = [[2.5, -1.55, -.25, .6], [2.2, -2.66, .66, .47], [2.42, -3.4, .98, .43], [2.66, -4.4, 1.16, .31]], FP = frame([.12, -1, .1], [0, .1, 1]), // near front leg: shoulder, elbow on the edge, wrist
  RL = [[3.0, -2.2, -.75, .56], [3.7, -2.6, .1, .42], [4.25, -2.68, .6, .31]], RP = frame([.85, -.06, .62], [0, 1, 0]), // far front leg lies on the wall
  HP = frame([1, -.02, .3], [0, 1, 0]), TAIL = curve([[-5.1, -1.35, -1.25, .42], [-5.75, -1.95, -.85, .33], [-6.12, -2.72, -.2, .29], [-6.2, -3.6, .18, .275], [-6.12, -4.6, .25, .265], [-6.1, -5.5, .25, .26], [-6.42, -6.12, .3, .25], [-6.98, -6.2, .35, .21]], 4);

function bodyOf(x, y, z) {
  let b = egg(x - .55, y + 1.55, z + 1.2, 2.45, 1.4, 1.2); // ribs
  b = smin(b, egg(x + 1.9, y + 1.68, z + 1.2, 2.3, 1.2, 1.06), .7); // belly, resting
  b = smin(b, chain(x, y, z, [[1.5, -.5, -1.25, .52], [-.9, -.78, -1.25, .5], [-2.7, -.62, -1.25, .56], [-4.0, -.5, -1.25, .62]]), .5); // spine
  b = smin(b, egg(x + 4.25, y + 1.35, z + 1.15, 1.25, 1.35, 1.12), .5); // hips
  b = smin(b, bone(x, y, z, -4.15, -1.5, -.66, -2.7, -2.3, -.05, 1.16, .56), .42); // thigh, down to the knee
  b = smin(b, egg(x - 2.65, y + 1.5, z + .9, 1.1, 1.35, 1.05), .5); // chest
  b = smin(b, bone(x, y, z, 1.7, -.75, -1.15, 3.0, .5, -.3, 1.05, .84), .55); // neck
  b = smin(b, bone(x, y, z, .72, .0, -1.05, 1.5, -.1, -.72, .3, .46), .42); b = smin(b, bone(x, y, z, 1.3, -.3, -.66, 2.45, -1.55, -.3, .5, .62), .24); // shoulder blade: its top edge stands above the spine
  b = smin(b, egg(x - 1.6, y + 1.95, z + .3, .78, .72, .52), .3); // the back of the upper arm
  b = smax(b, -(y - LEDGE), .28);
  if (x > 1 && y < -.6) { b = smin(b, chain(x, y, z, FL), .22); b = smin(b, paw(inside(x, y, z, [2.7, -4.46, 1.18], FP), 1.06, 1.22), .16); if (x > 2.2) { b = smin(b, chain(x, y, z, RL), .24); b = smin(b, paw(inside(x, y, z, [4.3, -2.7, .64], RP), 1, 1.12), .16); } }
  if (x < -1.2 && y < -1.8) { b = smin(b, chain(x, y, z, [[-3.4, -2.35, .1, .42], [-5.0, -2.5, -.02, .33], [-5.18, -2.66, .1, .3], [-4.5, -2.76, .3, .27], [-3.3, -2.78, .56, .28]]), .2); b = smin(b, paw(inside(x, y, z, [-3.2, -2.78, .6], HP), 1, 1.12), .14); } // hind foot, flat
  if (x < -4.3) b = smin(b, chain(x, y, z, TAIL), .3);
  return b;
}
const near = (x, y, z) => { const a = (x - HEAD.x) / HEAD.k, b = (y - HEAD.y) / HEAD.k, c = (z - HEAD.z) / HEAD.k; return [a, b, c, len(a, b, c)]; };

const GOLD = lin('#d6913c'), TAWNY = lin('#b0641d'), CREAM = lin('#f6ecd9'), BLACK = lin('#0d0a09'), NOSE = lin('#8e4a42'), NOSE2 = lin('#3a1e1c'), INNER = lin('#ecd2b0');
export const leopard = {
  lo: [-7.6, -6.9, -2.3], hi: [5.8, 2.9, 3.0], cell: .038, wave: .5, fine: { at: [3.3, 1.0, 1.5], r: 1.2 }, ao: .6, hairs: 170000, grows: 3.4, keep: (x, y, z) => z > -1.5 + .12 * abs(y + 1.5),
  word: { at: [-1.28, -1.48], z: -1.2, height: 1.36, weight: .172, sx: .52, gap: .19, halo: .17, lines: ['PRANAV GARG'], small: { at: [-.12, -1.5], height: 1.0, sx: .75, gap: .19, lead: 1.3, weight: .18, clear: .85, lines: ['PRANAV', 'GARG'] } },
  f(x, y, z) { const [a, b, c, far] = near(x, y, z), d = far < 2.4 ? head(a, b, c) * HEAD.k : (far - 1.4) * HEAD.k; return smin(d, bodyOf(x, y, z), .4); },
  paint(x, y, z, nx, ny, nz, o) {
    const [hx, hy, hz, far] = near(x, y, z), c = o.c, X = abs(hx), H = smooth(-1.05, -.45, hy + (hz + .5) * .5) * smooth(2.4, 1.5, far), B = 1 - H, n = noise(x * 4, y * 4, z * 4) * .07, g = o.comb;
    c[0] = GOLD[0]; c[1] = GOLD[1]; c[2] = GOLD[2]; lay(c, TAWNY, B * smooth(-.9, .3, y) * .6 + H * smooth(.0, .9, hy) * smooth(.7, .1, X) * .6);
    const tail = smooth(-4.9, -5.5, x) * smooth(-1.5, -2.1, y), arm = smooth(1.5, 1.9, x) * smooth(-2.0, -2.5, y), foot = smooth(-1.7, -2.1, x) * smooth(-2.42, -2.58, y) * (1 - tail) * smooth(-.35, 0, z);
    lay(c, CREAM, B * smooth(-2.15 + n * 3, -2.95, y) * smooth(-5.6, -4.8, x) * .95 * (1 - arm) * (1 - foot * .55)); // belly
    lay(c, CREAM, B * smooth(.9, .35, abs(x - 3.4)) * smooth(-.4, .3, z) * smooth(.5, -.3, y) * smooth(-2.3, -1.6, y) * .95); // bib
    lay(c, CREAM, arm * smooth(-4.4, -5.3, y) * .7 + arm * smooth(3.9, 4.9, x) * .6 + foot * smooth(-3.6, -2.4, x) * .6); lay(c, CREAM, tail * smooth(-5.4, -5.9, y) * .75);
    o.scale = 1; o.mask = 1; o.hair = .13; o.rough = .7; g[0] = -1; g[1] = -.3; g[2] = .1;
    if (tail > .5) { g[0] = -.2 - .8 * smooth(-5.7, -6.1, y); g[1] = -1; o.hair = .15; } if (arm > .5 && z > .1) { g[0] = x > 3.2 ? 1 : .15; g[1] = x > 3.2 ? -.1 : -1; g[2] = .4; o.hair = .085; } if (foot > .5) { g[0] = .9; g[1] = -.05; g[2] = .35; o.hair = .085; }
    if (x > 2.6 && z > -.4 && y > -2.2) { g[0] = (x - 3.2) * .4; g[1] = -1; g[2] = 0; o.hair = .17; } if (y < -2.6 && !arm && !foot && !tail) o.hair = .19;
    o.scale *= mix(1, .5, max(arm, foot)) * mix(1, .32, smooth(2.5, 3, x) * smooth(-.6, .1, z) * smooth(-2.5, -2.1, y)) * mix(1, .62, tail);
    o.w[0] = H; o.w[1] = smooth(-2.55, -3.1, y) * smooth(1.6, 1.8, x) * smooth(3.6, 3.4, x); o.w[2] = 0; o.w[3] = B * smooth(-2.75, -1.7, y) * smooth(-5.4, -3.6, x) * smooth(3.3, 2.2, x);
    if (H > .001) {
      const Y = hy, Z = hz, e = eye(X, Y, Z), R = CAT.r, D = e[0] / R, h1 = max(0, 1 - (e[1] / (CAT.open[0] + .16)) ** 2);
      lay(c, CREAM, smooth(-.12 + n, -.36, Y) * smooth(.45, .95, Z) * H); lay(c, CREAM, smooth(-.5, -.75, Y) * smooth(-.2, .5, Z) * H * .9); lay(c, CREAM, smooth(.2, .05, abs(X - .78)) * smooth(-.6, -.2, Y) * smooth(.15, -.1, Y) * .6 * H);
      lay(c, CREAM, smooth(.17, .03, len((X - .36) * .5, Y - .47, (Z - .75) * .5)) * .5); lay(c, CREAM, smooth(.12, .05, len((X - .38) * .5, Y + .06, (Z - .85) * .4)) * .85); // pale above the eye and under it
      if (D < 1.9 && e[3] > -.2) { const s = e[2], al = s > 0 ? s - (CAT.open[1] + .1) * h1 : -s - (CAT.open[2] + .42) * h1; lay(c, BLACK, smooth(.13, .0, al) * smooth(1.6, 1.3, D)); } lay(c, BLACK, smooth(.055, .02, bone(X, Y, Z, .24, .1, .86, .2, -.14, 1.1, .012, .008)) * .9); // kohl, and the line down to the nose
      const pad = smooth(.02, -.012, egg(X, Y + .05, Z - 1.31, .18, .1, .14)); lay(c, NOSE, pad); if (Z > 1.26) lay(c, NOSE2, smooth(.06, .025, len(X - .1, Y + .1, Z - 1.4)));
      const lip = min(bone(X, Y, Z, 0, -.37, 1.35, .2, -.47, 1.22, .016, .02), bone(X, Y, Z, .2, -.47, 1.22, .5, -.35, .74, .024, .014), bone(X, Y, Z, 0, -.15, 1.42, 0, -.36, 1.36, .008, .01)); lay(c, BLACK, smooth(.035, .005, lip) * .95);
      let w = 0; if (Z > .8 && Y < -.1 && Y > -.44) for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { const px = .13 + k * .07 + (r & 1) * .03, py = -.17 - r * .058 - k * k * .003 + (k & 1) * .012; w = max(w, smooth(.022, .01, sqrt(((X - px) * .75) ** 2 + (Y - py) ** 2))); } lay(c, BLACK, w * .9);
      const ear = smooth(.6, .76, Y) * smooth(.4, .54, X) * smooth(.2, -.1, Z); if (ear > 0) lay(c, nz > .25 ? INNER : BLACK, ear * (nz > .25 ? .85 : .95));
      const face = smooth(.45, .95, Z) * smooth(.45, .2, Y) * smooth(.78, .5, X); o.mask = 1 - H * max(face, pad, smooth(1.9, 1.4, D), ear * .95); o.scale = mix(o.scale, mix(.24, .15, smooth(.2, .9, Z)), H);
      const bald = max(pad, D < 1.09 && e[3] > 0 ? 1 : 0, smooth(.03, .0, lip) * .5), short = mix(.13, .042, smooth(-.1, .7, Z)); let h = short + .16 * smooth(.5, .95, X) * smooth(.3, -.35, Y) * smooth(.55, 0, Z); if (Y > .4) h = min(h, .065); if (D < 1.6) h = min(h, .03); if (ear > .2) h = nz > .25 ? .12 : .05; o.hair = mix(o.hair, bald > .5 ? 0 : h, smooth(.2, .8, H)); o.rough = mix(.7, .42, pad);
      if (H > .5) { g[0] = hx * (Z > .4 ? .9 : .6); g[1] = Y > .15 && Z > -.1 ? 1.1 : Z > .5 ? -.12 : -1; g[2] = Z > .3 ? -1 : -.4; if (ear > .2) { g[0] = -Math.sign(hx) * .5; g[1] = 1; g[2] = 0; } }
      o.w[2] = smooth(.58, .9, Y) * smooth(.38, .6, X) * smooth(.3, 0, Z) * H;
    }
  },
  grain: (x, y, z, dx, dy, dz) => dy * dy * 1.6 - .5,
};
