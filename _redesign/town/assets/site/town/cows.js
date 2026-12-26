/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cows with nowhere to be.
import { V, mix } from './make.js';
import { beast } from '../kit/life.js';
import { col } from './life.js';

export function cattle(town, life) {
  const { L, cows, herd, up, mob, VA } = life;
  /* ---- cows ---- */
  const DUSK = col('#3a2a20'),
    moo = (dt, t) => {
      for (let i = cows.length - 1; i >= 0; i--) {
        const c = cows[i];
        c.t += dt;
        if (c.to) {
          const dx = c.to.x - c.p.x,
            dz = c.to.z - c.p.z,
            l = Math.hypot(dx, dz);
          if (l < 0.15) {
            c.to = null;
            c.go = 0;
            if (c.leave) {
              cows.splice(i, 1);
              continue;
            }
          } else {
            c.d.lerp(VA.set(dx / l, 0, dz / l), Math.min(1, dt * 2.5));
            c.d.normalize();
            const v = (c.fast || 1.3) * c.size;
            c.p.addScaledVector(c.d, Math.min(l, v * dt));
            c.go = Math.min(1, c.go + dt * 3);
            c.ph += (v / c.size / 1.35) * dt;
          }
        } else c.go = Math.max(0, c.go - dt * 3);
        c.size += ((c.big || 1) - c.size) * Math.min(1, dt * 1.6);
        if (!town.sees(c.p.x, c.p.z, 5 * c.size)) continue;
        const k = Math.sin(t * 0.5 + c.ph);
        c.nod = mix(c.nod, c.go > 0.3 ? 0.1 : k > 0.3 ? 0.85 : 0, 0.04);
        VA.copy(c.p);
        VA.y += up(c.p.x, c.p.z, i + 3) + town.party * Math.abs(Math.sin(t * 5.2 + i)) * 0.5;
        beast(mob, 'cow', VA, c.d.x, c.d.z, {
          size: c.size,
          ph: c.ph,
          go: c.go,
          coat: c.coat,
          dark: DUSK,
          face: c.coat,
          nod: c.nod,
          look: Math.sin(t * 0.6 + i * 2) * 0.5,
          wag: 0.5 + 0.5 * Math.sin(t * 1.7 + i),
        });
      }
    };
  town.dropCow = (x, z) => {
    const mine = cows.filter((c) => c.mine);
    if (mine.length > 3) {
      const o = mine[0];
      o.mine = false;
      o.leave = true;
      o.to = V(o.p.x + 3, 0.02, o.p.z > (L.A1 + L.B0) / 2 ? o.p.z + 7 : o.p.z - 7);
    }
    const c = herd(x, z, true);
    c.mine = true;
    const side = Math.sign(z - (L.A1 + L.B0) / 2) || 1;
    c.p.set(x - 3.4, 0.02, z + 3.2 * side);
    c.to = V(x, 0.02, z);
    return c;
  };
  Object.assign(life, { moo });
}
