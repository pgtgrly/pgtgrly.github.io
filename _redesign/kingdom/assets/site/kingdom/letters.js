/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letters made of building blocks, and the walls that spell with them.
import { mix, rng } from '../kit/shape.js';
import { hex, stamp } from './engine.js';

export const F = {
  P: 'XXXXXX.|XXXXXXX|XX...XX|XX...XX|XX...XX|XXXXXXX|XXXXXX.|XX.....|XX.....|XX.....',
  R: 'XXXXXX.|XXXXXXX|XX...XX|XX...XX|XX...XX|XXXXXXX|XXXXXX.|XX.XXX.|XX..XXX|XX...XX',
  A: '..XXX..|.XXXXX.|XXX.XXX|XX...XX|XX...XX|XXXXXXX|XXXXXXX|XX...XX|XX...XX|XX...XX',
  N: 'XX...XX|XXX..XX|XXX..XX|XXXX.XX|XX.X.XX|XX.XXXX|XX..XXX|XX..XXX|XX...XX|XX...XX',
  V: 'XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XXX.XXX|.XX.XX.|.XXXXX.|..XXX..|...X...',
  G: '.XXXXXX|XXXXXXX|XX.....|XX.....|XX..XXX|XX..XXX|XX...XX|XX...XX|XXXXXXX|.XXXXX.',
  C: '.XXXXXX|XXXXXXX|XX.....|XX.....|XX.....|XX.....|XX.....|XX.....|XXXXXXX|.XXXXXX',
  T: 'XXXXXX|XXXXXX|..XX..|..XX..|..XX..|..XX..|..XX..|..XX..|..XX..|..XX..',
  E: 'XXXXXX|XXXXXX|XX....|XX....|XXXXX.|XXXXX.|XX....|XX....|XXXXXX|XXXXXX',
  L: 'XX....|XX....|XX....|XX....|XX....|XX....|XX....|XX....|XXXXXX|XXXXXX',
  K: 'XX...XX|XX..XXX|XX.XXX.|XXXXX..|XXXX...|XXXX...|XXXXX..|XX.XXX.|XX..XXX|XX...XX',
  S: '.XXXXXX|XXXXXXX|XX.....|XX.....|XXXXXX.|.XXXXXX|.....XX|.....XX|XXXXXXX|XXXXXX.',
  B: 'XXXXXX.|XXXXXXX|XX...XX|XX...XX|XXXXXX.|XXXXXX.|XX...XX|XX...XX|XXXXXXX|XXXXXX.',
  D: 'XXXXXX.|XXXXXXX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XXXXXXX|XXXXXX.',
  F: 'XXXXXX|XXXXXX|XX....|XX....|XXXXX.|XXXXX.|XX....|XX....|XX....|XX....',
  H: 'XX...XX|XX...XX|XX...XX|XX...XX|XXXXXXX|XXXXXXX|XX...XX|XX...XX|XX...XX|XX...XX',
  J: '....XX|....XX|....XX|....XX|....XX|....XX|XX..XX|XX..XX|XXXXXX|.XXXX.',
  M: 'XX....XX|XXX..XXX|XXXXXXXX|XXXXXXXX|XX.XX.XX|XX.XX.XX|XX....XX|XX....XX|XX....XX|XX....XX',
  O: '.XXXXX.|XXXXXXX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XXXXXXX|.XXXXX.',
  Q: '.XXXXX.|XXXXXXX|XX...XX|XX...XX|XX...XX|XX...XX|XX.XXXX|XX..XXX|XXXXXXX|.XXXX.X',
  U: 'XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XXXXXXX|.XXXXX.',
  X: 'XX...XX|XX...XX|XXX.XXX|.XXXXX.|..XXX..|..XXX..|.XXXXX.|XXX.XXX|XX...XX|XX...XX',
  Y: 'XX..XX|XX..XX|XX..XX|XX..XX|XXXXXX|.XXXX.|..XX..|..XX..|..XX..|..XX..',
  Z: 'XXXXXXX|XXXXXXX|....XXX|...XXX.|..XXX..|.XXX...|XXX....|XX.....|XXXXXXX|XXXXXXX',
  W: 'XX....XX|XX....XX|XX....XX|XX.XX.XX|XX.XX.XX|XX.XX.XX|XX.XX.XX|XXXXXXXX|.XXXXXX.|.XX..XX.',
  I: 'XX|XX|XX|XX|XX|XX|XX|XX|XX|XX',
  4: 'XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XXXXXXX|XXXXXXX|.....XX|.....XX|.....XX',
  0: '.XXXXX.|XXXXXXX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XX...XX|XXXXXXX|.XXXXX.',
};
export const cells = (word, gap = 1.5) => {
  const out = [];
  let x = 0;
  [...word].forEach((l, k) => {
    const rows = F[l].split('|');
    rows.forEach((r, j) => {
      for (let i = 0; i < r.length; i++) if (r[i] === 'X') out.push({ x: x + i, y: 9 - j, k });
    });
    x += rows[0].length + gap;
  });
  out.width = x - gap;
  return out;
};
export function blocks(word) {
  // the same, joined into as few big blocks as possible
  let x = 0;
  const out = [];
  [...word].forEach((l, k) => {
    const g = F[l].split('|').map((r) => [...r].map((c) => c === 'X')),
      w = g[0].length,
      used = g.map((r) => r.map(() => false)),
      at = (i, j) => g[j]?.[i] && !used[j][i];
    for (;;) {
      let best = null;
      for (let j = 0; j < 10; j++)
        for (let i = 0; i < w; i++)
          if (at(i, j)) {
            let W = 99;
            for (let h = 0; at(i, j + h); h++) {
              let q = 0;
              while (q < W && at(i + q, j + h)) q++;
              W = Math.min(W, q);
              const s = W * (h + 1) + (h > 5 ? 4 : 0);
              if (!best || s > best.s) best = { s, i, j, w: W, h: h + 1 };
            }
          }
      if (!best) break;
      for (let b = 0; b < best.h; b++) for (let a = 0; a < best.w; a++) used[best.j + b][best.i + a] = true;
      out.push({
        x: x + best.i,
        y: 10 - best.j - best.h,
        w: best.w,
        h: best.h,
        k,
        top: Array.from({ length: best.w }, (_, a) => !g[best.j - 1]?.[best.i + a]),
      });
    }
    x += w + 1.5;
  });
  out.width = x - 1.5;
  return out;
}

export const wide = (w) => cells(w).width;
/* a wall that spells a word. along 'x' faces down-left, along 'z' faces down-right */
export const marks = []; // where every word made of buildings sits in the picture: [left, right, bottom, top] in ground units, so clouds and the dragon can keep off them
export function mark(...at) {
  const s = at.map(([x, y, z]) => (x - z) * 0.7071),
    v = at.map(([x, y, z]) => y * 0.866 - (x + z) * 0.3536);
  marks.push([Math.min(...s), Math.max(...s), Math.min(...v), Math.max(...v)]);
}
export function wall(
  I,
  word,
  {
    x,
    z,
    y = 1,
    along = 'x',
    c = 0.8,
    depth = 1.25,
    stone = '#ffe7b8',
    kind = 13,
    crown = true,
    delay = 1,
    snow = false,
    lit = true,
    look = 0,
    r = rng(word.length * 7),
  },
) {
  const put = (shape, a, b, d, sa, sb, sd, col, k, t, o = {}) =>
      along === 'x'
        ? I.put(shape, x + a, y + b, z - d, sa, sb, sd, col, k, t, o)
        : I.put(shape, x - d, y + b, z - a, sd, sb, sa, col, k, t, {
            ...o,
            ry: (o.ry || 0) + (o.turn ? Math.PI / 2 : 0),
          }),
    base = hex(stone),
    L = wide(word) * c;
  if (along === 'x') mark([x, y, z], [x, y + 10 * c, z], [x + L, y, z], [x + L, y + 10 * c, z]);
  else mark([x, y, z], [x, y + 10 * c, z], [x, y, z - L], [x, y + 10 * c, z - L]);
  for (const b of blocks(word)) {
    const t = delay + b.k * 0.06 + b.y * 0.02,
      shade = mix(0.97, 1.03, r()),
      col = base.map((v) => v * shade),
      a0 = b.x * c,
      w = b.w * c,
      y0 = b.y * c,
      h = b.h * c,
      top = y0 + h;
    put('box', a0 + w / 2, y0, depth / 2, w, h, depth, col, kind, t, {
      glow: look * 2 + (along === 'x' ? 0 : 1),
    });
    if (along === 'x') stamp(x + a0, z - depth, x + a0 + w, z, y + top);
    else stamp(x - depth, z - a0 - w, x, z - a0, y + top);
    if (snow)
      b.top.forEach((o, i) => {
        if (o)
          put('box', a0 + (i + 0.5) * c, top, depth / 2, c * 1.02, 0.16, depth + 0.1, '#f6f9ff', 2, t + 0.2);
      });
    if (crown && b.y + b.h > 9)
      b.top.forEach((o, i) => {
        if (!o) return;
        for (const s of [0.25])
          for (const d of [0.1, depth - 0.1])
            put('box', a0 + (i + s) * c, top, d, c * 0.5, 0.24, 0.2, col, kind, t + 0.18, {
              glow: look * 2 + (along === 'x' ? 0 : 1),
            });
      });
    if (lit && b.w === 2 && b.h > 2)
      for (let j = 1.4; j < b.h - 0.9; j += 2.1) {
        if (r() < 0.8) put('box', a0 + w / 2, y0 + j * c, -0.02, 0.22, 0.4, 0.06, '#2d3560', 5, t + 0.2);
      }
    if (lit && b.w > 3)
      for (let i = 1.4; i < b.w - 0.7; i += 2)
        if (r() < 0.5)
          put('box', a0 + i * c, y0 + (b.h / 2 - 0.45) * c, -0.02, 0.2, 0.36, 0.06, '#2d3560', 5, t + 0.2);
    if (crown && b.y === 0 && b.w === 2 && r() < 0.6) {
      put('box', a0 + w / 2, 0, -0.03, 0.5, 0.78, 0.1, '#5a3547', 6, t + 0.2);
      put(
        'box',
        a0 + w / 2,
        0.78,
        -0.03,
        0.64,
        0.1,
        0.14,
        col.map((v) => v * 0.9),
        2,
        t + 0.2,
      );
    }
  }
}
