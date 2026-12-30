/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name: ten letters full of air. They are cut out of the page's own type, blown up, and bent by a net of twelve places
// each, so that they can be squeezed through a pipe and wobble when they come out.
import { min, max, hypot } from './paintbox.js';

const SIDE = 64, // squares of a letter's own sheet
  FAT = 0.105, // of the type's size: how much wider a stroke gets when it is full of air
  ROUNDS = 130;
export const CELLS = 4; // letters in a row of the sheet with all reliefs

// How high it stands above each square: like a skin that is held at the edge of the letter and pushed up from below
function blow(solid) {
  const f = new Float32Array(SIDE * SIDE);
  for (let r = 0; r < ROUNDS; r++)
    for (let y = 1; y < SIDE - 1; y++)
      for (let x = 1 + ((y + r) & 1); x < SIDE - 1; x += 2) {
        const i = y * SIDE + x;
        if (!solid[i]) continue;
        const next = (f[i - 1] + f[i + 1] + f[i - SIDE] + f[i + SIDE] + 1) / 4;
        f[i] += (next - f[i]) * 1.72;
        if (f[i] < 0) f[i] = 0;
      }
  return f;
}

// the squares at the edge make steps, and brass would show every one of them
function smoothed(f) {
  const out = new Float32Array(f.length);
  for (let y = 1; y < SIDE - 1; y++)
    for (let x = 1; x < SIDE - 1; x++) {
      const i = y * SIDE + x,
        row = (k) => f[k - 1] + 2 * f[k] + f[k + 1];
      out[i] = (row(i - SIDE) + 2 * row(i) + row(i + SIDE)) / 16;
    }
  return out;
}

// The same letter as a stamp that is pressed into brass: how high, how steep to the right and upwards, and how near a letter is
export const STAMP = 96;
function stamp(sign, face) {
  const S = STAMP,
    sheet = document.createElement('canvas');
  sheet.width = sheet.height = S;
  const c = sheet.getContext('2d', { willReadFrequently: true });
  c.font = `700 100px ${face}`;
  const m = c.measureText(sign),
    [l, r] = [m.actualBoundingBoxLeft, m.actualBoundingBoxRight],
    [t, b] = [m.actualBoundingBoxAscent, m.actualBoundingBoxDescent],
    k = (S - 20) / max(l + r, t + b);
  c.scale(k, k);
  c.translate(S / 2 / k + (l - r) / 2, S / 2 / k + (t - b) / 2);
  c.lineWidth = 3;
  c.lineJoin = 'round';
  c.fillText(sign, 0, 0);
  c.strokeText(sign, 0, 0);
  const ink = c.getImageData(0, 0, S, S).data;
  let near = new Float32Array(S * S);
  for (let i = 0; i < near.length; i++) near[i] = ink[i * 4 + 3] / 255;
  // the mean over a few squares, first across, then down
  const blur = (from, r) => {
    let f = from;
    for (const [a, b] of [
      [1, S],
      [S, 1],
    ]) {
      // prettier-ignore
      const out = new Float32Array(S * S);
      for (let j = 0; j < S; j++) {
        let sum = 0;
        for (let i = -r; i < S; i++) {
          if (i + r < S) sum += f[(i + r) * a + j * b];
          if (i - r > 0) sum -= f[(i - r - 1) * a + j * b];
          if (i >= 0) out[i * a + j * b] = sum / (2 * r + 1);
        }
      }
      f = out;
    }
    return f;
  };
  const high = blur(blur(near, 1), 1);
  near = blur(blur(near, 4), 4);
  const out = new Uint8Array(S * S * 4),
    slope = (v) => 128 + max(-1, min(1, v * 1.5)) * 127;
  for (let i = S; i < S * S - S; i++)
    out.set([high[i] * 255, slope(high[i + 1] - high[i - 1]), slope(high[i - S] - high[i + S]), near[i] * 255], i * 4); // prettier-ignore
  for (let i = 0; i < S; i++) for (const q of [i, S * S - 1 - i]) out.set([0, 128, 128, 0], q * 4);
  sheet.width = sheet.height = 0;
  return out;
}

// One letter: a square sheet with the letter in the middle, as high as `tall` of it
export function* letter(sign, face) {
  const sheet = document.createElement('canvas');
  sheet.width = sheet.height = SIDE;
  const c = sheet.getContext('2d', { willReadFrequently: true });
  const size = 200;
  c.font = `700 ${size}px ${face}`;
  const m = c.measureText(sign);
  const [l, r, t, b] = [
    m.actualBoundingBoxLeft,
    m.actualBoundingBoxRight,
    m.actualBoundingBoxAscent,
    m.actualBoundingBoxDescent,
  ];
  const wide = l + r + FAT * size,
    tall = t + b + FAT * size,
    k = (SIDE - 5) / max(wide, tall);
  c.scale(k, k);
  c.translate(SIDE / 2 / k + (l - r) / 2, SIDE / 2 / k + (t - b) / 2);
  c.lineJoin = 'round';
  c.lineWidth = FAT * size;
  c.fillText(sign, 0, 0);
  c.strokeText(sign, 0, 0);
  const ink = c.getImageData(0, 0, SIDE, SIDE).data,
    solid = new Uint8Array(SIDE * SIDE),
    cover = new Float32Array(SIDE * SIDE);
  for (let i = 0; i < solid.length; i++) {
    cover[i] = ink[i * 4 + 3] / 255;
    solid[i] = cover[i] > 0.5 ? 1 : 0;
  }
  yield;
  const f = smoothed(smoothed(blow(solid)));
  yield;
  const most = f.reduce((a, b) => max(a, b), 0) || 1;
  const at = (x, y) => f[max(0, min(SIDE - 1, y)) * SIDE + max(0, min(SIDE - 1, x))] / most;
  const relief = stamp(sign, face);
  // lamps along the middle of its strokes, as on the front of a theatre: from -0.5 to 0.5 across and up
  const lamps = [],
    order = [...f.keys()].filter((i) => f[i] / most > 0.3).sort((a, b) => f[b] - f[a]),
    apart = SIDE * 0.15;
  for (const i of order) {
    const [x, y] = [i % SIDE, (i / SIDE) | 0];
    if (lamps.every(([a, b]) => hypot(a - x, b - y) > apart)) lamps.push([x, y]);
  }
  yield;
  return {
    sign,
    relief,
    lamps: lamps.map(([x, y]) => [
      ((x + 0.5) / SIDE - 0.5) * (SIDE / k / wide),
      (0.5 - (y + 0.5) / SIDE) * (SIDE / k / tall),
    ]),
    solid: { cover, at },
    slopes: slopes(at, SIDE / k / wide, SIDE / k / tall),
    // of the type's size
    wide: wide / size,
    tall: tall / size,
    // where its middle is from the start of the letter and above the line that it stands on
    x: (r - l) / 2 / size,
    y: (t - b) / 2 / size,
    side: SIDE / k / size, // how much of the type's size the whole sheet covers
  };
}

// How high it is and how steep, dot by dot over the letter's own box: what the light needs to know, finer than the skin
export const FINE = 80;
function slopes(at, across, down) {
  const out = new Uint8Array(FINE * FINE * 4),
    look = between(at),
    slope = (v) => 128 + max(-1, min(1, v * 1.6 * 2)) * 127;
  for (let j = 0; j < FINE; j++)
    for (let i = 0; i < FINE; i++) {
      const x = (((i + 0.5) / FINE - 0.5) / across + 0.5) * SIDE - 0.5,
        y = (((j + 0.5) / FINE - 0.5) / down + 0.5) * SIDE - 0.5;
      const [gx, gy] = steep(look, x, y);
      out.set([Math.sqrt(look(x, y)) * 255, slope(gx), slope(gy), 255], (j * FINE + i) * 4);
    }
  return out;
}
const between = (at) => (px, py) => {
  const [i, j] = [Math.floor(px), Math.floor(py)],
    [u, v] = [px - i, py - j];
  return (
    (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
  );
};
const REACH = 1.6;
const steep = (look, x, y) => [
  (look(x + REACH, y) - look(x - REACH, y)) / REACH / 2,
  (look(x, y + REACH) - look(x, y - REACH)) / REACH / 2,
];

// The skin of a letter over every `step`th square: the squares inside, cut along the edge, front and back
export function skin({ solid: { cover, at }, wide, tall, side }, step) {
  const places = [],
    faces = [],
    kept = new Map();
  // a little blurred, so that the edge can be found between two squares
  const value = (x, y) => {
    let sum = 0;
    for (let j = -1; j < 2; j++)
      for (let i = -1; i < 2; i++)
        sum +=
          cover[max(0, min(SIDE - 1, y + j)) * SIDE + max(0, min(SIDE - 1, x + i))] *
          (i && j ? 1 : i || j ? 2 : 4);
    return sum / 16 - 0.5;
  };
  const look = between(at);
  function dot(x, y, back, rim) {
    const key = `${x.toFixed(2)} ${y.toFixed(2)} ${rim ? 0 : back}`;
    if (kept.has(key)) return kept.get(key);
    const h = rim ? 0 : Math.sqrt(max(0.0004, look(x, y))),
      [gx, gy] = steep(look, x, y),
      z = back ? -h : h;
    // in units of the letter's own box: -0.5 to 0.5
    const px = ((x + 0.5) / SIDE - 0.5) * (side / wide),
      py = (0.5 - (y + 0.5) / SIDE) * (side / tall);
    // the way out of the skin
    const l = hypot(gx, gy, 0.17 * z) || 1;
    kept.set(key, places.length / 7);
    places.push(px, py, z, 0, -gx / l, gy / l, (0.17 * z) / l);
    return kept.get(key);
  }
  for (const back of [0, 1])
    for (let y = 0; y < SIDE - 1; y += step)
      for (let x = 0; x < SIDE - 1; x += step) {
        const q = [[x, y], [x + step, y], [x + step, y + step], [x, y + step]]; // prettier-ignore
        const v = q.map(([a, b]) => value(a, b));
        const ring = [];
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          if (v[i] > 0) ring.push(dot(...q[i], back, false));
          if (v[i] > 0 !== v[j] > 0) {
            const t = v[i] / (v[i] - v[j]);
            ring.push(dot(q[i][0] + (q[j][0] - q[i][0]) * t, q[i][1] + (q[j][1] - q[i][1]) * t, back, true));
          }
        }
        for (let i = 2; i < ring.length; i++)
          faces.push(ring[0], ...(back ? [ring[i - 1], ring[i]] : [ring[i], ring[i - 1]]));
      }
  return { places, faces };
}
