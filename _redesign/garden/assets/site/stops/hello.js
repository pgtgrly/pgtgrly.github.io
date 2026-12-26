/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The evening, from the boards. The two sit on the edge with their backs to you, and the whole year goes by once over the wall.
import { wait } from '../crew/walker.js';
import { HIGH } from '../things/seat.js';

const BACK = Math.PI, // facing the garden
  place = (w) => w.view.wide(0) * (w.tall ? -0.14 : 0.235); // where Botch sits, side to side

export const hello = {
  *botch() {
    const { botch, tool, w } = this,
      { edge } = w.view;
    tool.gone = true;
    botch.up = HIGH - 0.37 * botch.size;
    botch.place(place(w), edge + 0.3, BACK).pose('perch', true);
    if (!w.still && !this.watched) this.year?.pass(1.6);
    this.watched = true;
    for (;;) {
      const dt = yield,
        back = this.greeted > 0;
      botch.turn(BACK - (back ? 1.5 : 0.12), dt, 5);
      if (!back) botch.pose('perch');
      botch.glance = [back ? -0.9 : 0.12, 0];
    }
  },
  *fetch() {
    const { fetch, w } = this,
      { edge } = w.view;
    fetch.up = HIGH;
    fetch.place(place(w) + 1.32 * fetch.size, edge + 0.72, BACK).pose('perch', true);
    for (;;) {
      yield* wait(0.05);
      if (!this.called) continue;
      this.called = false;
      // he looks round, and back again
      for (let t = 0; t < 2.4;) {
        const dt = yield;
        t += dt;
        fetch.turn(BACK + (t < 1.7 ? 1.5 : 0), dt, 6);
        fetch.glance = [t < 1.7 ? 0.9 : 0, 0];
      }
    }
  },
};
