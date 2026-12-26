/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Makes Cellar Hook, the typeface of the headings, from the letters the place itself is built with.
//   node face.mjs <file.json>, then makefont.py turns that into a font file. The small letters are small capitals.
import { writeFileSync } from 'node:fs';
import { ALL, glyph } from '../assets/site/things/alphabet.js';

const CAP = 700; // units, of 1000 to an em
const K = CAP / 4;
const SMALL = 0.76;

const area = (p) => p.reduce((a, [x, y], i) => a + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0);
// fewer points: drop what lies within `by` of the line
const simple = (p, by) => {
  if (p.length < 3) return p;
  const [[a, b], [c, d]] = [p[0], p.at(-1)];
  const l = Math.hypot(c - a, d - b);
  let [far, at] = [0, 0];
  for (let i = 1; i < p.length - 1; i++) {
    const [x, y] = p[i];
    const h = l ? Math.abs((c - a) * (b - y) - (a - x) * (d - b)) / l : Math.hypot(x - a, y - b);
    if (h > far) [far, at] = [h, i];
  }
  return far <= by ? [p[0], p.at(-1)] : [...simple(p.slice(0, at + 1), by).slice(0, -1), ...simple(p.slice(at), by)];
};
// a pen on rough paper: the edge is never quite where it should be
const rough = ([x, y], seed) => {
  const f = (a, b) => Math.sin(a * 2.3 + seed) * Math.cos(b * 1.9 + seed * 1.7) + 0.5 * Math.sin(a * 5.1 - b * 4.3 + seed * 2.9);
  return [x + 0.026 * f(x, y), y + 0.022 * f(y + 4, x)];
};
const draw = (ch, size, heavy) => {
  const { w, parts } = glyph(ch);
  const seed = ch.codePointAt(0) % 17;
  const d = parts()
    .map((part) => {
      let p = part.map((q) => rough(q, seed));
      if (heavy !== 1) {
        // small letters keep the weight of the big ones: push the outline outwards a little
        const way = Math.sign(area(p)) || 1;
        p = p.map(([x, y], i) => {
          const [q, e] = [p[Math.max(0, i - 1)], p[Math.min(p.length - 1, i + 1)]];
          const l = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1;
          return [x + ((way * (e[1] - q[1])) / l) * heavy, y - ((way * (e[0] - q[0])) / l) * heavy];
        });
      }
      p = simple(p, 0.009);
      if (area(p) < 0) p.reverse();
      return `M${p.map(([x, y]) => `${Math.round((x + w / 2 + 0.08) * K * size)} ${Math.round(-y * K * size)}`).join('L')}Z`;
    })
    .join('');
  return { width: (w + 0.16) * K * size, d };
};
const glyphs = {};
for (const ch of ALL) {
  glyphs[ch] = draw(ch, 1, 1);
  if (/[A-Z]/.test(ch)) glyphs[ch.toLowerCase()] = draw(ch, SMALL, 0.045);
}
glyphs[' '] = { width: 320, d: '' };
glyphs["'"] = glyphs['’'];
const kern = { AV: -90, VA: -90, AT: -50, TA: -50, LT: -60, AY: -70, YA: -70, PA: -50, FA: -40, RA: -10, Ta: -60, Wr: -30, av: -60, va: -60, at: -35, ta: -35, ay: -50, ya: -50, lt: -40 };
writeFileSync(process.argv[2], JSON.stringify({ family: 'Cellar Hook', unitsPerEm: 1000, ascent: 860, descent: -240, weight: 700, glyphs, kern }));
