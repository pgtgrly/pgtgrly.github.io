/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Behind the hill, in black water: one tree, as high as a house has ten floors, with a thousand of them in it. Every bough
// has a rhythm of its own. When somebody comes it goes dark, and then the whole tree is a lamp.
import { random, mix, sin, cos, PI } from '../paintbox.js';
import { giant, stilts, glitter } from '../paint/tree.js';
import { clump } from '../paint/hill.js';
import { boughs } from '../boughs.js';
import { flies } from '../flies.js';
import { flash } from '../beat.js';
import { things } from '../things.js';
import { BODY } from '../moods.js';

const Z = -80,
  FOOT = 9.6, // where the water is
  M = 0.031, // metres for a px of it
  CALL = 0.35, // of the way: from here on they mind whoever comes
  MANY = { full: 60, light: 30, still: 30 };

export function tree(tools) {
  const { S, T, level, noise, clock } = tools,
    q = tools.flora.q, // it stands at the river too
    stuff = things(T, q),
    glow = boughs(tools, 29);
  let host = null,
    climb = []; // up the trunk, round and round

  function* paint() {
    q.giant = S.paint(640, 560, (c) => giant(c, 640, 560), { corner: true, ax: 0.5, ay: 0.95, fine: S.fine * 0.82 }); // prettier-ignore
    yield;
    q.stilts = S.paint(300, 290, (c) => stilts(c, 300, 290), { corner: true, ax: 0.5, ay: 0.95 });
    yield;
    // a weak phone turns one of them this way and that, and nobody sees it
    for (let i = 0; i < 2; i++) {
      if (i && level() !== 'full') q.clump1 = q.clump0;
      else q['clump' + i] = S.paint(260, 170, (c) => clump(c, 260, 170, 8 + i * 5), { corner: true });
      yield;
    }
    for (let i = 0; i < 3; i++) {
      q['glow' + i] = S.paint(240, 150, (c) => glitter(c, 240, 150, 3 + i * 5, 62), { corner: true, ax: 0.5, ay: 0.5, fine: S.fine * 1.2 }); // prettier-ignore
      yield;
    }
  }

  function lay({ path }) {
    const r = random(12),
      x = 0.9,
      top = FOOT - 560 * 0.95 * M;
    stuff.from(path.eye(0));
    glow.clear();
    // the water it stands in, and behind it the dark
    stuff.stand('sheet', 0, FOOT - 0.4, Z - 3, 90 / 24, { lit: -1, haze: 0, tint: [0, 1.05, 0.7], tall: 0.4, close: 1, big: 1e4, mirror: 0 }); // prettier-ignore
    for (let i = 0; i < 7; i++)
      stuff.stand('copse' + (i % 4), (i - 3) * 11 + r() * 3, FOOT - 1 - r() * 2, Z - 15 - (i % 2), 0.084, { haze: 0.46, close: 8, big: 9, flip: i % 2 > 0, tint: [0.36, 0.42, 0.6] }); // prettier-ignore
    for (let i = 0; i < 9; i++)
      stuff.stand('copse' + (i % 4), (i - 4) * 5.6 + r() * 2, FOOT + 0.2, Z - 4 - (i % 3), 0.036, { haze: 0.3, close: 6, flip: r() < 0.5, tint: [0.4, 0.46, 0.62] }); // prettier-ignore
    stuff.stand('giant', x, FOOT + 0.3, Z, M, { haze: 0.02, close: 3, big: 9, tint: [0.92, 0.9, 1] });
    // its crown: clumps of leaves in three rings, the inner ones nearer to us
    const crown = (a, wide, high, z, m) => {
      const px = x + cos(a) * wide,
        py = top + 7.4 - sin(a) * high;
      stuff.stand('clump' + Math.floor(r() * 2), px, py, z, m, { haze: 0.03, close: 4, big: 7, flip: r() < 0.5, turn: (r() - 0.5) * 0.3 }); // prettier-ignore
      // the wave starts at the trunk and runs out to the last twig
      glow.add({ q: q['glow' + (glow.list.length % 3)], x: px, y: py - 10 * m, z: z + 0.15, m: m * 1.02, late: 0.028 * Math.hypot(px - x, py - FOOT + 9), throws: 3.4, power: 1.5, big: 7 }); // prettier-ignore
    };
    for (let i = 0; i < 11; i++) crown(mix(-0.12, PI + 0.12, i / 10), 9.2, 6.6, Z - 1.4 - (i % 2) * 0.5, mix(0.03, 0.036, r())); // prettier-ignore
    for (let i = 0; i < 8; i++) crown(mix(-0.2, PI + 0.2, i / 7), 5.8, 4.1, Z + 0.5 + (i % 3) * 0.4, mix(0.024, 0.029, r())); // prettier-ignore
    for (let i = 0; i < 4; i++) crown(mix(0.3, PI - 0.3, i / 3), 2.6, 2.4, Z + 1.8, mix(0.018, 0.023, r()));
    // the same once more, in the water
    for (const p of glow.list.slice(0, 19))
      glow.add({ ...p, y: 2 * FOOT - p.y - 1.4, z: Z + 2.2, tall: -0.72, bright: 0.62, late: p.late + 0.03, throws: 0 }); // prettier-ignore
    // what grows at the edge, right and left, so that the middle stays open
    for (let i = 0; i < 14; i++) {
      const s = i % 2 ? 1 : -1,
        z = -62 - (i % 5) * 2.6;
      stuff.stand(['grass0', 'fern', 'heart', 'grass2', 'plum', 'grass1', 'fern'][i % 7], s * (i % 7 === 0 || i % 7 === 3 ? 4.2 + r() * 4 : 2.6 + r() * 5.4), FOOT + 0.9 + r() * 0.5, z, mix(0.013, 0.021, r()), i % 7 === 0 || i % 7 === 3 || i % 7 === 5 ? { upright: true, sway: 0.07, close: 3, flip: s > 0 } : { turn: -PI / 2 - s * 0.5 + (r() - 0.5) * 0.6, bend: -s * 0.6 * r(), sway: 0.06, close: 3 }); // prettier-ignore
    }
    const many = level() === 'full' ? 64 : 34;
    climb = Array.from({ length: many }, (_, i) => {
      const up = i / (many - 1),
        a = i * 0.62;
      return { x: x + sin(a) * mix(2.1, 1.05, Math.min(1, up * 3)) * (1 + up * up * 0.9), y: FOOT - 0.9 - up * 8.6 + r() * 0.3, z: Z + 0.5 + 0.6 * cos(a), r: mix(0.1, 0.17, r()), late: up * 0.34, dim: cos(a) > -0.35 ? 1 : 0 }; // prettier-ignore
    }).filter((p) => p.dim);
    // single ones that have flown out of it, some of them close by
    host = flies(
      Array.from({ length: MANY[level()] }, (_, i) => {
        const near = i % 3 === 0,
          z = near ? Z + mix(8, 22, r()) : Z + mix(1.5, 5, r());
        return { x: x + (r() - 0.5) * (near ? 11 : 18), y: near ? mix(2, 10, r()) : mix(-5, 9, r()), z, r: near ? 0.2 : 0.3, throws: near ? 1.8 : 1.4, group: 0 }; // prettier-ignore
      }),
      { seed: 61 },
    );
  }

  return {
    from: 0.24,
    to: 0.84,
    deep: Z,
    paint,
    lay,
    get host() {
      return host;
    },
    at: () => Z + 6,
    settle(b, t) {
      host.settle(b, t);
      glow.settle();
    },
    step(dt, t, b, pull, u) {
      if (u < 0.3 || u > 0.8) glow.loose();
      else if (u > CALL && !glow.called) {
        glow.call(t);
        noise('valley');
      }
      glow.step(dt, t);
      host.step(dt, t, b, pull);
    },
    draw(t) {
      stuff.draw(t);
      glow.draw(t, 1 + 0.04 * sin(t * 9));
      // and it falls down the trunk, on the roots
      const on = glow.lit(glow.list[20], t);
      for (const [x, y, wide] of [[-1.7, 3.2, 3.6], [1.9, 2.2, 3.8], [-0.4, 6.4, 3], [2.2, 8.4, 2.6], [-2.4, 8.8, 2.4]]) T.light(0.9 + x, y, Z + 1.4, 0.1, BODY, on * on * 0.02, { throws: wide, power: 40 }); // prettier-ignore
      // they are the last to see it: it runs up the trunk behind the others
      if (glow.called)
        for (const p of climb) {
          const f = flash(clock.at(t - p.late), clock.every);
          if (t > glow.first + p.late - 0.24)
            T.light(p.x, p.y, p.z, p.r, BODY, f, { throws: 0.8, power: 0.3, least: 2.4 });
        }
      T.swarm(host);
    },
  };
}
