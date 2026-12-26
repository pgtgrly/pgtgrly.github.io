/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The start: paper for the page, then the comic if this browser can draw it. Without it the same words stand on a page printed flat.
import { loaded } from './faces.js';
import { paper } from './paper.js';

const root = document.documentElement;
const asked = new URLSearchParams(location.search);
const PATIENCE = 3500; // ms before the plain lettering is shown while the rest is still loading

const able = () => {
  if (asked.has('nogl')) return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
};
const flat = () => {
  root.classList.add('flat');
  root.classList.remove('inked');
};
const ready = () => {
  if (asked.has('u') && !document.title.endsWith(' ready')) document.title += ' ready';
  root.classList.add('set');
};
async function start() {
  paper();
  if (!able()) {
    flat();
    await loaded;
    return ready();
  }
  const late = setTimeout(() => root.classList.add('late'), PATIENCE);
  try {
    const [{ comic }] = await Promise.all([import('./comic.js'), loaded]);
    clearTimeout(late);
    root.classList.remove('late');
    await comic(document.querySelector('.comic'), asked, flat);
  } catch (e) {
    console.info('printed flat:', e.message);
    flat();
  }
  return ready();
}
start();
