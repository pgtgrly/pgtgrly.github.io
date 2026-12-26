/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch is only a drawing: he can run off the page, or be rubbed out. Fetch draws him again.
import { hero, G } from './stage.js';
import { A } from './runner.js';
import { ask } from './dog.js';
import { drawBotch } from './errands.js';

// he is not there any more. He will be drawn again at x, y
export const lose = (x, y, then) => {
  Object.assign(A, { gone: 'gone', hop: null, run: null, ladder: null, rope: null, on: null, vx: 0, vy: 0 });
  Object.assign(hero, { x, y, v: 0, pose: 'idle', made: 0, J: null });
  ask(drawBotch, true);
  if (then) ask(then);
};
// the eraser is at him: the last strokes go first
export const rubOut = (dt, secs) => {
  A.gone = 'going';
  Object.assign(hero, { pose: 'ears', v: 0 });
  hero.made = Math.max(0, Math.min(hero.made, 0.999) - dt / secs);
  if (hero.made > 0) return false;
  lose(hero.x, hero.y);
  return true;
};
G.lose = lose;
