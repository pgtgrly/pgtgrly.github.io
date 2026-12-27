/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Each room keeps a different handful in its hopper. A tap releases one measured shower.
import { M } from './look/stuff.js';
const rooms = [
  [M.sand, 'sand', 0.44],
  [M.water, 'water', 0.48],
  [M.seed, 'seeds', 0.046],
  [M.powder, 'powder', 0.46],
  [M.sand, 'sand', 0.5],
];
export class Hand {
  hue = 0;
  constructor(world) {
    addEventListener('click', (e) => {
      if (e.target.closest('a,button,.apps,.exits') || getSelection()?.toString()) return;
      const { page, grains, hills, crew } = world;
      const x = e.clientX / page.C,
        y = e.clientY / page.C + world.top;
      const room = world.room(y);
      const [stuff, tool, amount] = rooms[room] || rooms[0];
      this.hue = (this.hue + 19) % 256;
      crew.pointer = { x, y };
      crew.greet(x, y);
      grains.act('pour', x, y, 12 * page.S, stuff, amount, stuff === M.seed ? 30 : this.hue);
      world.say('pour-' + tool, x, { gap: 0.08 });
      hills.keep(tool, this.hue, 0.24);
      crew.pour(tool, this.hue, x, y, room);
      world.wake();
    });
  }
}
