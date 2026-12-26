/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The strip of garden over the blog. The two only stand there, between the stones.
import { until, wait } from '../crew/walker.js';

const spot = (w) => (w.phone ? [-0.72, 0.42] : [-1.2, 0.4]);

export const strip = {
  *botch() {
    const { botch, tool, w } = this,
      [x, z] = spot(w);
    botch.place(x, z, 0.12);
    tool.plant();
    for (;;) {
      yield* wait(5);
      botch.look(this.fetch);
      yield* wait(1.6);
      botch.look(null);
    }
  },
  *fetch() {
    const { fetch, w } = this,
      [x, z] = spot(w);
    fetch.place(x + (w.phone ? 0.95 : 1.35), z + 0.12, -0.25);
    for (;;) {
      fetch.pose('sit').look(null);
      yield* until(() => this.called, 60);
      this.called = false;
      fetch.feel('happy');
      yield* wait(2);
      fetch.feel(null);
    }
  },
};
