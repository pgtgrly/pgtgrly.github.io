/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The engraver's alphabet: every letter is a few straight cuts on a small grid, the way a pantograph cuts them into acrylic.
// It also lays out everything the towers have to say as one long sheet of letters.

// two digits are one point: across 0 to 4, up 0 to 8 (a line stands on 2, small letters reach 6). A space lifts the tool
const CUTS = {
  A: '0206284642 0444',
  B: '02083847463505 3544433202',
  C: '4738180703123243',
  D: '02082846442202',
  E: '48080242 0535',
  F: '480802 0535',
  G: '47381807031232434525',
  H: '0208 4248 0545',
  I: '1838 2822 1232',
  J: '4843321203',
  K: '0208 481505 1542',
  L: '080242',
  M: '0208264842',
  N: '02084248',
  O: '180703123243473818',
  P: '02083847453404',
  Q: '180703123243473818 2442',
  R: '02083847453404 2442',
  S: '473818070615354443321203',
  T: '0848 2822',
  U: '080312324348',
  V: '0804224448',
  W: '0802244248',
  X: '0842 4802',
  Y: '0806244648 2422',
  Z: '08480242',
  a: '16364542 4212031444',
  b: '0802 0516364543321203',
  c: '4536160503123243',
  d: '4842 4536160503123243',
  e: '04444536160503123243',
  f: '48382722 0646',
  g: '4536160503123243 4641301001',
  h: '0802 0516364542',
  i: '162622 1232 2828',
  j: '2636312010 3838',
  k: '0802 462404 2442',
  l: '1828233242',
  m: '0206 05162522 25364542',
  n: '0206 0516364542',
  o: '160503123243453616',
  p: '0600 0516364543321203',
  q: '4640 4536160503123243',
  r: '0206 04263645',
  s: '45361605143443321203',
  t: '28233242 0646',
  u: '0603123243 4642',
  v: '0604224446',
  w: '06031223324346 2325',
  x: '0642 4602',
  y: '0603123243 4641301001',
  z: '06460242',
  0: '180703123243473818 2525',
  1: '062822 0242',
  2: '0718384746020242',
  3: '07183847463525 3544433212 1203',
  4: '280444 3632',
  5: '480805354443321203',
  6: '47381807031232434435 3505',
  7: '0848462422',
  8: '180706153546473818 150403123243443515',
  9: '0312324347381807061545',
  '.': '2222',
  ',': '2311',
  ':': '2525 2222',
  ';': '2525 2311',
  '!': '2824 2222',
  '?': '071838474624 2222',
  "'": '2826',
  '"': '1816 3836',
  '(': '38272332',
  ')': '18272312',
  '[': '38181232',
  ']': '18383212',
  '{': '38272615242332',
  '}': '18272635242312',
  '<': '472543',
  '>': '072503',
  '=': '0646 0444',
  '-': '0545',
  '+': '0545 2723',
  '*': '2723 1634 3614',
  '/': '0248',
  '\\': '0842',
  '|': '2820',
  _: '0141',
  '#': '1813 3833 0646 0444',
  $: '473818070615354443321203 2821',
  '%': '0248 0708 4342',
  '&': '4216172837361403122244',
  '^': '162836',
  '`': '1827',
  '~': '05163445',
};
// the same letters as lines through points, for anything that is bent instead of cut: across 0 to 4, up 0 to 8
export const strokes = (sign) =>
  (CUTS[sign] ?? '')
    .split(' ')
    .filter(Boolean)
    .map((cut) =>
      Array.from({ length: cut.length / 2 }, (_, i) => [Number(cut[i * 2]), Number(cut[i * 2 + 1])]),
    );

const FIRST = 32; // the first sign of the table, a space
const ACROSS = 16;
const DOWN = 6;
const CELL = { w: 48, h: 88 }; // one sign, in dots
export const SHAPE = CELL.w / CELL.h; // a sign is this much narrower than a line is high

export const COLUMN = { signs: 40, step: 48 }; // a column of writing: how many signs in a line, and how far it is to the next column
const HIGH = 512; // the sheet is this many rows high, and as wide as the texts need
const WIDEST = 2048; // every machine can hold this: over seven hundred thousand signs
const LAST = HIGH - 1; // the bottom row is kept free, for the title on the dog’s collar

// the table of signs, white on black
function table() {
  const c = document.createElement('canvas');
  c.width = CELL.w * ACROSS;
  c.height = CELL.h * DOWN;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.fillRect(0, 0, c.width, c.height);
  x.strokeStyle = '#fff';
  x.lineCap = x.lineJoin = 'round';
  x.lineWidth = 6.2;
  const unit = CELL.w / 6;
  for (const [sign, cuts] of Object.entries(CUTS)) {
    const n = sign.charCodeAt(0) - FIRST;
    const left = (n % ACROSS) * CELL.w + unit;
    const foot = Math.floor(n / ACROSS) * CELL.h + CELL.h - unit * 1.4;
    for (const cut of cuts.split(' ')) {
      x.beginPath();
      for (let i = 0; i < cut.length; i += 2) x.lineTo(left + cut[i] * unit, foot - cut[i + 1] * unit * 1.06);
      if (cut.length === 4 && cut.slice(0, 2) === cut.slice(2))
        x.lineTo(left + cut[0] * unit + 0.1, foot - cut[1] * unit * 1.06);
      x.stroke();
    }
  }
  return c;
}

const PLAIN = {
  '’': "'",
  '‘': "'",
  '“': '"',
  '”': '"',
  '–': '-',
  '—': '-',
  '…': '...',
  ' ': ' ',
  '─': '-',
  '│': '|',
  '└': '+',
  '├': '+',
};
export const plain = (s) => s.normalize('NFKD').replace(/[^\x20-\x7e]/g, (c) => PLAIN[c] ?? '');

// break a text into lines that fit a column, never inside a word unless the word is longer than the column
function lines(text) {
  const out = [];
  let line = '';
  for (let word of plain(text).split(/\s+/)) {
    while (word.length > COLUMN.signs) {
      if (line) out.push(line);
      line = '';
      out.push(word.slice(0, COLUMN.signs));
      word = word.slice(COLUMN.signs);
    }
    if ((line + ' ' + word).trim().length > COLUMN.signs) {
      out.push(line);
      line = word;
    } else line = (line + ' ' + word).trim();
  }
  if (line) out.push(line);
  return out;
}

// put every text on the sheet, { signs, w, at }. Each piece in `at` gets { column, row, rows, lines, of }: where it is, how long, what it says and which text it belongs to
export function sheet(texts) {
  const at = [];
  let column = 0;
  let row = 0;
  for (const of of texts) {
    const { title, when, text } = of;
    const all = [...lines(title.toUpperCase()), ...(when ? [when] : []), '', ...lines(text), '', ''];
    // a long text goes on in the next column; every piece of it is a sheet of its own
    for (let i = 0; i < all.length;) {
      if (LAST - row < 24) [column, row] = [column + 1, 0];
      if ((column + 1) * COLUMN.step > WIDEST) return laid(at);
      const n = Math.min(all.length - i, LAST - row);
      at.push({ column, row, rows: n, lines: all.slice(i, i + n), of });
      row += n;
      i += n;
    }
  }
  return laid(at);
}
function laid(at) {
  let w = 512;
  while (w < ((at.at(-1)?.column ?? 0) + 1) * COLUMN.step) w *= 2;
  const signs = new Uint8Array(w * HIGH).fill(FIRST);
  for (const { column, row, lines: said } of at)
    said.forEach((s, k) =>
      [...s].forEach((c, i) => (signs[(row + k) * w + column * COLUMN.step + i] = c.charCodeAt(0))),
    );
  return { signs, w, at };
}

// the two pictures the glass reads: what each sign looks like, and which sign stands where (with how dark each spot is, for far away)
export function engraving({ gl, texture }, { signs, w }) {
  const cut = texture(CELL.w * ACROSS, CELL.h * DOWN, gl.R8, { levels: 5 });
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cut.w, cut.h, gl.RED, gl.UNSIGNED_BYTE, table());
  gl.generateMipmap(gl.TEXTURE_2D);
  const which = texture(w, HIGH, gl.R8, { near: true });
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, HIGH, gl.RED, gl.UNSIGNED_BYTE, signs);
  const dark = texture(w, HIGH, gl.R8, { levels: 10, wrap: gl.REPEAT });
  gl.texSubImage2D(
    gl.TEXTURE_2D,
    0,
    0,
    0,
    w,
    HIGH,
    gl.RED,
    gl.UNSIGNED_BYTE,
    signs.map((s) => (s > FIRST ? 255 : 0)),
  );
  gl.generateMipmap(gl.TEXTURE_2D);
  // write a word on the free row at the bottom. Fetch wears it
  const wear = (word) => {
    const row = new Uint8Array(COLUMN.step).fill(FIRST);
    [...plain(word)].slice(0, COLUMN.step).forEach((c, i) => (row[i] = c.charCodeAt(0)));
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.bindTexture(gl.TEXTURE_2D, which);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, LAST, COLUMN.step, 1, gl.RED, gl.UNSIGNED_BYTE, row);
  };
  return { cut, which, dark, wear, spare: LAST };
}
