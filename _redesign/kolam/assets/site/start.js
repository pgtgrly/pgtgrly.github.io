/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way in. If this browser can't do 3D, the page keeps its words on plain dark stone and never loads the rest.
import { surface } from './surface.js';
const root = document.documentElement,
  plain = () => root.classList.remove('js', 'lit');
if (await surface(document.querySelector('.floor'), { depth: true, colour: 'half' }))
  await import('./kolam.js').catch(plain); // the words are all there without it
else plain();
