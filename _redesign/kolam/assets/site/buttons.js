/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The buttons that belong to no place in particular, and what every button does besides.
import { $ } from './page.js';
import { poke } from './tick.js';
import { view, lamps } from './stage.js';
import { sound } from './voice.js';
import { smoke } from './floor/falling.js';
import { washFloor } from './floor/broom.js';

export const press = (which, then) => {
  const b = $(which);
  b?.addEventListener('click', () => {
    then(b);
    poke();
  });
  return b;
};
const inSight = (l) => Math.abs(l.z - view.z) < view.h / 2 && Math.abs(l.x - view.x) < view.w / 2;
press('[data-lamp]', (button) => {
  const seen = lamps.filter(inSight);
  const next = seen.find((l) => l.want < 0.5);
  if (next) {
    next.want = 1;
    next.told = 2;
    sound.play('light');
  } else
    for (const l of seen) {
      l.want = 0;
      l.told = 2;
      smoke(l);
    }
  const lit = seen.filter((l) => l.want > 0.5).length;
  button.textContent = !lit ? 'Light a lamp' : lit < seen.length ? 'Light another lamp' : 'Blow them all out';
});
press('[data-do=wash]', washFloor);
