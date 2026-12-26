/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Islands: a table of grass seen from a little above, its near edge full of bays and points, and the rock that hangs under it.
import { blossom, creeper, foliage, thicket, vine } from '../art/leaves.js';
import { P } from '../art/paints.js';
import { mushroom } from '../art/plants.js';
import { clamp, dice, hash, wave } from '../art/sheet.js';
import { column, crystal } from '../art/stone.js';
import { turf } from '../art/turf.js';

// how far the rock reaches down at x: a few long lobes, not one even row
function lobes(x0, x1, deep, seed) {
  const roll = dice(seed + 77);
  const n = Math.max(2, Math.round((x1 - x0) / 85));
  const list = Array.from({ length: n }, (_, i) => ({
    x: x0 + ((i + roll(0.75, 0.25)) / n) * (x1 - x0),
    w: roll(52, 34),
    d: deep * roll(1, 0.72),
  }));
  return (x) => {
    let most = deep * 0.34;
    for (const l of list) most = Math.max(most, l.d * Math.sqrt(clamp(1 - Math.abs(x - l.x) / l.w)));
    return most * clamp(Math.min(x - x0, x1 - x) / 24 + 0.3);
  };
}

// columns side by side: a dark row behind, a clear one in front with black gaps
function rock(sheet, x0, x1, lip, deep, seed) {
  const roll = dice(seed);
  for (const [by, from, share] of [
    [-2.4, 3, 1],
    [0, 5, 0.86],
  ])
    for (let x = x0 + from; x < x1 - 4;) {
      const w = 7 + Math.floor(roll(6));
      const h = Math.round(deep(x + w / 2) * share * roll(1.08, by ? 0.75 : 0.42));
      const y = Math.round(Math.min(lip(x), lip(x + w))) - 2;
      if (h > 5) column(sheet, Math.round(x), y, w, h + 3, seed + Math.round(x) + (by ? 900 : 0), by);
      x += by ? w - 1 : w + 2 + (roll() > 0.6 ? 3 : 0);
    }
}

// a shelf of rock with its own bit of grass, stuck to the cliff below the edge
export function shelf(sheet, x, y, w, deep, seed) {
  const [x0, x1] = [Math.round(x - w / 2), Math.round(x + w / 2)];
  const round = (u) => Math.sqrt(clamp(1 - ((u - x) / (w / 2)) ** 2));
  const lip = (u) => y + round(u) * 4;
  rock(sheet, x0, x1, lip, (u) => deep * (0.35 + 0.65 * round(u)), seed);
  turf(sheet, x0, x1, (u) => y - round(u) * 3, lip, seed);
}

// from x0 to x1; the ground is at y (a number, or a line); front is how much of its top you can see
export function island(
  sheet,
  { x0, x1, y, front = 17, deep = 48, seed = 1, wild = 1, shelves = 1, bays = 1, hill = 0 },
) {
  const roll = dice(seed);
  const top = typeof y === 'function' ? y : () => y;
  const wide = x1 - x0;
  const round = (x) => Math.sqrt(clamp(Math.min(x - x0, x1 - x) / 22)); // the ends curve away
  const lip = (x) => {
    const bay = (wave(x / 34, seed) - 0.42) * 13 * bays + (wave(x / 11, seed + 1) - 0.5) * 3;
    return Math.round(top(x) + 1 + Math.max(5, front + bay) * round(x));
  };
  const depth = lobes(x0, x1, deep, seed);
  rock(sheet, x0, x1, lip, depth, seed);
  // things in the cliff
  for (let x = x0 + 12; x < x1 - 12; x += 16 + roll(34)) {
    const h = depth(x);
    const at = Math.round(lip(x) + 6 + roll(h * 0.4));
    if (roll() > 0.45) crystal(sheet, Math.round(x), at, Math.floor(roll(9)));
    if (roll() > 0.55) crystal(sheet, Math.round(x) + 5, at + 2, Math.floor(roll(9)) + 1);
  }
  for (let k = 0; k < Math.round(wide / 110) * shelves; k++) {
    const x = x0 + wide * ((k + roll(0.7, 0.3)) / Math.max(1, Math.round(wide / 110)));
    shelf(sheet, x, lip(x) + depth(x) * roll(0.42, 0.26), 20 + roll(16), depth(x) * 0.5, seed + 50 + k);
  }
  // the far edge rolls a little; what stands on the ground stands in front of that
  const far = (x) => top(x) - Math.round(wave(x / 38, seed + 9) * hill * round(x));
  turf(sheet, x0, x1, far, lip, seed);
  for (let x = x0 + 14; x < x1 - 14; x += 20 + roll(38)) {
    const long = depth(x) * roll(0.95, 0.4);
    if (roll() > 0.4) creeper(sheet, Math.round(x), lip(x) + 1, long, seed + Math.round(x));
    else vine(sheet, Math.round(x), lip(x), long * 0.8, seed + Math.round(x));
  }
  // what grows on top
  for (let k = 0; k < (wide / 26) * wild; k++) {
    const x = Math.round(x0 + 10 + roll(wide - 20));
    const v = Math.round(top(x) + 3 + roll(Math.max(1, lip(x) - top(x) - 5)));
    const kind = roll();
    if (kind > 0.86) mushroom(sheet, x, v);
    else blossom(sheet, x, v - 2, [P.tile, P.rose, P.lamp][Math.floor(roll(3))], k);
  }
  return { top, lip, depth };
}

// a plank bridge that hangs between two islands
export function bridge(sheet, x0, y0, x1, y1, sag = 10) {
  const at = (x) => {
    const t = clamp((x - x0) / (x1 - x0));
    return y0 + (y1 - y0) * t + sag * 4 * t * (1 - t);
  };
  sheet.rope(x0 - 2, y0 - 11, x1 + 2, y1 - 11, sag, P.wood, 6);
  for (let x = Math.round(x0); x <= x1; x += 8) sheet.line(x, at(x) - 11 + 0, x, at(x), P.wood, 3.4);
  for (let x = Math.round(x0) - 3; x < x1 + 3; x += 4) {
    const y = Math.round(at(x + 1));
    const light = 4.6 + (hash(x, 1, 8) - 0.5) * 1.8;
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 3; i++)
        sheet.put(x + i, y + j, P.wood, light - (j === 4 ? 2 : 0) + (j === 0 ? 0.8 : 0), 0, -0.7);
    sheet.box(x, y + 5, 3, 1, P.wood, 1.2);
  }
  sheet.rope(x0 - 2, y0 - 6, x1 + 2, y1 - 6, sag, P.wood, 6.4);
  for (let x = Math.round(x0); x <= x1; x += 8) sheet.line(x, at(x) - 6, x, at(x) + 4, P.wood, 4.4);
  for (const [x, y] of [
    [x0 - 3, y0],
    [x1 + 3, y1],
  ]) {
    sheet.box(x - 1, y - 14, 3, 19, P.wood, 4.4);
    sheet.box(x + 1, y - 14, 1, 19, P.wood, 2.6);
    sheet.box(x - 1, y - 15, 3, 1, P.wood, 6.4, 0, -0.9);
  }
  return at;
}

// a round bush of clear leaves, or a loose one full of flowers
export function bush(sheet, x, y, r, seed, bloom) {
  const spots = [
    [x - r * 0.75, y - r * 0.45, r * 0.75],
    [x + r * 0.75, y - r * 0.4, r * 0.7],
    [x, y - r * 0.8, r],
  ];
  if (bloom === undefined) foliage(sheet, spots, seed);
  else thicket(sheet, spots, seed, { bloom });
}

// an old tree. Returns the ends of its branches.
export function tree(sheet, x, y, high, seed, { crown = 1, lean = 0 } = {}) {
  const roll = dice(seed);
  const ends = [];
  const limb = (px, py, a, long, thick, deep) => {
    const n = Math.ceil(long);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      a += roll(0.09, -0.09);
      px += Math.cos(a);
      py += Math.sin(a);
      const w = thick * (1 - t * 0.45);
      for (let k = -w / 2; k <= w / 2; k++) {
        const u = k / (w / 2 || 1);
        const bark = hash(Math.round(k), Math.floor(py / 5), seed) > 0.7 ? -1 : 0;
        sheet.put(
          px + k * Math.abs(Math.sin(a)),
          py + k * Math.abs(Math.cos(a)),
          P.wood,
          3.6 - u * 1.7 + bark,
          u * 0.8,
          0,
        );
      }
    }
    if (deep === 0 || thick < 2.2) return ends.push([Math.round(px), Math.round(py)]);
    const forks = deep > 2 ? 3 : 2;
    for (let k = 0; k < forks; k++)
      limb(
        px,
        py,
        a + (k - (forks - 1) / 2) * roll(0.95, 0.55) + lean * 0.1,
        long * roll(0.82, 0.58),
        thick * 0.62,
        deep - 1,
      );
  };
  for (const [side, w] of [
    [-1, 9],
    [1, 11],
  ])
    for (let i = 0; i < w; i++)
      sheet.line(
        x + side * i,
        y + 1,
        x + side * (i * 0.35),
        y - 9 + i * 0.7,
        P.wood,
        3 - side * 0.8 - i * 0.12,
      );
  limb(x, y, -Math.PI / 2 + lean, high * 0.4, high * 0.11 + 2, 3);
  if (crown)
    foliage(
      sheet,
      ends.map(([ex, ey]) => [ex, ey, high * 0.12 * crown + roll(4), 0.8]),
      seed,
    );
  return ends;
}
