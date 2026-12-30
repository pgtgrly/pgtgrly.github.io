/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words of an app go down with its tailgate, and the next app's words show above its edge, as if they were painted on the wood.
import { apps } from '../apps.js';
import { bent, flat } from '../bent.js';
import { TIME } from './tailgate.js';

export function ride(gate, { still }) {
  let now = null;

  const tidy = (error) => {
    if (!now) return;
    clearTimeout(now.timer);
    cancelAnimationFrame(now.frame);
    for (const card of [now.from, now.to])
      Object.assign(card.style, { transform: '', transformOrigin: '', clipPath: '', visibility: '' });
    if (error) now.fail(error);
    else now.done();
    now = null;
  };
  const words = (from, to) => {
    tidy();
    const sheet = from.closest('.text');
    const plain = still || !sheet.closest('.load.on') || !sheet.style.transform || !!sheet.closest('.unfold');
    if (plain) from.style.visibility = 'hidden';
    const app = apps.app;
    return new Promise((done, fail) => {
      const mine = (now = { from, to, sheet, done, fail });
      // Coalesce rapid selections. Preparing a plank may require paint and a new mask.
      // If the truck has stopped, stand the chosen plank up and release the links.
      const settle = (error) => {
        if (now === mine) tidy(error);
      };
      const open = async (snap) => {
        try {
          mine.started = true;
          if (!snap) to.style.clipPath = 'inset(0 0 100% 0)';
          await gate.to(app, { still: snap });
          settle();
        } catch (error) {
          settle(error);
        }
      };
      mine.frame = requestAnimationFrame(() => open(plain));
      mine.timer = setTimeout(() => open(true), TIME * 1000 + 300);
    });
  };
  apps.words = words;
  return {
    dispose() {
      tidy();
      gate.rest();
      if (apps.words === words) apps.words = null;
    },
    // plank: the four corners on the screen of the place it stands in; falling: those of the one coming down, or null
    tick(plank, falling) {
      if (!now?.started || !falling) return;
      const { from, to, sheet } = now;
      const [W, H] = [sheet.offsetWidth, sheet.offsetHeight];
      const at = falling.map((p) => flat(plank, W, H, p));
      const [a, b, c] = at;
      // once it has come down far enough you see the back of it
      const front = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
      from.style.visibility = front ? '' : 'hidden';
      if (front) {
        const [x, y] = place(from, sheet);
        from.style.transformOrigin = `${-x}px ${-y}px`;
        from.style.transform = bent(at, W, H);
      }
      const edge = Math.min(a[1], b[1]) - place(to, sheet)[1];
      to.style.clipPath = `inset(-1em -1em ${Math.max(0, to.offsetHeight - edge)}px -1em)`;
    },
  };
}
// how far one box is from another it stands in, in the page's own pixels
function place(el, box) {
  let [x, y] = [0, 0];
  for (let e = el; e && e !== box; e = e.offsetParent) {
    x += e.offsetLeft;
    y += e.offsetTop;
  }
  return [x, y];
}
