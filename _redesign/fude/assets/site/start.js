/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A proof of the first landscape is printed on the sheet. The animated
// brush needs a floating-point colour attachment.
import { surface } from './surface.js';
const canvas = document.getElementById('sheet');
const ask = new URLSearchParams(location.search);
const keep = ask.has('u') || ask.has('still');
if (await surface(canvas, { preserveDrawingBuffer: keep })) {
  import('./fude.js');
} else {
  canvas.hidden = true;
  document.documentElement.classList.add('plain', 'flat');
}
