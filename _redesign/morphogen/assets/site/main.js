/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page is a stack of coloured walls with an animal at each. Every coat is grown by grow.js on the animal's own skin.
// Without WebGL the walls stay flat, and none of the rest is loaded.
import { bookmark } from './reader.js';
import { surface } from './surface.js';
import { options } from './window.js';

async function begin() {
  const root = document.documentElement;
  if (typeof Worker !== 'function' || !window.WebGL2RenderingContext) return;
  // Everything goes to its place while the first words still cover the page. Otherwise the flat
  // page with its printed leopard would show for a moment, and then everything would jump.
  const restore = bookmark('.wall');
  root.classList.add('js');
  restore();
  if (!(await surface(document.querySelector('.set'), { colour: false, ...options }))) {
    root.classList.remove('js');
    return;
  }
  try {
    const { r } = await import('./set.js');
    if (r) await import('./page.js');
  } catch (e) {
    root.classList.remove('js', 'lit', 'grown');
    console.info(
      'The coats could not grow, so the spotted walls stay flat.',
      String(e?.stack || e).slice(0, 1500),
    );
  }
}
begin();
