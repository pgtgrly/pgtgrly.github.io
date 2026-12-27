/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way in. A browser that cannot paint keeps the page of words, with one picture of the film, and never loads the rest.
const root = document.documentElement;
const plain = () => {
  root.classList.remove('js', 'lit');
  root.classList.add('flat');
};

const able = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
};
/** A tab opened in the background can start with no size. */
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

if (able()) {
  await sized();
  await import('./scene.js').catch((e) => {
    console.info('The film could not start, so the page shows its words alone.', e);
    plain();
  });
} else plain();
