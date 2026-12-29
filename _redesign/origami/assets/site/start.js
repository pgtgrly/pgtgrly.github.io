/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A folded print remains on each wall without the materials needed for moving paper.
import { surface } from './surface.js';

const table = document.querySelector('.table');
const antialias = !document.documentElement.hasAttribute('data-low-power');
if (await surface(table, { depth: true, colour: false, alpha: true, antialias })) {
  import('./origami.js');
} else {
  document.documentElement.classList.add('flat');
}
