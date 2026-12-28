/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// the hall needs WebGL2; without it the words stay on plain paper
import { surface } from './surface.js';
const plain = () => {
  const root = document.documentElement;
  root.classList.remove('deep', 'lit');
  root.classList.add('flat');
};
if (await surface(document.querySelector('.view'), { colour: false }))
  import('./scene.js').catch((e) => {
    console.info('The hall could not start. The notices stay on plain paper.', e);
    plain();
  });
else plain();
