/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Flat words in the dark: a line of our capitals, or a few lines that fit a width, as faces that hang wherever they are put.
import { glyph, FIELD } from './glyphs.js';
import { seenBy } from './eye.js';

const GAP = 1.7; // between two letters, in the letters' own squares
const SPACE = 4;
const LEAD = 1.42; // from one line to the next, in letters
const kept = new Map();

const SMALL = 0.76; // how high a small letter is: we only have capitals, so it is a small one of those

/** What our letters can say: no accents. Whatever they have no sign for is left out. */
const plain = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/&/g, '+')
    .replace(/[^a-zA-Z0-9!?.,':()+ -]/g, '');

/** One letter as it is written: its outlines and its width, in squares. */
const sign = (c) => {
  if (c === ' ') return { loops: [], wide: SPACE };
  const { loops, wide } = glyph(c.toUpperCase());
  if (c === c.toUpperCase()) return { loops, wide };
  return { loops: loops.map((l) => l.map(([x, y]) => [x * SMALL, y * SMALL])), wide: wide * SMALL };
};
const width = (line) => [...line].reduce((x, c) => x + sign(c).wide + GAP, -GAP);

/** Words in lines no wider than room, in squares. */
function broken(words, room) {
  const rows = [];
  for (const word of words) {
    const longer = `${rows.at(-1)} ${word}`;
    if (rows.length && width(longer) <= room) rows[rows.length - 1] = longer;
    else rows.push(word);
  }
  return rows;
}

/** high: of a letter; most: how wide a line may get; align: -1 from the left, 0 in the middle; cased: small letters are small. Its middle is at 0, 0. */
export function sheet(text, { high = 1, most = Infinity, align = 0, cased = false } = {}) {
  const name = [text, high, most, align, cased].join('|');
  if (kept.has(name)) return kept.get(name);
  const k = high / FIELD[1];
  const words = plain(cased ? text : text.toUpperCase())
    .split(/\s+/)
    .filter(Boolean);
  let rows = broken(words, most / k);
  // as many lines as it needs, but no line with one short word in it
  for (let room = most / k; rows.length > 1;) {
    room = Math.max(...rows.map(width)) - 0.01;
    const other = broken(words, room);
    if (other.length > rows.length || Math.max(...other.map(width)) > room) break;
    rows = other;
  }
  const wide = Math.max(0, ...rows.map(width)) * k;
  const tall = high + (rows.length - 1) * high * LEAD;
  const letters = rows.flatMap((row, r) => {
    let x = align < 0 ? -wide / 2 / k : -width(row) / 2;
    const y = tall / 2 - high - r * high * LEAD;
    return [...row].flatMap((c) => {
      const { loops, wide: w } = sign(c);
      const left = x;
      x += w + GAP;
      return loops.length
        ? [{ x: (left + w / 2) * k, loops: loops.map((l) => l.map(([a, b]) => [(left + a) * k, y + b * k])) }]
        : [];
    });
  });
  const made = { letters, wide, tall };
  kept.set(name, made);
  return made;
}

/** Hangs a sheet up. level: 0 to 4. */
export function write(tube, { letters }, frame, level, options) {
  const see = seenBy(tube.eye, frame);
  for (const { loops } of letters)
    tube.face(
      loops.map((l) => l.map(([x, y]) => see([x, y, 0]))),
      level,
      options,
    );
}
