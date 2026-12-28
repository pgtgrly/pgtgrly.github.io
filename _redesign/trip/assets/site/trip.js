/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A sunlit room that slowly stops behaving. Scrolling is how far in you are; a tap sets the wallpaper rippling.
import { surface } from './surface.js';
import { root, pin } from './page.js';

const plain = (e) => {
  if (e) console.error(e);
  root.classList.remove('js', 'lit');
  if (pin != null) document.title += ' ready';
};
const sized = () =>
  new Promise((go) => {
    const f = () => {
      if (innerWidth && innerHeight) {
        removeEventListener('resize', f);
        go();
      }
    };
    addEventListener('resize', f);
    f();
  });
if (await surface(document.querySelector('.stage'), { depth: true, colour: 'half' })) {
  await sized();
  try {
    await import('./scene.js');
  } catch (e) {
    plain(e);
  }
} else plain();
