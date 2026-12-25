// The lettering: fat, close-set poster letters that fill their boxes, and the distance to them from anywhere, which is what the lines round them follow.
// Every letter is a path on a 100 by 100 box.
export const GLYPH = {
  P: 'M0 0H58C90 0 101 13 101 33C101 55 87 68 60 67Q50 66 45 62C44 77 47 90 54 100H-1C6 84 7 18 0 0ZM42 21C39 28 39 38 42 46C58 49 66 43 66 33C66 23 57 17 42 21Z',
  R: 'M0 0H58C90 0 100 12 99 30C98 44 89 53 77 56C90 62 93 82 105 100H62C54 84 57 68 45 62C45 77 47 90 53 100H-1C6 84 7 18 0 0ZM42 20C39 26 39 34 42 41C57 43 64 38 64 30C64 21 56 16 42 20Z',
  A: 'M-3 100C10 70 13 0 50 0C87 0 90 70 103 100H61C60 92 59 86 58 80H42C41 86 40 92 39 100ZM50 24C44 34 42 48 42 60H58C58 48 56 34 50 24Z',
  N: 'M0 0H42C49 22 57 40 65 53C66 34 64 14 57 0H101C94 18 94 82 101 100H60C52 80 43 62 35 48C34 67 36 86 43 100H-1C6 82 6 18 0 0Z',
  V: 'M-3 0H40C40 24 45 48 51 64C57 48 62 24 61 0H103C93 26 86 74 71 100H31C15 74 8 26 -3 0Z',
  G: 'M100 38H65C65 27 59 22 52 22C42 22 38 34 38 50C38 68 43 79 52 79C60 79 64 73 65 66H51V46H101C103 78 90 101 52 101C16 101 -1 82 -1 50C-1 18 17 -1 52 -1C84 -1 100 13 100 38Z',
  C: 'M100 38H65C65 27 59 22 52 22C42 22 38 34 38 50C38 68 43 79 52 79C60 79 65 73 65 62H100C100 86 85 101 52 101C16 101 -1 82 -1 50C-1 18 17 -1 52 -1C84 -1 100 13 100 38Z',
  T: 'M-2 0H102C98 12 98 20 101 34C90 26 78 26 68 27C67 60 68 86 74 100H26C32 86 33 60 32 27C22 26 10 26 -1 34C2 20 2 12 -2 0Z',
  E: 'M0 0H98C94 10 94 20 97 32C82 24 62 23 41 24V40C58 41 68 40 78 36C75 44 75 54 78 64C68 60 58 59 41 60V77C62 78 84 77 99 68C96 80 97 90 101 100H-1C6 82 6 18 0 0Z',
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
      x.fill(new Path2D(GLYPH[l]), 'evenodd');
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
