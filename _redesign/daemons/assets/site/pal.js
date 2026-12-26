/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// 256 colours of our own, and the tables that make light fall in bands
const KEYS = {
  steel: '07080d 23283a 5b6577 a3adb5 f0f4f0',
  bone: '0d0807 3d2c22 86694a cdb98a fff6dc',
  rust: '0f0504 4a1a0c 9a3f14 d67a2c ffcf86',
  brick: '0e0306 4d0d14 9c2420 d8523a ffb08a',
  fire: '1a0402 7a1204 e0440a ff9a1c fff3a8',
  toxic: '031006 0b4416 1f9a1e 7be32a efffa0',
  moss: '070a05 25301a 535f2c 93994a dcd79a',
  teal: '020c10 07393f 0f7d78 3fc4a8 c9ffe0',
  cobalt: '04051a 101c5c 1f45b4 4f8cf0 c8ecff',
  ice: '081420 254a66 5c93b0 a3d4de f6ffff',
  violet: '0a0418 341352 74309a b86ad0 f6c8f6',
  rose: '140310 5a0c3a b22464 ec6a8c ffd0cc',
  gold: '120a02 56350a a8761a ecbe3c fff6b0',
  wood: '0a0503 33190d 6b3a1c a76b38 e6b87c',
  clay: '100608 4e2328 96524a d08f72 ffe0bc',
};
// the last sixteen never go dark: lamps, screens, eyes
const LIT =
  '000000 7a1204 ff3b1c ff8a1a ffc93a fff6c0 0d5a1c 24c83a a6ff5a 0d4a7a 2f9dff a8f0ff ffffff d23cff ff6ab4 ffe9d0';
export const N = Object.keys(KEYS),
  R = Object.fromEntries(N.map((k, i) => [k, i * 16]));
R.lit = 240;
export const LT = {
  black: 240,
  maroon: 241,
  red: 242,
  orange: 243,
  amber: 244,
  cream: 245,
  green0: 246,
  green: 247,
  lime: 248,
  blue0: 249,
  blue: 250,
  cyan: 251,
  white: 252,
  violet: 253,
  pink: 254,
  warm: 255,
};
const hex = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255),
  lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
  unl = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055),
  c1 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
function lab(r, g, b) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
    s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function rgb(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map(c1);
}
export const RGB = new Float32Array(768);
const LAB = new Float32Array(768);
export const RGBA = new Uint32Array(256);
{
  let i = 0;
  const put = (c) => {
    const q = lab(...c);
    RGB.set(c, i * 3);
    LAB.set(q, i * 3);
    const v = c.map((x) => Math.round(unl(x) * 255));
    RGBA[i++] = 0xff000000 | (v[2] << 16) | (v[1] << 8) | v[0];
  };
  for (const k of N) {
    const K = KEYS[k].split(' ').map((h) => lab(...hex(h).map(lin)));
    for (let j = 0; j < 16; j++) {
      const t = (j / 15) * 4,
        a = Math.min(3, t | 0),
        f = t - a;
      put(rgb(...K[a].map((v, n) => v + (K[a + 1][n] - v) * f)));
    }
  }
  for (const h of LIT.split(' ')) put(hex(h).map(lin));
}
export function near(r, g, b, n = 240) {
  const q = lab(r, g, b);
  let best = 0,
    bd = 9;
  for (let i = 0; i < n; i++) {
    const x = LAB[i * 3] - q[0],
      y = LAB[i * 3 + 1] - q[1],
      z = LAB[i * 3 + 2] - q[2],
      d = x * x + 2.2 * (y * y + z * z);
    if (d < bd) {
      bd = d;
      best = i;
    }
  }
  return best;
}
/* 32 steps of light, for five colours of lamp. Dark goes to night blue, not to grey */
export const TINT = { day: 0, sodium: 1, toxic: 2, cobalt: 3, red: 4 };
const LAMP = [
  [1, 1, 1],
  [1.12, 0.86, 0.56],
  [0.74, 1.1, 0.6],
  [0.62, 0.82, 1.22],
  [1.2, 0.56, 0.46],
];
export const MAPS = LAMP.map((t) => {
  const m = new Uint8Array(8192);
  for (let l = 0; l < 32; l++) {
    const k = ((l + 0.6) / 31.6) ** 1.7,
      d = 1 - l / 31;
    for (let i = 0; i < 256; i++) {
      if (i >= 240) {
        m[(l << 8) | i] = i;
        continue;
      }
      const r = RGB[i * 3],
        g = RGB[i * 3 + 1],
        b = RGB[i * 3 + 2];
      m[(l << 8) | i] = near(
        c1(r * k * t[0] + 0.0016 * d),
        c1(g * k * t[1] + 0.0014 * d),
        c1(b * k * t[2] + 0.004 * d),
      );
    }
  }
  return m;
});
// see-through: one colour laid over another, worked out when it is first needed
let glass = null,
  add = null;
export function mixes() {
  if (glass) return { glass, add };
  glass = new Uint8Array(65536);
  add = new Uint8Array(65536);
  for (let a = 0; a < 256; a++)
    for (let b = 0; b < 256; b++) {
      const q = [0, 1, 2].map((i) => RGB[a * 3 + i]),
        w = [0, 1, 2].map((i) => RGB[b * 3 + i]);
      glass[(a << 8) | b] = near(...q.map((v, i) => v * 0.55 + w[i] * 0.45), 256);
      add[(a << 8) | b] = near(...q.map((v, i) => c1(v * 0.9 + w[i])), 256);
    }
  return { glass, add };
}
