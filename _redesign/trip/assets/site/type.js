/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lettering: fat, close-set poster letters that fill their boxes, and the distance to them from anywhere, which is what the lines round them follow.
// Every letter is a path on a 100 by 100 box.
export const GLYPH = {
  A: 'M-3 100C10 70 13 0 50 0C87 0 90 70 103 100H61C60 92 59 86 58 80H42C41 86 40 92 39 100ZM50 24C44 34 42 48 42 60H58C58 48 56 34 50 24Z',
  B: 'M0 0H56C86 0 97 10 97 27C97 39 90 46 78 49C94 52 102 60 102 74C102 92 88 100 58 100H-1C6 84 6 18 0 0ZM42 18C39 24 39 34 42 40C56 42 62 36 62 29C62 21 56 16 42 18ZM42 59C39 66 39 76 42 82C58 84 65 78 65 70C65 61 58 57 42 59Z',
  C: 'M100 38H65C65 27 59 22 52 22C42 22 38 34 38 50C38 68 43 79 52 79C60 79 65 73 65 62H100C100 86 85 101 52 101C16 101 -1 82 -1 50C-1 18 17 -1 52 -1C84 -1 100 13 100 38Z',
  D: 'M0 0H50C84 0 102 18 102 50C102 82 84 100 50 100H-1C6 84 6 18 0 0ZM42 22C39 36 39 64 42 78C58 79 64 68 64 50C64 32 58 21 42 22Z',
  E: 'M0 0H98C94 10 94 20 97 32C82 24 62 23 41 24V40C58 41 68 40 78 36C75 44 75 54 78 64C68 60 58 59 41 60V77C62 78 84 77 99 68C96 80 97 90 101 100H-1C6 82 6 18 0 0Z',
  F: 'M0 0H98C94 10 94 22 97 35C82 25 62 23 41 24V43C58 44 68 43 78 39C75 47 75 57 78 67C68 63 58 62 42 63C43 78 47 90 54 100H-1C6 84 6 18 0 0Z',
  G: 'M100 38H65C65 27 59 22 52 22C42 22 38 34 38 50C38 68 43 79 52 79C60 79 64 73 65 66H51V46H101C103 78 90 101 52 101C16 101 -1 82 -1 50C-1 18 17 -1 52 -1C84 -1 100 13 100 38Z',
  H: 'M0 0H44C40 14 40 28 41 40H60C61 28 60 14 56 0H101C94 18 94 82 101 100H56C60 86 61 74 60 62H41C40 74 40 86 44 100H-1C6 82 6 18 0 0Z',
  I: 'M6 0H94C91 10 91 18 93 28C85 24 78 23 71 24C69 38 69 62 71 76C78 77 85 76 93 72C91 82 91 90 94 100H6C9 90 9 82 7 72C15 76 22 77 29 76C31 62 31 38 29 24C22 23 15 24 7 28C9 18 9 10 6 0Z',
  J: 'M34 0H101C95 16 95 40 95 62C95 88 78 101 48 101C16 101 -1 88 -1 66V58H36C36 72 40 79 48 79C55 79 58 73 58 62C58 44 58 32 57 24C50 23 43 24 36 28C38 18 38 10 34 0Z',
  K: 'M0 0H44C40 14 40 26 41 36C50 26 57 14 58 0H103C97 20 84 36 68 46C86 56 96 78 106 100H60C58 84 52 70 41 62C40 76 40 88 44 100H-1C6 82 6 18 0 0Z',
  L: 'M0 0H46C41 18 40 50 42 76C62 78 84 77 99 66C96 80 97 90 101 100H-1C6 82 6 18 0 0Z',
  M: 'M-2 0H36C40 18 45 34 50 46C55 34 60 18 64 0H102C96 18 96 82 103 100H66C70 82 70 62 69 42C64 58 58 74 52 88H48C42 74 36 58 31 42C30 62 30 82 34 100H-3C4 82 4 18 -2 0Z',
  N: 'M0 0H42C49 22 57 40 65 53C66 34 64 14 57 0H101C94 18 94 82 101 100H60C52 80 43 62 35 48C34 67 36 86 43 100H-1C6 82 6 18 0 0Z',
  O: 'M50 -1C84 -1 102 18 102 50C102 82 84 101 50 101C16 101 -2 82 -2 50C-2 18 16 -1 50 -1ZM50 22C41 22 37 33 37 50C37 67 41 78 50 78C59 78 63 67 63 50C63 33 59 22 50 22Z',
  P: 'M0 0H58C90 0 101 13 101 33C101 55 87 68 60 67Q50 66 45 62C44 77 47 90 54 100H-1C6 84 7 18 0 0ZM42 21C39 28 39 38 42 46C58 49 66 43 66 33C66 23 57 17 42 21Z',
  Q: 'M50 -1C84 -1 102 18 102 50C102 63 99 74 93 82C97 86 101 89 106 91L88 108C83 105 79 101 75 97C68 100 60 101 50 101C16 101 -2 82 -2 50C-2 18 16 -1 50 -1ZM50 22C41 22 37 33 37 50C37 67 41 78 50 78C59 78 63 67 63 50C63 33 59 22 50 22Z',
  R: 'M0 0H58C90 0 100 12 99 30C98 44 89 53 77 56C90 62 93 82 105 100H62C54 84 57 68 45 62C45 77 47 90 53 100H-1C6 84 7 18 0 0ZM42 20C39 26 39 34 42 41C57 43 64 38 64 30C64 21 56 16 42 20Z',
  S: 'M96 34H62C61 26 57 21 50 21C43 21 39 24 39 29C39 35 46 37 60 40C86 45 100 52 100 70C100 90 82 101 51 101C18 101 0 90 0 66H37C37 75 42 80 51 80C59 80 63 77 63 72C63 66 56 64 42 61C16 56 3 48 3 31C3 11 20 -1 50 -1C80 -1 95 12 96 34Z',
  T: 'M-2 0H102C98 12 98 20 101 34C90 26 78 26 68 27C67 60 68 86 74 100H26C32 86 33 60 32 27C22 26 10 26 -1 34C2 20 2 12 -2 0Z',
  U: 'M0 0H43C39 16 38 40 38 60C38 73 42 79 50 79C58 79 62 73 62 60C62 40 61 16 57 0H100C95 18 96 40 96 60C96 88 80 101 50 101C20 101 4 88 4 60C4 40 5 18 0 0Z',
  V: 'M-3 0H40C40 24 45 48 51 64C57 48 62 24 61 0H103C93 26 86 74 71 100H31C15 74 8 26 -3 0Z',
  W: 'M-4 0H33C32 22 34 42 37 58C41 44 44 28 45 14H55C56 28 59 44 63 58C66 42 68 22 67 0H104C95 28 90 72 78 100H56C53 88 51 78 50 68C49 78 47 88 44 100H22C10 72 5 28 -4 0Z',
  X: 'M-3 0H43C44 12 47 22 51 30C55 22 58 12 58 0H103C97 20 85 37 73 49C87 62 98 80 104 100H58C57 88 54 78 50 70C46 78 43 88 42 100H-4C2 80 14 62 27 49C14 37 3 20 -3 0Z',
  Y: 'M-4 0H42C42 14 45 26 50 36C55 26 58 14 58 0H104C98 24 86 44 70 56C69 74 70 88 76 100H24C30 88 31 74 30 56C14 44 2 24 -4 0Z',
  Z: 'M1 0H99V26C80 42 62 58 50 76C68 78 84 76 100 66C97 80 98 90 101 100H-1V74C18 58 36 42 48 24C32 23 16 25 1 34C4 20 4 10 1 0Z',
};
// a number in 16 bits, for the card
export const half = (v) => {
  if (v === 0) return 0;
  const s = v < 0 ? 0x8000 : 0;
  v = Math.abs(v);
  if (v < 6.1e-5) return s | Math.round(v / 5.96e-8);
  if (v > 65000) v = 65000;
  const e = Math.floor(Math.log2(v)),
    m = Math.round((v / 2 ** e - 1) * 1024);
  return s | (((e + 15) << 10) + m);
};
// rows: [text, x, y (top, metres), letter width, height, gap]
export function drawRows(x, rows, k, x0, y1) {
  for (const [text, X, Y, w, h, gap] of rows)
    [...text].forEach((l, i) => {
      x.save();
      x.translate((X + i * (w + gap) - x0) * k, (y1 - Y) * k);
      x.scale((w * k) / 100, (h * k) / 100);
      x.fill(new Path2D(GLYPH[l] ?? GLYPH.O), 'evenodd');
      x.restore();
    });
}
/* How far every point of a sheet is from the nearest edge: inside is positive, in metres. */
export function field(rows, { x0, x1, y0, y1, k }) {
  const W = Math.round((x1 - x0) * k),
    H = Math.round((y1 - y0) * k),
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#fff';
  drawRows(x, rows, k, x0, y1);
  const d = x.getImageData(0, 0, W, H).data,
    INF = 1e12,
    out = new Float64Array(W * H),
    inn = new Float64Array(W * H),
    n = Math.max(W, H),
    f = new Float64Array(n),
    z = new Float64Array(n + 1),
    v = new Uint16Array(n);
  for (let i = 0; i < W * H; i++) {
    const a = d[i * 4 + 3] / 255;
    if (a === 0) {
      out[i] = INF;
      inn[i] = 0;
    } else if (a === 1) {
      out[i] = 0;
      inn[i] = INF;
    } else {
      const q = 0.5 - a;
      out[i] = q > 0 ? q * q : 0;
      inn[i] = q < 0 ? q * q : 0;
    }
  }
  const line = (g, o, s, m) => {
    v[0] = 0;
    z[0] = -INF;
    z[1] = INF;
    f[0] = g[o];
    for (let q = 1, k = 0; q < m; q++) {
      f[q] = g[o + q * s];
      let t;
      do {
        const r = v[k];
        t = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
      } while (t <= z[k] && --k > -1);
      k++;
      v[k] = q;
      z[k] = t;
      z[k + 1] = INF;
    }
    for (let q = 0, k = 0; q < m; q++) {
      while (z[k + 1] < q) k++;
      const r = v[k],
        e = q - r;
      g[o + q * s] = f[r] + e * e;
    }
  };
  for (const g of [out, inn]) {
    for (let i = 0; i < W; i++) line(g, i, W, H);
    for (let j = 0; j < H; j++) line(g, j * W, 1, W);
  }
  const a = new Float32Array(W * H);
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const s = j * W + i;
      a[(H - 1 - j) * W + i] = (Math.sqrt(inn[s]) - Math.sqrt(out[s])) / k;
    }
  const at = (X, Y) => {
    const u = Math.max(0, Math.min(W - 1.001, (X - x0) * k - 0.5)),
      v = Math.max(0, Math.min(H - 1.001, (Y - y0) * k - 0.5)),
      i = u | 0,
      j = v | 0,
      p = u - i,
      q = v - j,
      o = j * W + i;
    return (a[o] * (1 - p) + a[o + 1] * p) * (1 - q) + (a[o + W] * (1 - p) + a[o + W + 1] * p) * q;
  };
  return { a, W, H, x0, x1, y0, y1, at };
}
/* The letters as a skin: a net of small squares, cut along the edge. Returns places on the wall and how deep inside each one is. */
export function cut(F, { x0, x1, y0, y1 }, s) {
  const nx = Math.ceil((x1 - x0) / s),
    ny = Math.ceil((y1 - y0) / s),
    D = new Float32Array((nx + 1) * (ny + 1)),
    P = [],
    I = [],
    E = new Map();
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) D[j * (nx + 1) + i] = F.at(x0 + i * s, y0 + j * s);
  const id = (key, x, y, d) => {
      let n = E.get(key);
      if (n === undefined) {
        n = P.length / 3;
        P.push(x, y, Math.max(0, d));
        E.set(key, n);
      }
      return n;
    },
    node = (i, j) => id((j * (nx + 1) + i) * 3, x0 + i * s, y0 + j * s, D[j * (nx + 1) + i]),
    edge = (i, j, u, v) => {
      const a = j * (nx + 1) + i,
        b = v * (nx + 1) + u,
        t = D[a] / (D[a] - D[b]),
        lo = Math.min(a, b);
      return id(lo * 3 + (i === u ? 1 : 2), x0 + (i + (u - i) * t) * s, y0 + (j + (v - j) * t) * s, 0);
    };
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const C = [
          [i, j],
          [i + 1, j],
          [i + 1, j + 1],
          [i, j + 1],
        ],
        on = C.map(([a, b]) => D[b * (nx + 1) + a] > 0);
      if (!on[0] && !on[1] && !on[2] && !on[3]) continue;
      const R = [];
      for (let q = 0; q < 4; q++) {
        const n = (q + 1) % 4;
        if (on[q]) R.push(node(...C[q]));
        if (on[q] !== on[n]) R.push(edge(...C[q], ...C[n]));
      }
      for (let q = 1; q + 1 < R.length; q++) I.push(R[0], R[q], R[q + 1]);
    }
  return { P: new Float32Array(P), I: new Uint32Array(I) };
}
