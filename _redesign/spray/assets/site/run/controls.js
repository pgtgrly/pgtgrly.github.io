/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A stationary tap leaves one dab. Scrolling and links stay with the browser.
import { hex } from '../spray/gl.js';
import { now } from './now.js';
import { PAINTS } from '../spray/tins.js';
import { small, $, $$, still, pinned, stops, say } from './room.js';
import { hand } from './sheets.js';
import { goal } from './time.js';
import { wallOf, ready, X, Y, note, dust1 } from './strokes.js';
import { bombs } from './bang.js';
import { dye } from './crew.js';

export const DO = {
  bomb: bombs,
  sound(b) {
    b.setAttribute('aria-pressed', say.toggle());
  },
};
$$('[data-do]').forEach((b) => b.addEventListener('click', () => DO[b.dataset.do](b)));
const table = $('.table');
const lit = (e) =>
  now.air.top > 0.5 &&
  Math.hypot(e.clientX - now.B.lamp[0], e.clientY - now.B.lamp[1]) < (small ? 40 : 56) &&
  ((now.lamp = now.lamp ? 0 : 1),
  say.slap(),
  note(now.lamp ? 'Lamp on.' : 'Lamp off. The glow paint is still on.'),
  true); // somebody has to turn it off
table.addEventListener('click', (e) => {
  if (now.plain || !now.B || lit(e)) return;
  if (now.Q < 1 || e.clientY > now.B.ground) return;
  ready();
  const s = {
    k: hand.cap > 1 ? 0 : hand.cap,
    c: (hand.colour + wallOf().length) % PAINTS.length,
    f: hand.far,
    p: [X(e.clientX), Y(e.clientY), 260],
  };
  wallOf().push(s);
  hand.dab(s, e.clientX, e.clientY, e.clientX, e.clientY, 0.26);
  dye(e.clientX, e.clientY, 0.6);
  for (let i = 0; i < 4; i++) dust1(e.clientX, e.clientY, 26, 30, hex(PAINTS[s.c][1]), 0.4, 0.5);
  hand.save();
});
document.addEventListener('focusin', (e) => {
  const s = e.target.closest?.('.stop');
  if (!s || now.plain || pinned) return;
  const i = stops.indexOf(s);
  if (Math.round(goal()) !== i) scrollTo({ top: s.offsetTop, behavior: still ? 'instant' : 'smooth' });
});
