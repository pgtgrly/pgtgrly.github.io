/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Clouds without a graphics card. Puffs become a small picture of heights, which then gets domes, a soft edge and light from one side: one layer at a time, the furthest first.
import { dice } from './cloud/puffs.js';

const SIDE = 256; // numbers along each side of the pattern of domes
const CELLS = 14; // domes along it
const LARGEST = 20; // pixels: no dome is larger
const LEAST = 0.7; // pixels: smaller puffs than this are left out
const STEEP = 2.4; // no slope counts for more
const LIGHT = [-0.56, -0.62, 0.55]; // from the upper left, and from us (y goes down here)
const SHADOWS = [2, 5, 9]; // pixels towards the light where something higher may stand

const clamp = (v) => Math.max(0, Math.min(1, v));
/** '#rrggbb' as three numbers. */
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Round heads side by side, as a pattern that repeats: 1 in the middle of one, 0 between them. */
let pattern = null;
function domes() {
  if (pattern) return pattern;
  const r = dice(29);
  const spots = Array.from({ length: CELLS * CELLS }, () => [r(0, 1), r(0, 1)]);
  pattern = new Float32Array(SIDE * SIDE);
  // Expand one rim of neighbours, then reuse all the y distances
  // down a scan line. No spot lookup or wrapping per pixel.
  const step = CELLS / SIDE,
    cols = CELLS + 2;
  const cx = new Float64Array(cols * 3);
  const dy = new Float64Array(cols * 3);
  for (let y = 0; y < SIDE; y++) {
    const v = y * step,
      row = Math.floor(v);
    for (let j = 0; j < 3; j++) {
      const b = row + j - 1;
      for (let i = 0; i < cols; i++) {
        const a = i - 1,
          k = j * cols + i;
        const s = spots[((b + CELLS) % CELLS) * CELLS + ((a + CELLS) % CELLS)];
        cx[k] = a + s[0];
        dy[k] = (b + s[1] - v) ** 2;
      }
    }
    for (let x = 0; x < SIDE; x++) {
      const u = x * step;
      let near = 1;
      for (let k = Math.floor(u); k < cx.length; k += cols) {
        near = Math.min(
          near,
          (cx[k] - u) ** 2 + dy[k],
          (cx[k + 1] - u) ** 2 + dy[k + 1],
          (cx[k + 2] - u) ** 2 + dy[k + 2],
        );
      }
      pattern[y * SIDE + x] = 1 - near;
    }
  }
  return pattern;
}

export class Easel {
  constructor(w, h) {
    Object.assign(this, { w, h });
    this.image = new ImageData(w, h);
    this.high = new Float32Array(w * h);
    this.solid = new Float32Array(w * h);
    this.tint = new Uint8Array(w * h);
    this.domes = domes();
    this.box = null;
  }

  /** The whole picture, one colour for each line: go(y) says which. solid: 0 for glass, 255 for paper. */
  fill(go, solid = 255) {
    const { w, h, image } = this;
    for (let y = 0, at = 0; y < h; y++) {
      const [red, green, blue] = go(y);
      const pixels = image.data;
      for (let x = 0; x < w; x++) {
        pixels[at++] = red;
        pixels[at++] = green;
        pixels[at++] = blue;
        pixels[at++] = solid;
      }
    }
  }

  /** One puff of the layer that is being made, in pixels. up: how far towards us it stands. tint: 0 cloud, 1 dark, 2 a light. */
  puff(x, y, r, up = 0, tint = 0) {
    const { w, h, high, solid } = this;
    const [x0, x1] = [Math.max(0, Math.ceil(x - r)), Math.min(w - 1, Math.floor(x + r))];
    const [y0, y1] = [Math.max(0, Math.ceil(y - r)), Math.min(h - 1, Math.floor(y + r))];
    if (r < LEAST || x0 > x1 || y0 > y1) return;
    const b = (this.box ??= [w, h, 0, 0]);
    b[0] = Math.min(b[0], x0);
    b[1] = Math.min(b[1], y0);
    b[2] = Math.max(b[2], x1);
    b[3] = Math.max(b[3], y1);
    for (let j = y0; j <= y1; j++)
      for (let i = x0, at = j * w + x0; i <= x1; i++, at++) {
        const l = 1 - ((i - x) ** 2 + (j - y) ** 2) / (r * r);
        if (l <= 0) continue;
        const top = 1 + up + r * 1.1 * l;
        if (top > high[at]) {
          high[at] = top;
          this.tint[at] = tint;
        }
        if (l > solid[at]) solid[at] = l;
      }
  }

  /**
   * The layer is done: give it light and put it on the picture. colours: { bright, body, dark, mist } as three numbers each.
   * haze: how much of the mist is in front of it. size: pixels, its larger domes. seen: 0 to 1. lit: how much of the light reaches it.
   */
  shade({ bright, body, dark, mist }, { haze = 0, size = 8, seen = 1, lit = 1 }) {
    if (!this.box) return;
    const { w, h, high, solid, tint, image, domes: pat } = this;
    const [x0, y0, x1, y1] = this.box;
    const large = Math.min(LARGEST, size);
    const step = SIDE / CELLS / large;
    const rough = Math.min(4, large * 0.3);
    const dome = (x, y, k) =>
      pat[(((Math.floor(y * k) % SIDE) + SIDE) % SIDE) * SIDE + (((Math.floor(x * k) % SIDE) + SIDE) % SIDE)];
    for (let y = y0; y <= y1; y++)
      for (let x = x0, at = y * w + x0; x <= x1; x++, at++) {
        if (!solid[at]) continue;
        const k = dome(x, y, step) * 0.65 + dome(y + 31, x, step * 2.3) * 0.35 - 0.62;
        high[at] += k * rough * 1.4;
        solid[at] = clamp(solid[at] * 2.1 + k * 1.3);
      }
    const look = (x, y, or) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return or;
      const v = high[y * w + x];
      return v > 0 ? v : or - 1.4;
    };
    const steep = (v) => Math.max(-STEEP, Math.min(STEEP, v));
    const out = image.data;
    for (let y = y0; y <= y1; y++)
      for (let x = x0, at = y * w + x0; x <= x1; x++, at++) {
        const a = solid[at] * seen;
        if (a <= 0) continue;
        const own = high[at];
        const nx = steep(
          (look(x - 1, y, own) - look(x + 1, y, own)) * 0.35 +
            (look(x - 4, y, own) - look(x + 4, y, own)) * 0.09,
        );
        const ny = steep(
          (look(x, y - 1, own) - look(x, y + 1, own)) * 0.35 +
            (look(x, y - 4, own) - look(x, y + 4, own)) * 0.09,
        );
        const long = Math.sqrt(nx * nx + ny * ny + 1);
        let t = Math.max(0, (LIGHT[2] + nx * LIGHT[0] + ny * LIGHT[1]) / long);
        for (const d of SHADOWS)
          if (look(Math.round(x + LIGHT[0] * d), Math.round(y + LIGHT[1] * d), -9) > own + LIGHT[2] * d + 1)
            t *= 0.72;
        const v = clamp((t * 0.95 + 0.16 * (1 - ny / long)) * lit);
        const kind = tint[at];
        for (let c = 0; c < 3; c++) {
          let s =
            v < 0.5 ? dark[c] + (body[c] - dark[c]) * v * 2 : body[c] + (bright[c] - body[c]) * (v * 2 - 1);
          if (kind === 1) s *= 0.22;
          if (kind === 2) s = [255, 236, 200][c];
          s += (mist[c] - s) * haze;
          out[at * 4 + c] += (s - out[at * 4 + c]) * a;
        }
        if (out[at * 4 + 3] < 255) out[at * 4 + 3] = Math.max(out[at * 4 + 3], a * 255);
      }
    for (let y = y0; y <= y1; y++) {
      const [a, b] = [y * w + x0, y * w + x1 + 1];
      high.fill(0, a, b);
      solid.fill(0, a, b);
    }
    this.box = null;
  }
}
