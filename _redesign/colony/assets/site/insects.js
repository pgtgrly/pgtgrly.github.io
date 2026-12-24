// Every animal on the page comes from one rig. A species is a handful of distance functions, some lengths and a palette.
// The legs are solved on the graphics card for each animal: a tripod gait, feet that stay where they land, knees that bend to suit.
import * as T from './three.min.js';
import { clamp, mix, smooth, rng, noise, smin, smax, egg, ball, bone, nets, TAU } from './shape.js';

const C = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, blend = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const m = Math.abs; // most parts are mirrored: work on |x|
export const STRIDE = .36, DUTY = .62, CYCLE = STRIDE / DUTY; // body lengths covered by one full step cycle

/* ---------- species. +z is forward, y is up, the body is about one unit long, feet on y = 0 ---------- */
const base = {
  neck: [0, .2, .17], waist: [0, .175, -.1], jaw: [.05, .178, .39], scapeAt: [.034, .245, .375], scape: .24, fun: .3, funR: .0095,
  hip: [[.034, .155, .115], [.036, .15, .055], [.034, .15, -.005]], foot: [[.25, 0, .34], [.37, 0, .06], [.3, 0, -.34]], seg: [[.2, .19, .17], [.23, .22, .2], [.27, .28, .23]], legR: [.021, .0135, .0075],
  hair: { n: 2400, len: .04, col: '#b8763e' }, wing: null, eyes: [[.112, .23, .315, .018]], size: 1,
};
const HAIR = { shine: .34 };
const attaBody = {
  meso: (x, y, z) => { x = m(x); let d = egg(x, y, z, 0, .195, .112, .06, .055, .062); d = smin(d, egg(x, y, z, 0, .192, .045, .047, .044, .05), .035); d = smin(d, egg(x, y, z, 0, .178, -.035, .042, .04, .062), .04); d = smin(d, bone(x, y, z, .02, .15, .1, .022, .15, -.01, .03, .028), .03);
    d = smin(d, bone(x, y, z, .044, .215, .125, .095, .262, .155, .013, .0025), .018); d = smin(d, bone(x, y, z, .028, .222, .06, .05, .283, .058, .012, .0025), .016); d = smin(d, bone(x, y, z, .024, .2, -.055, .046, .262, -.112, .012, .0025), .016); return smin(d, bone(x, y, z, 0, .2, .15, 0, .205, .19, .03, .024), .02); },
  waistF: (x, y, z) => { x = m(x); let d = bone(x, y, z, 0, .165, -.085, 0, .17, -.13, .018, .022); d = smin(d, egg(x, y, z, 0, .188, -.137, .028, .034, .024), .02); d = smin(d, egg(x, y, z, 0, .182, -.19, .042, .038, .03), .016); return smin(d, bone(x, y, z, .016, .205, -.14, .024, .232, -.146, .008, .002), .01); },
  gaster: (x, y, z) => { const t = (z + .32) / .125, seg = .0035 * Math.sin(clamp(t * 2.2 + 2, 0, 9) * 3.1); return smin(egg(x, y, z, 0, .185, -.325, .104, .1, .122), egg(x, y, z, 0, .182, -.225, .05, .045, .04), .04) + seg + .0022 * noise(x * 60, y * 60, z * 60); },
};
const attaHead = s => (x, y, z) => { x = m(x); let d = egg(x, y, z, .058 * s, .222, .262, .07 * s, .074 * s, .084); d = smin(d, egg(x, y, z, 0, .205, .325, .088 * s, .064 * s, .078), .05); d = smax(d, -egg(x, y, z, 0, .28, .175, .02, .07, .045), .03); d = smin(d, bone(x, y, z, .078 * s, .27, .23, .108 * s, .308, .175, .013, .002), .02); d = smin(d, bone(x, y, z, .036, .262, .36, .05, .262, .31, .011, .008), .014); return smax(d, -ball(x, y, z, .036, .252, .392, .016), .008); };
const roundHead = (w, h, l, back = 0, z0 = .285) => (x, y, z) => { x = m(x); let d = egg(x, y, z, 0, .205, z0, w, h, l); d = smin(d, egg(x, y, z, w * .42, .212, z0 - l * .38, w * .62, h * .86, l * .56), .04); d = smin(d, egg(x, y, z, 0, .19, z0 + l * .62, w * .62, h * .62, l * .44), .035); if (back) d = smax(d, -egg(x, y, z, 0, .24, z0 - l * 1.18, w * .5, h, l * .3), .02); d = smin(d, bone(x, y, z, .022, .2 + h * .62, z0 + l * .45, .03, .2 + h * .8, z0 + l * .08, .009, .005), .012); return smax(d, -ball(x, y, z, .034, .2 + h * .56, z0 + l * .62, .012), .008); };
const smoothBody = (gw, gh, gl, gz, scale = .05) => ({
  meso: (x, y, z) => { x = m(x); let d = egg(x, y, z, 0, .195, .112, .056, .052, .062); d = smin(d, egg(x, y, z, 0, .19, .05, .044, .044, .048), .024); d = smin(d, egg(x, y, z, 0, .18, -.03, .042, .043, .056), .02); d = smin(d, bone(x, y, z, .018, .155, .1, .02, .152, -.01, .03, .028), .03); return smin(d, bone(x, y, z, 0, .2, .15, 0, .205, .19, .03, .022), .02); },
  waistF: (x, y, z) => { let d = bone(x, y, z, 0, .16, -.075, 0, .165, -.135, .017, .016); return smin(d, egg(x, y, z, 0, .185, -.105, scale * .8, scale * 1.1, .014), .02); },
  gaster: (x, y, z) => { const t = (z - gz) / gl, s = .0045 * Math.sin(clamp((t + 1) * 2.1, 0, 4.2) * TAU * .5); return smin(egg(x, y, z, 0, .185, gz, gw, gh, gl), egg(x, y, z, 0, .172, gz + gl * .86, gw * .4, gh * .4, gl * .25), .04) + s; },
});
const slim = {
  meso: (x, y, z) => { x = m(x); let d = egg(x, y, z, 0, .2, .125, .042, .043, .07); d = smin(d, bone(x, y, z, 0, .185, .06, 0, .178, -.02, .022, .024), .03); d = smin(d, egg(x, y, z, 0, .185, -.05, .034, .036, .05), .03); d = smin(d, bone(x, y, z, .014, .165, .1, .016, .158, -.02, .024, .022), .02); return smin(d, bone(x, y, z, 0, .205, .17, 0, .21, .215, .022, .016), .02); },
  waistF: (x, y, z) => { const d = bone(x, y, z, 0, .165, -.085, 0, .168, -.165, .013, .014); return smin(d, egg(x, y, z, 0, .18, -.13, .018, .02, .024), .015); },
};
const thorax = (x, y, z) => { x = m(x); let d = egg(x, y, z, 0, .215, .06, .085, .09, .13); d = smin(d, egg(x, y, z, 0, .27, .02, .055, .045, .07), .03); d = smin(d, egg(x, y, z, 0, .19, -.06, .06, .06, .06), .04); d = smin(d, bone(x, y, z, .03, .155, .12, .03, .15, -.02, .034, .032), .03); return smin(d, bone(x, y, z, 0, .2, .15, 0, .205, .19, .035, .024), .02); };
const pal = (head, meso, gaster, leg, ant = leg, thin = .5) => { const h = C(head), t = C(meso), g = C(gaster), l = C(leg), a = C(ant); return (part, x, y, z) => part === 'head' ? [...h, .06] : part === 'meso' || part === 'waist' ? [...t, .1] : part === 'gaster' ? [...g, .08] : part === 'ant' ? [...a, thin] : part === 'jaw' ? [...blend([h[0] * 1.9, h[1] * 1.6, h[2] * 1.3], [.035, .012, .007], smooth(.03, .13, z)), .35] : [...blend(l, t, y < 0 ? .3 : 0), thin]; };

const SPECIES = {
  // Leafcutters: spiny, matt, rust red. The big-headed soldiers belong to the same nest.
  atta: { ...base, ...attaBody, head: attaHead(1), jaws: { len: .115, w: .05, teeth: 7 }, col: pal('#7a2d12', '#6b2710', '#4d1a0b', '#8a3a18', '#9a4a22'), shine: .52, rough: 1 },
  major: { ...base, ...attaBody, head: attaHead(1.62), jaws: { len: .16, w: .075, teeth: 8 }, jaw: [.09, .175, .38], scapeAt: [.05, .262, .38], eyes: [[.178, .235, .32, .015]], hair: { n: 2600, len: .036, col: '#c98a4e' }, col: pal('#9a451c', '#7a3013', '#5a200d', '#8a3a18', '#9a4a22'), shine: .4, rough: .8 },
  // The founding queen, after she has dropped her wings.
  queen: { ...base, ...attaBody, meso: thorax, head: attaHead(1.05), gaster: (x, y, z) => { const t = (z + .4) / .2; return smin(egg(x, y, z, 0, .2, -.4, .155, .15, .2), egg(x, y, z, 0, .18, -.225, .06, .055, .04), .05) + .004 * Math.sin(clamp((t + 1) * 2.4, 0, 4.8) * TAU * .5); }, jaws: { len: .11, w: .05, teeth: 7 }, wing: { at: [.055, .27, .05], fore: 1.02, hind: .66 }, hair: { n: 1700, len: .04, col: '#c98f55' }, col: pal('#5a2210', '#54200f', '#48190b', '#7a3416', '#8a4522'), shine: .42, rough: .7 },
  drone: { ...base, ...smoothBody(.075, .075, .17, -.3), meso: thorax, head: roundHead(.075, .066, .07), eyes: [[.07, .22, .3, .032]], jaws: { len: .05, w: .02, teeth: 2 }, jaw: [.03, .175, .345], scapeAt: [.022, .245, .345], scape: .07, fun: .42, wing: { at: [.055, .27, .05], fore: .95, hind: .6 }, hair: { n: 700, len: .03, col: '#b98a5a' }, col: pal('#1d120c', '#241510', '#2c1a11', '#4a2c18'), shine: .35, rough: .5 },
  // Black garden ant.
  lasius: { ...base, ...smoothBody(.1, .096, .14, -.285), head: roundHead(.09, .068, .1), eyes: [[.078, .232, .29, .017]], jaws: { len: .075, w: .035, teeth: 6 }, jaw: [.036, .172, .375], scapeAt: [.026, .242, .35], hair: { n: 1500, len: .032, col: '#c9b79a' }, col: pal('#1c130e', '#22160f', '#17100c', '#4a2f1c', '#6a452a'), shine: .27, rough: .35 },
  // Two wood ants, a red raider and a black one.
  raider: { ...base, ...smoothBody(.115, .112, .155, -.3, .062), head: roundHead(.098, .072, .108, 1), eyes: [[.085, .236, .285, .018]], jaws: { len: .09, w: .045, teeth: 8 }, jaw: [.04, .172, .385], scapeAt: [.028, .246, .36], foot: [[.27, 0, .38], [.41, 0, .06], [.33, 0, -.4]], seg: [[.21, .21, .18], [.25, .25, .21], [.3, .32, .25]], hair: { n: 900, len: .03, col: '#e3b98a' }, col: pal('#a5330e', '#b03a10', '#2a120a', '#7a2a10', '#7a3014'), shine: .3, rough: .4 },
  dusky: { ...base, ...smoothBody(.112, .108, .15, -.295, .06), head: roundHead(.092, .07, .104, 1), eyes: [[.08, .234, .285, .018]], jaws: { len: .08, w: .038, teeth: 8 }, jaw: [.038, .172, .38], scapeAt: [.027, .244, .355], foot: [[.27, 0, .38], [.41, 0, .06], [.33, 0, -.4]], seg: [[.21, .21, .18], [.25, .25, .21], [.3, .32, .25]], hair: { n: 1700, len: .022, col: '#b9b4ac' }, col: pal('#17130f', '#1a1511', '#15110e', '#2e2119', '#33261c'), shine: .3, rough: .3 },
  // Weaver ant: long legs, amber, glassy.
  weaver: { ...base, ...slim, gaster: (x, y, z) => egg(x, y, z, 0, .185, -.265, .066, .068, .1) + .003 * Math.sin(clamp((z + .37) * 46, 0, 9)), waist: [0, .168, -.165], head: (x, y, z) => { x = m(x); let d = egg(x, y, z, .034, .222, .29, .062, .06, .062); d = smin(d, egg(x, y, z, 0, .2, .345, .058, .052, .075), .045); return smin(d, bone(x, y, z, 0, .21, .23, 0, .212, .26, .02, .03), .03); }, neck: [0, .208, .215], eyes: [[.072, .242, .325, .025]], jaws: { len: .11, w: .042, teeth: 10 }, jaw: [.034, .172, .395], scapeAt: [.022, .245, .37], scape: .33, fun: .36, funR: .0075, legR: [.0165, .0105, .006], hip: [[.03, .158, .13], [.03, .152, .06], [.03, .15, -.01]], foot: [[.28, 0, .46], [.46, 0, .08], [.36, 0, -.46]], seg: [[.25, .25, .2], [.29, .29, .23], [.34, .37, .27]], hair: { n: 500, len: .018, col: '#ffe0a8' }, col: pal('#c4641a', '#b9581a', '#a8561c', '#c9742a', '#c9742a', .9), shine: .24, rough: .15 },
  // Trap-jaw ant: the jaws cock open flat and shut faster than anything else alive can bite.
  trapjaw: { ...base, ...slim, waistF: (x, y, z) => { let d = bone(x, y, z, 0, .165, -.085, 0, .168, -.16, .016, .018); return smin(d, bone(x, y, z, 0, .19, -.125, 0, .262, -.135, .026, .002), .02); }, gaster: (x, y, z) => egg(x, y, z, 0, .185, -.3, .072, .075, .135) + .003 * Math.sin(clamp((z + .43) * 34, 0, 9)), waist: [0, .17, -.16], head: (x, y, z) => { x = m(x); let d = egg(x, y, z, .034, .218, .27, .052, .056, .085); d = smin(d, egg(x, y, z, 0, .208, .335, .066, .05, .1), .04); d = smax(d, -egg(x, y, z, 0, .27, .19, .016, .06, .06), .02); return smin(d, bone(x, y, z, 0, .21, .2, 0, .212, .25, .02, .03), .02); }, neck: [0, .208, .2], eyes: [[.066, .238, .37, .018]], jaws: { len: .2, w: .018, teeth: 3, trap: true }, jaw: [.022, .188, .425], scapeAt: [.026, .245, .395], scape: .27, fun: .32, legR: [.018, .0115, .0065], foot: [[.27, 0, .42], [.42, 0, .07], [.34, 0, -.42]], seg: [[.23, .23, .19], [.27, .27, .21], [.31, .34, .25]], hair: { n: 600, len: .035, col: '#d9a86a' }, col: pal('#3a160a', '#33130a', '#1d0d08', '#6a2f14', '#7a3a1a'), shine: .27, rough: .55 },
  // Honeypot ant.
  honey: { ...base, ...smoothBody(.085, .085, .12, -.265), head: roundHead(.084, .066, .092), eyes: [[.074, .23, .285, .014]], jaws: { len: .075, w: .035, teeth: 6 }, jaw: [.034, .172, .37], scapeAt: [.026, .24, .345], hair: { n: 900, len: .03, col: '#ffe3b0' }, col: pal('#c07a2c', '#b8702a', '#a86524', '#cf9447', '#cf9447', .9), shine: .26, rough: .2 },
  // The wasp. Same six legs, same waist: ants came from animals like this.
  wasp: { ...base, meso: thorax, neck: [0, .2, .17], waist: [0, .19, -.11], waistF: (x, y, z) => bone(x, y, z, 0, .19, -.09, 0, .19, -.15, .016, .014), gaster: (x, y, z) => { const t = clamp((z + .56) / .42), r = .115 * Math.sqrt(clamp(Math.sin(Math.pow(t, .62) * Math.PI * .97))) + .001; return (Math.hypot(x, (y - .19) * 1.02) - r) * .7 + .0035 * Math.sin(t * 38) + (z < -.56 ? -.56 - z : z > -.14 ? z + .14 : 0) * .7; }, head: (x, y, z) => { x = m(x); let d = egg(x, y, z, 0, .2, .255, .1, .09, .052); d = smin(d, egg(x, y, z, 0, .16, .29, .055, .05, .035), .03); return d; }, eyes: [[.078, .215, .27, .046, .5, 1.35, .75]], jaws: { len: .055, w: .034, teeth: 3 }, jaw: [.034, .128, .285], scapeAt: [.02, .235, .3], scape: .1, fun: .27, funR: .0105, wing: { at: [.06, .275, .06], fore: .72, hind: .46, wasp: true }, legR: [.02, .013, .008], foot: [[.25, 0, .32], [.35, 0, .02], [.33, 0, -.42]], seg: [[.2, .19, .19], [.23, .22, .22], [.29, .31, .28]], hair: { n: 1600, len: .035, col: '#e8d9a8' }, shine: .3, rough: .25,
    col: (part, x, y, z) => { const Y = C('#f0b000'), K = C('#0d0a08'); if (part === 'gaster') { const t = (z + .56) / .42, s = t * 5.1, f = s - Math.floor(s), wave = .1 * Math.cos(Math.atan2(x, y - .19) * 4) + .14 * (y > .24 && m(x) < .03 ? 1 : 0); return [...(f + wave > .56 ? K : Y), .04]; } if (part === 'head') return [...(z > .27 && y < .235 ? Y : m(x) > .06 && y < .24 ? Y : K), .04]; if (part === 'meso' || part === 'waist') { const mark = (m(m(x) - .055) < .01 && y > .24 && z > .03) || (y > .21 && m(m(x) - .03) < .018 && z < -.03 && z > -.075); return [...(mark ? Y : K), .04]; } if (part === 'ant') return [...K, .1]; if (part === 'jaw') return [...blend(Y, K, smooth(.02, .05, z)), .1]; return [...(y === 1 ? K : Y), .35]; } },
  // Cattle, and the animal that eats them.
  aphid: { ...base, meso: (x, y, z) => { x = m(x); let d = egg(x, y, z, 0, .2, -.1, .2, .16, .27); d = smin(d, egg(x, y, z, 0, .185, .14, .1, .085, .12), .09); d = smin(d, bone(x, y, z, .12, .26, -.24, .16, .36, -.36, .022, .015), .02); return smin(d, bone(x, y, z, 0, .2, -.33, 0, .2, -.4, .04, .012), .03) + .003 * Math.sin(z * 60); }, waistF: null, gaster: null, head: (x, y, z) => { x = m(x); const d = egg(x, y, z, 0, .18, .265, .066, .056, .05); return smin(d, bone(x, y, z, 0, .15, .28, 0, .06, .24, .012, .006), .02); }, neck: [0, .18, .22], eyes: [[.06, .19, .275, .015]], jaws: null, scapeAt: [.03, .205, .3], scape: .06, fun: .5, funR: .006, legR: [.014, .009, .006], hip: [[.05, .13, .17], [.07, .12, .08], [.08, .12, -.02]], foot: [[.24, 0, .3], [.34, 0, .06], [.34, 0, -.3]], seg: [[.17, .17, .08], [.2, .2, .08], [.25, .27, .08]], hair: { n: 200, len: .02, col: '#f4ffe0' }, col: (part, x, y) => part === 'leg' || part === 'ant' ? [...C('#a8b860'), .9] : [...blend(C('#6f9a26'), C('#a4c94e'), smooth(.1, .3, y)), .65], shine: .42, rough: .2 },
  ladybird: { ...base, meso: (x, y, z) => { const d = egg(x, y, z, 0, .1, -.05, .36, .34, .42); return smax(smax(d, .1 - y, .03), z - .27, .05) + (m(x) < .008 && y > .2 ? .006 : 0); }, waistF: (x, y, z) => smax(egg(x, y, z, 0, .12, .2, .24, .2, .16), .1 - y, .03), gaster: null, head: (x, y, z) => egg(x, y, z, 0, .16, .36, .12, .09, .08), neck: [0, .16, .3], eyes: [[.105, .18, .385, .026]], jaws: null, scapeAt: [.05, .17, .42], scape: .05, fun: .12, funR: .012, hip: [[.1, .12, .2], [.12, .12, .02], [.12, .12, -.14]], foot: [[.36, 0, .36], [.46, 0, .02], [.4, 0, -.34]], seg: [[.17, .15, .1], [.2, .18, .1], [.2, .2, .1]], legR: [.024, .017, .012], hair: { n: 100, len: .015, col: '#ffffff' }, shine: .12, rough: 0,
    col: (part, x, y, z) => { if (part === 'meso') { const spots = [[.13, .1], [.24, -.08], [.12, -.22], [0, .2]]; for (const [sx, sz] of spots) if (Math.hypot(m(x) - sx, z - sz) < .062) return [.012, .01, .01, 0]; return [...C('#c4170a'), .05]; } if (part === 'waist') return [...(m(x) > .15 && z > .16 ? C('#efe6d2') : C('#0c0a0a')), 0]; if (part === 'head') return [...(m(x) > .05 && y > .19 ? C('#efe6d2') : C('#0c0a0a')), 0]; return [...C('#14100e'), .1]; } },
};
// The same animals with their wings still on.
SPECIES.alate = { ...SPECIES.queen, gaster: (x, y, z) => smin(egg(x, y, z, 0, .19, -.35, .115, .11, .15), egg(x, y, z, 0, .18, -.22, .05, .05, .04), .05) };
export const speciesNames = Object.keys(SPECIES), speciesOf = n => SPECIES[n];

/* ---------- building a body ---------- */
const PART = { meso: 0, head: 1, jawL: 2, jawR: 3, scapeL: 4, scapeR: 5, funL: 6, funR: 7, waist: 8, gaster: 9 }, MAT = { shell: 0, eye: 1, hair: 2 };
class Builder {
  p = []; n = []; c = []; k = []; i = [];
  vert(p, n, col, part, mat, ao = 1) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.c.push(col[0], col[1], col[2], col[3]); this.k.push(part, mat, ao); return this.p.length / 3 - 1; }
  solid(f, min, max, cell, part, col, mat = 0) { const r = nets(f, min, max, cell, { grad: Math.min(cell * .5, .006) }), b = this.p.length / 3; for (let i = 0; i < r.pos.length; i += 3) { const x = r.pos[i], y = r.pos[i + 1], z = r.pos[i + 2], nx = r.nor[i], ny = r.nor[i + 1], nz = r.nor[i + 2], e = .035, ao = clamp(.25 + .75 * f(x + nx * e, y + ny * e, z + nz * e) / e); this.vert([x, y, z], [nx, ny, nz], col(x, y, z), part, mat, ao); } for (const i of r.idx) this.i.push(b + i); return r; }
  // a tube along one leg segment, stored as (across, across, along) so the vertex shader can aim it
  tube(part, shape, sides, rings, col, cap = .05) { const b = this.p.length / 3, round = t => rings < 5 ? 1 : Math.sqrt(1 - Math.pow(1 - clamp(Math.min(t, 1 - t) / cap), 2)), radius = t => shape(t) * round(t); for (let r = 0; r <= rings; r++) { const u = r / rings, t = rings < 5 ? u : mix(u, .5 - .5 * Math.cos(u * Math.PI), .85), R = Math.max(1e-5, radius(t)), d = (radius(Math.min(1, t + .01)) - radius(Math.max(0, t - .01))) / .02; for (let s = 0; s < sides; s++) { const a = s / sides * TAU, x = Math.cos(a), y = Math.sin(a), nz = clamp(-d * 5, -.9, .9), q = Math.sqrt(1 - nz * nz); this.vert([x * R, y * R, t], [x * q, y * q, nz], col(t), part, 0, .9); } }
    for (let r = 0; r < rings; r++) for (let s = 0; s < sides; s++) { const a = b + r * sides + s, c = b + r * sides + (s + 1) % sides; this.i.push(a, c, a + sides, c, c + sides, a + sides); } }
  hairs(count, len, col, R, surf, part, first) { // little curved bristles rooted on a surface already built
    const N = surf.pos.length / 3; for (let h = 0; h < count; h++) { const v = (R() * N | 0) * 3, k = R(), x = surf.pos[v], y = surf.pos[v + 1], z = surf.pos[v + 2]; let nx = surf.nor[v], ny = surf.nor[v + 1], nz = surf.nor[v + 2] - .45 + (R() - .5) * .5; nx += (R() - .5) * .5; ny += (R() - .5) * .3; const l = Math.hypot(nx, ny, nz) || 1; this.bristle([x, y, z], [nx / l, ny / l, nz / l], len * (.3 + 1.1 * k * k), col, part, .0006 + .0007 * k); } }
  bristle(o, d, len, col, part, w = .001) { const up = m(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0], a = norm(cross(up, d)), b = cross(d, a), B = this.p.length / 3, g = [0, -.35, -.5]; for (let r = 0; r < 3; r++) for (let s = 0; s < 3; s++) { const q = s / 3 * TAU, cx = Math.cos(q), cy = Math.sin(q), t = r * .36, W = w * (1 - t * .55), n = [a[0] * cx + b[0] * cy, a[1] * cx + b[1] * cy, a[2] * cx + b[2] * cy]; this.vert([0, 1, 2].map(i => o[i] + d[i] * len * t + g[i] * len * t * t * .75 + n[i] * W), n, [...col, .9], part, 2); }
    const tip = this.vert([0, 1, 2].map(i => o[i] + d[i] * len + g[i] * len * .75), d, [...col, .9], part, 2); for (let s = 0; s < 3; s++) { const u = (s + 1) % 3; for (const o of [B, B + 3]) this.i.push(o + s, o + u, o + 3 + s, o + u, o + 3 + u, o + 3 + s); this.i.push(B + 6 + s, B + 6 + u, tip); } }
  geometry() { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('aCol', new T.Float32BufferAttribute(this.c, 4)); g.setAttribute('aKind', new T.Float32BufferAttribute(this.k, 3)); g.setIndex(this.p.length / 3 > 65535 ? new T.BufferAttribute(new Uint32Array(this.i), 1) : new T.BufferAttribute(new Uint16Array(this.i), 1)); return g; }
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
const BOX = { meso: [[-.38, .03, -.45], [.38, .46, .3]], waist: [[-.26, .03, -.26], [.26, .34, .38]], gaster: [[-.2, .02, -.64], [.2, .38, -.1]], head: [[-.24, .04, .12], [.24, .36, .48]] };
const bounds = (f, [lo, hi]) => { // shrink the box to the part, so the grid is spent on the animal
  const n = 20, a = [9, 9, 9], b = [-9, -9, -9], s = [0, 1, 2].map(i => (hi[i] - lo[i]) / n); for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) for (let k = 0; k <= n; k++) { const p = [lo[0] + i * s[0], lo[1] + j * s[1], lo[2] + k * s[2]]; if (f(...p) < Math.max(...s) * .9) for (let q = 0; q < 3; q++) { a[q] = Math.min(a[q], p[q] - s[q]); b[q] = Math.max(b[q], p[q] + s[q]); } } return [a, b]; };
const LEVEL = [ // close up, near, far
  { cell: .0062, legs: [12, 14], ant: [10, 26], eye: [18, 12], hair: 1, tooth: 1 }, { cell: .018, legs: [6, 6], ant: [5, 8], eye: [8, 6], hair: .06, tooth: 1 }, { cell: .034, legs: [4, 2], ant: [3, 3], eye: [5, 3], hair: 0, tooth: 0 }];
export const buildInsect = (name, level) => { const g = growInsect(name, level); let r; while (!(r = g.next()).done); return r.value; };
function* growInsect(name, level) { // in steps, so that a page can keep moving while animals are being made
  const s = SPECIES[name], L = LEVEL[level], B = new Builder(), R = rng(name.length * 77 + 5), hc = C(s.hair.col), H = Math.round(s.hair.n * L.hair);
  const part = (f, id, key, share) => { if (!f) return; const g = (x, y, z) => f(x, y, z), [a, b] = bounds(g, BOX[key]), cell = level === 2 ? Math.min(L.cell, Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 7) : L.cell * (Math.max(b[0] - a[0], b[2] - a[2]) > .5 ? 1.5 : 1), r = B.solid(g, a.map(v => v - cell), b.map(v => v + cell), cell, id, (x, y, z) => { const c = s.col(key, x, y, z), v = 1 + .22 * noise(x * 26, y * 26, z * 26); return [c[0] * v, c[1] * v, c[2] * v, c[3]]; }); if (H) B.hairs(Math.round(H * share), s.hair.len, hc, R, r, id); };
  part(s.meso, PART.meso, 'meso', .3); yield; part(s.waistF, PART.waist, 'waist', .06); part(s.gaster, PART.gaster, 'gaster', .4); yield; part(s.head, PART.head, 'head', .24); yield;
  for (const [ex, ey, ez, er, a = .62, b = 1, c = 1.15] of s.eyes) for (const side of [1, -1]) { const g = new T.SphereGeometry(1, L.eye[0], L.eye[1]), P = g.attributes.position, b0 = B.p.length / 3; for (let i = 0; i < P.count; i++) { const n = [P.getX(i), P.getY(i), P.getZ(i)]; B.vert([side * ex + n[0] * er * a, ey + n[1] * er * b, ez + n[2] * er * c], n, name === 'wasp' ? [.03, .018, .01, 0] : [.008, .007, .007, 0], PART.head, 1); } for (const i of g.index.array) B.i.push(b0 + i); }
  if (s.jaws) for (const side of [1, -1]) jaw(B, s, side, L, (x, y, z) => s.col('jaw', x, y, z));
  const ac = s.col('ant', 0, 0, 0), lc = s.col('leg', 0, 0, 0), dark = c => [c[0] * .55, c[1] * .5, c[2] * .5, c[3] * .7];
  for (const side of [0, 1]) { const w = s.funR; B.tube(PART.scapeL + side, t => w * (.72 + .5 * t * t) * (t > .985 ? .5 : 1), L.ant[0], Math.max(2, L.ant[1] >> 2), t => t < .06 ? dark(ac) : ac); const beads = 10; B.tube(PART.funL + side, t => w * (.62 + .62 * smooth(.3, .95, t)) * (level < 2 ? .8 + .2 * m(Math.sin(t * beads * Math.PI)) : 1) * (t > .97 ? .55 : 1), L.ant[0], level ? L.ant[1] : 60, () => ac); if (!level) for (let h = 0; h < 110; h++) { const t = R(), a = R() * TAU, r = w * .8; B.bristle([Math.cos(a) * r, Math.sin(a) * r, t], [Math.cos(a) * .75, Math.sin(a) * .75, 1.6], .012, hc, PART.funL + side, .0008); } }
  const [r1, r2, r3] = s.legR, sides = L.legs[0], rings = L.legs[1];
  for (let leg = 0; leg < 6; leg++) { const id = 20 + leg * 4, k = leg > 3 ? 1.12 : 1; B.tube(id, t => r1 * 1.15 * (1.05 - .35 * t), sides, 2, () => lc); B.tube(id + 1, t => k * r1 * (.52 + .5 * Math.sin(clamp(t * 1.12) * Math.PI * .86 + .22)) * (t < .03 || t > .985 ? .75 : 1), sides, rings, t => t > .93 ? dark(lc) : t < .08 ? dark(lc) : [...s.col('leg', 0, 1, 0)].map((v, i) => i < 3 ? mix(lc[i], v, .5) : lc[3])); B.tube(id + 2, t => k * r2 * (.66 + .5 * smooth(0, .75, t)) * (t > .985 ? .7 : 1), sides, rings, t => t < .06 ? dark(lc) : lc); B.tube(id + 3, t => r3 * (t < .42 ? 1.1 : .82 + .3 * m(Math.sin((t - .42) * 13.5))) * (t > .97 ? .6 : 1), Math.max(3, sides - 3), level === 2 ? 1 : level ? 5 : 16, () => lc);
    if (H) for (let h = 0; h < (level ? 6 : 70); h++) { const seg = 1 + (R() * 2.4 | 0), t = R() * .95, a = R() * TAU, r = [0, r1 * .8, r2 * .9, r3][Math.min(3, seg)]; B.bristle([Math.cos(a) * r, Math.sin(a) * r, t], [Math.cos(a) * .7, Math.sin(a) * .7, 2.4], s.hair.len * .55, hc, id + Math.min(3, seg), .0011); }
    if (level === 0) for (const c of [1, -1]) B.bristle([c * r3 * .4, 0, .98], [c * .55, -.35, 2.2], .03, [.1, .04, .02], id + 3, .0034); }
  return B.geometry();
}
function jaw(B, s, side, L, col) { // a flat curved blade with teeth on the inner edge, drawn as an outline and given thickness
  const { len, w, teeth, trap } = s.jaws, [jx, jy, jz] = s.jaw, N = L.tooth ? teeth * 6 + 8 : 4, id = side > 0 ? PART.jawL : PART.jawR, out = [], inn = [];
  for (let i = 0; i <= N; i++) { const t = i / N; if (trap) { out.push([w * (.6 - .5 * t), len * t]); inn.push([-w * (.5 - .1 * t) - (t > .9 ? (t - .9) * len * 1.6 : 0) - (L.tooth ? .1 * w * m(Math.sin(t * 22)) : 0), len * t]); } else { const curve = Math.sin(t * Math.PI * .5); out.push([w * .62 * (1 - curve * curve * 1.5), len * t]); const tooth = L.tooth ? (1 - ((t * teeth) % 1)) * len * .1 * smooth(.25, .4, t) : 0; inn.push([-w * (.25 + .75 * smooth(0, .4, t)) - tooth - w * .1 * t, len * (t * .93 + .02)]); } }
  const b = B.p.length / 3, th = trap ? w * .55 : w * .36; for (const face of [1, -1]) for (let i = 0; i <= N; i++) { const t = i / N, h = th * (1 - t * .7); for (const [q, e] of [[out[i], .1], [inn[i], .12], [[(out[i][0] + inn[i][0]) / 2, out[i][1]], 1]]) B.vert([side * (jx + q[0]), jy + face * h * e, jz + q[1]], norm([side * (e === 1 ? 0 : q === out[i] ? .7 : -.7), face, 0]), col(0, 0, q[1]), id, 0, .8); }
  const row = 3 * (N + 1), quad = (a, c, d, e, f) => f ? B.i.push(a, c, d, a, d, e) : B.i.push(a, d, c, a, e, d); for (let i = 0; i < N; i++) { const o = b + i * 3; for (let f = 0; f < 2; f++) { const q = o + f * row, flip = (f === 0) === (side > 0); quad(q, q + 2, q + 5, q + 3, !flip); quad(q + 2, q + 1, q + 4, q + 5, !flip); } quad(o, o + 3, o + row + 3, o + row, side > 0); quad(o + 1, o + 4, o + row + 4, o + row + 1, side < 0); }
}
export function buildWings(name) { // four panes with veins; "aKind" says which wing
  const w = SPECIES[name].wing; if (!w) return null; const P = [], N = [], U = [], K = [], I = [];
  for (const [id, len, chord, z] of [[0, w.fore, w.fore * .3, 0], [1, w.fore, w.fore * .3, 0], [2, w.hind, w.hind * .32, -.06], [3, w.hind, w.hind * .32, -.06]]) { const nx = 22, nz = 7, b = P.length / 3; for (let i = 0; i <= nx; i++) for (let k = 0; k <= nz; k++) { const t = i / nx, v = k / nz, lead = chord * .18 * Math.sin(t * 2.2), width = chord * Math.pow(Math.sin(Math.PI * clamp(.06 + t * .9)), .62) * (.35 + .75 * t); P.push(t * len, .006 * Math.sin(v * 9 + t * 5), z + lead - width * v); N.push(0, 1, 0); U.push(t, v); K.push(id, len, chord); } for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const a = b + i * (nz + 1) + k; I.push(a, a + 1, a + nz + 1, a + 1, a + nz + 2, a + nz + 1); } }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('aKind', new T.Float32BufferAttribute(K, 3)); g.setIndex(I); return g;
}

/* ---------- posing, on the graphics card ---------- */
const INSTANCE = `attribute vec4 iPS,iQ,iA,iB,iC,iD;
vec3 qrot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}
vec3 rz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
uniform float uTime;`;
const POSE = `${INSTANCE}
attribute vec4 aCol;attribute vec3 aKind;varying vec4 vCol;varying vec3 vRest;varying vec3 vMat;varying float vUnder;
uniform vec3 uHip[3],uFoot[3],uSeg[3],uNeck,uWaist,uJaw,uScapeAt;uniform vec2 uAnt;
void tubeAt(vec3 a,vec3 b,vec3 p,vec3 n,inout vec3 P,inout vec3 N){vec3 d=b-a;float l=max(length(d),1e-4);d/=l;vec3 r=abs(d.y)>.96?vec3(0,0,1):vec3(0,1,0);vec3 s=normalize(cross(r,d)),u=cross(d,s);P=a+d*l*p.z+s*p.x+u*p.y;N=normalize(s*n.x+u*n.y+d*n.z);}
void insect(vec3 p,vec3 n,out vec3 P,out vec3 N){
  float part=aKind.x,ph=iA.x,go=iA.y,sd=iA.z,tuck=iA.w,t=uTime+sd*37.;P=p;N=n;vRest=p;vCol=aCol;vCol.rgb*=iC.rgb;vCol.rgb=mix(vCol.rgb,vec3(.82,.7,.5),iD.w*(1.-step(.5,aKind.y)*step(aKind.y,1.5)*.85));vCol.a=max(vCol.a,iD.w*.8);vMat=vec3(aKind.y,aKind.z,part);
  float bob=go*.008*sin(ph*12.566+1.)+.003*sin(t*1.3)*(1.-go);
  if(part>19.5){int k=int(part+.5)-20,leg=k/4,seg=k-leg*4,pair=leg/2;float side=leg-pair*2==0?1.:-1.;vRest=vec3(p.xy,p.z*.25+float(k)*.37);
    float g=mod(float(pair)+(side>0.?0.:1.),2.),q=fract(ph+.5*g+.04*float(pair)),off,up=0.;
    if(q<${DUTY})off=.5-q/${DUTY};else{float s=(q-${DUTY})/${(1 - DUTY).toFixed(3)};off=-.5+s*s*(3.-2.*s);up=sin(3.1416*s);}
    vec3 hip=uHip[pair]*vec3(side,1,1);hip.y+=bob;vec3 rest=uFoot[pair]*vec3(side,1,1);rest.xz*=1.+.07*sin(sd*91.+float(k-seg)*3.3);vec3 foot=rest+vec3(0,up*.075*go,off*${STRIDE.toFixed(3)}*go);
    float fid=(1.-go)*smoothstep(.93,1.,sin(t*.9+float(leg)*2.1));foot+=vec3(0,.05,.05)*fid*sin(t*9.);
    vec3 curl=hip+vec3(side*(.09+.03*float(pair)),-.13-.03*sin(sd*40.+float(leg)),(1.-float(pair))*.1);foot=mix(foot,curl,tuck);
    vec3 o=foot-hip;o.y=0.;o=normalize(o+vec3(side*1e-3,0,0));float tar=uSeg[pair].z;vec3 ank=foot-o*tar*.9+vec3(0,tar*.34,0);if(tuck>.0)ank=mix(ank,foot+vec3(side*.05,tar*.6,0),tuck);
    vec3 c=hip+normalize(o*.75+vec3(0,-.55,0))*.05,d=ank-c;float a=uSeg[pair].x,b=uSeg[pair].y,l=clamp(length(d),abs(a-b)+.02,(a+b)*.998);d=normalize(d);ank=c+d*l;float x=(a*a-b*b+l*l)/(2.*l),h=sqrt(max(a*a-x*x,0.));vec3 w=vec3(o.x*.25,1.,o.z*.25);w=normalize(w-d*dot(w,d));vec3 knee=c+d*x+w*h;
    if(seg==0)tubeAt(hip,c,p,n,P,N);else if(seg==1)tubeAt(c,knee,p,n,P,N);else if(seg==2)tubeAt(knee,ank,p,n,P,N);else tubeAt(ank,foot,p,n,P,N);
  }else{
    if(part>8.5){float br=1.+.012*sin(t*2.1);vec3 c=p-uWaist;c*=br;c.xy*=1.+iC.w;c.z*=1.+iC.w*.9;P=uWaist+rx(c,iB.w);N=rx(n,iB.w);}
    else if(part>7.5){vec3 c=p-uWaist*vec3(1,1,.4);P=uWaist*vec3(1,1,.4)+rx(c,iB.w*.5);N=rx(n,iB.w*.5);}
    else if(part>.5){
      float side=mod(part,2.)<.5?1.:-1.;
      if(part>5.5||part>3.5){float touch=iD.z;vec3 at=uScapeAt*vec3(side,1,1);float a1=side*(.78+.22*sin(t*2.1+side)-.5*touch),e1=.42+.2*sin(t*1.7+side*2.);vec3 d1=vec3(sin(a1)*cos(e1),sin(e1),cos(a1)*cos(e1)),el=at+d1*uAnt.x;
        if(part<5.5)tubeAt(at,el,p,n,P,N);else{float q=p.z,a2=side*(.12+.42*sin(t*2.6+side*1.3)*(1.-.6*touch))-side*.25*q*.5,e2=-.62+.3*sin(t*3.1+side*2.2)-.5*q+touch*.45;vec3 d2=vec3(sin(a2)*cos(e2),sin(e2),cos(a2)*cos(e2));vec3 mid=el+d2*uAnt.y*q;vec3 r=normalize(cross(vec3(0,1,0),d2)),u=cross(d2,r);P=mid+r*p.x+u*p.y;N=normalize(r*n.x+u*n.y+d2*n.z);}vRest=vec3(p.xy,p.z*.3+part);}
      else if(part>1.5){vec3 at=uJaw*vec3(side,1,1);float o=side*(iB.z+.05*sin(t*1.9)*step(iB.z,.6));P=at+ry(p-at,o);N=ry(n,o);}
      float yaw=iB.x+.1*sin(t*.7)*(1.-go*.6),pit=iB.y+.05*sin(t*1.1);P=uNeck+ry(rx(P-uNeck,-pit),yaw);N=ry(rx(N,-pit),yaw);}
    P.y+=bob;}
  vUnder=smoothstep(-.9,.35,N.y);P=qrot(iQ,P)*iPS.w+iPS.xyz;N=qrot(iQ,N);}
`;
const SURFACE = `varying vec4 vCol;varying vec3 vRest;varying vec3 vMat;varying float vUnder;uniform float uRough,uShine;
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float cells(vec3 p){p-=.5;vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=0;x<=1;x++)for(int y=0;y<=1;y++)for(int z=0;z<=1;z++){vec3 g=vec3(x,y,z),o=vec3(h31(i+g),h31(i+g+7.3),h31(i+g+13.7))*.6-.3,r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;}else b=min(b,d);}return sqrt(b)-sqrt(a);}
vec3 bump(vec3 n,vec2 dh,vec3 v){vec3 sx=dFdx(v),sy=dFdy(v),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);vec3 g=sign(det)*(dh.x*r1+dh.y*r2);return normalize(abs(det)*n-g);}
float skin(vec3 p){return (min(cells(p*150.)*1.5,.55)*uRough+.5*vn(p*210.)+.5*vn(p*60.))*.0009;}
float facet(vec3 p){return min(cells(p*420.)*2.,.55)*.0011;}`;
const time = { value: 0 }; export const insectClock = time;
function dress(mat, s, fine) {
  const v = a => new T.Vector3(...a), u = { uTime: time, uHip: { value: s.hip.map(v) }, uFoot: { value: s.foot.map(v) }, uSeg: { value: s.seg.map(v) }, uNeck: { value: v(s.neck) }, uWaist: { value: v(s.waist) }, uJaw: { value: v(s.jaw) }, uScapeAt: { value: v(s.scapeAt) }, uAnt: { value: new T.Vector2(s.scape, s.fun) }, uRough: { value: s.rough }, uShine: { value: s.shine } };
  mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + POSE).replace('#include <beginnormal_vertex>', 'vec3 wP,wN;insect(position,normal,wP,wN);vec3 objectNormal=wN;').replace('#include <begin_vertex>', mat.isMeshDepthMaterial ? 'vec3 wP,wN;insect(position,normal,wP,wN);vec3 transformed=wP;' : 'vec3 transformed=wP;');
    if (mat.isMeshDepthMaterial) return;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + SURFACE)
      .replace('#include <color_fragment>', `diffuseColor.rgb=vCol.rgb*(.8+.4*vn(vRest*38.));`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=uShine+.16*(vn(vRest*70.)-.3)+.1*(1.-vMat.y);if(vMat.x>.5)roughnessFactor=vMat.x>1.5?.38:.07;bool jaw=vMat.z>1.5&&vMat.z<3.5;if(jaw)roughnessFactor=.46;`)
      .replace('#include <normal_fragment_maps>', fine ? `if(vMat.x<.5){float w=length(fwidth(vRest))*150.,k=1.-smoothstep(.35,1.1,w);if(k>.01){float h=skin(vRest);normal=bump(normal,vec2(skin(vRest+dFdx(vRest))-h,skin(vRest+dFdy(vRest))-h)*k*IPS,-vViewPosition);}}else if(vMat.x<1.5){float w=length(fwidth(vRest))*420.,k=1.-smoothstep(.4,1.2,w);if(k>.01){float h=facet(vRest);normal=bump(normal,vec2(facet(vRest+dFdx(vRest))-h,facet(vRest+dFdy(vRest))-h)*k*IPS,-vViewPosition);}}` : '')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
float ao=vMat.y*mix(.42,1.,vUnder);if(jaw)ao*=.45;reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;
#if NUM_DIR_LIGHTS>0
{vec3 L=directionalLights[0].direction;float back=pow(saturate(dot(-geometryViewDir,L)*.6+.4),3.)*.9+.25*saturate(-dot(normal,L)*.5+.5);vec3 warm=pow(max(vCol.rgb,vec3(.004)),vec3(.62))*vec3(1.25,.8,.45);reflectedLight.directDiffuse+=vCol.a*back*warm*directionalLights[0].color*.2;}
#endif`);
    sh.fragmentShader = sh.fragmentShader.replaceAll('IPS', 'uScale'); sh.uniforms.uScale = { value: 1 }; sh.fragmentShader = sh.fragmentShader.replace('uniform float uRough,uShine;', 'uniform float uRough,uShine,uScale;'); };
  mat.customProgramCacheKey = () => (mat.isMeshDepthMaterial ? 'insect-depth' : 'insect' + fine) + mat.type; return mat;
}

/* ---------- the herd: say where each animal is, every frame, and it picks the right level of detail ---------- */
const F = 24, GHOST = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false });
class Pool { // one species at one level of detail
  constructor(herd, name, level, cap, g = buildInsect(name, level)) { this.cap = cap; this.n = 0; this.data = new Float32Array(cap * F); this.buf = new T.InstancedInterleavedBuffer(this.data, F, 1); this.buf.setUsage(T.DynamicDrawUsage); const s = SPECIES[name]; this.bind(g);
    const fine = level === 0, M = level < 2 ? T.MeshPhysicalMaterial : T.MeshStandardMaterial, mat = dress(new M({ roughness: s.shine, metalness: 0, ...(level < 2 ? { clearcoat: .3, clearcoatRoughness: .32, specularIntensity: .8 } : {}) }), s, fine), mesh = this.mesh = new T.Mesh(g, mat); mesh.frustumCulled = false; mesh.castShadow = level === 2; mesh.receiveShadow = true; if (level < 2) { const sg = buildInsect(name, 2); this.bind(sg); const sh = this.caster = new T.Mesh(sg, GHOST); sh.customDepthMaterial = dress(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), s, false); sh.castShadow = true; sh.frustumCulled = false; sh.visible = false; herd.group.add(sh); } mesh.customDepthMaterial = dress(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), s, false); mesh.visible = false; herd.group.add(mesh);
    if (s.wing && name !== 'queen') { const w = buildWings(name); this.bind(w); const wm = new T.Mesh(w, wingMaterial(s)); wm.frustumCulled = false; wm.renderOrder = 5; wm.visible = false; this.wings = wm; herd.group.add(wm); } }
  bind(g) { ['iPS', 'iQ', 'iA', 'iB', 'iC', 'iD'].forEach((k, i) => g.setAttribute(k, new T.InterleavedBufferAttribute(this.buf, 4, i * 4))); }
  flush() { const g = this.mesh.geometry; g.instanceCount = this.n; this.mesh.visible = this.n > 0; if (this.caster) { this.caster.geometry.instanceCount = this.n; this.caster.visible = this.n > 0; } if (this.wings) { this.wings.geometry.instanceCount = this.n; this.wings.visible = this.n > 0; } if (this.n) { this.buf.clearUpdateRanges(); this.buf.addUpdateRange(0, this.n * F); this.buf.needsUpdate = true; } }
}
function wingMaterial(s) {
  const mat = new T.MeshPhysicalMaterial({ color: s.wing.wasp ? '#c9a06a' : '#d8c8a8', roughness: .22, metalness: 0, transparent: true, opacity: .34, side: T.DoubleSide, depthWrite: false, iridescence: 1, iridescenceIOR: 1.5, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 420, envMapIntensity: 1.4 });
  mat.onBeforeCompile = sh => { sh.uniforms.uTime = time; sh.uniforms.uAt = { value: new T.Vector3(...s.wing.at) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
${INSTANCE}
attribute vec3 aKind;uniform vec3 uAt;varying vec2 vW;varying float vHind,vOpen;
void wing(vec3 p,vec3 n,out vec3 P,out vec3 N){float side=mod(aKind.x,2.)<.5?1.:-1.,hind=step(1.5,aKind.x),t=p.x/aKind.y;vW=uv;vHind=hind;float open=iD.x;vOpen=1.+.55*open;float fl=sin(iD.y-hind*.5-t*.7),lift=mix(.05-hind*.03,.12+1.02*fl,open),sweep=mix(1.42-hind*.02,.16+hind*.35+.18*cos(iD.y),open),tw=mix(0.,.5*cos(iD.y-t*.8),open);
vec3 q=p,m=n;q=rx(q,tw);m=rx(m,tw);q=ry(q,sweep);m=ry(m,sweep);q=rz(q,lift+mix(0.,.18*t*t*cos(iD.y),open));m=rz(m,lift);q.x*=side;m.x*=side;P=uAt*vec3(side,1,1)+q+vec3(0,(1.-open)*(.02+.012*side-.012*hind),0);N=m;P=qrot(iQ,P)*iPS.w+iPS.xyz;N=normalize(qrot(iQ,N));}`).replace('#include <beginnormal_vertex>', 'vec3 wP,wN;wing(position,normal,wP,wN);vec3 objectNormal=wN;').replace('#include <begin_vertex>', 'vec3 transformed=wP;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vW;varying float vHind,vOpen;float ln(float d,float w){float f=fwidth(d)*.9+w;return 1.-smoothstep(f*.45,f,abs(d));}`).replace('#include <color_fragment>', `float t=vW.x,v=vW.y;float ve=ln(v-.03,.03);ve=max(ve,ln(v-.28-.1*sin(t*3.),.018));ve=max(ve,ln(v-.55-.12*sin(t*2.6+.4),.016)*step(t,.86));ve=max(ve,ln(v-.8+.1*t,.014)*step(t,.6));ve=max(ve,ln(t-.42-.12*v,.012)*step(v,.6));ve=max(ve,ln(t-.66+.1*v,.012)*step(v,.34));ve=max(ve,ln(t-.24-.06*v,.012)*step(.28,v));float spot=smoothstep(.09,.03,length(vec2((t-.68)*1.,(v-.06)*.35)));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.04,.015),max(ve,spot*.9)*.9);diffuseColor.a=clamp(diffuseColor.a*(.75+.25*sin(t*40.+v*9.))*vOpen+max(ve,spot)*.62,0.,1.);`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
{float back=pow(saturate(dot(-geometryViewDir,directionalLights[0].direction)*.7+.3),4.);reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*(back*1.5+.07)*vOpen;}
#endif`); };
  mat.customProgramCacheKey = () => 'wing'; return mat;
}
export class Herd {
  constructor(scene, { near = 16, mid = 300, far = 3200 } = {}) { this.group = new T.Group(); scene.add(this.group); this.caps = [near, mid, far]; this.pools = new Map(); this.cam = new T.Vector3(); this.planes = []; this.k = 1; this.total = 0; this.levels = [240, 46]; }
  // build a species ahead of time; call between frames
  *ready(name, levels = [2, 1, 0]) { for (const l of levels) { const key = name + l; if (this.pools.has(key)) continue; const g = yield* growInsect(name, l); if (!this.pools.has(key)) this.pools.set(key, new Pool(this, name, l, this.caps[l], g)); yield; } }
  has(name) { return this.pools.has(name + 2); }
  begin(camera, height, dt) { time.value += dt; this.total = 0; for (const p of this.pools.values()) p.n = 0; camera.getWorldPosition(this.cam); const f = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); this.planes = f.planes; this.k = height / (2 * Math.tan(camera.fov * Math.PI / 360)); }
  // o: { yaw, pitch, jaw, gaster, tint: [r,g,b], swell, wing, flap, touch, tuck }
  put(name, x, y, z, qx, qy, qz, qw, size, phase, go, seed, o = EMPTY) {
    const dx = x - this.cam.x, dy = y - this.cam.y, dz = z - this.cam.z, r = size * 1.1; for (const p of this.planes) if (p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant < -r * 2.2) return; // off screen
    const px = size * this.k / Math.max(.2, Math.sqrt(dx * dx + dy * dy + dz * dz)); let l = px > this.levels[0] ? 0 : px > this.levels[1] ? 1 : 2, p = null; for (; l < 3; l++) { p = this.pools.get(name + l); if (p && p.n < p.cap) break; p = null; } if (!p) return; const d = p.data, i = p.n++ * F, t = o.tint || ONE; this.total++;
    d[i] = x; d[i + 1] = y; d[i + 2] = z; d[i + 3] = size; d[i + 4] = qx; d[i + 5] = qy; d[i + 6] = qz; d[i + 7] = qw; d[i + 8] = phase; d[i + 9] = go; d[i + 10] = seed; d[i + 11] = o.tuck || 0; d[i + 12] = o.yaw || 0; d[i + 13] = o.pitch || 0; d[i + 14] = o.jaw || 0; d[i + 15] = o.gaster || 0; d[i + 16] = t[0]; d[i + 17] = t[1]; d[i + 18] = t[2]; d[i + 19] = o.swell || 0; d[i + 20] = o.wing || 0; d[i + 21] = o.flap || 0; d[i + 22] = o.touch || 0; d[i + 23] = o.pale || 0; }
  end() { for (const p of this.pools.values()) p.flush(); }
}
const EMPTY = {}, ONE = [1, 1, 1];
// An orientation from "which way am I facing" and "which way is up here". Writes into q = [x, y, z, w].
export function stand(q, fx, fy, fz, ux, uy, uz) {
  let d = fx * ux + fy * uy + fz * uz; fx -= ux * d; fy -= uy * d; fz -= uz * d; d = Math.hypot(fx, fy, fz); if (d < 1e-5) { fx = 1; fy = 0; fz = 0; d = ux; fx -= ux * d; fy -= uy * d; fz -= uz * d; d = Math.hypot(fx, fy, fz) || 1; } fx /= d; fy /= d; fz /= d;
  const rx = uy * fz - uz * fy, ry = uz * fx - ux * fz, rz = ux * fy - uy * fx, tr = rx + uy + fz; let s;
  if (tr > 0) { s = .5 / Math.sqrt(tr + 1); q[3] = .25 / s; q[0] = (uz - fy) * s; q[1] = (fx - rz) * s; q[2] = (ry - ux) * s; }
  else if (rx > uy && rx > fz) { s = 2 * Math.sqrt(1 + rx - uy - fz); q[3] = (uz - fy) / s; q[0] = .25 * s; q[1] = (ux + ry) / s; q[2] = (fx + rz) / s; }
  else if (uy > fz) { s = 2 * Math.sqrt(1 + uy - rx - fz); q[3] = (fx - rz) / s; q[0] = (ux + ry) / s; q[1] = .25 * s; q[2] = (fy + uz) / s; }
  else { s = 2 * Math.sqrt(1 + fz - rx - uy); q[3] = (ry - ux) / s; q[0] = (fx + rz) / s; q[1] = (fy + uz) / s; q[2] = .25 * s; }
  return q;
}
