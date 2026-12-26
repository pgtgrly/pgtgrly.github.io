/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands round the water, painted once for each size of window: far trees, and the reeds in front.
import { rng } from '../kit/shape.js';

const canvas = (width, height) => Object.assign(document.createElement('canvas'), { width, height });

// soft uneven noise in four layers, to drift past as mist and ripples. It repeats without a seam
export function noise(size = 256) {
  const layer = (seed, first) => {
    const out = new Float32Array(size * size);
    for (let octave = 0, n = first, gain = 1; octave < 5; octave++, n *= 2, gain *= 0.52) {
      const r = rng(seed + octave * 17);
      const grid = Float32Array.from({ length: n * n }, r);
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          const u = (x / size) * n;
          const v = (y / size) * n;
          const i = Math.floor(u);
          const j = Math.floor(v);
          const a = (u - i) ** 2 * (3 - 2 * (u - i));
          const b = (v - j) ** 2 * (3 - 2 * (v - j));
          const g = (p, q) => grid[((j + q) % n) * n + ((i + p) % n)];
          out[y * size + x] +=
            gain * ((g(0, 0) * (1 - a) + g(1, 0) * a) * (1 - b) + (g(0, 1) * (1 - a) + g(1, 1) * a) * b);
        }
    }
    let low = Infinity;
    let high = -Infinity;
    for (const v of out) {
      low = Math.min(low, v);
      high = Math.max(high, v);
    }
    return out.map((v) => (v - low) / (high - low));
  };
  const layers = [layer(3, 4), layer(5, 5), layer(7, 6), layer(11, 8)];
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) for (let k = 0; k < 4; k++) data[i * 4 + k] = layers[k][i] * 255;
  return { size, data };
}

// one bare tree: every branch parts into two or three thinner ones
function tree(x, r, bx, by, tall, lean = 0) {
  const grow = (px, py, angle, long, thick, left) => {
    const nx = px + Math.sin(angle) * long;
    const ny = py - Math.cos(angle) * long;
    x.lineWidth = thick;
    x.beginPath();
    x.moveTo(px, py);
    x.quadraticCurveTo(
      px + Math.sin(angle * 0.6) * long * 0.5,
      py - Math.cos(angle * 0.6) * long * 0.5,
      nx,
      ny,
    );
    x.stroke();
    if (!left) return;
    const n = 2 + (r() < 0.45 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const turn = ((i + 0.5) / n - 0.5) * (0.9 + r() * 0.6) + (r() - 0.5) * 0.3;
      grow(nx, ny, angle + turn, long * (0.62 + r() * 0.22), Math.max(0.35, thick * 0.62), left - 1);
    }
  };
  grow(bx, by, lean, tall * 0.27, Math.max(0.8, tall * 0.028), 6);
}
// a poplar stands like a flame
function poplar(x, r, bx, by, tall) {
  x.lineWidth = 0.7;
  for (let i = 0; i < 46; i++) {
    const h = by - tall * (0.1 + 0.8 * r());
    const side = (r() - 0.5) * 2;
    const wide = tall * 0.085 * Math.sin(Math.PI * Math.min(1, ((by - h) / tall) * 0.94 + 0.1));
    x.beginPath();
    x.moveTo(bx, h);
    x.quadraticCurveTo(bx + side * wide, h - tall * 0.03, bx + side * wide * 1.1, h - tall * 0.13);
    x.stroke();
  }
  x.lineWidth = Math.max(0.8, tall * 0.018);
  x.beginPath();
  x.moveTo(bx, by);
  x.lineTo(bx, by - tall);
  x.stroke();
}

// three rows of trees in red, green and blue: the red ones are furthest off
export function land(width = 2048, height = 200) {
  const c = canvas(width, height);
  const x = c.getContext('2d');
  x.fillStyle = '#000';
  x.fillRect(0, 0, width, height);
  x.globalCompositeOperation = 'lighter';
  x.lineCap = 'round';
  const foot = height * 0.9;
  [
    ['#f00', 0.32, 34],
    ['#0f0', 0.5, 22],
    ['#00f', 0.78, 9],
  ].forEach(([colour, tall, count], row) => {
    const r = rng(41 + row * 9);
    x.fillStyle = x.strokeStyle = colour;
    x.beginPath();
    x.moveTo(0, height);
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      x.lineTo(
        (i / 120) * width,
        foot - height * (0.025 + 0.02 * Math.sin(a * 3 + row) + 0.012 * Math.sin(a * 11 + row * 2)),
      );
    }
    x.lineTo(width, height);
    x.fill();
    for (let i = 0; i < count; i++) {
      const bx = ((i + 0.15 + r() * 0.7) / count) * width;
      const size = height * tall * (0.55 + r() * 0.5);
      if (r() < 0.3)
        for (let k = 0, n = 2 + r() * 4; k < n; k++)
          poplar(x, r, bx + k * size * 0.17, foot, size * (0.8 + r() * 0.3));
      else tree(x, r, bx, foot, size, (r() - 0.5) * 0.12);
    }
  });
  return c;
}

// one stalk of reed: a long bend, a few blades, and the plume that catches the light on the side of the sun
function reed(x, r, bx, by, tall, wind, sunward, light) {
  const tip = [bx + wind * tall * 0.24, by - tall];
  const at = (t) => [bx + (tip[0] - bx) * t * t, by - tall * t];
  const line = (from, to, width) => {
    x.lineWidth = width;
    x.beginPath();
    for (let i = 0; i <= 8; i++) x.lineTo(...at(from + ((to - from) * i) / 8));
    x.stroke();
  };
  x.strokeStyle = x.fillStyle = '#000';
  line(0, 0.86, 1.1 + tall * 0.0035);
  for (let i = 0, n = 3 + r() * 3; i < n; i++) {
    const [px, py] = at(0.12 + 0.62 * ((i + r()) / n));
    const side = r() < 0.62 ? 1 : -1;
    const long = tall * (0.2 + 0.2 * r());
    const ex = px + side * long * (0.75 + 0.2 * r());
    const ey = py - long * (0.12 + 0.4 * r());
    x.beginPath();
    x.moveTo(px, py + 2);
    x.quadraticCurveTo(px + side * long * 0.3, py - long * 0.5, ex, ey);
    x.quadraticCurveTo(px + side * long * 0.34, py - long * 0.38, px, py - 3);
    x.fill();
  }
  const hairs = 46;
  for (let i = 0; i < hairs; i++) {
    const t = i / hairs;
    const [px, py] = at(0.78 + 0.22 * t);
    const long = tall * 0.085 * Math.sin(Math.PI * Math.min(1, 0.18 + t * 0.86)) * (0.6 + r() * 0.6);
    const side = r() < 0.72 ? 1 : -1;
    const lit = side === sunward && r() < light;
    x.strokeStyle = lit ? `rgba(255,255,255,${0.35 + 0.4 * r()})` : '#000';
    x.lineWidth = lit ? 0.7 : 1.1;
    x.beginPath();
    x.moveTo(px, py);
    x.quadraticCurveTo(
      px + side * long * 0.5,
      py - long * 0.5,
      px + side * long * (0.9 + wind * 0.3),
      py + long * (0.1 - 0.4 * r()),
    );
    x.stroke();
  }
}

// reeds across the bottom of the window. White is light on them, black is their own shadow. `where(t)` says how tall they are at t, 0 to 1
export function reeds(width, height, scale, where, sunAt) {
  const c = canvas(Math.round(width * scale), Math.round(height * scale));
  const x = c.getContext('2d');
  x.scale(scale, scale);
  x.lineCap = 'round';
  const r = rng(77);
  const list = [];
  for (let i = 0, n = Math.round(width / 5.5); i < n; i++) {
    const t = (i + r()) / n;
    const tall = where(t) * (0.55 + 0.5 * r()) * height;
    if (tall > 14) list.push([t * width, tall, r()]);
  }
  list.sort((a, b) => a[2] - b[2]);
  for (const [bx, tall] of list)
    reed(x, r, bx, height + 6, tall, 0.5 + r() * 0.7, bx / width < sunAt ? 1 : -1, 0.8);
  return c;
}
