/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Painted trucks. You drive; every truck you catch up with carries a piece of the page on its back board.
// Everything you see is painted and built here when the page opens. What is where: README, and the first line of each file.
import { $, ASKED_STILL, PIN, root } from './page.js';
import { leaveScene } from './reader.js';
import { photograph } from './photo.js';
import { open } from './world.js';

// the painted boards on the page are all there is when the road won't open
const shut = (why) => {
  console.info(
    'The road would not open, so the page shows its boards alone.',
    String(why?.stack ?? why).slice(0, 1500),
  );
  const restore = root.classList.contains('driving') ? leaveScene('.load') : null;
  root.classList.remove('driving', 'now');
  $('.dash').hidden = $('.tools').hidden = true;
  for (const t of document.querySelectorAll('.text')) t.removeAttribute('style');
  restore?.();
};
async function begin() {
  try {
    const world = await open(shut);
    if (PIN) photograph(world);
    else world.go();
  } catch (e) {
    shut(e);
  }
  if (PIN || ASKED_STILL) document.title += ' ready';
}
// a tab opened in the background can have no size yet
if (innerWidth && innerHeight) begin();
else addEventListener('resize', begin, { once: true });
