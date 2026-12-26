/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A plate of black glass with one living thing on it. Without the graphics for it, the page is its words on that glass.
import { asked, canvas, pinned, root } from './slime/page.js';

const plain = () => root.classList.remove('js', 'lit');
const start = async () => {
  if (!innerWidth || !innerHeight || !canvas.clientHeight)
    return addEventListener('resize', start, { once: true });
  try {
    root.classList.add('lit'); // the page has to be in its final shape before it is measured
    const { begin, photograph } = await import('./slime/loop.js');
    await begin();
    if (!pinned) return;
    canvas.style.transition = 'none';
    await document.fonts.ready;
    requestAnimationFrame(() => {
      photograph(+asked.get('u') || 0, +(asked.get('warm') || 20));
      document.title += ' ready';
    });
  } catch {
    plain();
  }
};
start();
