/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The start: paper for the page, then the comic if this browser can draw it. Without it the same words stand on a page printed flat.
import { surface } from './surface.js';
import { loaded } from './faces.js';
import { paper } from './paper.js';
import { apps } from './apps.js';
import { outline } from './marks.js';

const root = document.documentElement;
const asked = new URLSearchParams(location.search);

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
    if (!app || app.spell?.length || root.classList.contains('inked')) return;
    const d = outline(app);
    for (const p of paths) p.setAttribute('d', d);
  };
  print(apps);
  apps.on(print);
  return print;
}
const proof = apps.app ? proofs() : null;
const flat = () => {
  root.classList.add('flat');
  root.classList.remove('inked');
  proof?.(apps);
};
const ready = () => {
  if (asked.has('u') && !document.title.endsWith(' ready')) document.title += ' ready';
  root.classList.add('set');
};
async function start() {
  paper();
  if (
    asked.has('nogl') ||
    !(await surface(document.querySelector('.press'), {
      alpha: true,
      premultipliedAlpha: true,
      depth: true,
      colour: 'half',
    }))
  ) {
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
