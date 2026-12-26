/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is painted on card for the sets: skies, backdrops for the hall, signs. Poster paint, with the brush showing.
import * as T from '../kit/three.min.js';
import { rng } from '../kit/shape.js';

export function card(mesh, w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  paint(x, w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.anisotropy = 4;
  const u = mesh.material.uniforms.card;
  u.value?.dispose();
  u.value = t;
  return {
    again() {
      paint(x, w, h);
      t.needsUpdate = true;
    },
  };
}
const mixed = (a, b, t) => {
  const p = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)),
    [A, B] = [p(a), p(b)];
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join()})`;
};
// broad strokes across, each a little off the colour it should be. stops: [how far down, colour]
export function wash(
  x,
  w,
  h,
  stops,
  { seed = 1, long = 0.3, thick = 0.035, wild = 0.06, top = 0, foot = 1 } = {},
) {
  const r = rng(seed),
    at = (t) => {
      const i = Math.max(
          1,
          stops.findIndex(([k]) => k >= t),
        ),
        [a, A] = stops[i - 1],
        [b, B] = stops[i];
      return mixed(A, B, Math.max(0, Math.min(1, (t - a) / (b - a || 1))));
    };
  for (let i = 0; i <= 60; i++) {
    x.fillStyle = at(i / 60);
    x.fillRect(0, h * (top + ((foot - top) * i) / 61), w, h / 50);
  }
  x.lineCap = 'round';
  for (let i = 0; i < 900; i++) {
    const t = r(),
      y = h * (top + (foot - top) * t),
      X = r() * w * 1.2 - w * 0.1,
      l = w * long * (0.3 + r());
    x.globalAlpha = 0.16 + r() * 0.2;
    x.strokeStyle = at(Math.max(0, Math.min(1, t + (r() - 0.5) * wild)));
    x.lineWidth = h * thick * (0.3 + r() * 0.8);
    x.beginPath();
    x.moveTo(X, y);
    x.quadraticCurveTo(X + l / 2, y + (r() - 0.5) * h * 0.02, X + l, y + (r() - 0.5) * h * 0.012);
    x.stroke();
  }
  x.globalAlpha = 1;
}
export function dusk(x, w, h) {
  wash(
    x,
    w,
    h,
    [
      [0, '#101f3c'],
      [0.3, '#1d3a63'],
      [0.5, '#3f5f86'],
      [0.62, '#a3728a'],
      [0.7, '#e88f68'],
      [0.76, '#f6bd78'],
      [1, '#f8d08c'],
    ],
    { seed: 4 },
  );
  const r = rng(9);
  for (let i = 0; i < 150; i++) {
    const s = w * (0.0007 + r() * r() * 0.0016);
    x.fillStyle = r() < 0.3 ? '#ffe3b0' : '#fdf6e2';
    x.globalAlpha = 0.4 + r() * 0.6;
    x.beginPath();
    x.ellipse(r() * w, r() ** 1.4 * h * 0.5, s, s * (0.7 + r() * 0.6), r() * 3, 0, 7);
    x.fill();
  }
  x.globalAlpha = 1;
}
// how light a dim room is in one direction
export const cloudy = (d, out) => out.setRGB(0.3 + 0.2 * d.y, 0.34 + 0.24 * d.y, 0.42 + 0.3 * d.y);

// a place, painted for the hall by somebody who has never been there: hills, a sun, a row of houses, and its name
export function backdrop(x, w, h, place, year, n, face, room, mid) {
  let seed = 7 + n * 31;
  for (const c of place) seed = (seed * 33 + c.charCodeAt(0)) % 99991;
  const r = rng(seed),
    skies = [
      [
        [0, '#2f7f8f'],
        [0.5, '#8cc4b0'],
        [0.75, '#f6d99a'],
        [1, '#f2b36a'],
      ],
      [
        [0, '#e8794a'],
        [0.45, '#f3a95c'],
        [0.75, '#f8dc9c'],
        [1, '#f6e6b8'],
      ],
      [
        [0, '#35557f'],
        [0.5, '#7fa3b8'],
        [0.78, '#f3cfa0'],
        [1, '#ee9f78'],
      ],
    ][n % 3],
    hill = (y, tall, tone, bumps) => {
      const a = r() * 6;
      x.fillStyle = tone;
      x.beginPath();
      x.moveTo(-5, h + 5);
      for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        x.lineTo(
          t * w,
          h * (y - tall * (0.5 + 0.5 * Math.sin(t * bumps + a)) - tall * 0.2 * Math.sin(t * bumps * 2.7 + a)),
        );
      }
      x.lineTo(w + 5, h + 5);
      x.fill();
    };
  wash(x, w, h, skies, { seed, thick: 0.05 });
  const sun = [w * (0.3 + 0.55 * r()), h * 0.42];
  x.fillStyle = ['#fff1c2', '#fff3cf', '#f7ecd0'][n % 3];
  x.beginPath();
  x.arc(...sun, h * 0.13, 0, 7);
  x.fill();
  x.lineWidth = h * 0.012;
  x.lineCap = 'round';
  x.strokeStyle = x.fillStyle;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 6.283 + r() * 0.1;
    x.beginPath();
    x.moveTo(sun[0] + Math.cos(a) * h * 0.165, sun[1] + Math.sin(a) * h * 0.165);
    x.lineTo(sun[0] + Math.cos(a) * h * (0.2 + 0.03 * r()), sun[1] + Math.sin(a) * h * (0.2 + 0.03 * r()));
    x.stroke();
  }
  hill(0.78, 0.2, ['#3f8a7c', '#b8553a', '#4f7a86'][n % 3], 5 + r() * 3);
  hill(0.86, 0.13, ['#2a6660', '#8f3a2c', '#355a6b'][n % 3], 7 + r() * 4);
  // houses, all of them narrow
  const tones = ['#e25a1c', '#efdfb8', '#2f9088', '#f3a63c', '#9c3a12', '#cfe0c4'];
  let at = -w * 0.02;
  while (at < w) {
    const b = w * (0.05 + r() * 0.045),
      t = h * (0.15 + r() * 0.17),
      y = h * 0.93 - t;
    x.fillStyle = tones[Math.floor(r() * tones.length)];
    x.beginPath();
    x.moveTo(at, h);
    x.lineTo(at + (r() - 0.5) * 3, y);
    if (r() < 0.6) x.lineTo(at + b / 2, y - h * (0.04 + r() * 0.05));
    x.lineTo(at + b, y + (r() - 0.5) * 6);
    x.lineTo(at + b, h);
    x.fill();
    x.fillStyle = '#ffe2a0';
    for (let i = 0; i < 3; i++)
      for (let k = 0; k < 2; k++)
        if (r() < 0.75)
          x.fillRect(at + b * (0.2 + k * 0.38), y + h * (0.035 + i * 0.065), b * 0.2, h * 0.036);
    at += b * (1 + r() * 0.12);
  }
  // the name of the place, with a shadow that was painted first and does not quite fit
  const lines = [place, String(year)];
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  lines.forEach((s, i) => {
    let size = h * (i ? 0.17 : 0.27);
    x.font = `800 ${size}px ${face}`;
    const wide = x.measureText(s).width;
    if (wide > w * room) x.font = `800 ${(size *= (w * room) / wide)}px ${face}`;
    const y = h * (i ? 0.46 : 0.26);
    x.lineJoin = 'round';
    x.fillStyle = x.strokeStyle = '#1c2f38';
    x.lineWidth = size * 0.17;
    x.strokeText(s, w * mid + size * 0.05, y + size * 0.06);
    x.fillText(s, w * mid + size * 0.05, y + size * 0.06);
    x.fillStyle = i ? '#f3a63c' : '#fff3d6';
    x.fillText(s, w * mid, y);
  });
}
