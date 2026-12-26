/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bomb: whatever it goes off next to is drawn another way from then on.
import { state } from './state.js';
import { clamp } from './kit/shape.js';
import { U, STYLES, setStyle } from './pen.js';
import { hero, G } from './stage.js';
import { A } from './runner.js';
import { hear } from './noise.js';
const { hypot } = Math;

/* the bomb: whatever it goes off next to is drawn another way from then on */
export let blast = null;
G.bang = (x, y) => {
  hear('burst', x);
  if (blast) {
    setStyle(0, state.style);
  }
  state.style = (state.style + 1) % STYLES.length;
  setStyle(1, state.style);
  blast = { x, y, t: 0 };
  U.uBlast.value.set(x, y, 0, 1);
  G.shake = 1;
  const d = hypot(hero.x - x, hero.y - y);
  if (A.mode === 'play' && d < 4.5 && !A.hop) {
    A.vx = Math.sign(hero.x - x || 1) * 11;
    A.vy = 19;
    A.on = A.ladder = A.rope = null;
  }
};
export const blasting = (dt) => {
  if (!blast) return;
  blast.t += dt;
  const k = blast.t / 1.5;
  U.uBlast.value.z = 46 * k * k * 0.7 + 24 * k;
  U.uBlast.value.w = clamp(1.2 - k);
  if (k >= 1) {
    setStyle(0, state.style);
    U.uBlast.value.set(0, 0, -1, 0);
    blast = null;
  }
};
