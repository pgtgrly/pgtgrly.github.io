/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wall the chameleon copies. The visitor paints it with the buttons; if they don't, it is repainted now and then.
import { $$, S, still } from './set.js';
import { who, relight, colourOf } from './cast.js';
import { sound } from './noises.js';

const c = who.chameleon,
  chips = $$('button[data-wall]', c.el),
  REST = 9, // seconds between two coats of paint
  SLOW = 750; // the chameleon takes a moment to notice
let last = -REST,
  later = 0,
  first = true;
c.arrived = () => c.a.paint(colourOf(c));

function paint(colour) {
  if (c.el.dataset.wall === colour) return;
  c.el.dataset.wall = colour;
  c.el.style.setProperty('--wall', colour);
  for (const b of chips) b.setAttribute('aria-pressed', b.dataset.wall === colour);
  const follow = () => {
    if (!c.a) return;
    c.a.paint(colour);
    relight(c, colour);
    if (!still) return;
    c.a.U.uWave.value = 1;
    S.dirty = true;
  };
  clearTimeout(later);
  if (still) follow();
  else later = setTimeout(follow, SLOW);
}
for (const b of chips)
  b.addEventListener('click', () => {
    last = S.t;
    sound.play('dab');
    paint(b.dataset.wall);
  });
export function repaint() {
  if (!c.close || S.t - last < REST || !chips.length) return;
  last = S.t;
  const at = chips.findIndex((b) => b.dataset.wall === c.el.dataset.wall);
  if (!first) paint(chips[(at + 1) % chips.length].dataset.wall);
  first = false;
}
