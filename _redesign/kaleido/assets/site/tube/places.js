/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What belongs where at each stop. A thing with a home goes there and stays until the tube is turned.
import { band, root, word } from '../page.js';
import { GLYPH, NAME, widthOf } from '../cap/letters.js';
import { TAU } from '../tools.js';
import { extent, mirrors, mirrorsAt } from './mirrors.js';

const GAP = 0.085; // between letters, for one unit of height
const letterAt = (w, slot) => w.T.find((t) => t.set === 'name' && t.slot === slot);

// a word in a straight line, its middle at cx, cy
function straight(w, text, cx, cy, h, from, tall = 1) {
  let x = cx - (widthOf(text) * h) / 2;
  [...text].forEach((l, i) => {
    const wide = GLYPH[l][0] * h,
      t = letterAt(w, from + i);
    if (t) Object.assign(t, { home: { x: x + wide / 2, y: cy, a: 0 }, size: h / 1.86, stretch: tall });
    x += wide + GAP * h;
  });
}
// a word round a circle, over the top or under the bottom
function curved(w, text, R, h, from, over) {
  const dir = over ? 1 : -1;
  let a = (-dir * TAU) / 4 - (dir * widthOf(text) * h) / 2 / R;
  [...text].forEach((l, i) => {
    const wide = GLYPH[l][0] * h,
      mid = a + (dir * wide) / 2 / R,
      t = letterAt(w, from + i);
    t.home = { x: Math.cos(mid) * R, y: Math.sin(mid) * R, a: mid + (dir * TAU) / 4 };
    t.size = h / 1.86;
    a += (dir * (wide + GAP * h)) / R;
  });
}

function theName(w, { walls }, [a, b]) {
  const { phone, short } = w,
    n = mirrorsAt(w, 0),
    R = walls[0][2],
    three = n === 3,
    k = n === 4 ? 1 : 0.74, // the picked mirrors leave less room than its own four
    tall = phone && !three && n ? 1.72 : 1,
    gap = short ? 7 : phone ? 12 : 16,
    half = three ? R * 1.12 : a * k,
    h = Math.min(
      (half * 2 - (phone ? 22 : 64)) / widthOf(NAME.first),
      three ? R * 0.5 : (b * k * 2 - (short ? 92 : phone ? 118 : 138)) / 2 / tall,
    ),
    both = h * tall * 2 + gap,
    top = three ? 14 - R : n === 4 ? (short ? 10 : phone ? 16 : 22) - b : -(both + 80) / 2;
  straight(w, NAME.first, 0, top + (h * tall) / 2, h, 0, tall);
  straight(w, NAME.last, 0, top + h * tall * 1.5 + gap, h, NAME.first.length, tall);
  root.style.setProperty('--by', `${(top + both + (phone ? 14 : 16)).toFixed(1)}px`);
}
function theRing(w) {
  const R = mirrors(w, w.secs.length - 1).round,
    h = R * (w.phone ? 0.27 : 0.25);
  curved(w, NAME.first, R * 0.74, h, 0, true);
  curved(w, NAME.last, R * 0.74, h, NAME.first.length, false);
}

export function place(w, i) {
  const m = mirrors(w, i),
    size = extent(m.walls);
  w.U =
    Math.max(w.phone ? 0.58 : 0.6, Math.sqrt(size[2]) / 700) *
    (i === 0 ? 1 : i === 1 && !w.phone && !w.short ? 1.22 : w.phone ? 0.92 : 0.97);
  for (const t of w.T)
    Object.assign(t, {
      home: null,
      size: (t.set === 'name' ? 26 : t.base) * w.U,
      stretch: 1,
      keep: false,
      lit: 1,
    });
  if (band) {
    if (word) straight(w, word, 0, 0, Math.min(size[1] * 1.36, (size[0] * 1.8) / widthOf(word)), 0);
  } else if (i === 0) theName(w, m, size);
  else if (i === w.secs.length - 1 && m.round) theRing(w);
}
