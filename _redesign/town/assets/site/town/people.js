/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// People with somewhere to be, and people who are staying: on footpaths, roofs, benches and in queues.
import { lampLit, U, V, at, can, paint, join, geo, clamp, mix, TAU, T } from './make.js';
import { Many, painted } from '../kit/geo.js';
import { Limbs, person } from '../kit/life.js';
import { Sparks } from '../kit/nature.js';
import { smooth } from '../kit/shape.js';
import { ROAD, F } from './plan.js';
import { fewerSides } from './spare.js';
import { col } from './life.js';

export function* people(town, life) {
  const { L, scene, letters, sp, small, r, lite, pick, SKIN, LEGS, BRIGHT, HAIR, loops, crossers, up, look } =
    life;
  /* ---- people ---- */
  const mob = (town.mob = fewerSides(
    new Limbs(town, small ? 4200 : 7600, { rough: 0.8, sheen: 0.2, a: 7, b: 2 }),
    [
      [7, 2],
      [5, 1],
      [3, 1],
    ],
  ));
  lampLit(mob.mesh.material, 'mob');
  scene.add(mob.mesh);
  town.look1 = look;
  town.pal = { SKIN, LEGS, BRIGHT, HAIR };
  const brolly = new Many(
    (() => {
      const n = 8,
        P = [],
        I = [],
        U_ = [];
      for (let j = 0; j <= 4; j++) {
        const f = j / 4,
          y = 0.34 * (1 - f * f);
        for (let i = 0; i <= n; i++) {
          const a = (i / n) * TAU,
            k = 1 - 0.07 * f;
          P.push(Math.cos(a) * f * 0.72 * k, y, Math.sin(a) * f * 0.72 * k);
          U_.push(i / n, f);
        }
      }
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < n; i++) {
          const a = j * (n + 1) + i,
            b = a + n + 1;
          I.push(a, a + 1, b, a + 1, b + 1, b);
        }
      const u = paint(geo(P, null, I, U_), '#ffffff', 0.5),
        s = paint(at(can(0.012, 0.012, 0.8, 5), 0, -0.05, 0), '#333', 0.5);
      return join([u, s]);
    })(),
    lampLit(painted({ side: T.DoubleSide, key: 'br' }), 'br'),
    small ? 90 : 160,
    { colours: true },
  );
  scene.add(brolly.mesh);
  const shade = (x, y, z, c, k = town.wet) => {
    if (k > 0.25) brolly.tint(brolly.put(x, y, z, 0, x * 3, 0.12, clamp((k - 0.25) * 3)), c);
  };
  const walkers = [];
  for (const lp of loops) {
    const n = Math.round((lp.len / 15) * lite);
    for (let i = 0; i < n; i++)
      walkers.push({
        ...look(),
        lp,
        s: r() * lp.len,
        o: -1.5 - r() * 1.1,
        way: r() < 0.5 ? 1 : -1,
        v: 0.9 + r() * 0.7,
        ph: r() * 9,
        halt: 0,
        k: r() * 99,
        umb: pick(BRIGHT),
      });
  }
  // families crossing, and the traffic has to wait
  const cross = (dt) => {
    for (const z of crossers) {
      z.t += dt;
      const T0 = 17,
        c = z.t % T0,
        go = c < 7.5;
      z.on = c > 0.6 && c < 6.6;
      if (!go || !town.sees(z.x, z.z, 6)) continue;
      for (let i = 0; i < z.n; i++) {
        const w = z.who[i],
          k = clamp((c - i * 0.25) / 6.4),
          a = mix(-ROAD / 2 - 1.2, ROAD / 2 + 1.2, k),
          way = Math.floor(z.t / T0) % 2 ? 1 : -1,
          b = (i - z.n / 2) * 0.55,
          x = z.along ? z.x + b : z.x + a * way,
          q = z.along ? z.z + a * way : z.z + b,
          on = k > 0 && k < 1;
        person(mob, V1.set(x, 0.03 + up(x, q, i), q), z.along ? 0 : way, z.along ? way : 0, {
          ...w,
          size: i === 2 ? 0.62 : w.size,
          ph: town.t * 1.15 + i * 0.3,
          go: on ? 1 : 0,
          look: Math.sin(town.t + i) * 0.8,
        });
        shade(x + 0.1, 1.95 + up(x, q, i), q, w.top);
      }
    }
  };
  const V1 = V(),
    V2 = V(),
    V3 = V();
  // people who are busy with something. y is the floor they stand on; roof ties them to a roof that may lift
  const busy = (town.busy = []);
  const put = (x, y, z, dx, dz, o = {}) => {
    const b = { ...look(), x, y, z, dx, dz, k: r() * 99, ...o };
    busy.push(b);
    return b;
  };
  {
    const [x, z] = town.coffee,
      c = put(x + 1.2, 0.17, z + 0.3, 0, 1, {
        top: col('#f4efe2'),
        dress: 'trousers',
        turban: null,
        act: 'coffee',
      });
    put(x - 1.2, 0.17, z + 0.2, 0, 1, { act: 'wait' });
    for (const [a, b] of town.stools) put(a, 0.02, b, r() - 0.5, -1, { act: 'sip', sit: 1 });
    for (let i = 0; i < 5; i++)
      put(x - 2.2 + i * 1.15, 0.17, z + 2.4 + (i % 2) * 0.5, (r() - 0.5) * 0.6, -1, { act: 'chat' });
    town.brewer = c;
  }
  for (const [x, z] of town.desks)
    for (const s of [-1, 1]) put(x + s * 1.05, 0.17, z, -s, 0.1, { act: 'type', sit: 1 });
  for (let i = 0; i < 7; i++)
    put(town.stopAt[0] - 2.4 + i * 0.85, 0.28, town.stopAt[1] - 0.7 + (i % 3) * 0.3, 0.2, 1, { act: 'wait' });
  for (const [x, z] of town.bookTables)
    for (const s of [-0.7, 0.6]) put(x + s, 0.17, z + 0.95, 0, -1, { act: r() < 0.5 ? 'read' : 'browse' });
  {
    const s = sp.cinema,
      cx = (s[0] + s[2]) / 2;
    for (let i = 0; i < 12; i++)
      put(cx + 3.2 + (i > 5 ? 0.9 : 0) + Math.sin(i) * 0.2, 0.17, s[3] + 1.9 + (i % 6) * 0.62, 0, -1, {
        act: 'wait',
      });
    for (let i = 0; i < 5; i++) put(cx - 9 + i * 1.6, 0.17, s[3] + 4.4 + r(), r() - 0.5, 1, { act: 'chat' });
  }
  {
    const [x, z] = town.temple;
    for (let i = 0; i < 6; i++)
      put(x - 4.5 + i * 1.7, 0.17, z + 1 + r() * 0.7, r() - 0.5, r() < 0.5 ? 1 : -1, {
        act: i % 2 ? 'chat' : 'pray',
        dress: i % 3 ? 'sari' : 'dhoti',
        legs: pick(BRIGHT),
      });
    const [a, b, y, mz] = town.platform;
    for (let i = 0; i < 18; i++)
      put(mix(a + 2, b - 2, r()), y, mz + (i % 2 ? 4.2 : -4.1) + r() * 0.5, 0, i % 2 ? -1 : 1, {
        act: 'wait',
      });
    const [px, pz] = town.tank2;
    put(px - 1, 0.4, pz + 7, 0, -1, { act: 'pray' });
  }
  {
    const R = 0.17 + 2 * F + 0.1,
      up = (n, u, v, o) => {
        const q = letters[n];
        put(q.ox + u * L.W, R, q.oz + v * L.H, 0, 1, { roof: q.id, ...o });
      },
      t = L.t / L.W / 2;
    up(3, 0.5, 0.52, { act: 'kite', dx: 0.5, dz: 1, size: 0.7 });
    up(1, 0.55, 0.1, { act: 'kite', dx: -1, dz: 0.5, size: 0.72 });
    up(8, 0.5, 0.1, { act: 'kite', dx: 1, dz: 0.4, size: 0.7 });
    up(0, t * 1.5, 0.7, { act: 'hang', dress: 'sari', legs: pick(BRIGHT), dz: -1 });
    up(7, 0.5, 0.68, { act: 'hang', dress: 'sari', legs: pick(BRIGHT) });
    up(9, 0.7, 0.5, { act: 'yoga' });
    up(4, 0.3, 0.7, { act: 'chat', dx: 1, dz: 0 });
    up(4, 0.37, 0.7, { act: 'chat', dx: -1, dz: 0 });
    up(6, 0.3, 0.93, { act: 'dance' });
    up(6, 0.42, 0.95, { act: 'dance' });
    up(6, 0.54, 0.93, { act: 'dance' });
  }
  for (const i of [0, 2, 4, 6, 8]) {
    const q = letters[i];
    put(q.x + 0.9, 0.17, q.oz + L.H + 1.9, -1, -0.3, {
      act: 'draw',
      dress: 'sari',
      legs: pick(BRIGHT),
      sit: 0.8,
    });
  }
  {
    const y = town.studioRoof,
      [a, b] = sp.studio;
    put(a + 3, y, b + 3.4, 0, -1, { act: 'weld' });
    put(a + 5.6, y, b + 3.4, 0.2, -1, { act: 'hammer' });
  }
  for (const [x, z] of town.carts) {
    put(x, 0.17, z - 1.1, 0, 1, { act: 'browse' });
    for (let i = 0; i < 4; i++)
      put(x - 1.4 + i * 0.9, 0.17, z + 1.7 + (i % 2) * 0.4, 0.2, -1, { act: i % 2 ? 'chat' : 'sip' });
  }
  const ink1 = col('#5a2d14'),
    steel = col('#dfe3e6'),
    page = col('#f4efe2'),
    ballC = col('#e8f04a');
  const act = (b, t) => {
    const lift = b.roof ? town.lifts[b.roof * 4] : 0,
      wob = town.party * Math.abs(Math.sin(t * 5.2 + b.k)) * 0.4,
      y = b.y + lift + up(b.x, b.z, b.k) * (b.roof ? 0.4 : 1) + wob,
      l = Math.hypot(b.dx, b.dz),
      fx = b.dx / l,
      fz = b.dz / l,
      W = (s, h, f, o) => o.set(b.x - fz * s + fx * f, y + h, b.z + fx * s + fz * f),
      k = Math.sin(t * 1.3 + b.k),
      o = {
        skin: b.skin,
        top: b.top,
        legs: b.legs,
        hair: b.hair,
        dress: b.dress,
        size: b.size,
        turban: b.turban,
        sit: b.sit || 0,
        look: Math.sin(t * 0.4 + b.k) * 0.7,
        arms: null,
        ph: 0,
        go: 0,
      };
    const P = V1.set(b.x, y, b.z),
      a = b.act;
    if (a === 'sleep') {
      const h = 0.5 + 0.02 * Math.sin(t * 1.4 + b.k);
      mob.add(W(0, h, 0.75, VA), W(0, h + 0.02, 0.82, VB), 0.1, 0.1, b.skin);
      mob.add(W(0, h + 0.05, 0.86, VA), W(0, h + 0.05, 0.9, VB), 0.105, 0.1, b.hair);
      mob.add(W(0, h, 0.45, VA), W(0, h, -0.1, VB), 0.2, 0.19, b.top);
      mob.add(W(-0.08, h - 0.04, -0.1, VA), W(-0.1, h - 0.1, -0.85, VB), 0.13, 0.08, b.top);
      mob.add(W(0.08, h - 0.04, -0.1, VA), W(0.1, h - 0.1, -0.85, VB), 0.13, 0.08, b.top);
      return;
    }
    if (town.party > 0.3 || a === 'dance') {
      const s = Math.sin(t * 5.2 + b.k);
      o.arms = [W(-0.45, 1.2 + 0.5 * s, 0.15, V2), W(0.45, 1.2 - 0.5 * s, 0.15, V3)];
      o.go = 0.35;
      o.ph = t * 1.2 + b.k;
      if (a !== 'dance') o.sit = 0;
    } else if (a === 'coffee') {
      const h = 0.5 + 0.5 * Math.sin(t * 1.5),
        hi = 1.25 + h * 0.55;
      o.arms = [W(-0.16, hi, 0.42, V2), W(0.12, 1.12, 0.44, V3)];
      const p = W(-0.1, hi - 0.02, 0.47, VA),
        q = W(0.08, 1.16, 0.47, VB);
      if (h > 0.25) mob.add(p, q, 0.012, 0.018, ink1, 0.7);
      W(-0.14, hi, 0.47, VC);
      VC2.copy(VC).y += 0.09;
      mob.add(VC, VC2, 0.045, 0.05, steel, 0.9);
      W(0.1, 1.1, 0.47, VC);
      VC2.copy(VC).y += 0.09;
      mob.add(VC, VC2, 0.05, 0.055, steel, 0.9);
    } else if (a === 'sip') {
      const h = smooth(0.2, 0.8, Math.sin(t * 0.5 + b.k) * 0.5 + 0.5),
        q = W(0.1, 1.02 - 0.1 + h * 0.22, 0.34 - h * 0.14, V3);
      o.arms = [W(-0.14, 0.72, 0.36, V2), q];
      VC.copy(q).y += 0.06;
      mob.add(q, VC, 0.04, 0.045, steel, 0.9);
    } else if (a === 'type') {
      o.arms = [
        W(-0.12, 0.92 + 0.012 * Math.sin(t * 17 + b.k), 0.44, V2),
        W(0.12, 0.92 + 0.012 * Math.sin(t * 19 + b.k), 0.44, V3),
      ];
      mob.add(W(-0.13, 0.97, 0.52, VC), W(0.13, 0.97, 0.52, VC2), 0.015, 0.015, steel, 0.8);
      mob.add(
        W(-0.13, 1.12, 0.62, VC),
        W(0.13, 1.12, 0.62, VC2),
        0.09,
        0.09,
        night1,
        U.uNight.value > 0.3 ? 1.6 : 0.5,
      );
    } else if (a === 'read') {
      o.arms = [W(-0.13, 1.12, 0.34, V2), W(0.13, 1.12, 0.34, V3)];
      o.tilt = 0.8;
      o.look = 0;
      mob.add(W(-0.1, 1.14, 0.4, VC), W(0.1, 1.14, 0.4, VC2), 0.075, 0.075, page);
    } else if (a === 'browse') {
      o.lean = 0.5;
      o.look = 0;
      o.arms = [W(-0.2, 0.98, 0.45, V2), W(0.2 + 0.1 * k, 0.98, 0.5, V3)];
    } else if (a === 'chat') {
      o.arms = [W(-0.3, 1 + 0.15 * k, 0.2, V2), W(0.32, 1.1 + 0.25 * Math.sin(t * 2.2 + b.k), 0.25, V3)];
    } else if (a === 'pray') {
      o.arms = [W(-0.03, 1.28, 0.26, V2), W(0.03, 1.28, 0.26, V3)];
      o.look = 0;
      o.lean = 0.15 + 0.1 * k;
    } else if (a === 'hang') {
      o.arms = [W(-0.25, 1.62, 0.25, V2), W(0.25, 1.62 + 0.05 * k, 0.25, V3)];
    } else if (a === 'draw') {
      o.lean = 1.1;
      o.arms = [
        W(-0.2, 0.5, 0.5, V2),
        W(0.15 + 0.15 * Math.sin(t * 2 + b.k), 0.1, 0.72 + 0.1 * Math.cos(t * 2.3), V3),
      ];
    } else if (a === 'yoga') {
      const h = smooth(-0.3, 0.3, Math.sin(t * 0.35));
      o.arms = [W(-0.1 - 0.5 * (1 - h), 1.3 + 0.7 * h, 0, V2), W(0.1 + 0.5 * (1 - h), 1.3 + 0.7 * h, 0, V3)];
    } else if (a === 'run') {
      o.go = 1;
      o.ph = t * 1.5 + b.k;
      o.lean = 0.15;
      o.look = 0;
    } else if (a === 'swim') {
      o.arms = [W(-0.6, 0.9 + 0.1 * k, 0.2, V2), W(0.6, 0.9 - 0.1 * k, 0.2, V3)];
    } else if (a === 'paddle') {
      const h = Math.sin(t * 5 + b.k);
      o.arms = [W(-0.25, 0.95, 0.25, V2), W(0.35 + 0.25 * h, 1.05 + 0.15 * h, 0.4, V3)];
      o.lean = 0.25;
    } else if (a === 'weld' || a === 'hammer') {
      const h = a === 'hammer' ? Math.abs(Math.sin(t * 3.2)) * 0.4 : 0.02 * Math.sin(t * 20);
      o.lean = 0.3;
      o.arms = [W(-0.15, 1.0, 0.42, V2), W(0.15, 1.02 + h, 0.42, V3)];
      if (a === 'weld' && Math.sin(t * 0.9) > -0.2 && Math.random() < 0.6) {
        const p = W(0, 1.0, 0.5, VC);
        for (let i = 0; i < 2; i++)
          sparks.add(
            p.x,
            p.y,
            p.z,
            (Math.random() - 0.5) * 3,
            1 + Math.random() * 2.5,
            (Math.random() - 0.5) * 3,
            0.3 + Math.random() * 0.3,
            0.035,
            6,
            3.4,
            1.2,
          );
      }
    } else if (a === 'kite') {
      busyKite(b, t, y);
      o.look = 0;
      o.tilt = 1;
      const h = 0.1 * Math.sin(t * 3 + b.k);
      o.arms = [W(-0.12, 1.2 + h, 0.3, V2), W(0.12, 1.35 - h, 0.32, V3)];
    }
    person(mob, P, b.dx, b.dz, o);
    if (!b.room)
      shade(
        b.x + 0.1,
        y + 1.95 - (b.sit ? 0.4 : 0),
        b.z,
        b.top,
        a === 'coffee' || a === 'weld' || a === 'hammer' || (b.y > 9 && !b.roof) ? 0 : town.wet,
      );
  };
  const VA = V(),
    VB = V(),
    VC = V(),
    VC2 = V(),
    night1 = col('#8fd0ff');
  // paper kites
  const kg = (() => {
      const P = [0, 0.62, 0, 0.5, 0, 0.06, 0, -0.62, 0, -0.5, 0, 0.06];
      return geo(P, null, [0, 3, 1, 3, 2, 1], [0.5, 1, 1, 0.5, 0.5, 0, 0, 0.5]);
    })(),
    kiteM = new Many(
      kg,
      lampLit(new T.MeshPhysicalMaterial({ side: T.DoubleSide, roughness: 0.6 }), 'kite'),
      6,
      { colours: true },
    );
  scene.add(kiteM.mesh);
  kiteM.mesh.material.emissive = col('#000');
  const string = col('#efe9dc');
  life.kn = 0;
  const busyKite = (b, t, y) => {
    const i = life.kn++,
      x = b.x + 9 * Math.sin(t * 0.21 + b.k) + 4,
      z = b.z - 5 + 4 * Math.cos(t * 0.27 + b.k),
      h = y + 13 + 3 * Math.sin(t * 0.5 + b.k * 2);
    kiteM.tint(
      kiteM.put(
        x,
        h,
        z,
        0.5 + 0.2 * Math.sin(t * 2 + i),
        0.4 * Math.sin(t * 0.9 + i),
        0.5 * Math.sin(t * 1.3 + i),
        1.5,
      ),
      b.top,
    );
    let p = VA.set(b.x + b.dx * 0.2, y + 1.3, b.z + b.dz * 0.2);
    for (let j = 1; j <= 7; j++) {
      const f = j / 7;
      VB.set(mix(b.x, x, f), mix(y + 1.3, h, f) - Math.sin(f * Math.PI) * 1.4, mix(b.z, z, f));
      mob.add(p, VB, 0.012, 0.012, string);
      p = VA.copy(VB);
    }
    for (let j = 0; j < 5; j++) {
      VA.set(x + Math.sin(t * 4 + j) * 0.12 * j, h - 0.7 - j * 0.3, z + 0.1 * j);
      VB.set(x + Math.sin(t * 4 + j + 1) * 0.12 * (j + 1), h - 1 - j * 0.3, z + 0.1 * j + 0.1);
      mob.add(VA, VB, 0.03, 0.03, b.top);
    }
    return i;
  };
  const sparks = (town.sparks = new Sparks(town, 500, { stretch: 0.03 }));
  scene.add(sparksMesh(sparks));
  function sparksMesh(s) {
    return s.mesh || s.m || s;
  }
  yield;
  Object.assign(life, {
    mob,
    brolly,
    shade,
    walkers,
    cross,
    V1,
    V2,
    V3,
    busy,
    ballC,
    act,
    VA,
    VB,
    kiteM,
    sparksMesh,
  });
}
