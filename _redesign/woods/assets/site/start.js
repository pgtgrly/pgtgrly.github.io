/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A page without a floating-point surface keeps the printed wood and
// avoids loading the seed bank, full geometry, shaders and camera.
import { surface } from './surface.js';

const powerPreference = document.documentElement.hasAttribute('data-low-power')
  ? 'low-power'
  : 'high-performance';
if (await surface(document.querySelector('.view'), { depth: true, powerPreference })) import('./woods.js');
