/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every insect in the world, by its measurements and colours.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth, noise, smin, smax, egg, ball, bone, TAU } from './shape.js';

export const C = (h) => {
    const c = new T.Color(h);
    return [c.r, c.g, c.b];
  },
  blend = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const m = Math.abs; // most parts are mirrored: work on |x|
export const STRIDE = 0.36,
  DUTY = 0.62,
  CYCLE = STRIDE / DUTY; // body lengths covered by one full step cycle

/* ---------- species. +z is forward, y is up, the body is about one unit long, feet on y = 0 ---------- */
const base = {
  neck: [0, 0.2, 0.17],
  waist: [0, 0.175, -0.1],
  jaw: [0.05, 0.178, 0.39],
  scapeAt: [0.034, 0.245, 0.375],
  scape: 0.24,
  fun: 0.3,
  funR: 0.0095,
  hip: [
    [0.034, 0.155, 0.115],
    [0.036, 0.15, 0.055],
    [0.034, 0.15, -0.005],
  ],
  foot: [
    [0.25, 0, 0.34],
    [0.37, 0, 0.06],
    [0.3, 0, -0.34],
  ],
  seg: [
    [0.2, 0.19, 0.17],
    [0.23, 0.22, 0.2],
    [0.27, 0.28, 0.23],
  ],
  legR: [0.021, 0.0135, 0.0075],
  hair: { n: 2400, len: 0.04, col: '#b8763e' },
  wing: null,
  eyes: [[0.112, 0.23, 0.315, 0.018]],
  size: 1,
};

const attaBody = {
  meso: (x, y, z) => {
    x = m(x);
    let d = egg(x, y, z, 0, 0.195, 0.112, 0.06, 0.055, 0.062);
    d = smin(d, egg(x, y, z, 0, 0.192, 0.045, 0.047, 0.044, 0.05), 0.035);
    d = smin(d, egg(x, y, z, 0, 0.178, -0.035, 0.042, 0.04, 0.062), 0.04);
    d = smin(d, bone(x, y, z, 0.02, 0.15, 0.1, 0.022, 0.15, -0.01, 0.03, 0.028), 0.03);
    d = smin(d, bone(x, y, z, 0.044, 0.215, 0.125, 0.095, 0.262, 0.155, 0.013, 0.0025), 0.018);
    d = smin(d, bone(x, y, z, 0.028, 0.222, 0.06, 0.05, 0.283, 0.058, 0.012, 0.0025), 0.016);
    d = smin(d, bone(x, y, z, 0.024, 0.2, -0.055, 0.046, 0.262, -0.112, 0.012, 0.0025), 0.016);
    return smin(d, bone(x, y, z, 0, 0.2, 0.15, 0, 0.205, 0.19, 0.03, 0.024), 0.02);
  },
  waistF: (x, y, z) => {
    x = m(x);
    let d = bone(x, y, z, 0, 0.165, -0.085, 0, 0.17, -0.13, 0.018, 0.022);
    d = smin(d, egg(x, y, z, 0, 0.188, -0.137, 0.028, 0.034, 0.024), 0.02);
    d = smin(d, egg(x, y, z, 0, 0.182, -0.19, 0.042, 0.038, 0.03), 0.016);
    return smin(d, bone(x, y, z, 0.016, 0.205, -0.14, 0.024, 0.232, -0.146, 0.008, 0.002), 0.01);
  },
  gaster: (x, y, z) => {
    const t = (z + 0.32) / 0.125,
      seg = 0.0035 * Math.sin(clamp(t * 2.2 + 2, 0, 9) * 3.1);
    return (
      smin(
        egg(x, y, z, 0, 0.185, -0.325, 0.104, 0.1, 0.122),
        egg(x, y, z, 0, 0.182, -0.225, 0.05, 0.045, 0.04),
        0.04,
      ) +
      seg +
      0.0022 * noise(x * 60, y * 60, z * 60)
    );
  },
};
const attaHead = (s) => (x, y, z) => {
  x = m(x);
  let d = egg(x, y, z, 0.058 * s, 0.222, 0.262, 0.07 * s, 0.074 * s, 0.084);
  d = smin(d, egg(x, y, z, 0, 0.205, 0.325, 0.088 * s, 0.064 * s, 0.078), 0.05);
  d = smax(d, -egg(x, y, z, 0, 0.28, 0.175, 0.02, 0.07, 0.045), 0.03);
  d = smin(d, bone(x, y, z, 0.078 * s, 0.27, 0.23, 0.108 * s, 0.308, 0.175, 0.013, 0.002), 0.02);
  d = smin(d, bone(x, y, z, 0.036, 0.262, 0.36, 0.05, 0.262, 0.31, 0.011, 0.008), 0.014);
  return smax(d, -ball(x, y, z, 0.036, 0.252, 0.392, 0.016), 0.008);
};
const roundHead =
  (w, h, l, back = 0, z0 = 0.285) =>
  (x, y, z) => {
    x = m(x);
    let d = egg(x, y, z, 0, 0.205, z0, w, h, l);
    d = smin(d, egg(x, y, z, w * 0.42, 0.212, z0 - l * 0.38, w * 0.62, h * 0.86, l * 0.56), 0.04);
    d = smin(d, egg(x, y, z, 0, 0.19, z0 + l * 0.62, w * 0.62, h * 0.62, l * 0.44), 0.035);
    if (back) d = smax(d, -egg(x, y, z, 0, 0.24, z0 - l * 1.18, w * 0.5, h, l * 0.3), 0.02);
    d = smin(
      d,
      bone(x, y, z, 0.022, 0.2 + h * 0.62, z0 + l * 0.45, 0.03, 0.2 + h * 0.8, z0 + l * 0.08, 0.009, 0.005),
      0.012,
    );
    return smax(d, -ball(x, y, z, 0.034, 0.2 + h * 0.56, z0 + l * 0.62, 0.012), 0.008);
  };
const smoothBody = (gw, gh, gl, gz, scale = 0.05) => ({
  meso: (x, y, z) => {
    x = m(x);
    let d = egg(x, y, z, 0, 0.195, 0.112, 0.056, 0.052, 0.062);
    d = smin(d, egg(x, y, z, 0, 0.19, 0.05, 0.044, 0.044, 0.048), 0.024);
    d = smin(d, egg(x, y, z, 0, 0.18, -0.03, 0.042, 0.043, 0.056), 0.02);
    d = smin(d, bone(x, y, z, 0.018, 0.155, 0.1, 0.02, 0.152, -0.01, 0.03, 0.028), 0.03);
    return smin(d, bone(x, y, z, 0, 0.2, 0.15, 0, 0.205, 0.19, 0.03, 0.022), 0.02);
  },
  waistF: (x, y, z) => {
    let d = bone(x, y, z, 0, 0.16, -0.075, 0, 0.165, -0.135, 0.017, 0.016);
    return smin(d, egg(x, y, z, 0, 0.185, -0.105, scale * 0.8, scale * 1.1, 0.014), 0.02);
  },
  gaster: (x, y, z) => {
    const t = (z - gz) / gl,
      s = 0.0045 * Math.sin(clamp((t + 1) * 2.1, 0, 4.2) * TAU * 0.5);
    return (
      smin(
        egg(x, y, z, 0, 0.185, gz, gw, gh, gl),
        egg(x, y, z, 0, 0.172, gz + gl * 0.86, gw * 0.4, gh * 0.4, gl * 0.25),
        0.04,
      ) + s
    );
  },
});
const slim = {
  meso: (x, y, z) => {
    x = m(x);
    let d = egg(x, y, z, 0, 0.2, 0.125, 0.042, 0.043, 0.07);
    d = smin(d, bone(x, y, z, 0, 0.185, 0.06, 0, 0.178, -0.02, 0.022, 0.024), 0.03);
    d = smin(d, egg(x, y, z, 0, 0.185, -0.05, 0.034, 0.036, 0.05), 0.03);
    d = smin(d, bone(x, y, z, 0.014, 0.165, 0.1, 0.016, 0.158, -0.02, 0.024, 0.022), 0.02);
    return smin(d, bone(x, y, z, 0, 0.205, 0.17, 0, 0.21, 0.215, 0.022, 0.016), 0.02);
  },
  waistF: (x, y, z) => {
    const d = bone(x, y, z, 0, 0.165, -0.085, 0, 0.168, -0.165, 0.013, 0.014);
    return smin(d, egg(x, y, z, 0, 0.18, -0.13, 0.018, 0.02, 0.024), 0.015);
  },
};
const thorax = (x, y, z) => {
  x = m(x);
  let d = egg(x, y, z, 0, 0.215, 0.06, 0.085, 0.09, 0.13);
  d = smin(d, egg(x, y, z, 0, 0.27, 0.02, 0.055, 0.045, 0.07), 0.03);
  d = smin(d, egg(x, y, z, 0, 0.19, -0.06, 0.06, 0.06, 0.06), 0.04);
  d = smin(d, bone(x, y, z, 0.03, 0.155, 0.12, 0.03, 0.15, -0.02, 0.034, 0.032), 0.03);
  return smin(d, bone(x, y, z, 0, 0.2, 0.15, 0, 0.205, 0.19, 0.035, 0.024), 0.02);
};
const pal = (head, meso, gaster, leg, ant = leg, thin = 0.5) => {
  const h = C(head),
    t = C(meso),
    g = C(gaster),
    l = C(leg),
    a = C(ant);
  return (part, x, y, z) =>
    part === 'head'
      ? [...h, 0.06]
      : part === 'meso' || part === 'waist'
        ? [...t, 0.1]
        : part === 'gaster'
          ? [...g, 0.08]
          : part === 'ant'
            ? [...a, thin]
            : part === 'jaw'
              ? [
                  ...blend(
                    [h[0] * 1.9, h[1] * 1.6, h[2] * 1.3],
                    [0.035, 0.012, 0.007],
                    smooth(0.03, 0.13, z),
                  ),
                  0.35,
                ]
              : [...blend(l, t, y < 0 ? 0.3 : 0), thin];
};

export const SPECIES = {
  // Leafcutters: spiny, matt, rust red. The big-headed soldiers belong to the same nest.
  atta: {
    ...base,
    ...attaBody,
    head: attaHead(1),
    jaws: { len: 0.115, w: 0.05, teeth: 7 },
    col: pal('#7a2d12', '#6b2710', '#4d1a0b', '#8a3a18', '#9a4a22'),
    shine: 0.52,
    rough: 1,
  },
  major: {
    ...base,
    ...attaBody,
    head: attaHead(1.62),
    jaws: { len: 0.16, w: 0.075, teeth: 8 },
    jaw: [0.09, 0.175, 0.38],
    scapeAt: [0.05, 0.262, 0.38],
    eyes: [[0.178, 0.235, 0.32, 0.015]],
    hair: { n: 2600, len: 0.036, col: '#c98a4e' },
    col: pal('#9a451c', '#7a3013', '#5a200d', '#8a3a18', '#9a4a22'),
    shine: 0.4,
    rough: 0.8,
  },
  // The founding queen, after she has dropped her wings.
  queen: {
    ...base,
    ...attaBody,
    meso: thorax,
    head: attaHead(1.05),
    gaster: (x, y, z) => {
      const t = (z + 0.4) / 0.2;
      return (
        smin(
          egg(x, y, z, 0, 0.2, -0.4, 0.155, 0.15, 0.2),
          egg(x, y, z, 0, 0.18, -0.225, 0.06, 0.055, 0.04),
          0.05,
        ) +
        0.004 * Math.sin(clamp((t + 1) * 2.4, 0, 4.8) * TAU * 0.5)
      );
    },
    jaws: { len: 0.11, w: 0.05, teeth: 7 },
    wing: { at: [0.055, 0.27, 0.05], fore: 1.02, hind: 0.66 },
    hair: { n: 1700, len: 0.04, col: '#c98f55' },
    col: pal('#5a2210', '#54200f', '#48190b', '#7a3416', '#8a4522'),
    shine: 0.42,
    rough: 0.7,
  },
  drone: {
    ...base,
    ...smoothBody(0.075, 0.075, 0.17, -0.3),
    meso: thorax,
    head: roundHead(0.075, 0.066, 0.07),
    eyes: [[0.07, 0.22, 0.3, 0.032]],
    jaws: { len: 0.05, w: 0.02, teeth: 2 },
    jaw: [0.03, 0.175, 0.345],
    scapeAt: [0.022, 0.245, 0.345],
    scape: 0.07,
    fun: 0.42,
    wing: { at: [0.055, 0.27, 0.05], fore: 0.95, hind: 0.6 },
    hair: { n: 700, len: 0.03, col: '#b98a5a' },
    col: pal('#1d120c', '#241510', '#2c1a11', '#4a2c18'),
    shine: 0.35,
    rough: 0.5,
  },
  // Black garden ant.
  lasius: {
    ...base,
    ...smoothBody(0.1, 0.096, 0.14, -0.285),
    head: roundHead(0.09, 0.068, 0.1),
    eyes: [[0.078, 0.232, 0.29, 0.017]],
    jaws: { len: 0.075, w: 0.035, teeth: 6 },
    jaw: [0.036, 0.172, 0.375],
    scapeAt: [0.026, 0.242, 0.35],
    hair: { n: 1500, len: 0.032, col: '#c9b79a' },
    col: pal('#1c130e', '#22160f', '#17100c', '#4a2f1c', '#6a452a'),
    shine: 0.27,
    rough: 0.35,
  },
  // Two wood ants, a red raider and a black one.
  raider: {
    ...base,
    ...smoothBody(0.115, 0.112, 0.155, -0.3, 0.062),
    head: roundHead(0.098, 0.072, 0.108, 1),
    eyes: [[0.085, 0.236, 0.285, 0.018]],
    jaws: { len: 0.09, w: 0.045, teeth: 8 },
    jaw: [0.04, 0.172, 0.385],
    scapeAt: [0.028, 0.246, 0.36],
    foot: [
      [0.27, 0, 0.38],
      [0.41, 0, 0.06],
      [0.33, 0, -0.4],
    ],
    seg: [
      [0.21, 0.21, 0.18],
      [0.25, 0.25, 0.21],
      [0.3, 0.32, 0.25],
    ],
    hair: { n: 900, len: 0.03, col: '#e3b98a' },
    col: pal('#a5330e', '#b03a10', '#2a120a', '#7a2a10', '#7a3014'),
    shine: 0.3,
    rough: 0.4,
  },
  dusky: {
    ...base,
    ...smoothBody(0.112, 0.108, 0.15, -0.295, 0.06),
    head: roundHead(0.092, 0.07, 0.104, 1),
    eyes: [[0.08, 0.234, 0.285, 0.018]],
    jaws: { len: 0.08, w: 0.038, teeth: 8 },
    jaw: [0.038, 0.172, 0.38],
    scapeAt: [0.027, 0.244, 0.355],
    foot: [
      [0.27, 0, 0.38],
      [0.41, 0, 0.06],
      [0.33, 0, -0.4],
    ],
    seg: [
      [0.21, 0.21, 0.18],
      [0.25, 0.25, 0.21],
      [0.3, 0.32, 0.25],
    ],
    hair: { n: 1700, len: 0.022, col: '#b9b4ac' },
    col: pal('#17130f', '#1a1511', '#15110e', '#2e2119', '#33261c'),
    shine: 0.3,
    rough: 0.3,
  },
  // Weaver ant: long legs, amber, glassy.
  weaver: {
    ...base,
    ...slim,
    gaster: (x, y, z) =>
      egg(x, y, z, 0, 0.185, -0.265, 0.066, 0.068, 0.1) + 0.003 * Math.sin(clamp((z + 0.37) * 46, 0, 9)),
    waist: [0, 0.168, -0.165],
    head: (x, y, z) => {
      x = m(x);
      let d = egg(x, y, z, 0.034, 0.222, 0.29, 0.062, 0.06, 0.062);
      d = smin(d, egg(x, y, z, 0, 0.2, 0.345, 0.058, 0.052, 0.075), 0.045);
      return smin(d, bone(x, y, z, 0, 0.21, 0.23, 0, 0.212, 0.26, 0.02, 0.03), 0.03);
    },
    neck: [0, 0.208, 0.215],
    eyes: [[0.072, 0.242, 0.325, 0.025]],
    jaws: { len: 0.11, w: 0.042, teeth: 10 },
    jaw: [0.034, 0.172, 0.395],
    scapeAt: [0.022, 0.245, 0.37],
    scape: 0.33,
    fun: 0.36,
    funR: 0.0075,
    legR: [0.0165, 0.0105, 0.006],
    hip: [
      [0.03, 0.158, 0.13],
      [0.03, 0.152, 0.06],
      [0.03, 0.15, -0.01],
    ],
    foot: [
      [0.28, 0, 0.46],
      [0.46, 0, 0.08],
      [0.36, 0, -0.46],
    ],
    seg: [
      [0.25, 0.25, 0.2],
      [0.29, 0.29, 0.23],
      [0.34, 0.37, 0.27],
    ],
    hair: { n: 500, len: 0.018, col: '#ffe0a8' },
    col: pal('#c4641a', '#b9581a', '#a8561c', '#c9742a', '#c9742a', 0.9),
    shine: 0.24,
    rough: 0.15,
  },
  // Trap-jaw ant: the jaws cock open flat and shut faster than anything else alive can bite.
  trapjaw: {
    ...base,
    ...slim,
    waistF: (x, y, z) => {
      let d = bone(x, y, z, 0, 0.165, -0.085, 0, 0.168, -0.16, 0.016, 0.018);
      return smin(d, bone(x, y, z, 0, 0.19, -0.125, 0, 0.262, -0.135, 0.026, 0.002), 0.02);
    },
    gaster: (x, y, z) =>
      egg(x, y, z, 0, 0.185, -0.3, 0.072, 0.075, 0.135) + 0.003 * Math.sin(clamp((z + 0.43) * 34, 0, 9)),
    waist: [0, 0.17, -0.16],
    head: (x, y, z) => {
      x = m(x);
      let d = egg(x, y, z, 0.034, 0.218, 0.27, 0.052, 0.056, 0.085);
      d = smin(d, egg(x, y, z, 0, 0.208, 0.335, 0.066, 0.05, 0.1), 0.04);
      d = smax(d, -egg(x, y, z, 0, 0.27, 0.19, 0.016, 0.06, 0.06), 0.02);
      return smin(d, bone(x, y, z, 0, 0.21, 0.2, 0, 0.212, 0.25, 0.02, 0.03), 0.02);
    },
    neck: [0, 0.208, 0.2],
    eyes: [[0.066, 0.238, 0.37, 0.018]],
    jaws: { len: 0.2, w: 0.018, teeth: 3, trap: true },
    jaw: [0.022, 0.188, 0.425],
    scapeAt: [0.026, 0.245, 0.395],
    scape: 0.27,
    fun: 0.32,
    legR: [0.018, 0.0115, 0.0065],
    foot: [
      [0.27, 0, 0.42],
      [0.42, 0, 0.07],
      [0.34, 0, -0.42],
    ],
    seg: [
      [0.23, 0.23, 0.19],
      [0.27, 0.27, 0.21],
      [0.31, 0.34, 0.25],
    ],
    hair: { n: 600, len: 0.035, col: '#d9a86a' },
    col: pal('#3a160a', '#33130a', '#1d0d08', '#6a2f14', '#7a3a1a'),
    shine: 0.27,
    rough: 0.55,
  },
  // Honeypot ant.
  honey: {
    ...base,
    ...smoothBody(0.085, 0.085, 0.12, -0.265),
    head: roundHead(0.084, 0.066, 0.092),
    eyes: [[0.074, 0.23, 0.285, 0.014]],
    jaws: { len: 0.075, w: 0.035, teeth: 6 },
    jaw: [0.034, 0.172, 0.37],
    scapeAt: [0.026, 0.24, 0.345],
    hair: { n: 900, len: 0.03, col: '#ffe3b0' },
    col: pal('#c07a2c', '#b8702a', '#a86524', '#cf9447', '#cf9447', 0.9),
    shine: 0.26,
    rough: 0.2,
  },
  // The wasp. Same six legs, same waist: ants came from animals like this.
  wasp: {
    ...base,
    meso: thorax,
    neck: [0, 0.2, 0.17],
    waist: [0, 0.19, -0.11],
    waistF: (x, y, z) => bone(x, y, z, 0, 0.19, -0.09, 0, 0.19, -0.15, 0.016, 0.014),
    gaster: (x, y, z) => {
      const t = clamp((z + 0.56) / 0.42),
        r = 0.115 * Math.sqrt(clamp(Math.sin(Math.pow(t, 0.62) * Math.PI * 0.97))) + 0.001;
      return (
        (Math.hypot(x, (y - 0.19) * 1.02) - r) * 0.7 +
        0.0035 * Math.sin(t * 38) +
        (z < -0.56 ? -0.56 - z : z > -0.14 ? z + 0.14 : 0) * 0.7
      );
    },
    head: (x, y, z) => {
      x = m(x);
      let d = egg(x, y, z, 0, 0.2, 0.255, 0.1, 0.09, 0.052);
      d = smin(d, egg(x, y, z, 0, 0.16, 0.29, 0.055, 0.05, 0.035), 0.03);
      return d;
    },
    eyes: [[0.078, 0.215, 0.27, 0.046, 0.5, 1.35, 0.75]],
    jaws: { len: 0.055, w: 0.034, teeth: 3 },
    jaw: [0.034, 0.128, 0.285],
    scapeAt: [0.02, 0.235, 0.3],
    scape: 0.1,
    fun: 0.27,
    funR: 0.0105,
    wing: { at: [0.06, 0.275, 0.06], fore: 0.72, hind: 0.46, wasp: true },
    legR: [0.02, 0.013, 0.008],
    foot: [
      [0.25, 0, 0.32],
      [0.35, 0, 0.02],
      [0.33, 0, -0.42],
    ],
    seg: [
      [0.2, 0.19, 0.19],
      [0.23, 0.22, 0.22],
      [0.29, 0.31, 0.28],
    ],
    hair: { n: 1600, len: 0.035, col: '#e8d9a8' },
    shine: 0.3,
    rough: 0.25,
    col: (part, x, y, z) => {
      const Y = C('#f0b000'),
        K = C('#0d0a08');
      if (part === 'gaster') {
        const t = (z + 0.56) / 0.42,
          s = t * 5.1,
          f = s - Math.floor(s),
          wave = 0.1 * Math.cos(Math.atan2(x, y - 0.19) * 4) + 0.14 * (y > 0.24 && m(x) < 0.03 ? 1 : 0);
        return [...(f + wave > 0.56 ? K : Y), 0.04];
      }
      if (part === 'head') return [...(z > 0.27 && y < 0.235 ? Y : m(x) > 0.06 && y < 0.24 ? Y : K), 0.04];
      if (part === 'meso' || part === 'waist') {
        const mark =
          (m(m(x) - 0.055) < 0.01 && y > 0.24 && z > 0.03) ||
          (y > 0.21 && m(m(x) - 0.03) < 0.018 && z < -0.03 && z > -0.075);
        return [...(mark ? Y : K), 0.04];
      }
      if (part === 'ant') return [...K, 0.1];
      if (part === 'jaw') return [...blend(Y, K, smooth(0.02, 0.05, z)), 0.1];
      return [...(y === 1 ? K : Y), 0.35];
    },
  },
  // Cattle, and the animal that eats them.
  aphid: {
    ...base,
    meso: (x, y, z) => {
      x = m(x);
      let d = egg(x, y, z, 0, 0.2, -0.1, 0.2, 0.16, 0.27);
      d = smin(d, egg(x, y, z, 0, 0.185, 0.14, 0.1, 0.085, 0.12), 0.09);
      d = smin(d, bone(x, y, z, 0.12, 0.26, -0.24, 0.16, 0.36, -0.36, 0.022, 0.015), 0.02);
      return (
        smin(d, bone(x, y, z, 0, 0.2, -0.33, 0, 0.2, -0.4, 0.04, 0.012), 0.03) + 0.003 * Math.sin(z * 60)
      );
    },
    waistF: null,
    gaster: null,
    head: (x, y, z) => {
      x = m(x);
      const d = egg(x, y, z, 0, 0.18, 0.265, 0.066, 0.056, 0.05);
      return smin(d, bone(x, y, z, 0, 0.15, 0.28, 0, 0.06, 0.24, 0.012, 0.006), 0.02);
    },
    neck: [0, 0.18, 0.22],
    eyes: [[0.06, 0.19, 0.275, 0.015]],
    jaws: null,
    scapeAt: [0.03, 0.205, 0.3],
    scape: 0.06,
    fun: 0.5,
    funR: 0.006,
    legR: [0.014, 0.009, 0.006],
    hip: [
      [0.05, 0.13, 0.17],
      [0.07, 0.12, 0.08],
      [0.08, 0.12, -0.02],
    ],
    foot: [
      [0.24, 0, 0.3],
      [0.34, 0, 0.06],
      [0.34, 0, -0.3],
    ],
    seg: [
      [0.17, 0.17, 0.08],
      [0.2, 0.2, 0.08],
      [0.25, 0.27, 0.08],
    ],
    hair: { n: 200, len: 0.02, col: '#f4ffe0' },
    col: (part, x, y) =>
      part === 'leg' || part === 'ant'
        ? [...C('#a8b860'), 0.9]
        : [...blend(C('#6f9a26'), C('#a4c94e'), smooth(0.1, 0.3, y)), 0.65],
    shine: 0.42,
    rough: 0.2,
  },
  ladybird: {
    ...base,
    meso: (x, y, z) => {
      const d = egg(x, y, z, 0, 0.1, -0.05, 0.36, 0.34, 0.42);
      return smax(smax(d, 0.1 - y, 0.03), z - 0.27, 0.05) + (m(x) < 0.008 && y > 0.2 ? 0.006 : 0);
    },
    waistF: (x, y, z) => smax(egg(x, y, z, 0, 0.12, 0.2, 0.24, 0.2, 0.16), 0.1 - y, 0.03),
    gaster: null,
    head: (x, y, z) => egg(x, y, z, 0, 0.16, 0.36, 0.12, 0.09, 0.08),
    neck: [0, 0.16, 0.3],
    eyes: [[0.105, 0.18, 0.385, 0.026]],
    jaws: null,
    scapeAt: [0.05, 0.17, 0.42],
    scape: 0.05,
    fun: 0.12,
    funR: 0.012,
    hip: [
      [0.1, 0.12, 0.2],
      [0.12, 0.12, 0.02],
      [0.12, 0.12, -0.14],
    ],
    foot: [
      [0.36, 0, 0.36],
      [0.46, 0, 0.02],
      [0.4, 0, -0.34],
    ],
    seg: [
      [0.17, 0.15, 0.1],
      [0.2, 0.18, 0.1],
      [0.2, 0.2, 0.1],
    ],
    legR: [0.024, 0.017, 0.012],
    hair: { n: 100, len: 0.015, col: '#ffffff' },
    shine: 0.12,
    rough: 0,
    col: (part, x, y, z) => {
      if (part === 'meso') {
        const spots = [
          [0.13, 0.1],
          [0.24, -0.08],
          [0.12, -0.22],
          [0, 0.2],
        ];
        for (const [sx, sz] of spots)
          if (Math.hypot(m(x) - sx, z - sz) < 0.062) return [0.012, 0.01, 0.01, 0];
        return [...C('#c4170a'), 0.05];
      }
      if (part === 'waist') return [...(m(x) > 0.15 && z > 0.16 ? C('#efe6d2') : C('#0c0a0a')), 0];
      if (part === 'head') return [...(m(x) > 0.05 && y > 0.19 ? C('#efe6d2') : C('#0c0a0a')), 0];
      return [...C('#14100e'), 0.1];
    },
  },
};
// The same animals with their wings still on.
SPECIES.alate = {
  ...SPECIES.queen,
  gaster: (x, y, z) =>
    smin(
      egg(x, y, z, 0, 0.19, -0.35, 0.115, 0.11, 0.15),
      egg(x, y, z, 0, 0.18, -0.22, 0.05, 0.05, 0.04),
      0.05,
    ),
};
export const speciesNames = Object.keys(SPECIES),
  speciesOf = (n) => SPECIES[n];
