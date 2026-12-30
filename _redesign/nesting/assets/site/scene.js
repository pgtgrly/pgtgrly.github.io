/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Dolls in dolls. Each stop is the inside of the doll before it, and the smallest one holds the biggest.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { loaded } from './faces.js';
import { drive } from './drive.js';
import { world } from './world.js';

const root = document.documentElement;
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
    root.classList.remove('lit', 'developing', 'js');
    console.error(error);
  });
else root.classList.remove('js'); // no scene will come, and nobody has to wait for one

async function start() {
  const gl = canvas.getContext('webgl2');
  await loaded;
  await drive(gl, canvas, world(card(gl), ahead(), held));
}
