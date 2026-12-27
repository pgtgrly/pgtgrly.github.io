/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way in. If this browser can't do 3D, the page keeps its labels on plain earth and never loads the rest.
const root = document.documentElement,
  plain = () => root.classList.remove('js', 'lit');
const able = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return false;
    const ok =
      !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
};
// A tab opened in the background can start with no size. Wait until there's something to measure.
const sized = () =>
  new Promise((go) => {
    const look = () => {
      if (innerWidth && innerHeight) {
        removeEventListener('resize', look);
        go();
      }
    };
    addEventListener('resize', look);
    look();
  });
if (able()) {
  await sized();
  await import('./tour.js').catch((e) => {
    console.warn('The colony could not start, so the page is showing its labels alone.', e);
    plain();
  });
} else plain();
