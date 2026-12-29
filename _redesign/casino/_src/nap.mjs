/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Offline wool for the table. Run from the casino folder under Node:
// node _src/nap.mjs > assets/site/nap.js
// ../node_modules/.bin/prettier --write assets/site/nap.js
//
// This samples the original wool formula at texel centres. A dictionary
// of four-by-four stitches replaces two render targets, four nested hair
// fields, ten noise octaves and a height gradient pass at runtime.
// The albedo and the two components of the normal share one texture.
// Coordinates repeat exactly so a stroke can cross any of the four edges.

const size = 256,
  tile = 4,
  count = 128;
const area = size * size;
const fract = (x) => x - Math.floor(x);
const wrap = (x, n) => (x + n) % n;
const unit = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => {
  x = unit(x);
  return x * x * (3 - 2 * x);
};
const mix = (x, y, k) => x + (y - x) * k;
const hash = (x, y) => {
  const a = fract(x * 0.1031),
    b = fract(y * 0.1031);
  const d = a * (b + 33.33) + b * (a + 33.33) + a * (a + 33.33);
  return fract((a + b + 2 * d) * (a + d));
};
const colour = (x, y) => {
  const a = fract(x * 0.1031),
    b = fract(y * 0.103),
    c = fract(x * 0.0973);
  const d = a * (b + 33.33) + b * (a + 33.33) + c * (c + 33.33);
  return [
    fract((a + b + 2 * d) * (c + d)),
    fract((a + c + 2 * d) * (b + d)),
    fract((b + c + 2 * d) * (a + d)),
  ];
};
function field(u, v, n) {
  let sum = 0;
  for (let a = 0.5; a >= 1 / 32; a *= 0.5, n *= 2) {
    const x = u * n,
      y = v * n,
      i = Math.floor(x),
      j = Math.floor(y),
      dx = smooth(x - i),
      dy = smooth(y - j);
    const h = (a, b) => hash(wrap(i + a, n) + n * 1.7, wrap(j + b, n) + n * 1.7);
    sum += a * mix(mix(h(0, 0), h(1, 0), dx), mix(h(0, 1), h(1, 1), dx), dy);
  }
  return sum;
}
function segment(x, y, a, b, c, d) {
  const u = c - a,
    v = d - b,
    t = unit(((x - a) * u + (y - b) * v) / (u * u + v * v));
  return Math.hypot(x - a - u * t, y - b - v * t);
}
// A double stroke with a slightly bowed middle for each tuft.
function tuft(u, v, n, width, seed, s) {
  const ix = Math.floor(u * n),
    iy = Math.floor(v * n),
    x = u * n - ix,
    y = v * n - iy;
  for (let j = -1; j <= 1; j++)
    for (let i = -1; i <= 1; i++) {
      const [a, b, c] = colour(wrap(ix + i, n) + n * seed, wrap(iy + j, n) + n * seed);
      const angle = (c - 0.5) * 2.6 + seed,
        ox = i + a,
        oy = j + b,
        dx = Math.cos(angle) * 0.62,
        dy = Math.sin(angle) * 0.62;
      const mx = ox - dy * (a - 0.5) * 0.5,
        my = oy + dx * (a - 0.5) * 0.5;
      const dist = Math.min(segment(x, y, ox - dx, oy - dy, mx, my), segment(x, y, mx, my, ox + dx, oy + dy));
      const h = (1 - smooth(dist / width)) * (0.45 + 0.55 * b);
      if (h > s.height) {
        s.height = h;
        s.tint = c;
      }
    }
}
function nap() {
  const heights = new Float64Array(area),
    pixels = new Float32Array(area * 3);
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const u = (i + 0.5) / size,
        v = (j + 0.5) / size,
        p = j * size + i,
        s = { height: 0, tint: 0 };
      tuft(u, v, 11, 0.1, 1.3, s);
      tuft(u, v, 17, 0.12, 2.9, s);
      tuft(u, v, 23, 0.13, 4.7, s);
      tuft(u, v, 31, 0.16, 0.4, s);
      heights[p] = (s.height * 0.75 + field(u, v, 7) * 0.35) * 0.02;
      pixels[p * 3] = Math.sqrt(
        unit(0.42 + 0.42 * s.height + 0.22 * (s.tint - 0.5) + 0.18 * (field(u, v, 5) - 0.5)),
      );
    }
  const get = (x, y) => heights[wrap(y, size) * size + wrap(x, size)];
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const dx = (get(i - 1, j) - get(i + 1, j)) * size * 0.5,
        dy = (get(i, j - 1) - get(i, j + 1)) * size * 0.5;
      const len = Math.hypot(dx, dy, 1.6),
        p = (j * size + i) * 3;
      pixels[p + 1] = 0.5 + (0.5 * dx) / len;
      pixels[p + 2] = 0.5 + (0.5 * dy) / len;
    }
  return pixels;
}
const channels = tile * tile * 3;
function patches(pixels) {
  const list = [];
  for (let y = 0; y < size; y += tile)
    for (let x = 0; x < size; x += tile) {
      const p = new Float32Array(channels);
      for (let j = 0; j < tile; j++) {
        const k = ((y + j) * size + x) * 3;
        p.set(pixels.subarray(k, k + tile * 3), j * tile * 3);
      }
      list.push(p);
    }
  return list;
}
// Cluster neighbouring grain samples together. The components of the
// normal carry the strongest signal where the table catches the light.
function cluster(list) {
  const samples = Array.from({ length: count }, (_, i) => list[(i * 971) % list.length].slice());
  const labels = new Uint8Array(list.length),
    totals = samples.map(() => new Float64Array(channels));
  const votes = new Uint16Array(count);
  for (let i = 0; i < 10; i++) {
    votes.fill(0);
    for (const t of totals) t.fill(0);
    for (let j = 0; j < list.length; j++) {
      const block = list[j];
      let best = Infinity,
        pick = 0;
      for (let k = 0; k < count; k++) {
        const s = samples[k];
        let sum = 0;
        for (let t = 0; t < channels; t++) {
          const d = block[t] - s[t];
          sum += d * d;
          if (sum >= best) break;
        }
        if (sum < best) {
          best = sum;
          pick = k;
        }
      }
      labels[j] = pick;
      votes[pick]++;
      for (let t = 0; t < channels; t++) totals[pick][t] += block[t];
    }
    for (let k = 0; k < count; k++)
      if (votes[k]) for (let t = 0; t < channels; t++) samples[k][t] = totals[k][t] / votes[k];
  }
  return { samples, labels };
}
function pack(values, n, bits) {
  const packed = [];
  for (let i = 0; i < values.length; i += n) {
    let word = 0;
    for (let j = 0; j < n; j++) word |= values[i + j] << (j * bits);
    packed.push(word);
  }
  return packed.join(',');
}
const { samples, labels } = cluster(patches(nap()));
const values = samples.flatMap((s) => Array.from(s, (x) => Math.round(31 * unit(x))));
const fs = await import('node:fs');
const header = fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n')[0];
process.stdout.write(
  [
    header,
    '// Periodic wool. The formula and regeneration instructions are in _src/nap.mjs.',
    'export const yarn=[' + pack(values, 6, 5) + '];',
    'export const weave=[' + pack(labels, 4, 7) + '];',
    '',
  ].join('\n'),
);
