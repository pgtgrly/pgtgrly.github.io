/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fat letters of the card, the signs in the town and the popcorn. Drawn here, on a square 100 high; y goes up.
import * as T from './kit/three.min.js';

const LETTERS = {
  A: 'M0 0 L26 100 L60 100 L86 0 L53 0 L49 17 L37 17 L33 0 Z M38 37 L48 37 L43 62 Z',
  B: 'M0 0 L0 100 L44 100 Q78 100 78 74 Q78 58 65 52 Q83 46 83 27 Q83 0 46 0 Z M32 60 L42 60 Q48 60 48 69 Q48 78 42 78 L32 78 Z M32 22 L43 22 Q51 22 51 32 Q51 42 43 42 L32 42 Z',
  C: 'M84 62 Q82 102 43 102 Q0 102 0 50 Q0 -2 43 -2 Q82 -2 84 38 L52 38 Q51 24 43 24 Q33 24 33 50 Q33 76 43 76 Q51 76 52 62 Z',
  D: 'M0 0 L0 100 L40 100 Q86 100 86 50 Q86 0 40 0 Z M33 25 L39 25 Q53 25 53 50 Q53 75 39 75 L33 75 Z',
  E: 'M0 0 L0 100 L68 100 L68 75 L33 75 L33 63 L63 63 L63 39 L33 39 L33 25 L70 25 L70 0 Z',
  F: 'M0 0 L0 100 L68 100 L68 75 L33 75 L33 61 L62 61 L62 37 L33 37 L33 0 Z',
  G: 'M84 62 L52 62 Q52 76 43 76 Q33 76 33 50 Q33 24 44 24 Q51 24 52 32 L42 32 L42 53 L85 53 L85 0 L62 0 L59 9 Q51 -2 36 -2 Q0 -2 0 50 Q0 102 43 102 Q82 102 84 62 Z',
  H: 'M0 0 L0 100 L33 100 L33 64 L53 64 L53 100 L86 100 L86 0 L53 0 L53 38 L33 38 L33 0 Z',
  I: 'M0 0 L0 100 L34 100 L34 0 Z',
  J: 'M0 34 Q0 -2 36 -2 Q70 -2 70 36 L70 100 L37 100 L37 34 Q37 24 32 24 Q28 24 28 34 Z',
  K: 'M0 0 L0 100 L33 100 L33 62 L52 100 L88 100 L62 53 L90 0 L53 0 L40 27 L33 16 L33 0 Z',
  L: 'M0 0 L0 100 L33 100 L33 27 L67 27 L67 0 Z',
  M: 'M0 0 L0 100 L41 100 L54 52 L67 100 L108 100 L108 0 L77 0 L77 52 L64 0 L44 0 L31 52 L31 0 Z',
  N: 'M0 0 L0 100 L35 100 L54 53 L54 100 L86 100 L86 0 L53 0 L32 49 L32 0 Z',
  O: 'M44 102 Q0 102 0 50 Q0 -2 44 -2 Q88 -2 88 50 Q88 102 44 102 Z M44 24 Q33 24 33 50 Q33 76 44 76 Q55 76 55 50 Q55 24 44 24 Z',
  P: 'M0 0 L0 100 L44 100 Q82 100 82 66 Q82 31 44 31 L33 31 L33 0 Z M33 55 L41 55 Q49 55 49 66 Q49 77 41 77 L33 77 Z',
  Q: 'M44 102 Q0 102 0 50 Q0 -2 44 -2 Q50 -2 55 -1 L62 -13 L88 -1 L78 14 Q88 27 88 50 Q88 102 44 102 Z M44 24 Q33 24 33 50 Q33 76 44 76 Q55 76 55 50 Q55 24 44 24 Z',
  R: 'M0 0 L0 100 L45 100 Q82 100 82 68 Q82 49 67 40 L87 0 L50 0 L36 33 L33 33 L33 0 Z M33 56 L42 56 Q49 56 49 67 Q49 78 42 78 L33 78 Z',
  S: 'M76 68 Q76 102 38 102 Q0 102 0 70 Q0 48 30 41 Q46 37 46 30 Q46 23 38 23 Q30 23 30 34 L0 34 Q0 -2 39 -2 Q80 -2 80 32 Q80 53 50 61 Q33 65 33 72 Q33 78 39 78 Q46 78 46 68 Z',
  T: 'M22 0 L22 74 L0 74 L0 100 L77 100 L77 74 L55 74 L55 0 Z',
  U: 'M0 100 L33 100 L33 36 Q33 24 42 24 Q51 24 51 36 L51 100 L84 100 L84 36 Q84 -2 42 -2 Q0 -2 0 36 Z',
  V: 'M0 100 L34 100 L44 40 L54 100 L88 100 L62 0 L26 0 Z',
  W: 'M0 100 L32 100 L38 44 L48 100 L74 100 L84 44 L90 100 L122 100 L102 0 L70 0 L61 48 L52 0 L20 0 Z',
  X: 'M0 0 L27 51 L2 100 L38 100 L45 78 L53 100 L88 100 L63 51 L90 0 L53 0 L45 24 L37 0 Z',
  Y: 'M26 0 L26 38 L-2 100 L33 100 L43 66 L53 100 L88 100 L60 38 L60 0 Z',
  Z: 'M0 0 L0 23 L38 74 L3 74 L3 100 L78 100 L78 77 L40 26 L79 26 L79 0 Z',
};
const plain = (c) => (LETTERS[c] ? c : c.normalize('NFD')[0]);

// the outline of a letter as loops of points, and how wide it is
export function outline(c, fine = 9) {
  const loops = [];
  let now,
    p = [0, 0],
    wide = 0;
  for (const [, op, rest] of (LETTERS[plain(c.toUpperCase())] ?? '').matchAll(/([MLQZ])([^MLQZ]*)/g)) {
    const n = rest.trim().split(/\s+/).map(Number);
    if (op === 'M') loops.push((now = [(p = n)]));
    if (op === 'L') now.push((p = n));
    if (op === 'Q')
      for (let i = 1; i <= fine; i++) {
        const t = i / fine,
          s = 1 - t;
        now.push([
          s * s * p[0] + 2 * s * t * n[0] + t * t * n[2],
          s * s * p[1] + 2 * s * t * n[1] + t * t * n[3],
        ]);
        if (i === fine) p = [n[2], n[3]];
      }
  }
  for (const l of loops) for (const [x] of l) wide = Math.max(wide, x);
  return { loops, wide };
}

// a flat face from loops: the first is the outside, the others are holes
export function face(loops) {
  const s = new T.Shape(loops[0].map(([x, y]) => new T.Vector2(x, y)));
  s.holes = loops.slice(1).map((l) => new T.Path(l.map(([x, y]) => new T.Vector2(x, y))));
  return new T.ShapeGeometry(s);
}

// a word for a sign: one flat shape, centred on 0, this many units high
export function word(text, high, gap = 9) {
  const out = [];
  let x = 0;
  for (const c of text) {
    const { loops, wide } = outline(c, 5);
    if (loops.length)
      out.push(face(loops.map((l) => l.map(([a, b]) => [((a + x) * high) / 100, (b * high) / 100]))));
    x += (loops.length ? wide : 34) + gap;
  }
  const w = ((x - gap) * high) / 100;
  return { shapes: out.map((g) => g.translate(-w / 2, 0, 0)), wide: w };
}
