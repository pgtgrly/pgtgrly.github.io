/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way in. Without WebGL 2, or if anything goes wrong, the words stay on the page as plain writing.
import { surface } from './surface.js';
import { loaded } from './faces.js';
const root = document.documentElement,
  plain = (e) => {
    console.info('The water could not be set up, so the page is showing its words on dry paper.', e || '');
    root.classList.remove('js', 'lit');
  };
const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  import('./ink.js').then((m) => m.start(loaded)).catch(plain);
};
if (await surface(document.querySelector('.water'), { colour: 'half' })) go();
else plain();
