/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Draw an illuminated engraving on a small machine. Do not even
// negotiate a graphics context until we know the city needs one.
import { lowPower, painted } from './surface.js';
import { load } from './load.js';
import { kindle } from './kindle.js';
kindle(0.12);
if (lowPower) {
  await painted();
  await import('./etching.js').catch((error) => {
    console.info('The city could not be drawn. The inscriptions are still available.', error);
    document.documentElement.classList.remove('js', 'lit', 'drawn', 'etched', 'forge');
  });
} else {
  // Everything the first picture needs is asked for in one go, not one file after another as each names the next.
  load('gate').then(() => {
    kindle(0.3);
    load('street');
  });
  const walk = Promise.all([
    import('./walk.js'),
    import('./kit/look.js'),
    import('./kit/life.js'),
    import('./kit/studio.js'),
    import('./kit/mascot.js'),
    import('./shapes.js'),
    import('./casting.js'),
  ]);
  walk.then(() => kindle(0.24)).catch(() => {}); // scene.js asks again, and says so when it isn't there
  await import('/assets/site/kit/start.js');
}
