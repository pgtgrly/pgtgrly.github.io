/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters and the first vessel are already on the table. Only a
// floating-point surface needs the optics and their worker.
import { surface } from './surface.js';
import { canvas, band, root } from './page.js';

if (await surface(canvas, { depth: true })) {
  try {
    if (band) await import('./strip.js');
    else await import('./main.js');
  } catch (e) {
    root.classList.remove('js', 'lit', 'on');
    console.info(
      'The lamp could not start. Keeping the printed glass.',
      String(e?.stack || e).slice(0, 1200),
    );
  }
}
