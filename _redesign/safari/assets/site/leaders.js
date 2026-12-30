/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Those you have been running with behind the loader. It ends with them in front of the sun, and this is where they stand then:
// the same animals at the same places, with bodies. The way up into the air begins beside them.
import { PI } from './paintbox.js';

export const LOW = 0.5; // m above the ground: from in the grass
// a metre as high as in the loader, where the ground ends, and half of the sun, all in px. loader.html says the same in its CSS
export const measures = (W, H) => ({
  metre: Math.min(0.126 * W, 0.074 * H),
  horizon: 0.46 * H,
  sun: Math.min(0.4 * W, 0.2 * H),
});
// kind, m to the right of the middle, size, how far behind the first row, where in a leap it is, only in a wide window
export const WHO = [
  ['giraffe', 0.35, 0.68, 0, 0.3],
  ['giraffe', -1.75, 0.38, 0.6, 0],
  ['gnu', 2.35, 1, 0, 0],
  ['gnu', 4.1, 0.92, 0.4, 0.68],
  ['gnu', 1.3, 1, 5, 0.36],
  ['gnu', 4.4, 1, 4.4, 0.8],
  ['gnu', 6.4, 1, 0, 0.27, true],
  ['gnu', 8.9, 0.95, 0.5, 0.54, true],
  ['gnu', 9.6, 1, 5, 0.18, true],
  ['gnu', 6.9, 1, 4.6, 0.5, true],
];

export function leaders({ yard, tall }) {
  let off = 0;
  const all = WHO.filter((w) => !(tall && w[5])).map(
    ([kind, x, size, back, t]) =>
    yard.add(kind, { x, size, back, home: x, t, up: 0, yaw: PI / 2 - 0.25, go: 1, want: 1, speed: 0, on: false, more: { run: 1 } }), // prettier-ignore
  );
  return {
    // `far` is where a metre is as high as in the loader. `gone`: s since the page was opened
    step(dt, on, { at, far, gone }) {
      off = gone < 0.15 ? 0 : off + dt * Math.min(7, (gone - 0.15) * 9);
      for (const a of all) {
        a.on = on;
        if (!on) continue;
        a.t += dt / (a.name === 'gnu' ? 0.56 : 0.8);
        a.z = at[2] - far - a.back;
        // those behind stand where they are seen in the first row
        a.x = at[0] + (a.home * (far + a.back)) / far + off * (0.8 + 0.4 * a.seed);
      }
    },
  };
}
