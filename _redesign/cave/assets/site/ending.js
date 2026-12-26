/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last of the fat: at the end of the walk the lamp burns down, it is dark for a moment, and then the day comes in from
// outside. Walking back lights the lamp again.
import { calm, clamp, smooth } from './page.js';
import { END } from './layout.js';
import { say } from './heard.js';

const [DOWN, DARK, DAWN] = [2.6, 0.9, 6]; // seconds
let at = calm ? DOWN + DARK + DAWN : 0;
// v: where one is on the walk. Hands back how strong the lamp and the day are, 0 to 1
export function ending(v, dt) {
  const here = v > END - 0.12;
  const was = at;
  at = calm ? (here ? DOWN + DARK + DAWN : 0) : clamp(at + (here ? dt : -dt * 5), 0, DOWN + DARK + DAWN);
  if (here && was < DOWN && at >= DOWN) say('out');
  const gone = clamp(at / DOWN);
  // it sinks, comes up once more, and goes out
  const lamp =
    (1 - smooth(0, 1, gone)) * (1 - 0.25 * Math.sin(gone * Math.PI)) +
    0.16 * smooth(0.55, 0.68, gone) * (1 - smooth(0.68, 0.98, gone));
  return { lamp: clamp(lamp), day: smooth(DOWN + DARK, DOWN + DARK + DAWN, at) };
}
// straight to the daylight, for a picture of it
export const skip = () => (at = DOWN + DARK + DAWN);
