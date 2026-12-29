/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A brushed coat of ferric salts on rough cotton paper. The grain is fixed to the fibres.
import { paper, random, sin, PI, TAU, cos, oval, min, max } from './paintbox.js';

// The compact sheet carries fewer individual fibres, but keeps the
// swells in the pigment and the width of the deckle at the same scale.
export const compact = document.documentElement.hasAttribute('data-low-power');
const SIZE = compact ? 384 : 576,
  pitchScale = 576 / SIZE;
// Interpolate a whole row of salt crystals at a time. Within each short
// horizontal run the slope is constant, even on the finest pitch.
function cloud(random) {
  const field = new Float32Array(SIZE * SIZE);
  for (let pitch = SIZE >> 2; pitch >= 2; pitch >>= 1) {
    const n = Math.ceil(SIZE / pitch) + 1;
    const values = new Float32Array(n * n);
    const strength = Math.sqrt(pitch * pitchScale) * 1.7;
    for (let i = 0; i < values.length; i++) values[i] = (random() - 0.5) * strength;
    for (let y = 0; y < SIZE; y++) {
      const row = Math.floor(y / pitch),
        base = row * n,
        f = y / pitch - row;
      let right = values[base] + f * (values[base + n] - values[base]),
        pos = y * SIZE;
      for (let i = 1; i < n; i++) {
        let v = right;
        const j = base + i;
        right = values[j] + f * (values[j + n] - values[j]);
        const slope = (right - v) / pitch;
        const end = min(pos + pitch, (y + 1) * SIZE);
        while (pos < end) {
          field[pos++] += v;
          v += slope;
        }
      }
    }
  }
  return field;
}
function salts(seed) {
  const r = random(seed),
    field = cloud(r);
  return paper(SIZE, SIZE, (c) => {
    const im = c.createImageData(SIZE, SIZE),
      a = im.data;
    const u2 = new Float32Array(SIZE);
    const colEdge = new Int16Array(SIZE);
    const sx = new Float32Array(SIZE),
      cx = new Float32Array(SIZE);
    for (let i = 0; i < SIZE; i++) {
      u2[i] = (i / SIZE - 0.51) ** 2;
      colEdge[i] = min(i, SIZE - 1 - i);
      sx[i] = sin(i * pitchScale * 0.003);
      cx[i] = cos(i * pitchScale * 0.003);
    }
    for (let j = 0, q = 0; j < SIZE; j++) {
      const brush = (r() - 0.5) * 2;
      const v2 = (j / SIZE - 0.46) ** 2,
        edgeY = colEdge[j];
      const sy = sin(j * pitchScale * 0.037) * 1.3,
        cy = cos(j * pitchScale * 0.037) * 1.3;
      for (let i = 0; i < SIZE; i++, q++) {
        const edge = min(edgeY, colEdge[i]);
        const grain = (r() + r() - 1) * 13;
        const brushLine = sy * cx[i] + cy * sx[i] + brush;
        const pigment = (u2[i] + v2) * 47 + field[q] + brushLine + grain;
        const contact = max(0, 1 - (edge * pitchScale) / 23) * (0.5 + r() * 0.6);
        const t = max(0, 1 - contact * contact * 0.62);
        const at = q * 4;
        a[at] = 211 + (pigment * 0.37 + grain * 0.23 - 207) * t;
        a[at + 1] = 217 + (pigment * 1.31 - 180) * t;
        a[at + 2] = 207 + (pigment * 1.86 - 113) * t;
        a[at + 3] = 255;
      }
    }
    c.putImageData(im, 0, 0);
    // Group loose fibres by tone and thickness rather than drawing each stroke separately.
    for (let pass = 0; pass < 8; pass++) {
      c.beginPath();
      for (let i = 0; i < (compact ? 944 : 2110); i++) {
        const x = r() * SIZE,
          y = r() * SIZE;
        c.moveTo(x, y);
        c.lineTo(x + 4 * r() - 2, y + 1.6 * r() - 0.8);
      }
      c.lineWidth = (pass % 4) * 0.143 + 0.14;
      c.strokeStyle = pass % 4 === 0 ? '#e7ffe736' : '#0b204b77';
      c.stroke();
    }
  });
}
function brushEdge(c, side, length, margin, seed) {
  const r = random(seed);
  c.save();
  const strokes = new Path2D();
  strokes.moveTo(-0.2 * length, 0);
  strokes.lineTo(-0.2 * length, margin);
  for (let i = 0; i < length + 9; i += 1.9) {
    const y = margin * (0.88 + 0.13 * sin(0.04 * i) + 0.115 * sin(0.066 * i + 1.4));
    const drop = r() < 0.03 ? r() * margin * 0.96 : 0;
    strokes.lineTo(i, y + 2 * r() + drop);
  }
  strokes.lineTo(length + 2, 0);
  strokes.closePath();
  c.fillStyle = '#f1ebd3';
  c.fill(strokes);
  for (let k = 0; k < Math.ceil(length * 0.42); k++) {
    const x = r() * length,
      y = margin * (0.72 + r() * 0.8);
    oval(c, x, y, r() * 3, 0.24 + r() * 0.44, side % 2 ? '#fefce4ba' : '#fcffe89d', r() * 0.7);
  }
  c.restore();
}
export function stock() {
  const tint = salts(81);
  const fibre = paper(276, 276, (c) => {
    const r = random(20);
    const g = c.createImageData(276, 276);
    for (let i = 0; i < g.data.length; i += 4) {
      const v = r() < 0.6 ? 14 : 234;
      g.data[i] = v;
      g.data[i + 1] = v;
      g.data[i + 2] = v;
      g.data[i + 3] = r() * 27;
    }
    c.putImageData(g, 0, 0);
  });
  const frame = document.createElement('canvas');
  const c = frame.getContext('2d', { willReadFrequently: true });
  let speck;
  function fit(s) {
    const { W, H } = s;
    const density = min(s.sharp, 1.2, Math.sqrt((compact ? 540000 : 1320000) / (W * H)));
    const width = Math.ceil(W * density),
      height = Math.ceil(H * density);
    if (frame.width !== width) frame.width = width;
    if (frame.height !== height) frame.height = height;
    c.setTransform(density, 0, 0, density, 0, 0);
    c.lineJoin = c.lineCap = 'round';
    c.drawImage(tint, 0, 0, W, H);
    const margin = min(18, Math.max(7, min(W, H) * 0.016));
    for (let i = 0; i < 4; i++) {
      const len = i % 2 ? H : W;
      brushEdge(c, i, len, margin, 193 + i);
      c.translate(len, 0);
      c.rotate(PI / 2);
    }
    const r = random(95);
    for (let i = 0; i < 430; i++) {
      const a = r() * TAU,
        h = Math.sqrt(r()) * 0.51;
      const x = W * (0.5 + h * cos(a)),
        y = H * (0.5 + h * sin(a));
      oval(c, x, y, r() * 1.3, r() * 1.1, '#dceeda80');
    }
    speck ??= s.c.createPattern(fibre, 'repeat');
  }
  function grain(s) {
    s.c.fillStyle = speck;
    s.c.fillRect(0, 0, s.W, s.H);
  }
  const base = (s) => s.c.drawImage(frame, 0, 0, s.W, s.H);
  return { base, grain, fit, tint };
}
