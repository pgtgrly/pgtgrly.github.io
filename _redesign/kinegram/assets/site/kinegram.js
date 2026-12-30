/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A table of zoetropes. This is where it starts: if the browser cannot draw it, the page keeps its words and its printed discs.
import { surface } from './surface.js';
import { canvas, pin, root } from './page.js';

const plain = () => root.classList.remove('js', 'lit');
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
  const fall = () => {
    const section = scene.lose();
    plain();
    if (section) section.scrollIntoView({ block: 'center', behavior: 'instant' });
  };
  canvas.addEventListener('webglcontextlost', fall, { once: true });
  try {
    const discs = scene.open();
    window.loading?.wait(discs);
    await discs;
  } catch (e) {
    fall();
    return;
  }
  if (scene.lost) return;
  if (pin != null) (await import('./photograph.js')).pose(scene);
}
if (await surface(canvas, { depth: true, colour: 'half' })) begin().catch(plain);
else plain();
