/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// For pictures and tests: /?u=2.5 pins the page at a place, and window.photograph(u, steps) takes it to another.
import { canvas, query, root, still } from './page.js';

const STEP = 0.05, // seconds
  SHARP = 7; // only the last few steps are drawn

export function pose(scene) {
  const { stops, discs, look } = scene;
  const run = (n) => {
    for (let i = 0; i < n; i++) {
      scene.fresh = true;
      scene.tick(STEP, n - i <= SHARP);
    }
  };
  const settle = (n) => {
    for (const d of discs) {
      if (still) d.grow = 0.999;
      else d.grow = 1;
      d.grown = -1;
    }
    run(n);
  };
  window.world = { run, scene, discs, look };
  window.photograph = (u, n = 20) => {
    stops.pinned = scene.u = u;
    if (!query.has('bare')) stops.go(Math.min(stops.last, Math.round(u)), true);
    settle(n);
    return [look.tris, look.calls];
  };
  root.classList.add('lit');
  canvas.style.transition = 'none';
  settle(+(query.get('warm') || 20));
  document.title += ' ready';
}
