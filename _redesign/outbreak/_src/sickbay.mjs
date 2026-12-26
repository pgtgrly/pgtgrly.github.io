/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The drawing of Sickbay, the letters of the pretend machine: every dot of every letter.
//   node sickbay.mjs <folder>      writes sickbay-400.json and sickbay-700.json, which makefont.py turns into font files
// A letter is "row:dots/dots/…", counted from the top of the capitals (row 0). The baseline is under row 10. "x3" repeats a row.
import { writeFileSync } from 'node:fs';

const EM = 16; // dots to an em
const BASE = 11; // rows above the baseline
const UNIT = 64; // font units to a dot

const DOTS = {
  A: '0:....#..../....#..../...#.#.../...#.#.../..#...#../..#...#../..#...#../.#######./.#.....#./#.......#x2',
  B: '0:#####../#....#.x4/######./#.....#x4/######.',
  C: '0:..####../.#....#./#......#/#.......x5/#......#/.#....#./..####..',
  D: '0:#####.../#....#../#.....#./#......#x5/#.....#./#....#../#####...',
  E: '0:######/#.....x4/#####./#.....x4/######',
  F: '0:######/#.....x4/#####./#.....x5',
  G: '0:..####../.#....#./#......#/#.......x2/#...####/#......#x3/.#....##/..####.#',
  H: '0:#......#x5/########/#......#x5',
  I: '0:###/.#.x9/###',
  J: '0:.....#x8/#....#x2/.####.',
  K: '0:#.....#/#....#./#...#../#..#.../#.#..../##...../#.#..../#..#.../#...#../#....#./#.....#',
  L: '0:#.....x10/######',
  M: '0:#.......#/##.....##x2/#.#...#.#x2/#..#.#..#x2/#...#...#x2/#.......#x2',
  N: '0:#......#/##.....#/#.#....#x2/#..#...#/#...#..#x2/#....#.#x2/#.....##/#......#',
  O: '0:..####../.#....#./#......#x7/.#....#./..####..',
  P: '0:######./#.....#x4/######./#......x5',
  Q: '0:..####../.#....#./#......#x5/#...#..#/#....#.#/.#....#./..####.#',
  R: '0:######./#.....#x4/######./#..#.../#...#..x2/#....#./#.....#',
  S: '0:.#####./#.....#/#......x3/.#####./......#x3/#.....#/.#####.',
  T: '0:#######/...#...x10',
  U: '0:#......#x9/.#....#./..####..',
  V: '0:#.......#x2/.#.....#.x3/..#...#..x2/...#.#...x2/....#....x2',
  W: '0:#.....#.....#x3/.#...#.#...#.x3/..#.#...#.#..x3/...#.....#...x2',
  X: '0:#.....#x2/.#...#./..#.#..x2/...#.../..#.#..x2/.#...#./#.....#x2',
  Y: '0:#.....#x2/.#...#.x2/..#.#../...#...x6',
  Z: '0:#######/......#/.....#.x2/....#../...#.../..#..../.#.....x2/#....../#######',
  a: '3:.####./#....#/.....#/.#####/#....#x2/#...##/.###.#',
  b: '0:#.....x3/#.###./##...#/#....#x4/##...#/#.###.',
  c: '3:.###./#...#/#....x4/#...#/.###.',
  d: '0:.....#x3/.###.#/#...##/#....#x4/#...##/.###.#',
  e: '3:.####./#....#x2/######/#.....x2/#....#/.####.',
  f: '0:..##/.#..x2/####/.#..x7',
  g: '3:.###.#/#...##/#....#x4/#...##/.###.#/.....#/#....#/.####.',
  h: '0:#.....x3/#.###./##...#/#....#x6',
  i: '1:#/./#x8',
  j: '1:..#/.../..#x10/##.',
  k: '0:#.....x3/#...#./#..#../#.#.../##..../#.#.../#..#../#...#./#....#',
  l: '0:#x11',
  m: '3:#.##..##./##..##..#/#...#...#x6',
  n: '3:#.###./##...#/#....#x6',
  o: '3:.####./#....#x6/.####.',
  p: '3:#.###./##...#/#....#x4/##...#/#.###./#.....x3',
  q: '3:.###.#/#...##/#....#x4/#...##/.###.#/.....#x3',
  r: '3:#.##/##../#...x6',
  s: '3:.####/#....x2/.###./....#x3/####.',
  t: '1:.#..x2/####/.#..x6/..##',
  u: '3:#....#x6/#...##/.###.#',
  v: '3:#.....#x2/.#...#.x3/..#.#..x2/...#...',
  w: '3:#...#...#x3/#..#.#..#/.#.#.#.#.x3/..#...#..',
  x: '3:#.....#/.#...#./..#.#../...#...x2/..#.#../.#...#./#.....#',
  y: '3:#....#x6/#...##/.###.#/.....#/#....#/.####.',
  z: '3:######/.....#/....#./...#../..#.../.#..../#...../######',
  0: '0:.####./#....#x9/.####.',
  1: '0:..#/###/..#x9',
  2: '0:.####./#....#/.....#x2/....#./...#../..#.../.#..../#.....x2/######',
  3: '0:.####./#....#/.....#x3/..###./.....#x3/#....#/.####.',
  4: '0:.....#./....##./...#.#./..#..#.x2/.#...#./#....#./#######/.....#.x3',
  5: '0:######/#.....x3/#####./.....#x4/#....#/.####.',
  6: '0:..###./.#..../#.....x2/#.###./##...#/#....#x4/.####.',
  7: '0:######/.....#x2/....#.x2/...#..x2/..#...x2/.#....x2',
  8: '0:.####./#....#x4/.####./#....#x4/.####.',
  9: '0:.####./#....#x4/#...##/.###.#/.....#x2/....#./.###..',
  '.': '9:##x2',
  ',': '9:##x2/.#/#.',
  ':': '4:##x2/..x3/##x2',
  ';': '4:##x2/..x3/##x2/.#/#.',
  '!': '0:#x8/./#x2',
  '?': '0:.####./#....#/.....#x2/....#./...#../..#...x2/....../..#...x2',
  "'": '0:#x3',
  '"': '0:#.#x3',
  '’': '0:##x2/.#/#.',
  '‘': '0:.#/#./##x2',
  '“': '0:.#..#/#..#./##.##x2',
  '”': '0:##.##x2/.#..#/#..#.',
  '-': '7:####',
  '–': '7:######',
  '—': '7:##########',
  _: '12:#######',
  '(': '0:..#/.#.x2/#..x7/.#.x2/..#',
  ')': '0:#../.#.x2/..#x7/.#.x2/#..',
  '[': '0:###/#..x11/###',
  ']': '0:###/..#x11/###',
  '{': '0:..#/.#.x4/#../.#.x5/..#',
  '}': '0:#../.#.x4/..#/.#.x5/#..',
  '/': '0:....#x2/...#.x2/..#..x3/.#...x2/#....x2',
  '\\': '0:#....x2/.#...x2/..#..x3/...#.x2/....#x2',
  '|': '0:#x13',
  '&': '0:..##..../.#..#...x2/.#.#..../..#...../.#.#..../#...#..#/#....#.#/#.....#./#....#.#/.####..#',
  '+': '4:...#...x3/#######/...#...x3',
  '=': '5:######/....../....../######',
  '*': '0:..#../#.#.#/.###./#.#.#/..#..',
  '#': '1:..#..#.x2/#######/.#..#..x3/#######/#..#...x2',
  '@': '1:..#####../.#.....#./#..###..#/#.#..#..#x2/#.#..#..#/#..###.#./.#......./..#####..',
  '%': '0:.##....#/#..#..#./#..#..#./.##..#../....#.../....#.../...#..../..#..##./.#..#..#/.#..#..#/#....##.',
  $: '-1:...#.../.#####./#..#..#/#..#.../#..#.../.#####./...#..#x3/#..#..#/.#####./...#...',
  '<': '3:....#/...#./..#../.#.../..#../...#./....#',
  '>': '3:#..../.#.../..#../...#./..#../.#.../#....',
  '^': '0:..#../.#.#./#...#',
  '~': '6:.##..#/#..##.',
  '`': '0:#./.#',
  '·': '6:##x2',
  '…': '9:##..##..##x2',
  '→': '3:....#../.....#./######./.....#./....#..',
  '←': '3:..#..../.#...../.######/.#...../..#....',
  '×': '4:#...#/.#.#./..#../.#.#./#...#',
};
// marks that sit over a letter: where they start, and their dots
const OVER = { acute: '0:..#/.#.', grave: '0:#../.#.', hat: '0:.#./#.#', dots: '1:#.#', tilde: '0:.#.#/#.#.', ring: '-1:.#./#.#/.#.' };
const WITH = {
  é: 'e acute', è: 'e grave', ê: 'e hat', ë: 'e dots', á: 'a acute', à: 'a grave', â: 'a hat', ä: 'a dots', ã: 'a tilde', å: 'a ring',
  í: 'i acute', ï: 'i dots', ó: 'o acute', ô: 'o hat', ö: 'o dots', õ: 'o tilde', ú: 'u acute', ù: 'u grave', û: 'u hat', ü: 'u dots', ñ: 'n tilde',
  É: 'E acute', Ü: 'U dots', Ö: 'O dots', Ä: 'A dots',
};
const KERN = ['AV', 'VA', 'AT', 'TA', 'AY', 'YA', 'LT', 'LY', 'LV', 'To', 'Te', 'Ta', 'Tr', 'Tu', 'Ty', 'Va', 'Ve', 'Vo', 'Wa', 'We', 'Ya', 'Ye', 'Yo', 'P.', 'P,', 'r.', 'r,', 'y.', 'y,', 'v.', 'v,'];

// "row:dots/dots x3" to a list of [x, y] with y counted from the top
function read(text) {
  const [, from, body] = /^(-?\d+):(.*)$/s.exec(text);
  const rows = body.split('/').flatMap((r) => {
    const [, dots, times = '1'] = /^([.#]+)(?:x(\d+))?$/.exec(r) ?? [];
    if (!dots) throw new Error(`cannot read "${r}"`);
    return Array(Number(times)).fill(dots);
  });
  const wide = Math.max(...rows.map((r) => r.length));
  const on = new Set();
  rows.forEach((r, j) => [...r].forEach((d, i) => d === '#' && on.add(`${i},${j + Number(from)}`)));
  return { wide, on };
}
function letter(c) {
  if (!WITH[c]) return read(DOTS[c]);
  const [base, mark] = WITH[c].split(' ');
  const under = base === 'i' ? { wide: 1, on: new Set([...read(DOTS.i).on].filter((k) => Number(k.split(',')[1]) > 2)) } : read(DOTS[base]);
  const over = read(OVER[mark]);
  const lift = base < 'a' ? -3 : 0;
  const wide = Math.max(under.wide, over.wide);
  const on = new Set();
  const put = (set, dx, dy) => set.forEach((k) => { const [x, y] = k.split(',').map(Number); on.add(`${x + dx},${y + dy}`); });
  put(under.on, Math.floor((wide - under.wide) / 2), 0);
  put(over.on, Math.floor((wide - over.wide) / 2), lift);
  return { wide, on };
}
// bold as machines of that time made it: the same letter again, one dot to the right
const thicker = ({ wide, on }) => {
  const more = new Set(on);
  on.forEach((k) => { const [x, y] = k.split(',').map(Number); more.add(`${x + 1},${y}`); });
  return { wide: wide + 1, on: more };
};

// walks round the edge of the dots, so a letter is a few clean shapes and not a pile of squares. Ink is always on the left
function outline(on) {
  const has = (x, y) => on.has(`${x},${y}`);
  const next = new Map();
  const add = (a, b) => { const k = a.join(); if (!next.has(k)) next.set(k, []); next.get(k).push(b); };
  on.forEach((k) => {
    const [x, y] = k.split(',').map(Number);
    if (!has(x, y - 1)) add([x + 1, y], [x, y]);
    if (!has(x - 1, y)) add([x, y], [x, y + 1]);
    if (!has(x, y + 1)) add([x, y + 1], [x + 1, y + 1]);
    if (!has(x + 1, y)) add([x + 1, y + 1], [x + 1, y]);
  });
  const shapes = [];
  while (next.size) {
    const first = next.keys().next().value;
    let at = first.split(',').map(Number);
    let way = null;
    const pts = [];
    do {
      const outs = next.get(at.join());
      // where two dots meet at a corner, turn towards the dot we are going round, so they stay two shapes
      const pick = outs.length === 1 || !way ? 0 : outs.findIndex(([x, y]) => way[0] * (y - at[1]) - way[1] * (x - at[0]) < 0);
      const to = outs.splice(Math.max(0, pick), 1)[0];
      if (!outs.length) next.delete(at.join());
      const go = [to[0] - at[0], to[1] - at[1]];
      if (!way || go[0] !== way[0] || go[1] !== way[1]) pts.push(at);
      way = go;
      at = to;
    } while (at.join() !== first);
    shapes.push(pts);
  }
  return shapes.map((pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x * UNIT} ${(BASE - y) * UNIT}`).join('') + 'Z').join('');
}

const folder = process.argv[2] ?? '.';
for (const weight of [400, 700]) {
  const glyphs = { ' ': { width: 5 * UNIT, d: '' } };
  for (const c of [...Object.keys(DOTS), ...Object.keys(WITH)]) {
    const g = weight === 700 ? thicker(letter(c)) : letter(c);
    glyphs[c] = { width: (g.wide + 1) * UNIT, d: outline(g.on) };
  }
  const kern = Object.fromEntries(KERN.map((pair) => [pair, -UNIT]));
  writeFileSync(`${folder}/sickbay-${weight}.json`, JSON.stringify({ family: 'Sickbay', style: weight === 700 ? 'Bold' : 'Regular', weight, unitsPerEm: EM * UNIT, ascent: 13 * UNIT, descent: -4 * UNIT, glyphs, kern }));
}
