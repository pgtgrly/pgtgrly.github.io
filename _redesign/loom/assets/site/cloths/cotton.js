/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Three cottons: khadi, Madras checks and a gamosa.
import { I, EMPTY, art, css, words, plain, twill, under } from '../draft.js';

// khadi: spun by hand, so no thread is the same thickness twice
export function khadi(D, y0, n, e) {
  const { nx } = e,
    a = art(nx, n, (x) => words(x, e.words, 'indigo')),
    stripe = (i) => {
      const m = Math.min(i, nx - 1 - i) * (e.narrow ? 2 : 1);
      return m < 26 && (m % 9 < 2 || (m > 10 && m < 16));
    };
  for (let j = 0; j < n; j++) {
    const band =
      (j > 6 && j < 26 && (j % 7 < 2 || (j > 13 && j < 18))) || (n - j > 6 && n - j < 26 && (n - j) % 7 < 2);
    for (let i = 0; i < nx; i++) {
      const w = stripe(i) ? I.indigo : (i * 13) % 7 ? I.cream : I.oat,
        k = a[j * nx + i];
      D.set(
        i,
        y0 + j,
        w,
        k !== EMPTY ? k : band ? I.indigo : (j * 11) % 9 ? I.cream : I.oat,
        k !== EMPTY ? under(i, j) : plain(i, j),
      );
    }
  }
}

// Madras checks
export function madras(D, y0, n, e) {
  const { nx } = e,
    seq = [
      ['madder', 14],
      ['marigold', 2],
      ['madder', 5],
      ['navy', 9],
      ['chalk', 1],
      ['navy', 3],
      ['teal', 12],
      ['marigold', 1],
      ['teal', 4],
      ['plum', 8],
      ['chalk', 2],
      ['plum', 5],
    ],
    line = [];
  for (const [c, k] of seq) for (let i = 0; i < k * (e.narrow ? 0.7 : 1.25); i++) line.push(I[c]);
  const a = art(nx, n, (x) => {
      words(x, e.words, 'chalk');
    }),
    o = art(nx, n, (x) => {
      x.lineWidth = e.narrow ? 4 : 7;
      x.lineJoin = 'round';
      x.strokeStyle = css('plum');
      for (const w of e.words) {
        x.font = w.font;
        x.strokeText(w.text, w.x, w.y);
      }
    });
  for (let j = 0; j < n; j++)
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i,
        w = line[(i + 7) % line.length];
      if (a[k] !== EMPTY) D.set(i, y0 + j, I.plum, I.chalk, under(i, j));
      else if (o[k] !== EMPTY) D.set(i, y0 + j, I.plum, I.plum, twill(i, j));
      else D.set(i, y0 + j, w, line[(j + 20) % line.length], twill(i, j));
    }
}

// a gamosa from Assam: white cotton, red laid in by hand
export function gamosa(D, y0, n, e) {
  const { nx } = e,
    u = e.narrow ? 14 : 22,
    a = art(nx, n, (x) => {
      x.fillStyle = css('gamosa');
      words(x, e.words, 'gamosa');
      const row = (y, f) => {
          for (let i = 0; i < nx / u + 1; i++) f(i * u, y, i);
        },
        tree = (q, y) => {
          x.fillRect(q - 0.5, y - u * 0.8, 2, u * 1.6);
          for (let k = -3; k < 4; k++) {
            const w = (3.6 - Math.abs(k)) * u * 0.13;
            x.fillRect(q - w, y + k * u * 0.2, w * 2 + 1, Math.max(1, u * 0.07));
          }
        },
        dia = (q, y) => {
          x.beginPath();
          x.moveTo(q, y - u * 0.5);
          x.lineTo(q + u * 0.46, y);
          x.lineTo(q, y + u * 0.5);
          x.lineTo(q - u * 0.46, y);
          x.fill();
        };
      for (const y of [u * 1.6, n - u * 1.6]) {
        x.fillRect(0, y - u * 1.05, nx, 2);
        x.fillRect(0, y + u * 1.05, nx, 2);
        row(y, (q, v, i) => (i & 1 ? tree : dia)(q, v));
      }
    });
  for (let j = 0; j < n; j++)
    for (let i = 0; i < nx; i++) {
      const m = Math.min(i, nx - 1 - i),
        k = a[j * nx + i],
        s = (m > 3 && m < 9) || m === 12 || m === 13;
      D.set(
        i,
        y0 + j,
        s ? I.gamosa : I.chalk,
        k !== EMPTY ? k : I.chalk,
        k !== EMPTY ? under(i, j) : plain(i, j),
      );
    }
}
