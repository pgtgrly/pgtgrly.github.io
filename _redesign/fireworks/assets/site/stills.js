/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A still is a photograph: a part of the programme begun afresh and stopped at its best moment.
import { state } from './state.js';
import { still, BEST, show } from './page.js';
import { tick } from './moment.js';

export const run = (n) => {
  for (let i = 0; i < n; i++) tick(0.05, i < n - 1);
};
// a still is a photograph: begin the cue afresh and stop at its best moment. After you do something, let that burn for a moment instead
export const still0 = (v, secs) => {
  show.clear();
  state.hot = null;
  state.ink = [];
  state.shown = v;
  state.cur = -1;
  state.clock = 20 + v * 9;
  run(Math.round((secs ?? BEST[Math.round(v)] ?? 3) / 0.05));
};

export const soon = (secs = 1.9) => {
    if (still) {
      cancelAnimationFrame(state.queued);
      state.queued = requestAnimationFrame(() => run(Math.round(secs / 0.05)));
    }
  },
  hush = () => {
    if (still) {
      show.live = show.live.filter((s) => ['name', 'sign', 'raft', 'hung'].includes(s.tag));
      show.todo = [];
    }
  };
