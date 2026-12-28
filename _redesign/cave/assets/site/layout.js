/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything is on the wall, for one size of window. Metres along the wall and up it; `s` is how many pixels a metre is.
import { stops } from './page.js';

export const NAME = 0;
export const STUDIO = 1;
export const JOB = 2;
export const TALKS = 3;
export const WRITING = 4;
export const END = 5;
const LEFT = [true, false, true, false, true, false]; // on which side the words stand, when there is room beside the picture
const DESK = [
  [0.045, 0.56, 0.86],
  [-0.02, 0.6, 0.38],
  [0.1, 0.58, 0.38],
  [-0.47, 0.06, 0.24],
  [-0.46, 0.72, 0.24],
  [0, 0.56, 0.4],
];
const PHONE = [
  [0.02, 0.5, 0.56],
  [0.02, 0.62, 0.42],
  [0.08, 0.6, 0.42],
  [-0.4, 0.2, 0.3],
  [-0.4, 0.8, 0.26],
  [0, 0.56, 0.42],
];
const TALL = [1.12, 0.845, 1.4, 1.12, 0.94, 1.48]; // on a phone: how high a picture may be for its width
const MID = 1.25; // the height of the eye

// first: how wide the words may be, and how large. Then they can be measured
export function room(W, H) {
  const tall = W < H * 0.95;
  const s0 = tall ? W / 1.5 : Math.min(W / 3.02, H / 1.9);
  const s = tall ? W / 1.5 : Math.min(W / 2.56, H / 1.6);
  const size = tall ? Math.min(19, Math.max(16, W * 0.0425)) : Math.min(25, Math.max(15.5, s * 0.0345));
  const wide = tall ? Math.min(W - 40, 560) : Math.max(330, s * 0.94);
  return { W, H, tall, s0, s, size, wide, first: tall ? wide : Math.max(420, s0 * 1.75) };
}
// high: the height of each stop's words in pixels
export function plan(r, high) {
  const { W, H, tall, s0, s, wide, first } = r;
  const gap = Math.max(tall ? 2.5 : 4.1, (W / s) * 1.3);
  const at = stops.map((_, k) => {
    const m = k ? s : s0;
    const x = k * gap + (k && !tall ? 0.35 : 0);
    const view = [W / m, H / m];
    const top = MID + view[1] / 2;
    const w = (k ? wide : first) / m;
    const h = high[k] / m;
    let pic, words;
    if (tall) {
      let pw = Math.min(k ? 1.4 : 1.3, view[0] - (k ? 0.08 : 0.2));
      // At the studio visitors need to see the painted wall and the app
      // controls together. Scale the whole group in both directions.
      if (k === STUDIO) pw = Math.min(pw, Math.max(0.92, (view[1] - h - 65 / m) / TALL[k]));
      // as high as the words leave room for
      const ph = Math.min(
        pw * TALL[k],
        Math.max(view[1] * 0.5, Math.min(view[1] * 0.64, view[1] - h - 0.42)),
      );
      const from = top - (k ? 34 : 104) / m;
      pic = { x, y: from - ph, w: pw, h: ph };
      words = { x: x - w / 2, y: from - ph - (k === STUDIO ? 14 : 26) / m };
    } else if (!k) {
      pic = { x, y: MID - 0.43, w: 2.78, h: 1.22 };
      words = { x: x - 1.39, y: MID - 0.6 };
    } else {
      const side = LEFT[k] ? -1 : 1;
      const edge = Math.min(view[0] / 2 - 0.09, 1.32);
      words = { x: x + (side < 0 ? -edge : edge - w), y: Math.min(top - 0.16, MID + h / 2 + 0.04) };
      const pw = Math.min(1.6, edge * 2 - w - 0.06);
      pic = { x: x - side * (edge - pw / 2), y: MID - 0.66, w: pw, h: 1.34 };
    }
    // where the lamp rests: x, y, and how far from the wall
    const [lx, ly, lz] = tall ? PHONE[k] : DESK[k];
    const lamp = { x: pic.x + lx * pic.w, y: pic.y + ly * pic.h, z: lz };
    const low = words.y - h - (tall ? 60 : 30) / m;
    const over = Math.max(0, Math.round((MID - view[1] / 2 - low) * m));
    return { x, y: MID, s: m, view, pic, words: { ...words, w, h }, over, lamp };
  });
  const v = Math.max(...at.map((a) => a.view[0]));
  const vh = Math.max(...at.map((a) => a.view[1]));
  const deep = Math.max(...at.map((a) => a.over / a.s));
  const [left, low, high_] = [at[0].x - v * 0.62 - 0.4, MID - vh / 2 - deep - 0.35, MID + vh / 2 + 0.4];
  // the rock is blackened behind the links at the top as well
  const {
    view: [vw, vh0],
    s: s_,
  } = at[0];
  const strip = (mid, half) => [mid, MID + vh0 / 2 - 24 / s_, half / s_, 17 / s_];
  const links = tall ? [strip(0, W / 2)] : [strip(-vw / 2 + 146 / s_, 116), strip(vw / 2 - 86 / s_, 82)];
  return {
    ...r,
    at,
    gap,
    links,
    box: [left, low, at.at(-1).x + v * 0.62 + 0.4 - left, high_ - low],
    roof: MID + vh / 2 - (tall ? 0.42 : 0.12),
    ground: MID - vh / 2 - deep - 0.1,
    mouth: at.at(-1).x,
  };
}
