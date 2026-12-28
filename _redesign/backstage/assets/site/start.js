/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// If this browser can't do it, the page stays what it looks like: a plain, well set web page.
import { surface } from './surface.js';
const root = document.documentElement,
  plain = () => root.classList.remove('js', 'live');
const sized = () =>
  new Promise((go) => {
    const look = () => {
      if (innerWidth && innerHeight) {
        removeEventListener('resize', look);
        go();
      }
    };
    addEventListener('resize', look);
    look();
  });
if (await surface(document.querySelector('.set canvas'), { depth: true, colour: 'half' })) {
  await sized();
  await import('./main.js').catch((e) => {
    console.info('The page could not be turned, so it stays as it is.', e);
    plain();
  });
} else plain();
