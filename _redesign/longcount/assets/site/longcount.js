/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The Maya calendar as a working stone machine, set to today. Scrolling turns it on through the days until, fifty-two years on, both wheels stand as they stood.
import { surface } from './surface.js';
import { leaveScene } from './reader.js';
import { life, pin, root } from './page.js';

const plain = (e) => {
  if (life.signal.aborted) return;
  const restore = leaveScene('.act');
  life.abort();
  if (e) reportError(e); // the site’s telemetry listens for it
  root.classList.remove('js', 'lit');
  for (const leaf of document.querySelectorAll('.leaf')) leaf.style.opacity = '';
  restore();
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
const canvas = document.querySelector('.stage');
canvas.addEventListener('webglcontextlost', () => plain(), { signal: life.signal });
if (await surface(canvas, { depth: true })) {
  await sized();
  try {
    await import('./scene.js');
  } catch (e) {
    plain(e);
  }
} else plain();
