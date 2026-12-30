/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Out of the lake a river runs between two rows of those trees. The left bank flashes, the right one answers. In a boat
// ahead of us Botch beats time on its edge, and on one of his beats both banks give in at once.
import { random, mix, sin, clip, ease, max, min, PI } from '../paintbox.js';
import { boat, oar } from '../paint/tree.js';
import { boughs } from '../boughs.js';
import { flies } from '../flies.js';
import { things } from '../things.js';
import { BODY, GOLD } from '../moods.js';

const FROM = -231,
  LONG = 36, // metres from the first tree to the last one
  TREES = { full: 7, light: 5, still: 7 }, // on each side
  CALL = 3.36, // of the way
  GATE = -270, // the thicket at its end
  M = 0.031,
  B = 0.0122, // metres for a px of the boat
  MANY = { full: 70, light: 34, still: 34 };

export function river(tools) {
  const { S, T, level, clock, robots, noise } = tools,
    q = Object.create(tools.flora.q),
    stuff = things(T, q),
    glow = boughs(tools, 47);
  let host = null,
    surface = null,
    path = null,
    gate = [],
    last = 0,
    ship = { x: 0, z: 0 };

  function* paint() {
    q.boat = S.paint(176, 104, boat, { ay: 0.82 });
    yield;
    q.oar = S.paint(152, 24, oar, { ax: 0.1 });
  }

  function lay(at) {
    const { W, H } = at.path.eye(3),
      r = random(90),
      trees = TREES[level()],
      apart = LONG / trees,
      aside = 3.1 + 4.6 * clip((W / H - 0.45) / 1.1);
    path = at.path;
    surface = at.surface;
    stuff.from(path.eye(3));
    glow.clear();
    for (let i = 0; i < trees * 2; i++) {
      const s = i % 2 ? 1 : -1,
        z = FROM - (i / 2) * apart - r(),
        x = path.near(z)[0] + s * (aside + r() * 0.7),
        y = surface(z) + 0.12;
      stuff.stand('stilts', x, y, z, M * mix(0.92, 1.1, r()), { flip: s > 0, haze: 0.03, close: 3.4, big: 7 }); // prettier-ignore
      for (let k = 0; k < 4; k++) {
        const px = x + s * [-1.7, 0.4, 3.1, -0.9][k],
          py = y - [4.6, 6.4, 4.7, 4][k] + r() * 0.6,
          m = mix(0.0145, 0.018, r()),
          near = k === 3 ? 0.7 : 0.25;
        stuff.stand('clump' + Math.floor(r() * 2), px, py, z + near, m, { haze: 0.03, close: 3.4, big: 6, flip: r() < 0.5, turn: (r() - 0.5) * 0.3 }); // prettier-ignore
        const light = { q: q['glow' + ((i + k) % 3)], x: px, y: py, z: z + near + 0.1, m: m * 1.05, throws: 2.1, power: 1.3, big: 6, phase: (s > 0 ? 0.5 : 0) + 0.07 * r(), pace: 1, side: s }; // prettier-ignore
        glow.add(light);
        if (k < (level() === 'full' ? 3 : 2))
          glow.add({ ...light, y: 2 * y - py + 0.5, z: z + 1.6, tall: -0.8, bright: 0.6, throws: 0 });
      }
    }
    // what stands in the water at their feet
    for (let i = 0; i < 16; i++) {
      const s = i % 2 ? 1 : -1,
        z = FROM + 3 - i * 2.4;
      stuff.stand('grass' + (i % 3), path.near(z)[0] + s * (aside * 0.72 + r() * 1.4), surface(z) + 0.1, z, mix(0.007, 0.012, r()), { upright: true, sway: 0.07, close: 2, flip: s > 0 }); // prettier-ignore
    }
    // the river ends in a thicket. It opens before whoever comes, and what lies behind it is another valley
    const [gx, gy] = path.near(GATE),
      full = level() === 'full', // many small ones, or fewer and larger ones
      [rows, wide, tall] = full ? [7, 3.4, 2.25] : [5, 3.9, 3],
      cols = Math.ceil(1.6 + ((full ? 4.2 : 3.6) * W) / H);
    gate = [];
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const px = gx + (i - (cols - 1) / 2) * wide + (j % 2 ? 0.9 : -0.9) + (r() - 0.5) * 2.2,
          p = { x: px, y: gy + (j - (rows - 1) / 2) * tall + (r() - 0.5) * 1.9, z: GATE - r() * 0.9, m: full ? mix(0.017, 0.026, r()) : mix(0.02, 0.027, r()), side: px < gx ? -1 : 1, how: { haze: 0.02, close: 2, big: 9, turn: (r() - 0.5) * 0.5, flip: r() < 0.5 } }; // prettier-ignore
        const q0 = (i + j) % 2;
        gate.push({ ...p, q: 'clump' + q0 });
        if ((i + j) % 2) glow.add({ q: q['glow' + (i % 3)], x: p.x, y: p.y, z: p.z + 0.3, m: p.m, throws: 3, power: 1.2, big: 9, side: p.side, gate: true, late: 0 }); // prettier-ignore
      }
    host = flies(
      Array.from({ length: MANY[level()] }, () => {
        const z = FROM + 4 - r() * LONG;
        return { x: path.near(z)[0] + (r() - 0.5) * aside * 1.9, y: surface(z) - 0.3 - r() * 4.2, z, r: mix(0.12, 0.19, r()), throws: 1.2, group: 0 }; // prettier-ignore
      }),
      { seed: 77 },
    );
  }

  // the two of them, always a little ahead
  function rowing(t, u) {
    const come = ease(clip((u - 3.25) / 0.16)),
      z = max(GATE + 5, T.e.z - mix(6.5, 9.2, come)),
      p = path.near(z);
    const x = p[0] + mix(3.6, 0.05, come) + 0.35 * sin(u * 21) + 4 * ease(clip((u - 3.58) / 0.1)), // and there they land
      y = surface(z) - 0.05 + 0.035 * sin(t * 1.7),
      turn = 0.02 * sin(t * 1.3),
      m = B * 0.68,
      how = { haze: 0, close: 2, big: 5 };
    const beat = clock.at(t),
      up = beat > 0.84 ? 1 - ((beat - 0.84) / 0.16) ** 2 : ease(clip((beat - 0.14) / 0.5)),
      him = { x: x - 27 * B, y: y - 16 * B, z, m, how },
      her = { x: x + 30 * B, y: y - 17 * B, z, m, how };
    ship = { x, y, z };
    const hand = { x: him.x - 34 * m, y: him.y - (58 + 26 * up) * m };
    T.put(q.oar, hand.x, hand.y, z + 0.03, B, { ...how, flip: true, turn: mix(-0.42, 0.75, up) });
    robots.back(him, her, t, { nod: 0.06 * (1 - up), wag: 0.7 });
    T.put(q.boat, x, y, z + 0.05, B, { ...how, turn });
    T.put(robots.q.lantern, x + 66 * B, y - 74 * B, z + 0.06, B * 0.8, { ...how, glow: 0.6, turn: 0.1 * sin(t * 1.6) }); // prettier-ignore
    T.light(x + 66 * B, y - 48 * B, z + 0.07, 48 * B, GOLD, 0.6, { warm: true, throws: 210 * B, power: 1.3 });
    // the edge sparks a little where he has hit it
    const hit = beat < 0.12 ? 1 - beat / 0.12 : 0;
    if (hit)
      T.light(x - 74 * B, y - 46 * B, z + 0.08, 26 * B, BODY, hit * 0.8, { throws: 80 * B, power: 0.6 });
  }

  return {
    from: 3.1,
    to: 3.76,
    quick: 0.05,
    paint,
    lay,
    get host() {
      return host;
    },
    at: () => T.e.z - 9,
    settle(b, t) {
      host.settle(b, t);
      glow.settle();
      last = b.at(t);
    },
    step(dt, t, b, pull, u) {
      if (u < 3.13 || u > 3.75) glow.loose();
      else if (u > CALL && !glow.called) {
        glow.call(t);
        // from the boat it runs along both banks to the end of the river
        for (const p of glow.list)
          p.late = min(0.75, 0.024 * Math.abs(p.z - ship.z)) + (p.bright < 0.5 ? 0.03 : 0);
      }
      glow.step(dt, t);
      host.step(dt, t, b, pull);
      const x = b.at(t);
      if (x < last && u > 3.2 && u < 3.7) {
        noise('land');
        tools.drop(T.e.px(ship.x, ship.z), T.e.py(ship.y, ship.z), 3, -0.5);
      }
      last = x;
    },
    draw(t, u) {
      stuff.draw(t);
      const open = 5.4 * ease(clip((GATE + 9.5 - T.e.z) / 7));
      for (const p of gate) T.put(q[p.q], p.x + p.side * open, p.y, p.z, p.m, p.how);
      for (const p of glow.list) if (p.gate) p.aside = p.side * open;
      glow.draw(t, 1 + 0.04 * sin(t * 9 + PI));
      T.swarm(host);
      rowing(t, u);
    },
  };
}
