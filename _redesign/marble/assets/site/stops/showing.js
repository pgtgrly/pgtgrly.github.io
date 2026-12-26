/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Stop 2: what changes when another of the studio's apps comes up. The featured game has letters to hang, and the bomb. For the others the letters
// fold away, the bomb is put on the shelf, and the board in the loop shows the app's picture. The words change behind the plate's back.
import { apps } from '../apps.js';
import { game, tiles } from '../words.js';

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
  apps.on(({ app }) => {
    set(app, w.still);
    w.noise('plate');
    if (w.still) w.run(2);
  });
  if (w.still) return;
  // the plate swings up on its chains until we see it edge on, and comes back with the next one
  apps.words = async (old, now) => {
    now.style.opacity = '0';
    await w.flip(old.closest('.sign'), 1.5, 260);
    old.removeAttribute('data-going');
    now.style.opacity = '';
    w.flip(old.closest('.sign'), 0);
  };
}
