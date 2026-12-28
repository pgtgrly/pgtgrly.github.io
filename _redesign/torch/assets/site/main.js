/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Is there a way to draw here? Then go down. If not, the page stands on its own words.
import { surface } from './surface.js';
const html = document.documentElement;
if (await surface(document.querySelector('.tomb'), { depth: true, colour: 'half' })) {
  import('./tomb.js').catch((e) => {
    console.info('Reading the painted wall without the torch.', e);
    html.classList.remove('js', 'lit', 'developing');
    html.classList.add('flat');
    document.title += ' ready';
  });
} else {
  html.classList.remove('js');
  document.title += ' ready';
}
