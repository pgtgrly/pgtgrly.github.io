/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Late summer, after sunset. One firefly is brighter than the others, and Fetch wants to know what it tastes like.
import { leap } from '../crew/moves.js';
import { until, wait } from '../crew/walker.js';

// where there is room: beside the word, or on a phone under it, whichever way it is held
const places = ({ plan, w }) => {
  const { title2: t, note2: o } = plan.spots,
    x = Math.max(t.x + t.w / 2, o.x + o.w / 2) + 1.3;
  return w.tall || w.H < 592
    ? [
        w.clear(-w.span * 0.2, o.foot + (w.tall ? 2.7 : 1.8), 0.5),
        w.clear(w.span * 0.14, o.foot + (w.tall ? 3 : 1.9), 0.5),
      ]
    : [
        w.clear(Math.min(x, w.span * 0.3), t.z + 1.2, 0.6),
        w.clear(Math.min(x + 2.3, w.span * 0.38), t.z + 0.9, 0.6),
      ];
};

export const talks = {
  *botch() {
    const { botch, tool, w } = this,
      { fireflies: fly } = w,
      [home] = places(this);
    if (!botch.within(0.4)) botch.place(w.span * 0.41 + 1, home[1], -1.5);
    tool.up();
    yield* botch.go(...home, { pace: 2.6 });
    tool.plant();
    for (;;) {
      const dt = yield;
      if (this.greeted > 0) continue;
      botch.turn(botch.towards(fly.x, fly.z) * 0.4, dt, 3);
      botch.look(fly).feel(fly.caught ? 'happy' : null);
    }
  },
  *fetch() {
    const { fetch, w } = this,
      { fireflies: fly } = w,
      [, seat] = places(this);
    fly.caught = false;
    fly.home = [seat[0], seat[1] - 0.2];
    if (!fetch.within(0.4)) fetch.place(w.span * 0.41 + 2, seat[1], -1.5);
    yield* fetch.go(...seat, { pace: 4, pose: 'trot' });
    for (let i = 0; ; i++) {
      fetch.pose('sit').look(fly);
      yield* until(() => this.called, i ? 9 : 2.6);
      this.called = false;
      fetch.pose('bow').look(fly);
      yield* wait(0.7);
      fetch.face = fetch.towards(fly.x, fly.z);
      yield* leap(fetch, ...w.clear(fly.x, fly.z, 0.5), 0.02, 1);
      fetch.up = null;
      // got it: his face lights up from inside, and he can't keep it to himself for long
      fly.caught = true;
      w.sound.play('chime', { pan: fetch.x / w.span });
      fetch.pose('stand').feel('happy').look(null);
      for (let t = 0; t < 3.4;) {
        const dt = yield;
        t += dt;
        fetch.turn(0.15, dt, 5);
        const k = fetch.size;
        fly.x = fetch.x + Math.sin(fetch.face) * 0.75 * k;
        fly.z = fetch.z + Math.cos(fetch.face) * 0.75 * k;
        fly.y = 1.25 * k;
      }
      fetch.feel('shut');
      yield* wait(0.25);
      fly.caught = false;
      fly.home = [seat[0] - fly.home[0] + seat[0], seat[1] - 0.2];
      fetch.feel(null);
      yield* fetch.go(...seat, { pace: 2.6, pose: 'trot' });
    }
  },
};
