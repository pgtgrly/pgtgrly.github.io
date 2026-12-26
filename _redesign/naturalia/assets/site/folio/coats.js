/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a shell wears for an app: the lines every shell draws by itself, and the app's own mark among them, again and again, bigger with every turn.
import { draw } from '../marks.js';
import { coat } from './shell.js';
import { dice } from './sums.js';
import { seedOf } from './skyline.js';

const [WIDE, TALL] = [512, 1024];
const TURNS = 2; // so many turns to one length of the drawing
export const WAY = [1 / 64, 1 / (40 * TURNS), 0, 0];
const EACH = 2; // marks in a turn
const BIG = [0.27, 0.27]; // of the mouth's edge, and of a turn: how much room a mark takes
const AT = 0.55; // where round the mouth it sits: the part that shows

export function wear(app) {
  const r = dice(seedOf(app.slug ?? app.name));
  const own = coat({
    wide: 256,
    tall: TALL,
    seed: Math.floor(r() * 1e6),
    often: 0.06 + 0.12 * r(),
    fast: 0.36 + 0.3 * r(),
    thick: 1.5 + r(),
    filled: 0.25 + 0.4 * r(),
  });
  const c = Object.assign(document.createElement('canvas'), { width: WIDE, height: TALL });
  const x = c.getContext('2d', { willReadFrequently: true });
  const long = TALL / TURNS;
  const mark = (fat) => {
    x.clearRect(0, 0, WIDE, TALL);
    for (let i = -1; i <= EACH * TURNS; i++) {
      const y = ((i + 0.5) / EACH) * long;
      // up on the shell is on along the mouth, and right is back along the growth
      x.setTransform(0, (-long * BIG[1]) / 100, (-WIDE * BIG[0]) / 100, 0, WIDE * AT, y);
      x.fillStyle = x.strokeStyle = '#fff';
      if (fat) {
        x.beginPath();
        x.arc(0, 0, 66, 0, 7);
        x.fill();
      } else draw(x, app, 0, 0, 100);
    }
    x.setTransform(1, 0, 0, 1, 0, 0);
    const px = x.getImageData(0, 0, WIDE, TALL).data;
    return Uint8Array.from({ length: WIDE * TALL }, (_, i) => px[i * 4 + 3]);
  };
  const [room, on] = [mark(true), mark(false)];
  const data = new Uint8Array(WIDE * TALL);
  for (let y = 0; y < TALL; y++)
    for (let i = 0; i < WIDE; i++)
      data[y * WIDE + i] = Math.max(
        on[y * WIDE + i],
        own.data[y * 256 + (i >> 1)] * (1 - room[y * WIDE + i] / 255),
      );
  return { data, wide: WIDE, tall: TALL };
}
