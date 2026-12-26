/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A town seen across water, made up from its name: the same name always gives the same town. Two channels: what is dark, what is lit.
import { dice } from './sums.js';

const [WIDE, TALL] = [184, 248];
export const seedOf = (text) =>
  [...text].reduce((h, c) => (Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0) % 4294967296, 2166136261);

// x runs from the body of the butterfly outwards, y from the lower tip of its wings upwards
export function skyline(name) {
  const r = dice(seedOf(name));
  const paint = () => {
    const c = Object.assign(document.createElement('canvas'), { width: WIDE, height: TALL });
    const x = c.getContext('2d', { willReadFrequently: true });
    x.setTransform(1, 0, 0, -1, 0, TALL);
    x.fillStyle = '#fff';
    return x;
  };
  const [dark, lit] = [paint(), paint()];
  const shore = Math.round(TALL * 0.27);
  // one tower after another, taller towards the middle of the wing
  const tops = ['flat', 'spire', 'step', 'lean', 'dome', 'mast', 'point'];
  let at = 8;
  while (at < WIDE * 0.95) {
    const w = 9 + Math.floor(r() * 13);
    const k = at / WIDE;
    const h = 22 + (0.35 + 0.65 * r()) * 104 * Math.exp(-Math.pow((k - 0.42) / 0.36, 2));
    const top = tops[Math.floor(r() * tops.length)];
    dark.fillRect(at, shore, w, h);
    const [m, y] = [at + w / 2, shore + h];
    const path = (...p) => {
      dark.beginPath();
      p.forEach(([a, b], i) => dark[i ? 'lineTo' : 'moveTo'](a, b));
      dark.fill();
    };
    if (top === 'spire') path([at, y], [m - 1, y + w * 1.7], [m + 1, y + w * 1.7], [at + w, y]);
    if (top === 'point') path([at, y], [m, y + w * 0.7], [at + w, y]);
    if (top === 'lean') path([at, y], [at, y + w * 0.8], [at + w, y]);
    if (top === 'step')
      (dark.fillRect(at + w * 0.18, y, w * 0.64, 7), dark.fillRect(at + w * 0.34, y + 7, w * 0.32, 7));
    if (top === 'mast') (dark.fillRect(m - 1, y, 2, 18), dark.fillRect(at + w * 0.25, y, w * 0.5, 4));
    if (top === 'dome')
      (dark.beginPath(), dark.arc(m, y, w / 2, 0, 7), dark.fill(), dark.fillRect(m - 0.8, y, 1.6, w));
    // windows: a scale here and there
    for (let b = shore + 5; b < y - 3; b += 5)
      for (let a = at + 2; a < at + w - 2; a += 4) if (r() < 0.36) lit.fillRect(a, b, 2.2, 2.6);
    at += w + (r() < 0.3 ? 2 + r() * 5 : 0);
  }
  dark.fillRect(0, shore - 3, WIDE, 4);
  // what the water gives back
  for (let y = shore - 6; y > 6; y -= 5)
    for (let a = 0; a < WIDE; a += 9)
      if (r() < 0.5 * (y / shore)) dark.fillRect(a + r() * 7, y, 5 + r() * 10, 1.8);
  // a moon with a ring, the eye on the wing
  const [mx, my, mr] = [WIDE * (0.5 + 0.16 * r()), TALL * (0.79 + 0.03 * r()), 12];
  dark.lineWidth = 3;
  dark.strokeStyle = '#fff';
  dark.beginPath();
  dark.arc(mx, my, mr + 4, 0, 7);
  dark.stroke();
  lit.beginPath();
  lit.arc(mx, my, mr, 0, 7);
  lit.fill();
  const [a, b] = [dark, lit].map((x) => x.getImageData(0, 0, WIDE, TALL).data);
  const data = new Uint8Array(WIDE * TALL * 4);
  for (let y = 0; y < TALL; y++)
    for (let x = 0; x < WIDE; x++) {
      const [i, o] = [(y * WIDE + x) * 4, ((TALL - 1 - y) * WIDE + x) * 4];
      data[o] = a[i + 3] * (1 - b[i + 3] / 255);
      data[o + 1] = b[i + 3];
      data[o + 3] = 255;
    }
  return { data, wide: WIDE, tall: TALL };
}
