/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// the air needs WebGL2; without it the words stay on a plain dark plate
import { surface } from './surface.js';
if (await surface(document.querySelector('.view'), { depth: false, colour: 'float' }))
  import('./scene.js').catch((e) => {
    document.documentElement.classList.remove('deep', 'lit');
    reportError(e); // the site's telemetry listens for it
  });
