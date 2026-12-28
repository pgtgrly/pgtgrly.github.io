/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's bomb on its disc, and in its place the pictures of the other apps.
import { draw } from '../marks.js';
import { game } from '../speller.js';
import { C, PAL } from '../wall/paint.js';
import { painter } from './painter.js';
import { sunrays } from './parts.js';

export const bomb = (x) => {
  const k = painter(x);
  k.disc(0, 0, 0.985, 'ivory').disc(0, 0, 0.885, 'orange');
  k.disc(-0.08, 0.14, 0.58, 'ink');
  k.at(0.3, -0.36, 0.6, 1, () => k.box(-0.19, -0.16, 0.38, 0.3, 'ink'));
  k.trace('M.40-.52C.50-.72 .66-.70 .70-.60', 'ink', 0.06);
  k.trace('M-.44 .02A.40 .40 0 0 1-.20-.24', 'sand', 0.05);
  if (game) {
    x.fillStyle = PAL[C.butter];
    draw(x, game, -0.08, 0.16, 0.88);
  } else {
    k.trace('M.3-.12L.2 .04 .06 .02-.05 .2-.2 .16-.32 .34', 'ivory', 0.055);
    k.trace('M-.05 .2L.06 .34M.2 .04L.3 .12', 'ivory', 0.038);
  }
};
/* the ball stands furthest out of the wall */
export const bombHigh = (w, h) => (x, y) => {
  const X = ((x + 0.5) / w) * 2 - 1;
  const Y = ((y + 0.5) / h) * 2 - 1;
  const d = Math.hypot(X, Y);
  if (d > 0.86) return d < 1.02 ? 1.3 : 0;
  const ball = 1 - ((X + 0.08) ** 2 + (Y - 0.14) ** 2) / 0.36;
  const neck = Math.hypot(X - 0.34, Y + 0.42) < 0.2 ? 1.6 : 0;
  return 0.5 + 3.6 * Math.sqrt(Math.max(0, ball)) + neck;
};

const COATS = [
  ['cobalt', 'blue', 'butter'],
  ['bottle', 'moss', 'mint'],
  ['wine', 'rust', 'cream'],
  ['navy', 'cobalt', 'sky'],
];
/* an app's own picture on the same disc. It has four moments and goes slowly round and round them */
export const badge = (app, i) => {
  const [ground, ray, ink] = COATS[i % COATS.length];
  return {
    high: { ivory: 1.3, [ink]: 3, [ray]: 0.6, ink: 1.2 },
    drawings: [0, 1, 2, 3].map((f) => (x) => {
      const k = painter(x);
      k.disc(0, 0, 0.985, 'ivory').disc(0, 0, 0.885, ground);
      x.save();
      x.beginPath();
      x.arc(0, 0, 0.885, 0, 7);
      x.clip();
      sunrays(k, 0, 0, 0.1, 1.2, 12, ray, f / 4, 0.5);
      const lift = [0, -0.055, 0, 0.055][f];
      if (app.motion === 'orbit') x.rotate(lift * 2.8);
      if (app.motion === 'attract') x.translate(lift * 1.4, 0);
      if (app.motion === 'pour') x.scale(1 - lift, 1 + lift);
      if (app.motion === 'pop') x.scale(1 + lift, 1 + lift);
      for (const [dy, paint] of [
        [0.07 - lift, 'ink'],
        [lift, ink],
      ]) {
        x.fillStyle = PAL[C[paint]];
        draw(x, app, 0, dy, 1.43);
      }
      x.restore();
    }),
  };
};
