/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A hand-tooled roundel. Paint the coloured ink and the relief for the leaf
// together. One small pair of textures serves every coat of arms.
import { apps } from './apps.js';
import { spelling } from './words.js';
import { Sheet, TAU } from './pen.js';
import { state } from './state.js';
import { G } from './desk.js';

export const letters = () => !!spelling(apps.app).before;
const paints = {
  attract: ['wine', 'lapis', 'mouse', 80],
  orbit: ['night', 'plum', 'jay', 110],
  pour: ['moss', 'sky', 'gosling', 100],
};
export function court() {
  const [a, b, kind, h] = paints[apps.app?.motion] || ['plum', 'wine', 'hedgehog', 150];
  return { a, b, kind, h };
}
let last;
export function badge() {
  const app = apps.app;
  if (!app || letters()) return;
  state.atlas.at.roundel ??= { u: [0, 0, 1, 1], w: 256, h: 256, p: 2 };
  if (app === last) return;
  const s = new Sheet(320, 320);
  const { a, b } = court();
  s.at(0, 0, 1.25, 0, () => {
    const disc = (r, c) => s.dot(128, 128, r, c);
    for (const [r, c] of [
      [125, 'ink'],
      [123, 'gold'],
      [116, 'ink'],
      [114, 'white'],
      [110, 'ink'],
      [109, b],
      [94, 'ink'],
      [92, 'gold'],
      [86, 'ink'],
      [84, a],
    ])
      disc(r, c);
    for (let i = 0; i < 32; i++) {
      const t = (TAU * i) / 32;
      const x = 128 + Math.cos(t) * 101,
        y = 128 + Math.sin(t) * 101;
      if (i % 2 === 0) {
        s.dot(x, y, 6, 'ink')
          .dot(x, y, 5, 'gold')
          .dot(x - 1, y - 1, 2.1, 'white');
      } else {
        s.at(x, y, 1, t, () => {
          s.fill('M-5 0L0 -9L5 0L0 9Z', 'white');
          s.dot(0, 0, 2.1, 'red');
        });
      }
    }
    // The holes and inlaid details of the emblem follow the app's own path.
    const shield = app.mark || 'M50 10A40 40 0 1 0 50 90A40 40 0 1 0 50 10Z';
    s.at(52, 52, 1.52, 0, () => {
      s.line(shield, 'ink', 6);
      s.line(shield, 'white', 2.5);
      s.fill(shield, 'gold', { rule: 'evenodd' });
      s.clip(
        shield,
        () => {
          s.line(shield, 'ink', 1.8);
          for (let x = -105; x < 112; x += 8) {
            s.line('M' + x + ' 0l97 100', 'white', 0.7, { soft: true, a: 0.48 });
          }
        },
        'evenodd',
      );
    });
  });
  state.coat = G.sheet(s, state.coat);
  for (const c of [s.a, s.b]) c.canvas.width = c.canvas.height = 1;
  last = app;
}
// Hang the roundel between the two ropes. The sparks close on its poles,
// circle it or fall past it, as the visitor turns the little seal below.
export function hang(stage, S) {
  if (!apps.app) return;
  badge();
  const { room, tall } = stage.L;
  const k = room.k,
    x = room.x,
    y = (tall ? 262 : 219) * k,
    z = room.s - 0.016;
  const t = S.T,
    u = Math.max(0, t - (S.shone ?? -10));
  const w = S.calm ? 0 : Math.sin(t * 1.4) * 0.045 + Math.exp(-u * 2) * Math.sin(u * 10) * 0.23;
  for (const i of [-1, 1]) stage.put('rope', x + i * 75 * k, y + 64 * k, z + 0.005, k * 0.44, { py: 0 });
  stage.put('roundel', x, y, z, k * (tall ? 1.14 : 1), { py: 0.5, rot: w });
  const move = apps.app.motion;
  for (const s of [-1, 1]) {
    stage.put('roundel', x + s * 302 * k, y + 8 * k, z, 0.49 * k, { py: 0.5, rot: -w * 1.42 });
    stage.put('rope', x + s * 302 * k, y + 63 * k, z + 0.005, k * 0.32, { py: 0 });
  }
  for (let j = 0; j < 16; j++) {
    const f = (j / 16 + (S.shine || 0) + t * 0.15) % 1;
    let dx = 185 * Math.cos(f * TAU),
      dy = 117 * Math.sin(f * TAU);
    if (move === 'attract') {
      dx = (j % 2 ? -1 : 1) * (385 - 263 * f);
      dy = 56 * Math.cos(f * TAU + j) + 35;
    } else if (move === 'pour') {
      dx = (j % 2 ? -1 : 1) * (146 + 73 * Math.sin(j * 2.4) ** 2);
      dy = (0.5 - f) * 280;
    }
    stage.put('star', x + k * dx, y + k * dy, z - 0.006, k * (0.29 + 0.21 * Math.sin(f * Math.PI)), {
      py: 0.5,
      rot: f * TAU + j,
      lit: 0.65,
    });
  }
}
