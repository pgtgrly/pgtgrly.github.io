/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Stop 2. A word and its fuse belong together. Other apps assemble a
// glass mosaic in the loop above the counter.
import { apps } from '../apps.js';
import { game, tiles } from '../speller.js';

export function showing(w) {
  const spelled = (app) => app === game && tiles.length > 0;
  const set = (app, now) => {
    const own = spelled(app);
    w.word.show(own, now);
    w.bomb.park(!own, now);
    w.board.show(own ? null : app, now);
  };
  if (!apps.app) return;
  set(apps.app, true);
  const unpaint = apps.onFrame(({ app }) => {
    set(app, w.still);
    w.noise('plate');
    if (w.still) w.run(2);
  });
  w.signal.addEventListener(
    'abort',
    () => {
      unpaint();
      if (!w.still) apps.words = null;
    },
    { once: true },
  );
  if (w.still) return;
  // Give the sign a short nudge without rotating its words out of view.
  // Native links and the arrows stay usable while the marbles land.
  apps.words = async (old, now) => {
    const plate = old.closest('.sign');
    await w.flip(plate, 0.13, 92);
    old.removeAttribute('data-going');
    now.style.opacity = '';
    w.flip(plate, 0);
  };
}
