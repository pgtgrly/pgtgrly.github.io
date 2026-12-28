/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way in. Without WebGL 2, or if anything goes wrong, the page stays a flat book of coloured pages.
import { surface } from './surface.js';
const root = document.documentElement,
  plain = (e) => {
    console.info('The book could not open, so the page is showing its words alone.', e || '');
    root.classList.remove('js', 'lit');
  };
const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  import('./scene.js').catch(plain);
};
if (await surface(document.querySelector('.book'), { depth: true, colour: 'half' })) go();
else plain();
