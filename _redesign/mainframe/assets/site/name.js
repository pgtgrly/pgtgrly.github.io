/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ten towers that spell the name. Each letter is drawn as a plan of straight walls with cut corners,
// then turned into a picture that says, for every point, how far the nearest wall is: that is what the glass needs to bend light.

export const TALL = 150; // metres
export const WIDE = 40;
export const DEEP = 15; // half of it, front to back
const PITCH = 49.5; // from one letter to the next
export const GAP = 22; // the avenue runs between the words: this much on either side of its middle

const T = 11.5; // a stroke
const PLANS = {
  P: [
    [0, 0, T, 0, T, 62, 30, 62, 40, 72, 40, 140, 30, 150, 0, 150],
    [T, 73.5, 25, 73.5, 28.5, 77, 28.5, 135, 25, 138.5, T, 138.5],
  ],
  R: [
    [
      0,
      0,
      T,
      0,
      T,
      62,
      16,
      62,
      28.5,
      37,
      28.5,
      0,
      40,
      0,
      40,
      40,
      29,
      62,
      30,
      62,
      40,
      72,
      40,
      140,
      30,
      150,
      0,
      150,
    ],
    [T, 73.5, 25, 73.5, 28.5, 77, 28.5, 135, 25, 138.5, T, 138.5],
  ],
  A: [
    [0, 0, T, 0, T, 44, 28.5, 44, 28.5, 0, 40, 0, 40, 126, 28, 150, 12, 150, 0, 126],
    [T, 55.5, 28.5, 55.5, 28.5, 123, 21, 138.5, 19, 138.5, T, 123],
  ],
  N: [[0, 0, T, 0, T, 98, 28.5, 0, 40, 0, 40, 150, 28.5, 150, 28.5, 52, T, 150, 0, 150]],
  V: [[13.5, 0, 26.5, 0, 40, 60, 40, 150, 28.5, 150, 28.5, 63, 20, 25, T, 63, T, 150, 0, 150, 0, 60]],
  G: [
    [
      10,
      0,
      30,
      0,
      40,
      10,
      40,
      74,
      19,
      74,
      19,
      62.5,
      28.5,
      62.5,
      28.5,
      15,
      25,
      T,
      15,
      T,
      T,
      15,
      T,
      135,
      15,
      138.5,
      25,
      138.5,
      28.5,
      135,
      28.5,
      110,
      40,
      110,
      40,
      140,
      30,
      150,
      10,
      150,
      0,
      140,
      0,
      10,
    ],
  ],
};
const ORDER = Object.keys(PLANS);
export const SHELF = { across: 128, down: 448, count: ORDER.length, dot: 0.352, edge: 2.5, w: WIDE, h: TALL };

// squared distance along one line, from each dot to the nearest marked one (Felzenszwalb and Huttenlocher's way)
function nearest(f, n, v, z, out) {
  let k = 0;
  v[0] = 0;
  z[0] = -1e20;
  z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s;
    do {
      const r = v[k];
      s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r);
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = 1e20;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    out[q] = (q - v[k]) ** 2 + f[v[k]];
  }
}
function spread(grid, w, h) {
  const n = Math.max(w, h);
  const [f, out, v, z] = [
    new Float64Array(n),
    new Float64Array(n),
    new Int32Array(n),
    new Float64Array(n + 1),
  ];
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = grid[y * w + x];
    nearest(f, h, v, z, out);
    for (let y = 0; y < h; y++) grid[y * w + x] = out[y];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = grid[y * w + x];
    nearest(f, w, v, z, out);
    for (let x = 0; x < w; x++) grid[y * w + x] = out[x];
  }
}

// metres to the nearest wall, below zero inside the glass
export function shapes({ gl, texture }) {
  const { across, down, count, dot, edge } = SHELF;
  const all = new Float32Array(across * count * down);
  const c = document.createElement('canvas');
  c.width = across;
  c.height = down;
  const x = c.getContext('2d', { willReadFrequently: true });
  ORDER.forEach((letter, n) => {
    x.clearRect(0, 0, across, down);
    x.beginPath();
    for (const wall of PLANS[letter]) {
      for (let i = 0; i < wall.length; i += 2)
        x[i ? 'lineTo' : 'moveTo']((wall[i] + edge) / dot, down - (wall[i + 1] + edge) / dot);
      x.closePath();
    }
    x.fill('evenodd');
    const dots = x.getImageData(0, 0, across, down).data;
    const [out, inn] = [new Float64Array(across * down), new Float64Array(across * down)];
    for (let i = 0; i < out.length; i++) {
      const a = dots[i * 4 + 3] / 255; // a dot that is half covered puts the wall half way
      out[i] = a === 1 ? 0 : a === 0 ? 1e20 : Math.max(0, 0.5 - a) ** 2;
      inn[i] = a === 1 ? 1e20 : a === 0 ? 0 : Math.max(0, a - 0.5) ** 2;
    }
    spread(out, across, down);
    spread(inn, across, down);
    for (let y = 0; y < down; y++)
      for (let i = 0; i < across; i++)
        all[y * across * count + n * across + i] =
          (Math.sqrt(out[y * across + i]) - Math.sqrt(inn[y * across + i])) * dot;
  });
  const t = texture(across * count, down, gl.R16F);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, across * count, down, gl.RED, gl.FLOAT, all);
  return t;
}

// Where each letter stands: its left foot, and which plan it uses. One row across the end of the avenue, or two rows for a tall picture.
// `rows` are the lines they stand on, the far one first.
export function letters(two, first = 'PRANAV', second = 'GARG') {
  const all = [];
  const pitch = two ? PITCH + 3.5 : PITCH; // seen from above, a little more air between the letters
  const put = (word, x, z, middle = 0) =>
    [...word].forEach((l, i) =>
      all.push({
        plan: ORDER.indexOf(l),
        x: x + i * pitch + (middle && i >= word.length / 2 ? middle : 0),
        z,
        seed: all.length,
      }),
    );
  if (!two) {
    put(first, -GAP - WIDE - (first.length - 1) * pitch, 0);
    put(second, GAP, 0);
    return { all, rows: [0] };
  }
  const lane = 12; // the avenue passes through the middle of each word
  const start = (word) => -(word.length * pitch - (pitch - WIDE) + lane) / 2;
  put(first, start(first), ROWS[0], lane);
  put(second, start(second), ROWS[1], lane);
  return { all, rows: ROWS };
}
const ROWS = [-190, 150];
