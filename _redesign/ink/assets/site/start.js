/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way in. Without WebGL 2, or if anything goes wrong, the words stay on the page as plain writing.
import { loaded } from './faces.js';
const root = document.documentElement,
  plain = (e) => {
    console.info('The water could not be set up, so the page is showing its words on dry paper.', e || '');
    root.classList.remove('js', 'lit');
  };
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
const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  import('./ink.js').then((m) => m.start(loaded)).catch(plain);
};
if (able()) go();
else plain();
