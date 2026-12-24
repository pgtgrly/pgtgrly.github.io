// The zebra, head and neck, nose along +z. A heavy round jaw, a long dished face, a hollow over the eye, a throat that
// goes in under the jaw, and a neck that is deep from crest to windpipe but thin from side to side.
import { clamp, mix, smooth, noise } from './kit/shape.js';
import { smin, smax, len, egg, bone, lin, lay, eyeOf } from './sdf.js';

const { abs, min, max, sqrt, sin, cos, atan2, PI } = Math;
export const ZEYE = { at: [.315, .72, .42], r: .165, lid: 1.06, yaw: 1.12, tilt: -.12, open: [.9, .46, .46] };
const eye = eyeOf(ZEYE), WHITE = lin('#fbf7ee'), SOOT = lin('#15110f'), BLACK = lin('#0d0a09'), SAND = lin('#d8c3a2'), BROWN = lin('#5d4236'), INNER = lin('#b99a86');
const seg = (y, z, ay, az, by, bz) => clamp(((y - ay) * (by - ay) + (z - az) * (bz - az)) / ((by - ay) ** 2 + (bz - az) ** 2)), neckAt = (y, z) => seg(y, z, .62, -.42, -3.6, -1.9);
const LIP = [[0, -.36, 2.06], [.2, -.4, 1.86], [.29, -.33, 1.42]], lipAt = (X, y, z, r) => min(bone(X, y, z, ...LIP[0], ...LIP[1], r, r), bone(X, y, z, ...LIP[1], ...LIP[2], r, r * .5));

export const zebra = {
  lo: [-1.9, -4.3, -3.7], hi: [1.9, 2.35, 2.35], cell: .034, wave: .4, ao: .45, hairs: 120000, grows: 3.2, fine: { at: [0, .25, 1.0], r: 1.35 },
  f(x, y, z) {
    const X = abs(x); let d = bone(X * 1.12, y, z, 0, .94, -.22, 0, .78, .34, .41, .43); // skull
    d = smin(d, bone(X, y, z, 0, .7, .5, 0, .02, 1.62, .33, .2), .2); d = smin(d, bone(X, y, z, 0, .92, .42, 0, .15, 1.66, .15, .13), .14); // the long face, a ridge down its nose
    d = smin(d, egg(X - .17, y - .14, z - .12, .25, .54, .54), .12); // the round plate of the jaw
    d = smin(d, bone(X, y, z, .12, .2, .4, .04, -.12, 1.5, .24, .2), .16); d = smin(d, bone(X, y, z, .15, -.2, .3, .08, -.34, 1.45, .2, .16), .16); // jaw, and the flesh between it and the face
    d = smin(d, bone(X, y, z, .27, .42, .55, .17, .1, 1.25, .075, .05), .12); // cheekbone, running down from under the eye
    d = smin(d, egg(X, y + .16, z - 1.8, .27, .29, .27), .14); d = smin(d, egg(X - .15, y + .05, z - 1.84, .15, .17, .2), .07); d = smin(d, egg(X, y + .27, z - 1.94, .2, .14, .14), .08); // a soft nose and a long upper lip
    d = smin(d, egg(X, y + .5, z - 1.74, .185, .125, .2), .05); // lower lip
    if (z > 1.2) { d = smax(d, -egg(X - .215, y + .02, (z - 1.97) + (y + .02) * .5, .06, .11, .07), .05); d = smax(d, -lipAt(X, y, z, .014), .04); }
    d = smax(d, -egg(X - .4, y - 1.02, z - .16, .1, .12, .17), .13); // the hollow over the eye
    { const e = eye(X, y, z)[0], r = ZEYE.r * ZEYE.lid; if (e < r * 3) { d = smax(d, -(e - r * 1.05), .1); d = smin(d, e - r, .09); } } d = smin(d, bone(X, y, z, .29, .93, .24, .31, .9, .56, .085, .075), .09); // lid and the bone above
    { const ex = X - .3, ey = y - 1.5, ez = z + .32, c = cos(.75), s = sin(.75), a = ex * c - ez * s, b = ex * s + ez * c, t = cos(.42), w = sin(.42), p = a * t - ey * w, q = a * w + ey * t, k = 1 - .35 * smooth(-.1, .5, q); let ear = egg(p / k, q, b, .21, .54, .14) * .9; ear = smax(ear, -egg(p / k, q - .03, b - .1, .145, .45, .14), .04); d = smin(d, ear, .1); }
    let n = bone(X * 1.45, y, z, 0, .72, -.5, 0, -.3, -1.12, .4, .6); n = smin(n, bone(X * 1.4, y, z, 0, -.3, -1.12, 0, -1.7, -1.6, .6, .88), .3); n = smin(n, bone(X * 1.22, y, z, 0, -1.7, -1.6, 0, -3.5, -1.75, .88, 1.5), .4); // neck
    n = smin(n, bone(X, y, z, 0, -.12, -.38, 0, -2.6, -.72, .17, .42), .3); // windpipe
    n = smin(n, egg(X - .42, y + 3.35, z + 1.0, .85, 1.1, .95), .8); return smin(d, n, .13); // shoulder
  },
  paint(x, y, z, nx, ny, nz, o) {
    const X = abs(x), c = o.c, head = smooth(-.45, .15, y * .75 + z * .8), snout = smooth(1.24, 1.66, z - y * .12), g = o.comb; c[0] = WHITE[0]; c[1] = WHITE[1]; c[2] = WHITE[2]; lay(c, SAND, .25 * noise(x * 2, y * 2, z * 2)); lay(c, SOOT, snout); lay(c, BROWN, smooth(.96, 1.36, z - y * .12) * (1 - snout) * .55);
    const e = eye(X, y, z), D = e[0] / ZEYE.r, lid = e[3] > 0 ? 1 : 0, w = max(0, 1 - (e[1] / 1.08) ** 2), a2 = e[2] > 0 ? e[2] - .8 * w : -e[2] - .8 * w; if (lid) lay(c, SOOT, smooth(.22, .0, a2) * smooth(1.5, 1.2, D));
    const lip = lipAt(X, y, z, .012); lay(c, BLACK, smooth(.04, 0, lip)); const ear = smooth(1.2, 1.36, y) * smooth(.08, .2, X); if (ear > 0) { lay(c, WHITE, ear); lay(c, SOOT, ear * smooth(1.76, 1.92, y)); if (nz * .73 + nx * Math.sign(x) * .68 > .5) lay(c, INNER, ear * .75); }
    o.mask = (1 - snout) * smooth(1.2, 1.75, D) * (1 - ear * .8); o.scale = mix(1, .25, head); o.rough = mix(.7, .45, snout); g[0] = 0; g[1] = mix(-1, -.55, head); g[2] = mix(-.2, .85, head); if (ear > .2) { g[1] = 1; g[2] = 0; }
    o.hair = mix(.075, .036, head) * (D < 1.1 && lid ? 0 : 1) * (1 - .6 * snout); if (z > 1.8 && len(X - .215, y + .02, z - 1.97) < .1) o.hair = 0; if (ear > .2) o.hair = .05;
    const crest = X < .11 && z < .3 && ny * .75 - nz * .6 > .3 && y > -3.6; if (crest) { o.hair = (y > 1.05 ? .26 : .42) * smooth(.34, -.1, z) + .07; g[0] = x * .8; g[1] = y > 1.0 ? 1 : .8; g[2] = y > 1.0 ? .25 : -.62; o.rough = .8; } // the mane stands up along the crest
    o.w[0] = smooth(-1.1, .25, y + z * .35); const my = z > 1.86 ? mix(-.4, -.36, clamp((z - 1.86) * 5)) : mix(-.33, -.4, clamp((z - 1.42) / .44)); o.w[1] = z > 1.42 ? (y < my ? 1 : 0) : head * mix(smooth(-.05, -.5, y), y < my ? 1 : 0, smooth(1.2, 1.42, z)) * smooth(.1, 1.3, z); o.w[2] = smooth(1.12, 1.5, y) * smooth(.1, .28, X); o.w[3] = crest ? 1 : 0;
  },
  dense: (x, y, z) => { const X = abs(x); return X < .11 && z < .3 && y > -3.6 && (y > 1.0 || z < -.62 - .36 * (.6 - y)) ? 15 : 1; },
  phase(x, y, z) { const X = abs(x), t = neckAt(y, z) * 4.6, f = smooth(-.55, .25, y * .55 + z), h = seg(y, z, .95, -.2, -.1, 1.8), cy = mix(.62, -.18, h), a = atan2(X, (y - cy) * .85 + .02); return mix(t * 2 * PI / .4, a * mix(.5, .3, h) * 2 * PI / .24, f); },
  grain: () => 0,
};
