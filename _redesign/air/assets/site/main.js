/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// the air needs WebGL2; without it the words stay on a plain dark plate
const able = () => {
  try {
    const g = document.createElement('canvas').getContext('webgl2');
    g?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!g;
  } catch {
    return false;
  }
};
if (able())
  import('./scene.js').catch((e) => {
    document.documentElement.classList.remove('deep', 'lit');
    reportError(e); // the site's telemetry listens for it
  });
