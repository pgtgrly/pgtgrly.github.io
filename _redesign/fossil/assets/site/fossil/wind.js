/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A gust now and then.
import { still, any, soft, dust, grain } from './stage.js';
import { dig } from './state.js';
import { layerAt } from './plan.js';

export function wind(dt) {
  if (still) return;
  dig.gust -= dt;
  if (dig.gust < 0) {
    dig.gust = 7 + any() * 9;
    dig.sweepT = 0;
  }
  if (dig.sweepT >= 0) {
    dig.sweepT += dt;
    const f = dig.sweepT / 2.2;
    if (f > 1) dig.sweepT = -1;
    else
      for (let i = 0; i < (soft ? 1 : 3); i++) {
        const x = f * (dig.W + 300) - 150 + (any() - 0.5) * 200,
          py = dig.y + any() * dig.H,
          k = layerAt(py),
          big = any() < 0.12;
        dust.add(
          x,
          -py,
          3 + any() * 12,
          260 + any() * 240,
          (any() - 0.5) * 50,
          any() * 30,
          big ? 26 : 0.6 + any() * 0.7,
          1 + any() * 0.6,
          grain[k],
          big ? 1 : 0,
        );
      }
  }
}
