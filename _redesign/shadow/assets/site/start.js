/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first bird is cut from the page itself. Only the theatre needs WebGL.
import { surface } from './surface.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';
const pin = new URLSearchParams(location.search).has('u');
if (
  await surface(document.querySelector('.cloth'), { depth: true, colour: false, preserveDrawingBuffer: pin })
) {
  import('./play.js');
} else {
  // The printed stage has the same score, even without the moving cloth.
  new Sound(plan);
  document.documentElement.classList.add('flat');
  if (pin) document.title += ' ready';
}
