/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One box of bricks on a table by a window. Scrolling takes a build apart, sorts it in the air and clicks the same bricks together as the next one.
// This file only looks whether the browser can do it; the scene is in bricks/scene.js.
import { loaded } from './faces.js';

const root = document.documentElement;
const able = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2'),
      ok =
        gl && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!ok;
  } catch {
    return false;
  }
};
const sized = () =>
  new Promise((go) => {
    const look = () => {
      if (!innerWidth || !innerHeight) return;
      removeEventListener('resize', look);
      go();
    };
    addEventListener('resize', look);
    look();
  });
// the page as it is without a script: all the words, and pictures of the builds
const plain = () => root.classList.remove('js', 'lit');
await loaded;
if (able()) {
  await sized();
  await import('./bricks/scene.js').catch(plain);
} else plain();
