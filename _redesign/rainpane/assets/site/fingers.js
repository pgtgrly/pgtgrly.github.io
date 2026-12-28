/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { now, still, HELLO } from './page.js';

export function fingers(w, acts, idle) {
  addEventListener(
    'click',
    (e) => {
      if (e.target.closest?.('a,button')) return;
      const x = e.clientX / now.H,
        y = e.clientY / now.H;
      idle.touched();
      const act = acts[w.written.stop];
      if (!act?.press?.(x, y)) {
        const dy = acts[HELLO].slid(x, y) ?? 0;
        w.breath.puff(x, y + dy, 0.17, { stay: 1.4, strength: 1.2 });
        act?.breathe?.(x, y + dy);
        w.say('breath', { gain: 0.6 });
      }
      if (still) requestAnimationFrame(() => w.run(1));
    },
    { signal: w.signal },
  );
}
