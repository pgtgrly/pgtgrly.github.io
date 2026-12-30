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
  const f = blow(solid);
  yield;
  const most = f.reduce((a, b) => max(a, b), 0) || 1;
  const at = (x, y) => f[max(0, min(SIDE - 1, y)) * SIDE + max(0, min(SIDE - 1, x))] / most;
  // the relief that shows through the brass: the letter as a stamp with soft shoulders, how high it is and how steep
  let soft = cover;
  for (let r = 0; r < 4; r++) {
    const out = new Float32Array(SIDE * SIDE);
    for (let y = 1; y < SIDE - 1; y++)
      for (let x = 1; x < SIDE - 1; x++) {
        const i = y * SIDE + x,
          across = (j) => soft[j - 1] + 2 * soft[j] + soft[j + 1];
        out[i] = (across(i - SIDE) + 2 * across(i) + across(i + SIDE)) / 16;
      }
    soft = out;
  }
  const relief = new Uint8Array(SIDE * SIDE * 4),
    slope = (v) => 128 + max(-1, min(1, v * 1.7)) * 127;
  for (let y = 0; y < SIDE; y++)
    for (let x = 0; x < SIDE; x++) {
      const i = y * SIDE + x,
        edge = !x || !y || x === SIDE - 1 || y === SIDE - 1;
      relief.set(edge ? [0, 128, 128, 255] : [soft[i] * 255, slope(soft[i + 1] - soft[i - 1]), slope(soft[i - SIDE] - soft[i + SIDE]), 255], i * 4); // prettier-ignore
    }
  yield;
  return {
    sign,
    relief,
    solid: { cover, at },
    // of the type's size
    wide: wide / size,
    tall: tall / size,
    // where its middle is from the start of the letter and above the line that it stands on
    x: (r - l) / 2 / size,
    y: (t - b) / 2 / size,
    side: SIDE / k / size, // how much of the type's size the whole sheet covers
  };
}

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
  function dot(x, y, back, rim) {
    const key = `${x.toFixed(2)} ${y.toFixed(2)} ${rim ? 0 : back}`;
    if (kept.has(key)) return kept.get(key);
    const smooth = (px, py) => {
      const [i, j] = [Math.floor(px), Math.floor(py)],
        [u, v] = [px - i, py - j];
      return (
        (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) +
        (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
      );
    };
    const h = rim ? 0 : Math.sqrt(max(0.0004, smooth(x, y))),
      reach = 1.6,
      gx = (smooth(x + reach, y) - smooth(x - reach, y)) / reach / 2,
      gy = (smooth(x, y + reach) - smooth(x, y - reach)) / reach / 2,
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
