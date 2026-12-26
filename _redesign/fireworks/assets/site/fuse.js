/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fuse along the top burns as far as you have come, and sheds real sparks.
import { state } from './state.js';
import { band, sky, show, N, fuse, spark } from './page.js';
import { ahead } from './glass.js';

/* the fuse along the top burns as far as you have come, and sheds real sparks */

export function burn(dt) {
  if (!fuse || band) return;
  const k = N > 1 ? state.shown / (N - 1) : 0;
  fuse.style.setProperty('--u', k.toFixed(4));
  if (!spark) return;
  const r = spark.getBoundingClientRect(),
    x = r.left + r.width / 2,
    y = r.top + r.height / 2,
    p = ahead(x, y, 40);
  if (!state.hot || state.hot.end < show.now + 1.5 || !show.live.includes(state.hot)) {
    state.hot = show.gerb(...p, {
      spread: 1.5,
      speed: 2.6,
      life: 0.8,
      n: 150 / show.drip,
      secs: 1e4,
      gain: 0.55,
      T: 2900,
    });
    state.hot.end = show.now + 60;
    state.hot.tag = 'fuse';
    state.hot.u[18] = 3;
  }
  const U = sky.axes;
  state.hot.u.set(p);
  state.hot.u.set([U[0] * 0.25 + U[3] * 0.3, U[1] * 0.25 + U[4] * 0.3, U[2] * 0.25 + U[5] * 0.3], 24);
}
