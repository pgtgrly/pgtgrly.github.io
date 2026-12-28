/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A moving light field from shallow water above the mosaic floor.
import { TAU, sin, cos, max } from './paintbox.js';

// Parallel rays through the rippling surface. Their footprints on the
// floor bunch up at the bright folds, leaving shade in between. A power
// of two lets both edges meet when the little pool repeats.
const SIDE = 128,
  SIZE = SIDE * SIDE,
  END = SIDE - 1;
const light = [
  [1, 2, 4.7, 0.43],
  [-2, 1, 5.1, -0.57],
  [1, -4, 2.7, 0.74],
  [3, 2, 2.6, 0.73],
  [-2, -3, 3.4, 0.46],
  [4, -3, 1.8, -0.66],
  [-5, 2, 1.3, 0.81],
  [-3, 4, 1.1, 0.65],
];
function lane([a, b, height, speed]) {
  const sx = new Float32Array(SIDE),
    cx = new Float32Array(SIDE);
  const amp = height / Math.hypot(a, b);
  for (let i = 0; i < SIDE; i++) {
    const angle = (i * TAU * a) / SIDE;
    sx[i] = amp * sin(angle);
    cx[i] = amp * cos(angle);
  }
  return { sx, cx, a, b, speed };
}
export function refraction() {
  const image = document.createElement('canvas');
  image.width = image.height = SIDE;
  const c = image.getContext('2d', { willReadFrequently: true });
  const pixels = c.createImageData(SIDE, SIDE);
  for (let j = 0; j < SIZE; j++) {
    pixels.data[4 * j] = 207;
    pixels.data[4 * j + 1] = 255;
    pixels.data[4 * j + 2] = 219;
  }
  return {
    c,
    image,
    pixels,
    lanes: light.map(lane),
    sums: new Float32Array(SIZE),
    dx: new Float32Array(SIDE),
    dy: new Float32Array(SIDE),
    at: -1,
  };
}

function shine(q, t) {
  const { dx, dy, sums, lanes, pixels, c } = q;
  sums.fill(0);
  for (let y = 0; y < SIDE; y++) {
    dx.fill(0);
    dy.fill(0);
    for (let l = 0; l < lanes.length; l++) {
      const { a, b, sx, cx, speed } = lanes[l];
      const angle = (TAU * b * y) / SIDE + speed * t + l * 1.63;
      const s = sin(angle),
        co = cos(angle);
      for (let i = 0; i < SIDE; i++) {
        const amount = sx[i] * co + cx[i] * s;
        dx[i] += amount * a;
        dy[i] += amount * b;
      }
    }
    for (let x = 0; x < SIDE; x++) {
      const u = x + SIDE + dx[x],
        v = y + SIDE + dy[x],
        j = u | 0,
        k = v | 0;
      const r = u - j,
        s = v - k;
      const low = (k & END) * SIDE,
        high = ((k + 1) & END) * SIDE;
      const left = j & END,
        right = (j + 1) & END;
      sums[low + left] += (1 - r) * (1 - s);
      sums[low + right] += r * (1 - s);
      sums[high + left] += (1 - r) * s;
      sums[high + right] += r * s;
    }
  }
  const data = pixels.data;
  for (let i = 0; i < SIZE; i++) data[i * 4 + 3] = max(0, (sums[i] - 0.75) * 64);
  c.putImageData(pixels, 0, 0);
}

// Only the small light field changes at 24 Hz. Its drift and the rest
// of the scene are drawn on every animation frame.
export function shimmer(c, q, w, h, t, u, scale = 1, strength = 0.42) {
  const n = Math.floor(t * 24);
  if (n !== q.at) {
    shine(q, t);
    q.at = n;
  }
  const edge = 397 * scale;
  c.save();
  c.globalCompositeOperation = 'screen';
  c.globalAlpha *= strength;
  const offset = ((12 * t) % edge) - edge,
    top = ((-u * h * 0.86 + 3 * t) % edge) - edge;
  for (let j = top; j < h; j += edge)
    for (let i = offset; i < w; i += edge) c.drawImage(q.image, i, j, edge, edge);
  c.restore();
}
