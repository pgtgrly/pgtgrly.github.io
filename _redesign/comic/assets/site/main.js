/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The start: paper for the page, then the comic if this browser can draw it. Without it the same words stand on a page printed flat.
import { loaded } from './faces.js';
import { paper } from './paper.js';
import { apps } from './apps.js';

const root = document.documentElement;
const asked = new URLSearchParams(location.search);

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
// If the reader can't run the ink press, each window is still a print.
function proofs() {
  const svg = (name) => document.createElementNS('http://www.w3.org/2000/svg', name);
  const paths = [...document.querySelectorAll('.windows .win')].map((window) => {
    const frame = svg('svg'),
      path = svg('path');
    frame.setAttribute('viewBox', '-5 -5 110 110');
    frame.append(path);
    window.append(frame);
    return path;
  });
  const print = ({ app }) => {
    if (!app || app.spell?.length) return;
    for (const p of paths) p.setAttribute('d', app.mark || 'M50 10A40 40 0 1 0 50 90A40 40 0 1 0 50 10Z');
  };
  print(apps);
  apps.on(print);
}
const flat = () => {
  if (!root.classList.contains('flat') && apps.app) proofs();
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
  try {
    const [{ comic }] = await Promise.all([import('./comic.js'), loaded]);
    await comic(document.querySelector('.comic'), asked, flat);
  } catch (e) {
    console.info('printed flat:', e.message);
    flat();
  }
  return ready();
}
start();
