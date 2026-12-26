/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A table of zoetropes. This is where it starts: if the browser cannot draw it, the page keeps its words and its printed discs.
import { canvas, pin, root } from './page.js';

const plain = () => root.classList.remove('js', 'lit');
const able = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2'),
      ok = gl?.getExtension('EXT_color_buffer_float') || gl?.getExtension('EXT_color_buffer_half_float');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!ok;
  } catch {
    return false;
  }
};
// a page opened in the background has no size yet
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

async function begin() {
  await sized();
  const { Scene } = await import('./scene.js'),
    scene = new Scene();
  canvas.addEventListener('webglcontextlost', () => canvas.classList.add('wait'));
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  await scene.open();
  if (pin != null) (await import('./photograph.js')).pose(scene);
}
if (able()) begin().catch(plain);
else plain();
