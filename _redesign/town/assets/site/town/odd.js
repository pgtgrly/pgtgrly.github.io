/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Strange consequences: what each bang of the studio's sign does to the whole town, one after another.
// Also the things that keep their own time: the studio's clock, and a block of flats that is still going up.
import { V, clamp } from './make.js';
import { F } from './plan.js';

export function odd(town) {
  const { L, lifts, homes, still } = town;
  const any = Math.random;
  const later = [];
  let turn = 0;
  let wave = null;
  const ODD = [
    (p) => {
      wave = { x: p.x, z: p.z, r: 0, kind: 'lids' };
    }, // every roof jumps
    () => {
      town.floating = 7.5;
    }, // gravity takes a break
    (p) => {
      const c = town.cows.find((c) => c.road) || town.cows[0];
      c.big = 7;
      c.fast = 1.1;
      c.to = V(L.hw * 0.55, 0.02, (L.A1 + L.B0) / 2);
      c.p.set(-L.hw * 0.4, 0.02, (L.A1 + L.B0) / 2);
      town.after(17, () => {
        c.big = 1;
        c.fast = 0;
      });
      town.heard('moo', { size: 7 });
    },
    () => {
      town.dancing = 9;
    },
  ];
  town.after = (s, f) => later.push([s, f]);
  town.odd = (p) => ODD[turn++ % ODD.length](p);
  let beat = 0;
  const mood = (dt) => {
    for (let i = later.length - 1; i >= 0; i--) {
      later[i][0] -= dt;
      if (later[i][0] < 0) later.splice(i, 1)[0][1]();
    }
    if (town.floating > 0) town.floating -= dt;
    const fl = town.floating > 0 ? 1 : 0;
    town.float += (fl - town.float) * Math.min(1, dt * (fl ? 0.7 : 3.2));
    if (town.float < 0.003 && !fl) {
      if (town.float > 0 && town.fell === false) {
        town.fell = true;
        town.shake = 0.8;
        town.heard('clank');
        for (const c of town.fleet) {
          c.hop = 0.01;
          c.hv = 3;
        }
      }
      town.float = 0;
    }
    if (fl) town.fell = false;
    if (town.dancing > 0) town.dancing -= dt;
    const d = town.dancing > 0 ? 1 : 0;
    town.party = clamp(town.party + (d ? dt : -dt));
    if (town.party > 0 || beat) {
      beat = town.party > 0 ? 1 : 0;
      for (const q of homes)
        if (q.id && !town.lidsOpen.has(q.id))
          lifts[q.id * 4] =
            town.party * Math.pow(Math.abs(Math.sin(town.t * 5.2 + (q.id % 2) * 1.57)), 2) * 1.5;
      town.moved = true;
      if (d && any() < dt * 3) town.heard('beat');
    }
    if (wave) {
      wave.r += dt * 34;
      for (const q of homes)
        if (q.id && !town.lidsOpen.has(q.id)) {
          const s = (wave.r - Math.hypot(q.x - wave.x, q.z - wave.z)) / 34,
            y =
              s > 0
                ? Math.max(
                    0,
                    13 * s - 9 * s * s,
                    s > 1.44 ? Math.abs(Math.sin((s - 1.44) * 7)) * 0.7 * Math.exp(-(s - 1.44) * 3) : 0,
                  )
                : 0;
          if (y > 0.3 && !q.room && Math.hypot(q.x - town.eye.x, q.z - town.eye.z) < 60 && q.letter)
            town.furnish?.(q);
          lifts[q.id * 4] = y;
        }
      town.moved = true;
      if (wave.r > 200) wave = null;
    }
  };
  if (!still) town.every(mood);
  // the studio's clock keeps its own time
  {
    let a = 1,
      b = 4;
    town.every((dt, t) => {
      const k = Math.sin(t * 0.7) + Math.sin(t * 1.9) * 0.6,
        sp = town.lit ? 26 : 1.4 * k + (Math.sin(t * 0.23) > 0.8 ? 9 : 0);
      a -= sp * dt;
      b += sp * dt * 0.37;
      town.hands[1].rotation.z = a;
      town.hands[0].rotation.z = b;
    });
  }
  // the block of flats goes up a floor for each district you visit
  town.every((dt) => {
    town.floors.forEach((m, i) => {
      const on = i < 1.5 + town.u * 1.05 ? 1 : 0,
        k = (m.userData.k = town.still ? on : clamp((m.userData.k || 0) + (on ? dt : -dt) * 0.9));
      m.visible = k > 0.01;
      m.scale.y = Math.max(0.01, k * (2 - k));
      m.position.y = (1 - m.scale.y) * i * F;
    });
  });
}
