/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way in. If this browser can't draw the square, the page stays as it is on paper, with every word on it.
const root = document.documentElement,
  plain = () => root.classList.remove('js', 'lit');
const able = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return false;
    const ok = gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) > 6;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
};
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
  }); // a tab opened in the background can start with no size
if (able()) {
  await sized();
  await import('./scene.js').catch((e) => {
    console.info('The square could not start, so the page is showing its words on paper.', e);
    plain();
  });
} else plain();
