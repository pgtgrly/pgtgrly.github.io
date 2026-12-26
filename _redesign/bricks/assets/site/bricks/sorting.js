/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// All of it by colour: the rainbow of the last stop, at any stop.
import { $, LAST, arrived, now } from './now.js';
import { N, sets } from './set.js';
import { send } from './flight.js';
import { farOff } from './view.js';

const say = (on) => {
  const b = $('[data-sort]');
  if (!b) return;
  b.setAttribute('aria-pressed', on);
  b.textContent = on ? 'Put it back' : 'Sort it';
};
export const sortAway = () => {
  if (!now.alt) return;
  now.alt = null;
  say(false);
};
export function sortOut() {
  const i = Math.round(now.u);
  if (now.fall || now.trip || !arrived() || i === LAST) return;
  if (now.alt) sortAway();
  else {
    now.alt = { ...sets[LAST], groups: [null], G: new Uint8Array(N) };
    farOff(i);
    say(true);
  }
  now.live ? send(3.4, 0.8) : (now.moved = true);
}
