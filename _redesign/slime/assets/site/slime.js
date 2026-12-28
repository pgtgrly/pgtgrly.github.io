/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A plate of black glass with one living thing on it. Without the graphics for it, the page is its words on that glass.
import { surface } from './surface.js';
import { asked, canvas, pinned, root, options } from './slime/page.js';

const plain = () => root.classList.remove('js', 'lit', 'developing');
const start = async () => {
  if (!innerWidth || !innerHeight || !canvas.clientHeight)
    return addEventListener('resize', start, { once: true });
  if (!(await surface(canvas, options))) return plain();
  try {
    root.classList.add('lit', 'developing'); // the page has to be in its final shape before it is measured
    const { begin, photograph } = await import('./slime/loop.js');
    // Keep the second import here so the build can start all its modules together when the plate is ready.
    await begin(() => import('./slime/walk/walk.js'));
    if (!pinned) {
      root.classList.remove('developing');
      return;
    }
    canvas.style.transition = 'none';
    await document.fonts.ready;
    requestAnimationFrame(() => {
      photograph(+asked.get('u') || 0, +(asked.get('warm') || 20));
      root.classList.remove('developing');
      document.title += ' ready';
    });
  } catch {
    plain();
  }
};
start();
