/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An inner page: a band of the same piano across the top, with the page's name cut in the paper.
import { canvas } from './page.js';
import { begin } from './start.js';
import { World } from './world.js';

class Strip extends World {
  open() {
    if (!this.fit()) return false;
    this.pos = this.last = this.p.base;
    this.bar.read(this.pos, this.pos);
    return true;
  }
  fit() {
    return canvas.clientWidth > 0 && super.fit(() => this.roll.fill());
  }
}
begin(Strip);
