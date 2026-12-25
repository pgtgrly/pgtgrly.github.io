// Islands: a table of grass seen a little from above, and the rock that hangs under it.
import { P } from '../art/paints.js';
import { clump, flower, hang, mushroom, tufts } from '../art/plants.js';
import { clamp, cloudy, dice, hash, wave } from '../art/sheet.js';

// one hanging column of rock
function column(sheet, x, y, w, h, seed) {
  for (let j = 0; j < h; j++) {
    const tip = clamp((h - j) / (w * 1.1));
    const half = (w / 2) * Math.sqrt(tip);
    for (let i = -Math.ceil(half); i <= half; i++) {
      const u = i / (w / 2);
      const chip = cloudy((x + i) / 3, (y + j) / 6, seed) > 0.62 ? 0.9 : 0;
      const crack = hash(Math.floor((x + i) / 2), Math.floor((y + j) / 4), seed) > 0.9 ? -1.4 : 0;
      sheet.put(
        x + i,
        y + j,
        P.rock,
        3.5 - u * 1.9 + chip + crack - (j / h) * 1.3,
        clamp(u, -1, 1) * 0.8,
        0.3,
      );
    }
  }
}

const CRYSTAL = { a: [P.teal, 5], b: [P.teal, 3], c: [P.dusk, 6], d: [P.dusk, 4] };
export const crystal = (sheet, x, y, i) =>
  sheet.stamp(
    x,
    y,
    i % 2
      ? ['.a.', 'aab', 'aab', 'aab', 'ab.', '.b.']
      : ['.c..', 'ccd.', 'ccdc', 'ccdd', 'ccdd', '.cd.', '.d..'],
    CRYSTAL,
  );

// from x0 to x1; the ground is at y (a number, or a line), front is how much of its top you can see
export function island(sheet, { x0, x1, y, front = 13, deep = 42, seed = 1, wild = 1 }) {
  const roll = dice(seed);
  const top = typeof y === 'function' ? y : () => y;
  const wide = x1 - x0;
  const round = (x) => Math.sqrt(clamp(Math.min(x - x0, x1 - x) / 14)); // the ends curve away
  const lip = (x) => Math.round(top(x) + front * round(x) + (wave(x / 6, seed) - 0.5) * 3);

  // the rock, back to front
  for (let row = 0; row < 3; row++)
    for (let x = x0 + 5 + row * 2; x < x1 - 5; x += 5 + roll(4)) {
      const w = 6 + roll(6);
      const middle = 1 - Math.abs((x - x0) / wide - 0.5) * 1.5;
      const h = deep * clamp(middle + 0.12, 0.16, 1) * (0.45 + roll(0.75)) * (1 - row * 0.16);
      column(sheet, Math.round(x), lip(x) - 3, w, Math.max(7, h), seed + row * 31);
      if (row === 0)
        for (let j = 0; j < h; j++)
          for (let i = -w / 2; i < w / 2; i++) sheet.shade(Math.round(x) + i, lip(x) - 3 + j, -1.1);
    }
  for (let x = x0 + 8; x < x1 - 8; x += 9 + roll(26))
    crystal(sheet, Math.round(x), Math.round(lip(x) + 5 + roll(deep * 0.35)), Math.floor(roll(9)));

  // the grass
  for (let x = x0; x <= x1; x++) {
    const [a, b] = [Math.round(top(x)), lip(x)];
    for (let j = a; j <= b; j++) {
      const t = (j - a) / Math.max(1, b - a);
      const patch = cloudy(x / 13, j / 3.2, seed) - 0.5;
      const blade = hash(x, j, seed) > 0.8 ? 0.9 : hash(x, j, seed) < 0.12 ? -1 : 0;
      sheet.put(
        x,
        j,
        P.grass,
        4.5 + patch * 2.6 + blade * 0.8 - (t > 0.86 ? 0.7 : 0) - (j === a ? 0.4 : 0),
        0,
        -0.8,
      );
    }
    const fringe = 2 + Math.floor(hash(x, 1, seed) * 4) + (hash(Math.floor(x / 7), 2, seed) > 0.7 ? 4 : 0);
    for (let j = 1; j <= fringe; j++)
      sheet.put(x, b + j, P.grass, 3.4 - (j / fringe) * 2.4 + (hash(x, j, seed) - 0.5), 0, 0.2);
  }
  // vines, and small ledges with moss on them
  for (let x = x0 + 10; x < x1 - 10; x += 12 + roll(30))
    hang(sheet, x, lip(x) + 2, deep * (0.25 + roll(0.6)), seed + Math.round(x), { light: 3.4 });
  for (let k = 0; k < wide / 70; k++) {
    const x = x0 + wide * (0.15 + roll(0.7));
    const j = lip(x) + deep * (0.25 + roll(0.25));
    const w = 5 + roll(6);
    for (let i = -w; i <= w; i++) {
      const bump = Math.round((wave((x + i) / 3, seed + k) - 0.5) * 3 - Math.sqrt(1 - (i / w) ** 2) * 1.6);
      const h = 2 + Math.round((1 - Math.abs(i / w)) * 3 + hash(x + i, 4, seed) * 3);
      for (let v = 0; v < h; v++)
        sheet.put(
          x + i,
          j + bump + v,
          P.grass,
          4.7 - v * 0.9 - (i / w) * 0.6 + (hash(x + i, v, seed) - 0.5),
          0,
          v ? 0.1 : -0.8,
        );
    }
  }
  // what grows on top
  tufts(sheet, x0 + 3, x1 - 3, (x) => lip(x) - 1, seed + 5, { light: 5.4, often: 0.4 });
  for (let k = 0; k < (wide / 16) * wild; k++) {
    const x = x0 + 8 + roll(wide - 16);
    const v = Math.round(top(x) + 3 + roll(Math.max(1, front - 4)));
    if (roll() > 0.8) mushroom(sheet, x, v);
    else flower(sheet, x, v, Math.floor(roll(9)));
  }
  return { top, lip };
}

const STONE = [P.rock, 4.4];
export function boulder(sheet, x, y, w, h, seed = 1) {
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const [u, v] = [(i / (w - 1)) * 2 - 1, j / (h - 1)];
      if (u * u + (1 - v) * (1 - v) > 1.06) continue;
      sheet.put(
        x + i,
        y - h + 1 + j,
        STONE[0],
        STONE[1] + 1.3 - u * 1.1 - v * 1.9 + (cloudy(i / 3, j / 2, seed) - 0.5) * 1.6,
        u * 0.7,
        v - 0.7,
      );
    }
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

export function bush(sheet, x, y, r, seed, bloom) {
  clump(sheet, x - r * 0.7, y - r * 0.4, r * 0.8, seed + 1);
  clump(sheet, x + r * 0.7, y - r * 0.35, r * 0.75, seed + 2, { light: 3.6 });
  clump(sheet, x, y - r * 0.8, r, seed + 3);
  const roll = dice(seed);
  if (bloom !== undefined)
    for (let i = 0; i < r * 2; i++) {
      const [u, v] = [x + roll(r * 1.3, -r * 1.3), y - r * 0.7 + roll(r * 0.7, -r * 0.7)];
      sheet.put(u, v, bloom, 5.4);
      sheet.put(u + 1, v, bloom, 4.4);
    }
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
  for (const [i, [ex, ey]] of [...ends].sort((a, b) => a[1] - b[1]).entries())
    if (crown) clump(sheet, ex, ey, high * 0.12 * crown + roll(3), seed + i * 7, { light: 4.3 });
  return ends;
}
