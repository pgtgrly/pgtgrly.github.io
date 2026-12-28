/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The Maya calendar as a working stone machine, set to today. Scrolling turns it on through the days until, fifty-two years on, both wheels stand as they stood.
import { surface } from './surface.js';
import { pin, root } from './page.js';

const plain = (e) => {
  if (e) reportError(e); // the site’s telemetry listens for it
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
if (await surface(document.querySelector('.stage'), { depth: true })) {
  await sized();
  try {
    await import('./scene.js');
  } catch (e) {
    plain(e);
  }
} else plain();
