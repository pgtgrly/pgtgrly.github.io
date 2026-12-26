/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// For the tests: one place, painted and driven for a moment, then held.
import { AT, KINDS, WARM } from './page.js';
import { gap } from './driving.js';

export function photograph({ w, drive, run, look }) {
  window.world = Object.assign(w, { run, drive });
  window.photograph = (u, n = 20) => {
    drive.start(Math.min(KINDS.length - 1, Math.floor(u)));
    w.S -= n * 0.05 * w.v;
    w.lead = w.S + gap(w);
    run(n);
    return [look.tris, look.calls];
  };
  window.photograph(AT, WARM);
}
