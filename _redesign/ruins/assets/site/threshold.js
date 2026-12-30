/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way in: the city itself, or, where that would be too much, the same walk through pictures of it.
import { lowPower, painted } from './surface.js';
import { load } from './load.js';
import { kindle, leave } from './kindle.js';
kindle(0.12);
if (lowPower) {
  await painted();
  await import('./prints.js').catch((error) => {
    console.info('The walk could not be shown. The words are still here, in front of the gate.', error);
    leave();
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
  if (!document.documentElement.classList.contains('js')) leave();
  // held still at one place, for the checks, no first frame comes along that would take the picture of the gate away
  if (new URLSearchParams(location.search).has('u')) document.documentElement.classList.add('drawn');
}
