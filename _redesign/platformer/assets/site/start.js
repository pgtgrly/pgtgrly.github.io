/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way in. Without WebGL 2, or if anything goes wrong, that plain page is what stays.
import { surface } from './surface.js';
const root = document.documentElement,
  plain = () => {
    root.classList.remove('js', 'lit');
  };
const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  import('./scene.js').catch(plain);
};
if (await surface(document.querySelector('.world'), { depth: true, colour: 'half' })) go();
else plain();
