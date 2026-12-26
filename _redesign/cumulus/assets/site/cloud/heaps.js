/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The clouds that are photographed once and then stand about as sheets: what each kind is made of, as puffs [x, y, z, r, …] in a box of its own.
import { dice } from './puffs.js';

const TAU = Math.PI * 2;
export const TILE = 16; // a stretch of deck is so long, and then it begins again
export const STRETCHES = 6; // how many different ones there are
export const CELLS = 2; // and of the last deck of all
export const STEP = 2; // and how deep each one is

/** One heap of the deck: the same recipe for a tuft and for a tower. */
function heap(out, r, [x, z], big, high = 1) {
  const wide = 0.5 + big * 1.7;
  const tall = (0.25 + big * 1.9 * r(0.6, 1.1)) * high;
  const lumps = Math.round((6 + big * 22) * (0.5 + 0.5 * high));
  for (let i = 0; i < lumps; i++) {
    const a = r(0, TAU);
    const d = Math.sqrt(r()) * wide;
    const up = Math.max(0, 1 - (d / wide) ** 1.6) * tall * r(0.25, 1);
    const q = (0.16 + 0.3 * big) * r(0.7, 1.3) * (1 - 0.3 * (up / (tall + 0.01)));
    const at = [x + Math.cos(a) * d, up, z + Math.sin(a) * d];
    out.push(...at, q);
    for (let k = 0; k < 7; k++) {
      const b = r(0, TAU);
      const c = r(-0.25, 1);
      const s = Math.sqrt(1 - c * c);
      const small = q * r(0.34, 0.62);
      out.push(
        at[0] + Math.cos(b) * s * q,
        Math.max(small * 0.3, at[1] + c * q),
        at[2] + Math.sin(b) * s * q,
        small,
      );
    }
  }
}

/** A stretch of deck, number i. It repeats along x. */
function stretch(i) {
  const r = dice(311 + i * 17);
  const out = [];
  for (let n = 0; n < 9; n++) heap(out, r, [r(0, TILE), r(0, STEP)], Math.min(0.5, r() ** 2.4));
  return {
    puffs: out,
    box: { min: [0, -0.5, -1.9], size: [TILE, 2.3, 5.4] },
    n: [240, 36, 80],
    wrap: true,
    ground: 1,
  };
}

/** The deck as it is from above all weather: round heads side by side, with a dark gap round each. */
const HEADS = { along: 14, deep: 2 };
function cells(i) {
  const r = dice(521 + i * 19);
  const out = [];
  const [a, b] = [TILE / HEADS.along, STEP / HEADS.deep];
  for (let k = 0; k < HEADS.deep; k++)
    for (let n = 0; n < HEADS.along; n++) {
      const at = [(n + 0.5 * (k % 2) + r(-0.18, 0.18)) * a, r(-0.12, 0.06), (k + 0.5 + r(-0.16, 0.16)) * b];
      const q = r(0.4, 0.6);
      out.push(...at, q);
      for (let j = 0; j < 13; j++) {
        const turn = r(0, TAU);
        const c = r(0, 1);
        const s = Math.sqrt(1 - c * c);
        out.push(
          at[0] + Math.cos(turn) * s * q * 0.86,
          at[1] + c * q * 0.86,
          at[2] + Math.sin(turn) * s * q * 0.86,
          q * r(0.28, 0.48),
        );
      }
    }
  return {
    puffs: out,
    box: { min: [0, -0.5, -1.9], size: [TILE, 2.3, 5.4] },
    n: [240, 36, 80],
    wrap: true,
    ground: 1,
  };
}

/** A tower that stands out of the deck. */
function tower(i) {
  const r = dice(97 + i * 31);
  const out = [];
  const big = 0.55 + 0.45 * ((i * 0.38) % 1);
  heap(out, r, [0, 0], big, 1.1 + 0.25 * (i % 3));
  heap(out, r, [r(0.7, 1.3) * (i % 2 ? 1 : -1), r(-0.3, 0.6)], big * 0.6);
  heap(out, r, [r(-0.8, 0.8), 0.9], 0.2);
  return { puffs: out, box: { min: [-3.1, -0.5, -2.3], size: [6.2, 4.1, 4.8] }, n: [96, 64, 72], ground: 0 };
}

/** The storm: a tower as high as they come, and the flat roof it spreads under when it can rise no further. */
function storm() {
  const r = dice(5);
  const out = [];
  const lump = (at, q) => {
    out.push(...at, q);
    for (let k = 0; k < 7; k++) {
      const b = r(0, TAU);
      const c = r(-0.4, 1);
      const s = Math.sqrt(1 - c * c);
      out.push(at[0] + Math.cos(b) * s * q, at[1] + c * q, at[2] + Math.sin(b) * s * q, q * r(0.3, 0.58));
    }
  };
  for (let i = 0; i < 130; i++) {
    const h = r() ** 0.8;
    // it opens like a trumpet where it runs into the roof
    const open = Math.max(0, h - 0.62) / 0.38;
    const wide = 1.15 - 0.35 * h + 0.2 * Math.sin(h * 9) + 1.5 * open * open;
    const a = r(0, TAU);
    const d = Math.sqrt(r()) * wide;
    lump(
      [Math.cos(a) * d + 0.25 * h + 0.35 * open * open, h * 4.75, Math.sin(a) * d * (0.8 - 0.25 * open)],
      r(0.3, 0.62) * (1 - 0.3 * h),
    );
  }
  // the roof: thick over the tower, and pulled out down the wind until it is thin
  for (let i = 0; i < 260; i++) {
    const along = r(-1, 1);
    const thin = 1 - Math.abs(along) ** 1.3;
    const x = along < 0 ? along * 2.7 : along * 4.3;
    const q = r(0.09, 0.17) + 0.34 * thin * r(0.5, 1);
    out.push(
      x + 0.4,
      5.02 + 0.26 * Math.abs(along) + r(-0.6, 0.25) * thin * 0.6,
      r(-1.1, 1.1) * (0.35 + 0.65 * thin),
      q,
    );
  }
  // what rose too fast to stop there, and the pouches that hang under the long end
  for (let i = 0; i < 14; i++) lump([0.35 + r(-0.75, 0.75), 5.3 + r(0, 0.3), r(-0.5, 0.5)], r(0.2, 0.34));
  for (let i = 0; i < 46; i++) out.push(r(1.5, 4.1), r(4.62, 4.86), r(-0.8, 0.8), r(0.12, 0.21));
  for (let i = 0; i < 6; i++) heap(out, r, [r(-2.8, 2.8), r(-0.6, 1.2)], r(0.2, 0.6));
  return { puffs: out, box: { min: [-3.7, -0.5, -2], size: [9, 6.6, 4] }, n: [150, 110, 66], ground: 0 };
}

/** The wall that the far word of the name stands behind: as wide as the picture, its top never level. */
function wall() {
  const r = dice(41);
  const out = [];
  for (let x = -3.7; x < 3.8; x += r(0.75, 1.15))
    heap(out, r, [x, r(-0.5, 0.1)], r(0.85, 1), 1.24 + 0.16 * Math.sin(x * 1.7 + 1));
  for (let x = -4; x < 4; x += r(0.5, 0.9)) heap(out, r, [x, r(0.5, 1.1)], r(0.35, 0.7), 1.1);
  return {
    puffs: out,
    box: { min: [-5.4, -0.5, -2.3], size: [10.8, 4.1, 4.8] },
    n: [168, 64, 72],
    ground: 0,
  };
}

/** One row of a mackerel sky, seen from below: small clouds side by side, each in its own place. It repeats along x. */
export const TUFTS = 11; // in a row
function row(i) {
  const r = dice(700 + i * 13);
  const out = [];
  const wide = TILE / TUFTS;
  for (let n = 0; n < TUFTS; n++) {
    const x = (n + 0.5) * wide;
    const big = r(0.75, 1.1);
    for (let k = 0; k < 12; k++)
      out.push(x + r(-0.42, 0.42) * big, r(-0.06, 0.1), r(-0.34, 0.34), r(0.1, 0.2) * big);
    for (let k = 0; k < 24; k++)
      out.push(x + r(-0.58, 0.58) * big, r(-0.04, 0.14), r(-0.46, 0.46), r(0.04, 0.09));
  }
  return {
    puffs: out,
    box: { min: [0, -0.5, -0.9], size: [TILE, 1, 1.8] },
    n: [352, 26, 44],
    wrap: true,
    ground: 0,
  };
}

/** A long flat layer, like a page seen from its edge. */
function layer(i) {
  const r = dice(900 + i * 7);
  const out = [];
  for (let k = 0; k < 520; k++) {
    const x = r(-1, 1);
    const thin = 1 - Math.abs(x) ** 3;
    const bank = 0.5 + 0.5 * Math.sin(x * 4.3 + i * 2.1) * Math.sin(x * 1.7 + i);
    const q = (0.11 + 0.17 * bank * r(0.4, 1)) * (0.2 + 0.8 * thin);
    // flat below, in low heads above
    out.push(x * 5.7, q * r(0.45, 0.8) - 0.12 + 0.03 * Math.sin(x * 4 + i * 2), r(-0.9, 0.9) * thin, q);
  }
  return { puffs: out, box: { min: [-6.2, -0.5, -1.2], size: [12.4, 1, 2.4] }, n: [310, 40, 48], ground: 0 };
}

export const KINDS = { stretch, cells, tower, wall, storm, row, layer };
