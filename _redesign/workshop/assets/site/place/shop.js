/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The shop under the computer: an open front, a plank roof that leans with the house, and everything in it still plugged in.
import { P } from '../art/paints.js';
import { clamp, hash } from '../art/sheet.js';

export const WIDE = 118;
export const HIGH = 46;
const mod = (a, n) => ((a % n) + n) % n;

// a set of tools that paint into the lamp's light: dark look and lit look at once
function lit(lamps, lamp, x, y) {
  const near = (i, j) => clamp(1.2 - Math.hypot(i - 46, (j - 12) * 1.25) / 66);
  const put = (i, j, paint, light, more = 2) =>
    lamps.put(
      lamp,
      x + i,
      y + j,
      [paint, Math.max(0, light - 2)],
      [paint, Math.round(light + more * near(i, j) - 0.3)],
    );
  const box = (i, j, w, h, paint, light, more) => {
    for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) put(i + u, j + v, paint, light, more);
  };
  const glows = (i, j, dark, bright) => lamps.put(lamp, x + i, y + j, dark, bright);
  return { put, box, glows };
}

function back({ put }) {
  for (let j = 0; j < HIGH; j++)
    for (let i = 0; i < WIDE; i++) {
      const n = Math.floor(i / 7);
      const u = mod(i, 7);
      let light = 1 + (hash(n, 2, 5) > 0.6 ? 1 : 0);
      if (u === 0) light = 0;
      if (u === 1) light += 1;
      if (hash(n, (j + n * 5) >> 4, 7) > 0.8 && u === 3) light -= 1;
      if (j < 6) light = Math.min(light, 1);
      put(i, j, P.wood, light);
    }
}

// two shelves of books, a clock that has run out, a plant
function shelves({ put, box }) {
  for (const row of [12, 22]) {
    for (let i = 6, n = 0; i < 28; n++) {
      const w = 1 + Math.floor(hash(n, row, 2) * 2.4);
      const h = 5 + Math.floor(hash(n, row, 3) * 3);
      const paint = [P.tile, P.teal, P.cream, P.rose, P.leaf, P.dusk][Math.floor(hash(n, row, 5) * 6)];
      if (hash(n, row, 8) > 0.12) box(i, row - h, w, h, paint, 3, 1.6);
      if (w > 1) for (let j = 1; j < h - 1; j++) put(i, row - j - 1, paint, 4, 1.8);
      i += w;
    }
    box(4, row, 26, 1, P.wood, 5, 1.6);
    box(4, row + 1, 26, 1, P.wood, 1, 1);
  }
}

function counter({ put, box }) {
  box(4, 30, 74, 1, P.wood, 6, 1.4);
  box(4, 31, 74, 1, P.wood, 4, 1.4);
  box(4, 32, 74, 1, P.wood, 1, 0.6);
  for (let j = 33; j < HIGH; j++)
    for (let i = 5; i < 77; i++) {
      const u = mod(i - 5, 18);
      let light = 2;
      if (u === 0 || u === 17) light = 0;
      else if (u === 1 || j === 34) light = 3;
      else if (j === HIGH - 2) light = 1;
      put(i, j, P.wood, light, 1.2);
    }
  for (const i of [18, 26, 54, 62]) box(i, 38, 2, 1, P.lamp, 4, 1);
  // a book left open
  box(12, 28, 6, 2, P.cream, 5, 1.6);
  box(19, 28, 6, 2, P.cream, 6, 1.2);
  put(18, 29, P.wood, 2);
}

// a small screen with something from the games on it
const IMP = ['.w...w.', '..www..', '.ww.ww.', 'wwwwwww', 'w.www.w', 'w.w.w.w'];
function bench({ box, glows }) {
  box(33, 13, 19, 15, P.metal, 4, 1.4);
  box(33, 13, 19, 1, P.metal, 6, 1);
  box(33, 13, 1, 15, P.metal, 6, 1);
  box(51, 14, 1, 14, P.metal, 2, 1);
  box(35, 28, 15, 2, P.metal, 3, 1);
  for (let j = 0; j < 10; j++)
    for (let i = 0; i < 14; i++) {
      const on = IMP[j - 2]?.[i - 3] === 'w';
      glows(35 + i, 15 + j, [P.ink, 1], on ? [P.glow, 6] : [P.teal, i + j < 6 ? 2 : 1]);
    }
  box(35, 26, 3, 1, P.tile, 5, 1);
}

// the coffee machine, with a cup under it
function coffee({ box, put }) {
  box(58, 11, 15, 19, P.metal, 4, 1.5);
  box(58, 11, 15, 2, P.metal, 6, 1);
  box(72, 12, 1, 18, P.metal, 2, 1);
  box(60, 14, 5, 3, P.ink, 1, 0);
  for (const [i, paint] of [
    [67, P.tile],
    [70, P.teal],
  ])
    box(i, 14, 2, 2, paint, 5, 1);
  box(60, 19, 11, 9, P.ink, 1, 0.4);
  box(64, 19, 3, 2, P.metal, 3, 1);
  box(63, 24, 5, 4, P.cream, 6, 1);
  put(68, 25, P.cream, 5);
  put(68, 26, P.cream, 5);
  box(59, 28, 13, 1, P.metal, 6, 1);
}

// the arcade cabinet, seen from its corner like the house
function cabinet({ box, put, glows }) {
  const [x, y] = [84, 4];
  for (let j = 0; j < 42; j++) {
    const lean = j < 5 ? 0 : j < 19 ? 2 : j < 24 ? -2 : 0;
    for (let i = 0; i < 20; i++) put(x + i + lean, y + j, P.tile, j < 2 ? 6 : i < 1 ? 6 : i > 17 ? 3 : 4, 1);
    const deep = j < 3 ? 3 + j * 2 : j < 19 ? 9 : 11;
    for (let i = 20; i < 20 + deep; i++) put(x + i, y + j + 1, P.tile, i > 18 + deep ? 1 : 2, 0.6);
  }
  box(x + 2, y + 2, 16, 3, P.lamp, 4, 1);
  for (let j = 0; j < 12; j++)
    for (let i = 0; i < 14; i++) {
      const on = IMP[Math.floor(j) - 3]?.[i - 3] === 'w';
      glows(x + 5 + i, y + 6 + j, [P.ink, 0], on ? [P.glow, 7] : [P.ink, j < 2 ? 2 : 1]);
    }
  box(x - 1, y + 19, 20, 3, P.wood, 2, 1);
  for (const [i, paint] of [
    [2, P.rose],
    [8, P.glow],
    [12, P.lamp],
  ])
    box(x + i, y + 19, 2, 2, paint, 5, 0);
  box(x + 4, y + 26, 12, 12, P.ink, 2, 0.5);
  box(x + 4, y + 26, 12, 1, P.tile, 2, 0.5);
  // two stripes on its side
  for (let j = 0; j < 9; j++) {
    put(x + 28 - Math.floor(j / 2), y + 12 + j, P.cream, 4, 1);
    put(x + 28 - Math.floor(j / 2), y + 27 + j, P.cream, 4, 1);
  }
}

function lamp({ box, glows }) {
  box(46, 0, 1, 5, P.wood, 0, 0);
  for (let j = 0; j < 4; j++) box(44 - j * 2, 4 + j, 5 + j * 4, 1, P.tile, j === 3 ? 6 : 4, 1);
  for (let i = 40; i < 53; i++) glows(i, 8, [P.ink, 2], [P.lamp, i > 42 && i < 50 ? 7 : 5]);
}

// posts, beams and the floor that sticks out
function frame(sheet, x, y) {
  for (const i of [0, 30, 79, WIDE - 3]) {
    sheet.box(x + i, y, 3, HIGH, P.wood, 3);
    sheet.box(x + i, y, 1, HIGH, P.wood, 5);
    sheet.box(x + i + 2, y, 1, HIGH, P.wood, 1);
    for (let j = 0; j < 5; j++) sheet.box(x + i + 3, y + 4 + j, 5 - j, 1, P.wood, 2);
  }
  for (let j = 0; j < 5; j++)
    for (let i = -9; i < WIDE + 4; i++) {
      const n = Math.floor((i + 9 + (j > 1 ? 4 : 0)) / 11);
      const seam = mod(i + 9 + (j > 1 ? 4 : 0), 11) === 0;
      sheet.put(
        x + i,
        y + HIGH + j,
        P.wood,
        j === 4 ? 1 : seam ? 2 : (j === 0 ? 6 : j < 3 ? 5 : 3) - (hash(n, j >> 1, 3) > 0.6 ? 1 : 0),
        0,
        j < 3 ? -0.9 : 0.2,
      );
    }
}

// from under the case at top(i) down to the eaves at low(i): boards that run down the slope
function roof(sheet, x, x0, x1, top, low) {
  for (let i = x0; i < x1; i++) {
    const [a, b] = [top(i), low(i)];
    for (let j = a; j <= b; j++) {
      const n = Math.floor((i + (j - a) * 0.9) / 8);
      const u = mod(Math.round(i + (j - a) * 0.9), 8);
      let light = 5 + (hash(n, 4, 2) > 0.55 ? 0 : -1);
      if (u === 0) light = 2;
      if (u === 1) light = 6;
      if (j === a) light = 6;
      if ((j - a) % 5 === 4) light -= 1;
      if (j >= b - 1) light = j === b ? 2 : 6;
      sheet.put(x + i, j, i < x0 + 2 || u > 5 ? P.wood : P.wood, light, 0, -0.7);
    }
    // the dark under the eaves
    for (let j = 1; j < 5; j++) sheet.shade(x + i, b + j, -2.4 + j * 0.4);
  }
}

// x, y: the upper left of the open front. top(i): where the case ends above it.
export function shop(sheet, lamps, x, y, top) {
  const light = lamps.add('shop', [[x + 46, y + 12, 78, 2, 0]], true);
  const tools = lit(lamps, light, x, y);
  back(tools);
  shelves(tools);
  counter(tools);
  bench(tools);
  coffee(tools);
  cabinet(tools);
  lamp(tools);
  frame(sheet, x, y);
  roof(sheet, x, -10, WIDE + 6, top, (i) => y + 2 - Math.round((i + 10) * 0.045));
  return light;
}
