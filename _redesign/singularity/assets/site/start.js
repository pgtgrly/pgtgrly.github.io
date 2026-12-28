/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { surface } from './surface.js';
import { apps } from './apps.js';
import { speller } from './words.js';
import { draw } from './marks.js';

// The little reflection beside the studio stays the same size when
// the view through the hole changes, so the arrow stays under a thumb.
const sign = document.querySelector('.studio .gleam');
if (sign) {
  const ink = sign.getContext('2d');
  const reflection = ({ app }) => {
    const show = !!ink && !!app && app !== speller;
    sign.parentElement.classList.toggle('reflecting', show);
    if (!show) return;
    ink.clearRect(0, 0, 144, 144);
    const light = ink.createLinearGradient(0, 8, 52, 139);
    light.addColorStop(0, '#ffefd0');
    light.addColorStop(0.48, '#fffdf5');
    light.addColorStop(1, { attract: '#ff8c55', orbit: '#bb94fa', pour: '#70f4ff' }[app.motion] ?? '#ffc375');
    ink.fillStyle = light;
    draw(ink, app, 72, 72, 149);
  };
  apps.onFrame(reflection);
  reflection(apps);
}

const preserveDrawingBuffer = new URLSearchParams(location.search).has('u');
if (await surface(document.querySelector('.space'), { depth: true, colour: 'half', preserveDrawingBuffer })) {
  import('./fall.js');
} else {
  document.documentElement.classList.remove('js', 'lit');
}
