// The animals, as distance functions: how far any point is from the skin. The same functions carve the mesh,
// shade the folds, comb the hair, and tell the page where you are touching.
import { clamp, mix, smooth, noise } from './kit/shape.js';

const { sqrt, abs, min, max, sin, cos, atan2, PI } = Math;
export const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; }, smax = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * .25; };
const len = (x, y, z) => sqrt(x * x + y * y + z * z);
const egg = (x, y, z, a, b, c) => { const X = x / a, Y = y / b, Z = z / c, k0 = sqrt(X * X + Y * Y + Z * Z), p = X / a, q = Y / b, r = Z / c, k1 = sqrt(p * p + q * q + r * r); return k1 < 1e-7 ? -min(a, b, c) : k0 * (k0 - 1) / k1; };
const bone = (x, y, z, ax, ay, az, bx, by, bz, ra, rb) => { const dx = bx - ax, dy = by - ay, dz = bz - az, X = x - ax, Y = y - ay, Z = z - az, t = clamp((X * dx + Y * dy + Z * dz) / (dx * dx + dy * dy + dz * dz)); return len(X - dx * t, Y - dy * t, Z - dz * t) - ra - (rb - ra) * t; };
const lin = (c) => { const n = parseInt(c.slice(1), 16), f = v => { v /= 255; return v < .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return [f(n >> 16), f(n >> 8 & 255), f(n & 255)]; };
const lay = (c, d, k) => { k = clamp(k); c[0] += (d[0] - c[0]) * k; c[1] += (d[1] - c[1]) * k; c[2] += (d[2] - c[2]) * k; };

/* An eye: the ball sits at `at`, looks along +z after turning by yaw; lids are a thin shell round it with an almond cut out. */
export const EYES = {
  leopard: { at: [.40, .16, .80], r: .17, yaw: .36, tilt: .34, open: [.9, .42, .5], seat: 1.18 },
};
function lids(x, y, z, E) { // x already mirrored to one side
  const X = x - E.at[0], Y = y - E.at[1], Z = z - E.at[2], c = cos(E.yaw), s = sin(E.yaw), a = X * c - Z * s, b = X * s + Z * c, ct = cos(E.tilt), sn = sin(E.tilt), p = a * ct + Y * sn, q = -a * sn + Y * ct, l = len(p, q, b) || 1e-6; return { l, p: p / l, q: q / l, f: b / l };
}
const almond = (q, E, up = 1, down = 1) => { const w = 1 - (q.p / E.open[0]) ** 2; return q.q > 0 ? q.q - E.open[1] * up * w : -q.q - E.open[2] * down * w; }; // below zero: open

// the hole an eye looks out of: almond, a little wider than the lids open
const socket = (d, X, y, z, E) => { const e = len(X - E.at[0], y - E.at[1], z - E.at[2]), r = E.r; if (e > r * 2.4) return d; const q = lids(X, y, z, E), w = max(0, 1 - (q.p / (E.open[0] + .12)) ** 2), al = q.f < 0 ? 1 : q.q > 0 ? q.q - (E.open[1] + .2) * w : -q.q - (E.open[2] + .2) * w; return smax(d, -max(e - r * 1.5, al * r * 1.1), r * .16); };

const L = EYES.leopard, GOLD = lin('#d6913c'), TAWNY = lin('#b0641d'), CREAM = lin('#f6ecd9'), BLACK = lin('#0d0a09'), NOSE = lin('#8e4a42'), NOSE2 = lin('#3a1e1c');
export const HEAD = { x: 3.15, y: .98, z: .75, k: 1.22 }; // where the leopard's head sits, and how much bigger than one
function catHead(x, y, z) {
  const X = abs(x); let d = egg(X, y - .22, z + .28, .84, .74, .98); // skull
  d = smin(d, egg(X - .3, y - .5, z - .3, .36, .24, .42), .3); // brow
  d = smin(d, egg(X - .56, y + .16, z - .1, .44, .46, .52), .34); // cheekbones
  d = smin(d, egg(X - .5, y + .55, z + .1, .42, .4, .5), .3); // jowls
  d = smin(d, bone(X, y, z, 0, .34, .55, 0, .0, 1.16, .27, .2), .22); // bridge of the nose
  d = smin(d, egg(X, y + .27, z - .84, .45, .31, .5), .2); // muzzle
  d = smin(d, egg(X - .215, y + .29, z - 1.13, .275, .235, .25), .07); // whisker pads
  d = smin(d, egg(X, y + .56, z - .86, .235, .14, .27), .09); // chin
  d = smin(d, egg(X, y + .03, z - 1.3, .2, .105, .13), .06); // nose
  if (y < .35 && z > .5) {
    d = smax(d, -egg(X - .1, y + .07, z - 1.43, .05, .034, .07), .03); d = smax(d, -bone(X, y, z, .15, -.05, 1.39, .2, .0, 1.24, .014, .02), .03);
    d = smax(d, -bone(X, y, z, 0, -.13, 1.45, 0, -.42, 1.4, .01, .016), .045);
    d = smax(d, -min(bone(X, y, z, 0, -.43, 1.4, .24, -.52, 1.26, .014, .018), bone(X, y, z, .24, -.52, 1.26, .52, -.5, .78, .018, .01)), .05); }
  d = socket(d, X, y, z, L);
  { const ex = X - .7, ey = y - .73, ez = z + .4, c = cos(.55), s = sin(.55), a = ex * c - ez * s, b = ex * s + ez * c, t = cos(.62), w = sin(.62), p = a * t - ey * w, q = a * w + ey * t; let ear = egg(p, q, b, .285, .33, .16); ear = smax(ear, -egg(p, q - .05, b - .13, .21, .26, .16), .05); d = smin(d, ear, .16); }
  return d;
}
const T0 = [[-5.7, -1.5, -1.3], [-6.35, -2.5, -.6], [-6.45, -3.4, .1], [-6.35, -4.6, .25], [-6.1, -5.6, .25], [-6.35, -6.3, .3], [-6.9, -6.35, .35]]; // the tail, over the edge
const tail = (x, y, z) => { let m = 1e9; for (let i = 1; i < T0.length; i++) { const a = T0[i - 1], b = T0[i], r = .3 - i * .018; m = min(m, bone(x, y, z, a[0], a[1], a[2], b[0], b[1], b[2], r + .018, r)); } return m; };
const leopard = {
  lo: [-7.6, -6.9, -2.2], hi: [5.6, 2.9, 3.0], cell: .038, wave: .56, fine: { at: [3.15, 1.0, 1.85], r: 1.12 }, ao: .6, hairs: 170000, grows: 3.4, keep: (x, y, z) => z > -1.5 + .12 * abs(y + 1.5),
  word: { at: [-1.8, -1.45], z: -1.2, height: 1.28, weight: .172, sx: .63, gap: .165, halo: .24, lines: ['PRANAV GARG'], small: { at: [-.12, -1.5], height: 1.0, sx: .75, gap: .19, lead: 1.3, weight: .18, lines: ['PRANAV', 'GARG'] } },
  f(x, y, z) {
    const H = HEAD; let d = 1e9; const hx = (x - H.x) / H.k, hy = (y - H.y) / H.k, hz = (z - H.z) / H.k, far = len(hx, hy, hz); if (far < 2.6) d = catHead(hx, hy, hz) * H.k; else d = (far - 1.5) * H.k;
    let b = bone(x, y, z, -4.4, -1.5, -1.35, 1.6, -1.35, -1.25, 1.46, 1.52); // barrel
    b = smin(b, egg(x + 4.35, y + 1.55, z + .95, 1.7, 1.6, 1.2), .6); // haunch
    b = smin(b, egg(x - 1.75, y + 1.35, z + .85, 1.55, 1.6, 1.25), .7); // shoulder
    b = smin(b, bone(x, y, z, 2.1, -.9, -.8, 3.0, .35, -.05, 1.25, .95), .7); // neck
    b = smin(b, egg(x - 2.9, y + 1.1, z - .1, 1.0, 1.3, .95), .6); // chest
    b = smax(b, -(y + 3.0) , .35); // lying on the edge
    b = smin(b, bone(x, y, z, 2.3, -2.3, .1, 2.75, -2.62, 1.3, .5, .4), .35); b = smin(b, bone(x, y, z, 2.75, -2.62, 1.3, 2.95, -3.9, 1.72, .4, .33), .2); // the arm that hangs over
    let paw = egg(x - 3.0, y + 4.25, z - 1.82, .42, .46, .4); for (let i = 0; i < 4; i++) paw = smin(paw, egg(x - 2.72 - i * .19, y + 4.52 - (i === 0 || i === 3 ? .07 : 0), z - 2.0 + (i === 0 || i === 3 ? .07 : 0), .125, .2, .17), .05); b = smin(b, paw, .2);
    b = smin(b, bone(x, y, z, 3.5, -2.2, -.2, 4.3, -2.66, 1.0, .5, .42), .3); let p2 = egg(x - 4.45, y + 2.68, z - 1.35, .46, .34, .5); for (let i = 0; i < 4; i++) p2 = smin(p2, egg(x - 4.17 - i * .19, y + 2.78, z - 1.78 + (i === 0 || i === 3 ? .07 : 0), .125, .18, .2), .05); b = smin(b, p2, .2); // the other lies flat
    b = smin(b, bone(x, y, z, -4.6, -2.6, .1, -3.0, -2.72, .75, .42, .33), .35); // hind foot
    if (x < -4.6) b = smin(b, tail(x, y, z), .22);
    return smin(d, b, .45);
  },
  paint(x, y, z, nx, ny, nz, o) {
    const H = HEAD, c = o.c, hx = (x - H.x) / H.k, hy = (y - H.y) / H.k, hz = (z - H.z) / H.k, X = abs(hx), far = len(hx, hy, hz), head = smooth(-1.05, -.45, hy + (hz + .5) * .5) * smooth(2.4, 1.5, far), n = noise(x * 4, y * 4, z * 4) * .07;
    c[0] = GOLD[0]; c[1] = GOLD[1]; c[2] = GOLD[2]; lay(c, TAWNY, (1 - head) * smooth(-.9, .3, y) * .55 + head * smooth(.0, .9, hy) * smooth(.7, .1, X) * .6);
    lay(c, CREAM, (1 - head) * smooth(-2.1 + n * 3, -2.95, y) * smooth(-6, -5.4, x) * .95 * smooth(2.3, 1.7, x)); lay(c, CREAM, (1 - head) * smooth(1.1, .4, abs(x - 3.15)) * smooth(-.2, .5, z) * smooth(.4, -.4, y) * smooth(-2.5, -1.9, y) * .95);
    const g = o.comb; o.scale = 1; o.mask = 1; o.hair = .155; o.rough = .7;
    if (y < -2.9 && x < -5) { o.hair = .16; lay(c, CREAM, smooth(-5.4, -5.9, y) * .7); } if (y < -2.3 && x > 1.8 && z > .6) { o.hair = .1; o.scale = .7; }
    o.scale *= mix(1, .3, smooth(2.0, 2.5, x) * smooth(-.6, .1, z) * smooth(-2.5, -2.1, y));
    g[0] = -1; g[1] = -.28; g[2] = .1; if (x < -5.3) { g[0] = -.35; g[1] = -1; } if (x > 1.9 && y < -2.2) { g[0] = .1; g[1] = -1; g[2] = .8; } if (x > 2 && z > -.4 && y > -2.2) { g[0] = (x - 3.1) * .4; g[1] = -1; g[2] = 0; }
    o.w[0] = head; o.w[1] = 0; o.w[2] = 0; o.w[3] = (1 - head) * smooth(-3, -2.2, y);
    if (head > .001) {
      const Y = hy, Z = hz, e = len(X - L.at[0], Y - L.at[1], Z - L.at[2]), q = lids(X, Y, Z, L), al = almond(q, L);
      lay(c, CREAM, smooth(-.12 + n, -.36, Y) * smooth(.45, .95, Z) * head); lay(c, CREAM, smooth(-.5, -.75, Y) * smooth(-.2, .5, Z) * head * .9); lay(c, CREAM, smooth(.2, .05, abs(X - .8)) * smooth(-.6, -.2, Y) * smooth(.15, -.1, Y) * .6 * head);
      lay(c, CREAM, smooth(.16, .07, len((X - .4) * .55, Y - .43, (Z - .86) * .5)) * .85); lay(c, CREAM, smooth(.13, .05, len((X - .43) * .5, Y + .03, (Z - 1) * .5)) * .8);
      { const w = max(0, 1 - (q.p / (L.open[0] + .14)) ** 2), a2 = q.q > 0 ? q.q - (L.open[1] + .3) * w : -q.q - (L.open[2] + .3) * w; if (e < .34 && q.f > 0) lay(c, BLACK, smooth(.12, -.02, a2)); } lay(c, BLACK, smooth(.05, .022, bone(X, Y, Z, .25, .08, 1.02, .235, -.16, 1.2, .01, .01)) * .9);
      const pad = smooth(.02, -.012, egg(X, Y + .025, Z - 1.31, .19, .1, .14)); lay(c, NOSE, pad); if (Z > 1.28) lay(c, NOSE2, smooth(.06, .025, len(X - .1, Y + .07, Z - 1.42)));
      const lip = min(bone(X, Y, Z, 0, -.43, 1.4, .24, -.52, 1.26, .018, .02), bone(X, Y, Z, .24, -.52, 1.26, .52, -.5, .78, .024, .014), bone(X, Y, Z, 0, -.13, 1.45, 0, -.42, 1.4, .008, .01)); lay(c, BLACK, smooth(.035, .005, lip) * .95);
      let w = 0; if (Z > .85 && Y < -.1 && Y > -.46) for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { const px = .13 + k * .075 + (r & 1) * .03, py = -.16 - r * .066 - k * k * .003 + (k & 1) * .012; w = max(w, smooth(.022, .01, sqrt(((X - px) * .75) ** 2 + (Y - py) ** 2))); } lay(c, BLACK, w * .9);
      const ear = smooth(.62, .78, Y) * smooth(.42, .56, X) * smooth(.2, -.1, Z); if (ear > 0) { const front = nz > .25; if (front) lay(c, lin('#ecd2b0'), ear * .85); else lay(c, BLACK, ear * .95); }
      const face = smooth(.45, .95, Z) * smooth(.45, .2, Y) * smooth(.78, .5, X); o.mask = 1 - head * max(face, pad, smooth(.36, .24, e), ear * .95); o.scale = mix(o.scale, mix(.24, .15, smooth(.2, .9, Z)), head);
      const bald = max(pad, e < .16 ? 1 : 0, smooth(.03, .0, lip) * .5), short = mix(.15, .042, smooth(-.1, .7, Z)); let h = short + .15 * smooth(.5, .95, X) * smooth(.3, -.35, Y) * smooth(.55, 0, Z); if (Y > .4) h = min(h, .07); if (ear > .2) h = nz > .25 ? .12 : .05; o.hair = mix(o.hair, bald > .5 ? 0 : h, smooth(.2, .8, head)); o.rough = mix(.7, .42, pad);
      if (head > .5) { g[0] = hx * (Z > .4 ? .9 : .6); g[1] = Y > .15 && Z > -.1 ? 1.1 : Z > .5 ? -.12 : -1; g[2] = Z > .3 ? -1 : -.4; if (ear > .2) { g[0] = -Math.sign(hx) * .5; g[1] = 1; g[2] = 0; } }
       o.w[2] = smooth(.58, .9, Y) * smooth(.38, .6, X) * smooth(.3, 0, Z) * head; o.w[3] = 0;
    }
  },
  grain: (x, y, z, dx, dy, dz) => dy * dy * 1.6 - .5,
};

/* ---------- zebra: nose along +z, turned to the side by the page ---------- */
EYES.zebra = { at: [.355, .7, .5], r: .15, yaw: 1.2, tilt: -.12, open: [.88, .5, .42] };
const Zb = EYES.zebra, WHITE = lin('#fbf7ee'), SOOT = lin('#15110f'), seg = (y, z, ay, az, by, bz) => clamp(((y - ay) * (by - ay) + (z - az) * (bz - az)) / ((by - ay) ** 2 + (bz - az) ** 2));
const neckAt = (y, z) => { const t = seg(y, z, .62, -.32, -3.6, -2.1); return t; };
const zebra = {
  lo: [-1.75, -4.3, -3.6], hi: [1.75, 2.35, 2.35], cell: .034, wave: .4, ao: .4, hairs: 120000, grows: 3.2, fine: { at: [0, .25, 1.0], r: 1.35 }, small: .5,
  f(x, y, z) {
    const X = abs(x); let d = bone(X * 1.12, y, z, 0, .92, -.2, 0, .74, .4, .43, .45); // skull
    d = smin(d, bone(X, y, z, 0, .62, .5, 0, -.12, 1.68, .37, .24), .22); d = smin(d, bone(X, y, z, 0, .78, .5, 0, .06, 1.7, .22, .17), .2); // the long face
    d = smin(d, egg(X - .17, y - .2, z - .28, .25, .58, .56), .16); // cheek
    d = smin(d, bone(X, y, z, 0, -.02, .5, 0, -.42, 1.55, .27, .17), .16); // jaw
    d = smin(d, egg(X, y + .2, z - 1.82, .27, .29, .27), .14); d = smin(d, egg(X - .14, y + .08, z - 1.88, .16, .17, .2), .08); d = smin(d, egg(X, y + .5, z - 1.72, .19, .13, .22), .06); // soft nose, lower lip
    if (z > 1.2) { d = smax(d, -egg(X - .215, y + .06, (z - 2.0) + (y + .06) * .5, .06, .1, .07), .05); d = smax(d, -bone(X, y, z, 0, -.4, 2.1, .3, -.38, 1.5, .012, .008), .035); }
    d = smin(d, egg(X - .3, y - .84, z - .46, .13, .12, .24), .1); d = socket(d, X, y, z, Zb); // the bone over the eye
    { const ex = X - .34, ey = y - 1.5, ez = z + .28, c = cos(.75), s = sin(.75), a = ex * c - ez * s, b = ex * s + ez * c, t = cos(.36), w = sin(.36), p = a * t - ey * w, q = a * w + ey * t, k = 1 - .35 * smooth(-.1, .5, q); let ear = egg(p / k, q, b, .2, .52, .13) * .9; ear = smax(ear, -egg(p / k, q - .03, b - .1, .14, .44, .13), .04); d = smin(d, ear, .1); }
    d = smin(d, bone(X * 1.3, y, z, 0, .55, -.35, 0, -.95, -1.05, .56, .82), .3); d = smin(d, bone(X * 1.18, y, z, 0, -.95, -1.05, 0, -3.6, -1.75, .82, 1.45), .3); // neck, chest
    return d;
  },
  paint(x, y, z, nx, ny, nz, o) {
    const X = abs(x), c = o.c, head = smooth(-.45, .15, y * .75 + z * .8), snout = smooth(1.28, 1.72, z - y * .12); c[0] = WHITE[0]; c[1] = WHITE[1]; c[2] = WHITE[2]; lay(c, lin('#d8c3a2'), .25 * noise(x * 2, y * 2, z * 2)); lay(c, SOOT, snout); lay(c, lin('#5d4236'), smooth(1.0, 1.4, z - y * .12) * (1 - snout) * .55);
    const e = len(X - Zb.at[0], y - Zb.at[1], z - Zb.at[2]), q = lids(X, y, z, Zb), w = max(0, 1 - (q.p / 1.06) ** 2), a2 = q.q > 0 ? q.q - .85 * w : -q.q - .77 * w; if (e < .32 && q.f > 0) lay(c, SOOT, smooth(.3, .05, a2));
    const lip = bone(X, y, z, 0, -.4, 2.08, .3, -.38, 1.5, .02, .01); lay(c, BLACK, smooth(.04, 0, lip)); const ear = smooth(1.2, 1.36, y) * smooth(.1, .22, X); if (ear > 0) { lay(c, WHITE, ear); lay(c, SOOT, ear * smooth(1.78, 1.92, y)); if (nz * .73 + nx * Math.sign(x) * .68 > .5) lay(c, lin('#b99a86'), ear * .75); }
    o.mask = (1 - snout) * (1 - smooth(.28, .2, e)) * (1 - ear * .8); o.scale = mix(1, .25, head); o.rough = mix(.7, .45, snout); const g = o.comb; g[0] = 0; g[1] = mix(-1, -.55, head); g[2] = mix(-.2, .85, head); if (ear > .2) { g[1] = 1; g[2] = 0; }
    o.hair = mix(.075, .04, head) * (e < .15 ? 0 : 1) * (1 - .6 * snout); if (z > 1.85 && len(X - .215, y + .06, z - 2) < .1) o.hair = 0; if (ear > .2) o.hair = .05;
    // the mane stands straight up along the crest
    const crest = smooth(.13, .06, X) * (z < .42 && ny * .75 - nz * .6 > .35 && y > -3.4 ? 1 : 0); if (crest > .2 && z < .35) { o.hair = (y > 1.05 ? .34 : .52) * smooth(.4, -.1, z + .0 * y) + .06; const t = neckAt(y, z); g[0] = x * 1.5; g[1] = y > 1.0 ? 1 : .9; g[2] = y > 1.0 ? .15 : -.55; o.rough = .8; }
    o.w[0] = smooth(-1.1, .25, y + z * .35); o.w[1] = smooth(.1, .0, o.hair > .15 ? 0 : 1) ? 1 : 0; o.w[2] = smooth(1.12, 1.5, y) * smooth(.12, .3, X); o.w[3] = o.hair > .15 ? 1 : 0;
  },
  dense: (x, y, z) => { const X = abs(x); return X < .13 && z < .4 && y > -3.4 && (y > 1.0 || z < -.55 - .38 * (.6 - y)) ? 9 : 1; },
  phase(x, y, z) { const X = abs(x), t = neckAt(y, z) * 4.6, f = smooth(-.55, .25, y * .55 + z), h = seg(y, z, .95, -.2, -.1, 1.8), cy = mix(.62, -.18, h), a = Math.atan2(X, (y - cy) * .85 + .02); return mix(t * 2 * PI / .4, a * mix(.5, .3, h) * 2 * PI / .24, f); },
  grain: () => 0,
};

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
    const X = -x, Z = abs(z), side = z < 0 ? .42 : 0; let d = egg(X + .02, y + .05 + .1 * X * X * .3, z, 1.52, .84, .44); // body
    d = smin(d, egg(X - .1, y - .42, z, 1.15, .42, .2), .3); d = smin(d, bone(X, y, z, 1.0, .1, 0, 1.65, .25, 0, .4, .36), .25);
    d = smin(d, egg(X - 1.8, y - .3, z, .56, .4, .34), .16); d = smin(d, bone(X, y, z * 1.05, 1.95, .28, 0, 2.52, .14, 0, .3, .15), .14); d = smin(d, bone(X, y, z, 1.5, -.02, 0, 2.44, .0, 0, .26, .12), .1); // head, snout, jaw
    d = smin(d, bone(X, y, z * 1.7, 1.72, .55, 0, 1.18, 1.06, 0, .34, .07), .14); d = smin(d, bone(X, y, Z, 2.45, .3, .1, 1.7, .72, .24, .06, .07), .07); // the helmet and its ridge
    if (X > .5) { d = smax(d, -bone(X, y, Z, 2.72, .07, .0, 2.3, .055, .24, .012, .012), .03); d = smax(d, -bone(X, y, Z, 2.3, .055, .24, 1.62, .13, .36, .012, .01), .03); d = smax(d, -(len(X + CHAM.eye[0], y - CHAM.eye[1], Z - CHAM.eye[2]) - CHAM.r * .93), .05); }
    { const t = X * 9.5, k = abs(t - Math.round(t)) * 2, top = -1.55 < X && X < 1.3 ? 1 : 0; if (top && y > .3) { const ridge = y - (.02 + .93 * sqrt(max(0, 1 - ((X + .02) / 1.62) ** 2))); d = smin(d, max(ridge + .06 * k - .07, Z - .045 * (1.1 - k * .8), abs(X + .1) - 1.3), .05); } } // small spines
    const leg = (hx, hy, kx, ky, kz, fx) => { const [by, bz] = BR(-fx); let l = bone(X, y, Z, hx, hy, .2, kx, ky, kz, .27, .15); l = smin(l, bone(X, y, Z, kx, ky, kz, fx, by + .22, .2, .145, .1), .07); l = smin(l, bone(X, y, Z, fx - .06, by + .2, .17, fx - .16, by - .1, .19, .09, .07), .05); return smin(l, bone(X, y, Z, fx + .06, by + .2, .17, fx + .16, by - .08, .2, .09, .07), .05); };
    d = smin(d, leg(.95 - side, -.3, 1.42 - side, -.84, .56, 1.0 - side), .14); d = smin(d, leg(-1.0 - side, -.3, -.62 - side, -.9, .6, -1.02 - side), .14);
    if (x > 1.1) d = smin(d, bone(X, y, z, -1.25, .0, 0, -2.16, -.16, 0, .3, .19), .12); if (x > 1.5) { const [s, t] = spiral(x, y, z); d = smin(d, s, .06); }
    const [by, bz] = BR(x), b = sqrt((y - by) ** 2 + (z - bz) ** 2) - .17 * smooth(-3.95, -2.6, x) - .02 * noise(x * 3, y * 8, z * 8); return min(d, b * .9);
  },
  paint(x, y, z, nx, ny, nz, o) {
    const X = -x, [by, bz] = BR(x), b = sqrt((y - by) ** 2 + (z - bz) ** 2) - .17 * smooth(-3.95, -2.6, x), bark = smooth(.03, .0, b), c = o.c; c[0] = c[1] = c[2] = .5; const e = len(X + CHAM.eye[0], y - CHAM.eye[1], abs(z) - CHAM.eye[2]); if (bark > .5) { const K = lin('#6b4630'); c[0] = K[0]; c[1] = K[1]; c[2] = K[2]; lay(c, lin('#2e1c12'), .5 + .5 * noise(x * 2.2, y * 14, z * 14)); }
    const lip = min(bone(X, y, abs(z), 2.72, .07, 0, 2.3, .055, .24, .012, .012), bone(X, y, abs(z), 2.3, .055, .24, 1.62, .13, .36, .012, .01)); o.mask = (1 - bark) * smooth(.24, .34, e) * smooth(.01, .06, lip); if (bark < .5) { const k = 1 - .75 * smooth(.035, .0, lip); c[0] *= k; c[1] *= k; c[2] *= k; }
    o.w[3] = bark; o.w[0] = smooth(1.15, 1.75, X) * (1 - bark); o.w[1] = smooth(-.35, -.75, y) * (1 - bark) * 0; o.w[2] = bark ? 0 : clamp((x + 2.7) / 6.6); o.rough = mix(.5, .85, bark); o.scale = mix(1, .5, o.w[0]) * mix(1, .45, smooth(1.9, 2.3, x)); o.hair = 0; const g = o.comb; g[0] = 1; g[1] = g[2] = 0;
  },
  phase: (x, y, z) => (x + .35 * y * sin(x)) * 2 * PI / .42,
  grain: () => 0,
};

/* ---------- a python. Its skin is worked out on a straight tube; the page lays the tube along a winding line ---------- */
export const PY = { L: 31, n: 740, m: 60, w: d => d < 1.5 ? [[0, .02], [.03, .13], [.12, .21], [.35, .33], [.7, .5], [.95, .5], [1.25, .36], [1.5, .33]].reduce((a, p, i, A) => i && d >= A[i - 1][0] ? mix(A[i - 1][1], p[1], smooth(A[i - 1][0], p[0], d)) : a, .02) : mix(.33, .47, smooth(1.5, 5, d)) * smooth(31.2, 22, d) + .012, h: d => d < 1.5 ? [[0, .02], [.03, .1], [.12, .16], [.35, .23], [.7, .33], [.95, .34], [1.25, .3], [1.5, .3]].reduce((a, p, i, A) => i && d >= A[i - 1][0] ? mix(A[i - 1][1], p[1], smooth(A[i - 1][0], p[0], d)) : a, .02) : mix(.3, .42, smooth(1.5, 5, d)) * smooth(31.2, 22, d) + .012 };
const python = {
  wave: .62, ao: .3, hairs: 0, grows: 3.6, cell: .045, tube: PY,
  paint(x, y, z, nx, ny, nz, o) { const c = o.c, K = lin('#fff3cf'); c[0] = K[0]; c[1] = K[1]; c[2] = K[2]; const belly = smooth(-.2, -.8, nz); lay(c, lin('#ffffff'), belly); o.mask = (1 - belly * .8) * smooth(.12, .5, x); o.rough = .34; o.scale = x < 1.4 ? .5 : 1; o.hair = 0; o.w[0] = smooth(1.5, .9, x); o.w[1] = o.w[2] = 0; o.w[3] = 1; const g = o.comb; g[0] = -1; g[1] = g[2] = 0; },
  phase: x => x * 2 * PI / .7, grain: () => 0,
};
export const FORMS = { leopard, zebra, puffer, box, cham, python };
