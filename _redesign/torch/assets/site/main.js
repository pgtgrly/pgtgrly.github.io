/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Is there a way to draw here? Then go down. If not, the page stands on its own words.
const html = document.documentElement;
const gl = document.createElement('canvas').getContext('webgl2');
if (gl) {
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  import('./tomb.js').catch(() => html.classList.remove('js'));
} else {
  html.classList.remove('js');
  document.title += ' ready';
}
