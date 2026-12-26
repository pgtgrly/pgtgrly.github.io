/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lightning over the end of the street, while the page is near the stop with the talks: one crooked line that glows up once and fades, and long pauses between.
import { mix, smooth } from './kit/shape.js';
import { now, tall, calm, band, TALKS } from './page.js';

export class Storm {
  constructor(town, dice, say) {
    this.town = town;
    this.dice = dice;
    this.say = say;
    this.t = -1; // seconds since the last one, or -1
    this.next = 3;
  }
  step(dt) {
    const near = smooth(0.75, 0.3, Math.abs(now.u - TALKS)),
      { town, dice } = this;
    now.flash *= Math.exp(-dt * 5);
    if (calm()) {
      if (near > 0.5 && !band) {
        if (!town.bolt) town.strike(tall() ? 0.05 : -0.13);
        town.bolt.g = 0.8;
        now.flash = Math.max(now.flash, 0.13);
      } else town.bolt = null;
    } else if (this.t >= 0) {
      this.t += dt;
      const g = smooth(0, 0.08, this.t) * Math.exp(-Math.max(0, this.t - 0.08) * 4);
      town.bolt.g = g;
      now.flash = Math.max(now.flash, g * 0.3);
      if (this.t > 1.6) {
        this.t = -1;
        town.bolt = null;
      }
    } else if (near > 0.4 && (this.next -= dt) < 0) {
      this.next = 9 + dice() * 7;
      this.t = 0;
      town.strike(mix(-0.06, 0.1, dice()));
      this.say('thunder', { wait: 0.7 + dice() * 1.6 });
    }
  }
}
