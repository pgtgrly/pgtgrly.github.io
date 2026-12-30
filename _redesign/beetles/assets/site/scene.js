/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Green hills at dawn that are the back of a jewel beetle. See world.js for what happens.
import { card } from './stage/card.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { loaded } from './faces.js';
import { drive } from './drive.js';
import { world } from './world.js';

const canvas = document.querySelector('canvas.world');
const held = new URLSearchParams(location.search).has('u');
if (
  await surface(canvas, {
    depth: true,
    colour: false,
    antialias: level.now === 'full',
    preserveDrawingBuffer: held,
  })
)
  start().catch((error) => {
    document.documentElement.classList.remove('js', 'lit', 'developing');
    console.error(error);
  });
// without a scene there is an ordinary page, and nothing to wait for
else document.documentElement.classList.remove('js');

async function start() {
  const gl = canvas.getContext('webgl2');
  await loaded;
  await drive(gl, canvas, world(card(gl), held));
}
