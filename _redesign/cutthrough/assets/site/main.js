/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// the openings need WebGL2; without it the words stay on plain coloured paper
import { surface } from './surface.js';
if (
  await surface(document.querySelector('.view'), {
    antialias: !document.documentElement.hasAttribute('data-low-power'),
    stencil: true,
    colour: false,
  })
)
  import('./scene.js').catch((e) => {
    console.warn(e);
    document.documentElement.classList.remove('deep', 'lit');
  });
