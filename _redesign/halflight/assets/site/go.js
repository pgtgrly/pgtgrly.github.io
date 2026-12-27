/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way in. If this browser can't draw the square, the page stays as it is on paper, with every word on it.
const root = document.documentElement,
  plain = () => root.classList.remove('js', 'lit');
import { surface } from './surface.js';
const q = new URLSearchParams(location.search);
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
  }); // a tab opened in the background can start with no size
await sized();
if (
  await surface(document.querySelector('canvas.world'), {
    depth: true,
    colour: false,
    antialias: true,
    preserveDrawingBuffer: q.has('u') || q.has('keep'),
  })
) {
  await import('./scene.js').catch((e) => {
    console.info('The square could not start, so the page is showing its words on paper.', e);
    plain();
  });
} else plain();
