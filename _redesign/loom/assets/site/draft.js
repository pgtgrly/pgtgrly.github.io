/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pattern drafts. For every crossing of two threads this decides which one lies on top and what colour each of them is.
// One crossing is four bytes: warp thread, weft thread, who is on top, and where on the fuse it is.

// colour, and what the thread is: 0 cotton, .5 silk, 1 gold wound on silk
const C = {
  black: ['#15131a', 0.2],
  red: ['#7d0a24', 0.5],
  wine: ['#3f0618', 0.5],
  pink: ['#a00f3f', 0.5],
  zari: ['#cd8834', 1],
  silver: ['#cfd3d6', 1],
  green: ['#06463b', 0.5],
  leaf: ['#1c7d5e', 0.5],
  mustard: ['#d6941c', 0.5],
  cream: ['#e6dbc0', 0],
  oat: ['#cfc09c', 0],
  indigo: ['#1f2f63', 0],
  sky: ['#6d8fc0', 0],
  ivory: ['#f1e8d6', 0.5],
  orange: ['#ff5a1f', 0.5],
  rust: ['#b8360c', 0.5],
  night: ['#121118', 0.12],
  fuse: ['#a8733a', 0],
  ice: ['#a9d8ec', 0],
  frost: ['#eaf6fb', 0],
  navy: ['#10243f', 0],
  gold: ['#f0b52c', 0],
  blue: ['#2c79c4', 0],
  beak: ['#f0932b', 0],
  madder: ['#a8321f', 0],
  teal: ['#176d70', 0],
  plum: ['#4c1e45', 0],
  chalk: ['#f3efe4', 0],
  gamosa: ['#c0162c', 0],
  marigold: ['#e99a1a', 0],
  bottle: ['#123f33', 0],
};
export const NAMES = Object.keys(C),
  I = Object.fromEntries(NAMES.map((n, i) => [n, i])),
  lin = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)),
  hex = (h) => [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16) / 255));
export const PAL = new Float32Array(48 * 4);
NAMES.forEach((n, i) => PAL.set([...hex(C[n][0]), C[n][1]], i * 4));
// which thread is on top
export const plain = (i, j) => (i + j) & 1,
  twill = (i, j) => ((i + j) & 3) < 2,
  over = (i, j) => (i * 3 + j) % 8 !== 0,
  under = (i, j) => (i * 3 + j) % 8 === 0,
  rare = (i, j) => (i * 5 + j) % 13 === 0,
  half = (i, j) => (i + j * 2) % 5 === 0;

export class Draft {
  constructor(nx, ny) {
    this.nx = nx;
    this.ny = ny;
    this.a = new Uint8Array(nx * ny * 4);
  }
  set(i, j, w, f, up, x = 0) {
    const k = (j * this.nx + i) * 4,
      a = this.a;
    a[k] = w;
    a[k + 1] = f;
    a[k + 2] = up ? 255 : 0;
    a[k + 3] = x;
  }
}
// artwork is painted flat, one pixel for each crossing, then read back as threads. `only` names the threads it may use
const sheet = document.createElement('canvas'),
  cx = sheet.getContext('2d', { willReadFrequently: true }),
  bytes = NAMES.map((n) => [1, 3, 5].map((i) => parseInt(C[n][0].slice(i, i + 2), 16)));
export const EMPTY = 255;
function nearest(red, green, blue, from) {
  let best = 0,
    far = 1e9;
  for (const i of from) {
    const [a, b, c] = bytes[i],
      e = (a - red) ** 2 + (b - green) ** 2 + (c - blue) ** 2;
    if (e < far) {
      far = e;
      best = i;
    }
  }
  return best;
}
const all = NAMES.map((_, i) => i);
export function art(nx, n, draw, only) {
  if (sheet.width !== nx || sheet.height !== n) {
    sheet.width = nx;
    sheet.height = n;
  } else cx.clearRect(0, 0, nx, n);
  cx.save();
  draw(cx);
  cx.restore();
  const from = only ? only.map((m) => I[m]) : all,
    d = cx.getImageData(0, 0, nx, n).data,
    out = new Uint8Array(nx * n),
    seen = new Map();
  for (let k = 0; k < nx * n; k++) {
    if (d[k * 4 + 3] < 128) {
      out[k] = EMPTY;
      continue;
    }
    const key = (d[k * 4] << 16) | (d[k * 4 + 1] << 8) | d[k * 4 + 2];
    if (!seen.has(key)) seen.set(key, nearest(d[k * 4], d[k * 4 + 1], d[k * 4 + 2], from));
    out[k] = seen.get(key);
  }
  return out;
}
export const css = (n) => C[n][0];
// words, set where the page has already set them, so the woven letters sit where the real ones do.
// The thin strokes of small letters are fattened, or they would fall between two threads
export function words(x, W, colour) {
  x.fillStyle = x.strokeStyle = css(colour);
  x.textBaseline = 'alphabetic';
  x.lineJoin = 'round';
  for (const w of W) {
    x.font = w.font;
    x.fillText(w.text, w.x, w.y);
    if (w.size > 44) continue;
    x.lineWidth = Math.min(1, 14 / w.size);
    x.strokeText(w.text, w.x, w.y);
  }
}
