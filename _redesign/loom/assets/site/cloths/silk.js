/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two silks: the red one with the name in it, and the green end of the cloth, heavy with gold.
import { write, ink } from '../kit/strokes.js';
import words from '../words.js';
import { I, EMPTY, art, plain, twill, under, over, half } from '../draft.js';

const buttas = [
    '....1....',
    '...111...',
    '..11.11..',
    '.11.1.11.',
    '11.111.11',
    '.11.1.11.',
    '..11.11..',
    '...111...',
    '....1....',
  ],
  mango = [
    '....111..',
    '..11...1.',
    '.1..11..1',
    '1..1..1.1',
    '1..1....1',
    '1...11.1.',
    '.1....1..',
    '..1111...',
    '...11....',
  ];
const stamp = (bits, i, j) => bits[j]?.[i] === '1';

// how the word or the name is written: one line for each part of the name, all as wide as the first
function lettering(e) {
  const r = e.name,
    mid = r.x + r.w / 2;
  if (e.word) {
    const t = write([e.word], { gap: e.narrow ? 0.34 : 0.24 });
    return (x, width) => ink(x, t, mid, r.y + r.h / 2, r.w / t.box.w, r.h, width);
  }
  const lines = words.name
      .toUpperCase()
      .split(' ')
      .map((line) => write([line], { gap: 0.2 })),
    s = r.w / lines[0].box.w;
  return (x, width) =>
    lines.forEach((t, k) => {
      const whole = e.narrow || !k;
      ink(
        x,
        t,
        whole ? mid : r.x + (t.box.w * s) / 2,
        r.y + r.h * (k + 0.5) + r.gap * k,
        whole ? r.w / t.box.w : s,
        r.h,
        width,
      );
    });
}

// Kanchipuram silk: red shot with pink, a green border locked in with temple spires, and the name in gold
export function name(D, y0, n, e) {
  const { nx, narrow } = e,
    b = e.edge,
    r = e.name,
    letters = lettering(e),
    lay = (x, width) => {
      x.strokeStyle = '#000';
      letters(x, width);
    };
  const g = art(nx, n, (x) => lay(x, r.t)),
    o = art(nx, n, (x) => lay(x, r.t + (narrow ? 3 : 5))),
    far = art(nx, n, (x) => lay(x, r.t + (narrow ? 14 : 20))),
    S = narrow ? 16 : 26,
    sp = narrow ? 9 : 16;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i,
        m = Math.min(i, nx - 1 - i),
        tri = Math.abs(((j + 4e3) % sp) / sp - 0.5) * 2 * (narrow ? 7 : 13),
        head = narrow ? 10 : 16;
      let w = I.red,
        f = I.pink,
        up = plain(i, j);
      if (m < b + tri || j < head) {
        w = I.green;
        f = I.green;
        up = twill(i, j);

        if (m < b + 1 || j < head) {
          const s = j < head && m >= b ? j : m;
          if (
            s === 2 ||
            s === 3 ||
            s === b - 3 ||
            s === b - 2 ||
            (j < head && m >= b && (s === head - 2 || s === head - 3))
          ) {
            f = w = I.zari;
            up = under(i, j);
          } else if (!narrow && s > 5 && s < b - 5) {
            const u = (j < head && m >= b ? i : j) % 14,
              v = s - ((b - 9) >> 1);
            if (v < 9 && stamp(buttas, v, u - 1)) {
              f = I.zari;
              up = under(i, j);
            }
          }
        } else if (m > b + tri - 1.6) {
          f = I.zari;
          up = half(i, j);
        }
      } else if (g[k] !== EMPTY) {
        f = I.zari;
        up = under(i, j);
      } else if (o[k] !== EMPTY) {
        f = w = I.wine;
        up = over(i, j);
      } else {
        const q = Math.floor((j - head) / S),
          u = (i + (q & 1) * (S >> 1)) % S,
          v = (j - head) % S,
          mi = i - u + (S >> 1),
          mj = j - v + (S >> 1);
        if (
          (far[mj * nx + mi] ?? EMPTY) === EMPTY &&
          Math.min(mi, nx - 1 - mi) > b + (narrow ? 14 : 24) &&
          stamp(q & 1 ? buttas : mango, u - (narrow ? 3 : 8), v - (narrow ? 3 : 8))
        ) {
          f = I.zari;
          up = under(i, j);
        }
      }
      D.set(i, y0 + j, w, f, up);
    }
}

// the end piece
export function pallu(D, y0, n, e) {
  const { nx } = e;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < nx; i++) {
      const r = n - 1 - j,
        m = Math.min(i, nx - 1 - i);
      let w = I.green,
        f = I.green,
        up = plain(i, j);
      const S = 20,
        u = i % S,
        v = j % S;
      if (stamp((((i / S) | 0) + ((j / S) | 0)) & 1 ? buttas : mango, u - 5, v - 5)) {
        f = I.zari;
        up = under(i, j);
      }
      if (m < 9 && m > 5) {
        w = f = I.zari;
        up = under(i, j);
      }
      if (r < 60) {
        const q = r % 15;
        if (q < 8) {
          f = q < 2 || q > 5 || (i + j) % 12 < 6 ? I.zari : I.red;
          up = under(i, j);
        } else {
          w = f = I.wine;
          up = twill(i, j);
        }
      }
      if (j < 5) {
        f = I.zari;
        up = under(i, j);
      }
      D.set(i, y0 + j, w, f, up);
    }
}
