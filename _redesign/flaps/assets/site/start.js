/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A canvas is optional. The printed flap board also works on its own.
import { surface } from './surface.js';

const ask = new URLSearchParams(location.search);
const preserveDrawingBuffer =
  ask.has('u') || ask.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const antialias = !document.documentElement.hasAttribute('data-low-power');
if (
  await surface(document.querySelector('.wall'), {
    depth: true,
    colour: false,
    antialias,
    preserveDrawingBuffer,
  })
) {
  import('./flaps.js');
} else {
  document.documentElement.classList.add('plain');
}
