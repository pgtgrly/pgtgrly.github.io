/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { surface } from './surface.js';
import { apps } from './apps.js';
import { speller } from './words.js';
import { draw } from './marks.js';

// The reflection stays the same size between choices, so the arrow
// stays under a thumb. On the printed page it moves down to the app.
const sign = document.querySelector('.studio .gleam');
const ink = sign?.getContext('2d');
function reflection({ app }) {
  const print = sign.parentElement.classList.contains('apps');
  const show = !!app && (print || app !== speller);
  sign.parentElement.classList.toggle('reflecting', show);
  if (!show) return;
  ink.clearRect(0, 0, 144, 144);
  const light = ink.createLinearGradient(0, 8, 52, 139);
  light.addColorStop(0, '#ffefd0');
  light.addColorStop(0.48, '#fffdf5');
  light.addColorStop(1, { attract: '#ff8c55', orbit: '#bb94fa', pour: '#70f4ff' }[app.motion] ?? '#ffc375');
  if (print) {
    ink.strokeStyle = light;
    for (const r of [60, 65]) {
      ink.lineWidth = r === 60 ? 3 : 1;
      ink.beginPath();
      ink.arc(72, 72, r, -1.7, 4.13);
      ink.stroke();
    }
    ink.fillStyle = '#ff9754';
    ink.beginPath();
    ink.arc(52, 13, 5, 0, Math.PI * 2);
    ink.fill();
  }
  ink.fillStyle = light;
  draw(ink, app, 72, 72, print ? 108 : 149);
}
if (ink) {
  apps.onFrame(reflection);
  reflection(apps);
}

const preserveDrawingBuffer = new URLSearchParams(location.search).has('u');
if (await surface(document.querySelector('.space'), { depth: true, colour: 'half', preserveDrawingBuffer })) {
  import('./fall.js');
} else {
  document.documentElement.classList.remove('js', 'lit');
  const shelf = sign?.closest('.studio')?.querySelector('.apps');
  if (shelf && ink) {
    sign.parentElement.classList.remove('reflecting');
    shelf.prepend(sign);
    reflection(apps);
  }
}
