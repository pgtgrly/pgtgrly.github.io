/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap on a roof, the studio sign, or life in the street.
import { V } from './make.js';

export function touch(town) {
  const any = Math.random;
  const A = V();
  const B = V();

  /* ---- what a tap means ---- */
  const near = (r, p, d) => {
      A.copy(p).sub(r.origin);
      const t = A.dot(r.direction);
      return B.copy(r.origin).addScaledVector(r.direction, t).distanceTo(p) < d ? t : 0;
    },
    P = V();
  town.onTap((r) => {
    const hits = (p, d) => near(r, p, d);
    if (Math.abs(town.u - town.stops.indexOf('studio')) < 1) {
      if (town.signHit(hits)) {
        town.bomb();
        return true;
      }
      if (town.crew.poke(hits)) return true;
      const { tiles, hook, fizz } = town.word;
      for (const o of tiles)
        if (o.visible && hits(P.copy(o.position), 1.4 * town.stage.size)) {
          town.word.nudge(o);
          return true;
        }
      const board = town.word.sign();
      if (board && hits(P.copy(board).setY(board.y + 3), 2.6)) {
        town.word.spin();
        return true;
      }
      for (const o of [fizz, hook])
        if (o?.visible && hits(P.copy(o.position).setY(o.position.y + 0.9), 1.6)) {
          town.word.send();
          town.word.cheer(1.6);
          return true;
        }
    }
    for (const c of town.cows)
      if (near(r, P.copy(c.p).setY(c.p.y + 0.8 * c.size), 1.3 * c.size)) {
        town.heard('moo', { size: c.size });
        c.to = V(c.p.x + (any() - 0.5) * 5, 0.02, c.p.z + (any() < 0.5 ? -1 : 1) * 2.5);
        c.d.set(c.to.x - c.p.x, 0, c.to.z - c.p.z).normalize();
        return true;
      }
    if (town.train.visible && near(r, P.copy(town.train.position).setY(town.train.position.y + 1.8), 3)) {
      town.heard('horn');
      return true;
    }
    for (const c of town.fleet)
      if (c.x != null && near(r, P.set(c.x, 0.9 + c.hop, c.z), c.d.l * 0.42)) {
        c.hv = 5.5;
        c.hop = 0.01;
        town.heard('honk');
        return true;
      }
    const hit = town.house(r),
      g = town.ground(r, 0.2);
    if (hit) {
      town.lift(hit.b);
      town.heard('lid');
      return true;
    }
    if (!g) return;
    const pt = town.pitch2;
    if (Math.abs(g.x - pt.cx) < pt.rx && Math.abs(g.z - pt.cz) < pt.rz) {
      town.six();
      town.heard('crack');
      return true;
    }
    if (Math.hypot(g.x - town.temple[0], g.z - town.temple[1] + 4) < 8) {
      town.heard('bell');
      town.pigeons.scare(g.x, 6, g.z, 60);
      return true;
    }
    for (const [x, z, k, s] of town.trees)
      if (Math.hypot(g.x - x, g.z - z) < 3.4 || near(r, P.set(x, 5 * s, z), 2.6)) {
        const c = [
          [0.9, 0.16, 0.03],
          [0.42, 0.3, 0.78],
          [0.2, 0.34, 0.08],
          [0.25, 0.38, 0.1],
        ][k];
        for (let i = 0; i < 46; i++)
          town.drops.add(
            x + (any() - 0.5) * 4,
            4 + any() * 2.6 * s,
            z + (any() - 0.5) * 4,
            (any() - 0.5) * 2,
            any() * 1.5,
            (any() - 0.5) * 2,
            1.1 + any() * 0.5,
            0.13,
            ...c,
          );
        return true;
      }
    if (!town.paved.some(([a, b, c, d]) => g.x > a && g.x < c && g.z > b && g.z < d)) {
      town.dropCow(g.x, g.z);
      return true;
    }
  });
  document.querySelector('[data-do="bomb"]')?.addEventListener('click', () => {
    town.bomb();
    town.wake();
  });
}
