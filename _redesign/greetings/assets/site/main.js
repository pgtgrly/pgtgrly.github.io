/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way in. A browser that can't draw this keeps the page as it is: words on card.
const able = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl && !/[?&]nogl/.test(location.search);
  } catch {
    return false;
  }
};
// one printed card and the words under it; the studio's apps still take turns
const flat = () => {
  document.documentElement.classList.replace('js', 'flat');
  import('./apps.js');
};
if (able())
  import('./scene.js')
    .then((m) => m.begin(flat))
    .catch((e) => {
      console.error(e);
      flat();
    });
else flat();
