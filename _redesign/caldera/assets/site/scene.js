/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// All night a mountain empties itself. Its name stands in black basalt with fire between the stones. Then there is one second of
// silence, the mountain sinks into its own hole, the sea comes over the rim, and in the morning there is a round blue bay.
import { card } from './stage/card.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { random } from './paintbox.js';
import { nameRows } from './words.js';
import { loaded } from './faces.js';

const canvas = document.querySelector('.world');
if (await surface(canvas, { colour: null, depth: true })) await start();
else document.documentElement.classList.remove('js');

async function start() {
  const { world } = await import('./world.js');
  await loaded;
  await world({ canvas, card, level, dice: random(77), rows: nameRows.filter(Boolean) });
}
