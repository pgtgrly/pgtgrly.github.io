/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The smallest letters this machine can show: five dots tall. They fill the little windows, so every window really says something.
const ROWS = {
  A: '.#./#.#/###/#.#/#.#',
  B: '##./#.#/##./#.#/##.',
  C: '.##/#../#../#../.##',
  D: '##./#.#/#.#/#.#/##.',
  E: '###/#../##./#../###',
  F: '###/#../##./#../#..',
  G: '.###/#.../#.##/#..#/.###',
  H: '#.#/#.#/###/#.#/#.#',
  I: '#/#/#/#/#',
  J: '..#/..#/..#/#.#/.#.',
  K: '#.#/#.#/##./#.#/#.#',
  L: '#../#../#../#../###',
  M: '#...#/##.##/#.#.#/#...#/#...#',
  N: '#..#/##.#/#.##/#..#/#..#',
  O: '.##./#..#/#..#/#..#/.##.',
  P: '##./#.#/##./#../#..',
  Q: '.##./#..#/#..#/#.#./.#.#',
  R: '##./#.#/##./#.#/#.#',
  S: '.##/#../.#./..#/##.',
  T: '###/.#./.#./.#./.#.',
  U: '#.#/#.#/#.#/#.#/###',
  V: '#.#/#.#/#.#/#.#/.#.',
  W: '#...#/#...#/#.#.#/##.##/#...#',
  X: '#.#/#.#/.#./#.#/#.#',
  Y: '#.#/#.#/.#./.#./.#.',
  Z: '###/..#/.#./#../###',
  a: '.../.##/#.#/#.#/.##',
  b: '#../##./#.#/#.#/##.',
  c: '../.#/#./#./.#',
  d: '..#/.##/#.#/#.#/.##',
  e: '.../.#./#.#/##./.##',
  f: '.#/#./##/#./#.',
  g: '.../.##/#.#/#.#/.##/..#/##.',
  h: '#../##./#.#/#.#/#.#',
  i: '#/./#/#/#',
  j: '.#/../.#/.#/.#/.#/#.',
  k: '#../#.#/##./#.#/#.#',
  l: '#/#/#/#/#',
  m: '...../####./#.#.#/#.#.#/#.#.#',
  n: '.../##./#.#/#.#/#.#',
  o: '.../.#./#.#/#.#/.#.',
  p: '.../##./#.#/#.#/##./#../#..',
  q: '.../.##/#.#/#.#/.##/..#/..#',
  r: '../##/#./#./#.',
  s: '../.#/#./.#/#.',
  t: '#./##/#./#./.#',
  u: '.../#.#/#.#/#.#/.##',
  v: '.../#.#/#.#/#.#/.#.',
  w: '...../#...#/#.#.#/#.#.#/.#.#.',
  x: '.../#.#/.#./.#./#.#',
  y: '.../#.#/#.#/#.#/.##/..#/##.',
  z: '.../###/.#./#../###',
  0: '.#./#.#/#.#/#.#/.#.',
  1: '.#/##/.#/.#/.#',
  2: '##./..#/.#./#../###',
  3: '##./..#/.#./..#/##.',
  4: '#.#/#.#/###/..#/..#',
  5: '###/#../##./..#/##.',
  6: '.##/#../##./#.#/.#.',
  7: '###/..#/.#./.#./.#.',
  8: '.#./#.#/.#./#.#/.#.',
  9: '.#./#.#/.##/..#/##.',
  '.': '././././#',
  ',': '../../../../.#/#.',
  '!': '#/#/#/./#',
  '?': '##./..#/.#./.../.#.',
  "'": '#/#/./././',
  ':': './#/./#/.',
  '-': '../../##/../..',
  '/': '..#/..#/.#./#../#..',
  '(': '.#/#./#./#./.#',
  ')': '#./.#/.#/.#/#.',
  '&': '.#../#.../.#../#.#./.#.#',
  '+': '.../.#./###/.#./...',
  '*': '.../#.#/.#./#.#/...',
  ' ': '../../../../..',
};
const SAME = { '’': "'", '‘': "'", 'é': 'e', '“': "'", '”': "'", '\u00a0': ' ' };

const shape = (c) => (ROWS[SAME[c] ?? c] ?? ROWS['?']).split('/');
export const wide = (text) => [...text].reduce((w, c) => w + shape(c)[0].length + 1, -1);

// draws one line of text on a canvas, one dot at a time; x and y are the top left corner
export function print(ctx, text, x, y) {
  for (const c of text) {
    const rows = shape(c);
    rows.forEach((row, j) => [...row].forEach((dot, i) => dot === '#' && ctx.fillRect(x + i, y + j, 1, 1)));
    x += rows[0].length + 1;
  }
  return x;
}

// One sentence for one window: a title and two lines under it, each no wider than the window lets it be, and never cut inside a word.
// `room` is how wide a line may be in dots; the title has the closing button beside it, so it gets less.
export function sayings(sentences, room) {
  const out = [];
  for (const text of sentences) {
    const words = text.trim().split(/\s+/);
    const lines = ['', '', ''];
    let at = 0;
    for (const word of words) {
      while (at < 3) {
        const next = lines[at] ? `${lines[at]} ${word}` : word;
        if (wide(next) <= (at ? room : room - 9)) {
          lines[at] = next;
          break;
        }
        at++;
      }
      if (at === 3) break;
    }
    if (lines[0]) out.push(lines);
  }
  return out;
}
