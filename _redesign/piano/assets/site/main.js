/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Leave the paper on the desk while the graphics driver starts.
import { canvas } from './page.js';
import { surface } from './surface.js';
if (await surface(canvas, { depth: true, colour: 'half' })) {
  const [{ begin }, { Front }] = await Promise.all([import('./start.js'), import('./front.js')]);
  begin(Front);
}
