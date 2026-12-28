/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way in. If this browser can't do 3D, the page keeps its labels on plain earth and never loads the rest.
const root = document.documentElement,
  plain = () => root.classList.remove('js', 'lit');
import { surface } from './surface.js';
import { fitLabels } from './reader.js';
// A tab opened in the background can start with no size. Wait until there's something to measure.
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
await sized();
// Text and the app selector are ready before the underground scene.
// Set their sticky offsets now while fonts and labels come in.
if (document.body.classList.contains('front')) {
  fitLabels(true);
  document.fonts?.ready.then(() => fitLabels(true));
}
if (await surface(document.querySelector('canvas.world'), { depth: true, colour: 'half' })) {
  await import('./tour.js').catch((e) => {
    console.warn('The colony could not start, so the page is showing its labels alone.', e);
    plain();
  });
} else plain();
