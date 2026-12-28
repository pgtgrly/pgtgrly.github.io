/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Is there a way to draw here? Then board the train. If not, the page stands on its own words.
import { surface } from './surface.js';
const html = document.documentElement;
if (await surface(document.querySelector('.window'), { depth: true, colour: 'half' })) {
  import('./train.js').catch((e) => {
    html.classList.remove('js', 'ready');
    html.classList.add('flat');
    console.error(e);
  });
} else {
  html.classList.remove('js', 'ready');
  html.classList.add('flat');
  document.title += ' ready';
}
