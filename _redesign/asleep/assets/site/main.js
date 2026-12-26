/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// the animal needs WebGL2; without it the words stay on a plain page
const able = () => {
  try {
    const g = document.createElement('canvas').getContext('webgl2');
    const ok = !!g?.getExtension('EXT_color_buffer_float');
    g?.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
};
if (able())
  import('./scene.js').catch((e) => {
    console.warn(e);
    document.documentElement.classList.remove('deep', 'lit');
  });
