/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way in. If this browser can't do 3D, the page keeps its labels on a plain background and never loads the rest.
import { lowPower, surface } from '../surface.js';
const root = document.documentElement,
  plain = () => {
    root.classList.remove('js', 'lit');
    window.loading?.done(); // the words are all there is
  };
// WebGL reads these options only on the first call. The usual Three scene
// uses a depth buffer. Full-screen shaders often supply their own.
async function able() {
  const canvas = document.querySelector('canvas[data-gl]') ?? document.querySelector('canvas');
  // A decorative banner with its own print can skip the entire 3D graph.
  if (lowPower && canvas?.hasAttribute('data-poster')) return false;
  const settings = new Set((canvas?.dataset.gl || '').split(' '));
  const q = new URLSearchParams(location.search);
  return surface(canvas, {
    depth: !settings.has('flat'),
    antialias: settings.has('smooth'),
    alpha: settings.has('alpha'),
    colour: 'half',
    preserveDrawingBuffer: settings.has('keep') || (settings.has('photo') && (q.has('u') || q.has('still'))),
  });
}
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
if (await able()) {
  await import('../scene.js').catch((e) => {
    console.info('The world could not start, so the page is showing its labels alone.', e);
    plain();
  });
} else plain();
