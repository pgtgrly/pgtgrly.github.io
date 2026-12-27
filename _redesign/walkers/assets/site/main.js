/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// the hall needs WebGL2; without it the words stay on plain paper
const able = () => {
  try {
    const g = document.createElement('canvas').getContext('webgl2');
    g?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!g;
  } catch {
    return false;
  }
};
const plain = () => {
  const root = document.documentElement;
  root.classList.remove('deep', 'lit');
  root.classList.add('flat');
};
if (able())
  import('./scene.js').catch((e) => {
    console.info('The hall could not start. The notices stay on plain paper.', e);
    plain();
  });
else plain();
