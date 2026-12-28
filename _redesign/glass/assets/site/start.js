/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lead and enamel are already on the page. Load the hall only if
// this browser can cast the light through its window.
import { surface } from './surface.js';
import { $, $$, canvas, posed, root } from './page.js';

// without the light the page is the same window laid flat, in plain HTML
function fail(e) {
  console.info(
    'The window could not be lit, so the page is showing its plain panes.',
    String(e?.stack || e).slice(0, 1500),
  );
  if (posed) document.title += ' ready';
  root.classList.remove('js', 'lit', 'near', 'now', 'developing', 'tools-open');
  root.classList.add('flat');
  $('.tip').hidden = $('[data-bench]').hidden = true;
  $('.bench').hidden = true;
  $('[data-fuse]').hidden = true;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.removeAttribute('tabindex');
  for (const el of $$('.slab, .slab h2, .slab .text')) el.removeAttribute('style');
}
const start = async () => {
  if (!innerWidth || !innerHeight) addEventListener('resize', start, { once: true });
  else {
    if (!(await surface(canvas, { depth: true, colour: 'half' }))) return fail('No WebGL here');
    root.classList.add('developing');
    try {
      const { begin } = await import('./glass.js');
      await begin();
    } catch (e) {
      fail(e);
    }
  }
};
start();
