/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Draw an illuminated engraving on a small machine. Do not even
// negotiate a graphics context until we know the city needs one.
import { lowPower, painted } from './surface.js';
if (lowPower) {
  await painted();
  await import('./etching.js').catch((error) => {
    console.info('The city could not be drawn. The inscriptions are still available.', error);
    document.documentElement.classList.remove('js', 'lit', 'drawn', 'etched', 'forge');
  });
} else {
  await import('/assets/site/kit/start.js');
}
