/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A cloud: round puffs that swell one after another and thin out. Ink from a squid, smoke from a stalk.
import { Form } from './form.js';
import { dice, smooth } from './sums.js';

// way: a line for the puffs to go along, with their size at every part of it; without one they stand in a round heap
export function cloud({ seed = 1, puffs = 12, dye = '#8a8580', tone = 0.86, wide = 0.42, way }) {
  const f = new Form();
  const r = dice(seed);
  const at = [];
  f.joint('root', [0, 0, 0]);
  for (let i = 0; i < puffs; i++) {
    const k = i / puffs;
    const a = i * 2.399;
    const [wx, wy, ws] = way ? way(k) : [0, 0, 0.13 + 0.06 * r()];
    const far = way ? ws * 0.35 : wide * Math.sqrt(k);
    const p = [wx + Math.cos(a) * far, wy + Math.sin(a) * far * 0.8, way ? k * 0.3 : (r() - 0.5) * 0.2];
    const size = ws * (0.8 + 0.4 * r());
    const joint = f.joint(`p${i}`, p, 'root');
    at.push(p);
    const [b, c] = [r() * 9, r() * 9];
    f.skin({
      us: 28,
      vs: 18,
      closed: true,
      joint,
      dye,
      tone,
      run: [0.4, 1, 1, -0.3],
      skinAt: (u, v) => [u * 64, v * 32],
      at: (u, v) => {
        const [x, y] = [(u + 0.5) * Math.PI * 2, (v - 0.5) * Math.PI];
        const lump =
          size *
          (1 + 0.13 * Math.sin(x * 3 + b) * Math.cos(y) + 0.1 * Math.sin(y * 5 + x * 2 + c) * Math.cos(y));
        return [
          p[0] + Math.sin(x) * Math.cos(y) * lump,
          p[1] + Math.sin(y) * lump,
          p[2] + Math.cos(x) * Math.cos(y) * lump * 0.7,
        ];
      },
    });
  }
  return {
    form: f,
    // more: how much of it there is, when it does not come and go by itself
    pose: (t, m, touched, more) => {
      const act = more ?? touched;
      for (let i = 0; i < puffs; i++) {
        const k = smooth((i / puffs) * 0.45, (i / puffs) * 0.45 + 0.5, act);
        const drift = 1 - act;
        m(`p${i}`, 0, 0, t * 0.05 + drift, Math.max(0.001, k), [
          at[i][0] * (k - 1) * 0.9,
          at[i][1] * (k - 1) * 0.9,
          0,
        ]);
      }
    },
  };
}
