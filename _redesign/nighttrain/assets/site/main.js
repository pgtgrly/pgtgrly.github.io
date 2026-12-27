/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Is there a way to draw here? Then board the train. If not, the page stands on its own words.
const html = document.documentElement;
const gl = document.createElement('canvas').getContext('webgl2');
if (gl) {
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  import('./train.js').catch((e) => {
    html.classList.remove('js');
    html.classList.add('flat');
    console.error(e);
  });
} else {
  html.classList.remove('js');
  html.classList.add('flat');
  document.title += ' ready';
}
