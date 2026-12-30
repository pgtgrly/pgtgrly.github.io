/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Under the leaves: down through wet green dark that is only there while something flashes. At the end of it the frog sits on
// the leaf that the words are written on.
import { random, mix, sin, cos, max, min, clip, ease, PI } from '../paintbox.js';
import { heart } from '../paint/leaves.js';
import { web } from '../paint/wood.js';
import { flies } from '../flies.js';
import { things } from '../things.js';
import { frog } from '../frog.js';
import { flash } from '../beat.js';
import { BODY, GOLD } from '../moods.js';

const Z = -100, // his leaf
  MANY = { full: 150, light: 62, still: 62 },
  KINDS = ['heart', 'banana', 'fern', 'sprig', 'blade', 'bamboo', 'plum'];

export function under(tools) {
  const { S, T, level, clock, robots, noise } = tools,
    q = Object.create(tools.flora.q),
    stuff = things(T, q),
    way = things(T, q),
    wood = things(T, q),
    beast = frog(tools);
  let host = null,
    tall = true,
    seen = false,
    last = 0,
    bait = { x: 0, y: 0, z: Z },
    served = null,
    him = null,
    swing = 9,
    hungry = 0;

  function* paint() {
    q.table = S.paint(
      560,
      470,
      (c) => heart(c, 300, { ink: ['#1c6a55', '#2f9a72', '#9fe0a2'], seed: 8, dew: 26 }),
      { ax: 0.36, ay: 0.5, fine: S.fine * 0.9 },
    );
    yield;
    yield* beast.paint();
    yield;
    yield* robots.paint();
    yield;
    yield;
    q.web = S.paint(170, 170, (c) => web(c, 80, 6), { ax: 0.5, ay: 0.5, fine: S.fine * 1.2 });
  }

  function lay({ path, frame, words }) {
    const e = path.eye(1),
      { W, H } = e,
      r = random(31);
    tall = W < H * 1.05;
    way.from(e);
    wood.from(e);
    stuff.from(e);
    const perches = [];
    /* ---- the way in and out: leaves all round it, none across it ---- */
    for (let z = -49, i = 0; z > -131; z -= mix(1.1, 1.9, r()), i++) {
      const [x, y] = path.near(z),
        a = i * 2.399 + r() * 0.8,
        wide = min(3.6, (3.2 * W) / H + 1.4),
        ox = cos(a) * wide * mix(1, 1.35, r()),
        oy = sin(a) * mix(3.2, 4.3, r());
      if (z < Z + 4 && z > Z - 7) continue;
      // he needs room to swing his net
      const clear = z < -110 && z > -128;
      if (clear && (ox < 1.6 || i % 2)) continue;
      const name = KINDS[Math.floor(r() * KINDS.length)],
        inward = Math.atan2(-oy, -ox) + (r() - 0.5) * 1.2;
      way.stand(name, x + ox * (clear ? 3.2 : 1.5), y + oy * 1.35, z, mix(0.0085, 0.0145, r()), {
        turn: inward,
        bend: (r() - 0.5) * 0.9,
        sway: 0.06,
        flip: false,
        close: 2.4,
      });
      if (i % 2)
        perches.push({
          x: x + ox * mix(0.5, 1.1, r()),
          y: y + oy * mix(0.4, 1, r()),
          z: z - r(),
          r: 0.2,
          throws: 2.5,
          group: 0,
        });
      if (i % 4 === 1)
        way.stand('trunk', x + Math.sign(ox) * mix(4.5, 8, r()), y, z - 1.5, mix(0.024, 0.034, r()), {
          flip: r() < 0.5,
          turn: (r() - 0.5) * 0.2,
          close: 4,
        });
    }

    // the wood behind it all: from no side is there an edge to it
    for (let row = 0; row < 5; row++)
      wood.stand('slope', (row % 2) * 9 - 4, -16 + row * 6, -136.2 + row * 0.1, 0.13, {
        haze: 0.24,
        close: 8,
        big: 9,
        flip: row % 2 > 0,
        tint: [0.4, 0.5, 0.7],
      });
    for (let row = 0; row < 7; row++)
      for (let i = 0; i < 7; i++)
        wood.stand(
          'copse' + ((i * 3 + row) % 4),
          (i - 3) * 8.6 + (row % 2) * 4 + r() * 2,
          -13 + row * 5.2 + r(),
          -134 + row * 1.1,
          0.062,
          { haze: 0.3 - row * 0.03, flip: r() < 0.5, close: 8, tint: [0.5, 0.58, 0.72] },
        );
    // the ground, and what grows on it at the foot of the hill
    for (const [z, y] of [[-39.5, 11.4], [-42, 10.6], [-45.5, 10], [-49, 9.5], [-57, 9], [-66, 8], [-76, 7.6], [-88, 7.4], [-109, 8.6], [-116, 6.4], [-121, 7.2], [-129, 6.6]]) for (const s of [-1, 1]) wood.stand('slope', sin(z) * 2 + s * 7.6, y + 0.3 * s, z - 0.1 * s, 0.03, { haze: 0.03, close: 5, flip: s > 0 }); // prettier-ignore
    for (let i = 0; i < 26; i++) {
      const z = -52 - i * 1.7,
        [x, y] = path.near(z);
      way.stand(
        ['grass0', 'fern', 'heart', 'grass2', 'plum', 'grass1'][i % 6],
        x + (r() - 0.5) * 11,
        max(y + 3.4, 7.6) + mix(0, 1.6, r()),
        z,
        mix(0.014, 0.026, r()),
        i % 6 === 1 || i % 3 === 2
          ? { turn: -PI / 2 + (r() - 0.5) * 1.6, bend: (r() - 0.5) * 0.6, sway: 0.06, close: 3 }
          : { upright: true, sway: 0.07, flip: i % 2 > 0, close: 3 },
      );
    }

    // and close by, where one comes down to it
    for (let i = 0; i < 9; i++) {
      const at = (i + r() * 0.7) / 9 - 0.5;
      way.stand(['heart', 'grass0', 'fern'][i % 3], path.near(-35)[0] + at * 9, 12.3 - Math.abs(at) + r() * 0.5, -35 - (i % 3), mix(0.011, 0.016, r()), i % 3 === 1 ? { upright: true, sway: 0.07, close: 3 } : { turn: -PI / 2 + at * 1.8, bend: at, sway: 0.06, close: 3 }); // prettier-ignore
      if (i % 2)
        perches.push({ x: at * 8, y: 10 + 1.6 * r(), z: -35 - 3 * r(), r: 0.17, throws: 2, group: 0 });
    }
    for (let i = 0; i < 15; i++) {
      const [x] = path.near(-40),
        at = (i + r() * 0.7) / 15;
      way.stand(['fern', 'grass1', 'heart', 'grass0', 'plum'][i % 5], x + (at - 0.5) * 9, 11 - 0.9 * Math.abs(at - 0.5) + r() * 0.8, -42.5 - (i % 4) * 0.9, mix(0.011, 0.017, r()), i % 5 === 1 || i % 5 === 3 ? { upright: true, sway: 0.07, close: 3 } : { turn: -PI / 2 + (at - 0.5) * 1.8, bend: (at - 0.5) * 1.1, sway: 0.06, close: 3 }); // prettier-ignore
    }

    /* ---- his leaf, and what is around it ---- */
    const k = max(0.8, min(1.5, H / 860)),
      px = tall ? W * 0.5 : W * 0.33,
      py = tall ? frame.y + frame.h * 0.93 : H * 0.62;
    // what is behind: trunks in the mist, and leaves with the light behind them
    for (let i = 0; i < 6; i++) {
      const far = i < 3 ? Z - 24 - i * 5 : Z - 12 - i * 1.6;
      stuff.add(
        'trunk',
        W * [0.1, 0.7, 0.94, 0.14, 0.9, tall ? -0.1 : 0.62][i],
        H * 0.35,
        far,
        k * [1, 1.2, 0.9, 1.7, 1.5, 1.2][i],
        { turn: [0.06, -0.05, 0.1, -0.08, 0.05, 0.03][i], flip: i % 2 > 0, close: 4 },
      );
    }
    const around = [
      // name, x and y in parts of the window, z behind his leaf, size, turn, bend
      ['banana', -0.04, 0.44, 5, 1.15, -0.62, 0.5],
      ['banana', 1.04, 0.4, 7, 1.2, 3.8, -0.5],
      ['fern', 1.06, 0.2, 4, 1.0, 2.75, -0.3],
      ['bamboo', 0.02, -0.02, 6, 1.0, 0.5, 0],
      ['plum', 0.98, 0.5, 2.5, 0.66, 3.5, 0],
      ['heart', 0.08, 0.2, 9, 0.62, 0.5, 0],
      ['blade', 0.62, -0.02, 8, 1.0, 1.9, 0.6],
      ['sprig', 0.3, -0.03, 3, 0.9, 1.3, 0.3],
      ['plum', -0.03, 0.6, 1.4, 0.8, 0.2, 0],
    ];
    const high = tall ? frame.y + frame.h : H;
    for (const [name, x, y, z, s, turn, bend] of around)
      stuff.add(name, W * x, y * high * (tall ? 1.05 : 0.95), Z - z, k * s * (tall ? 0.86 : 1.25), {
        turn,
        bend,
        sway: 0.05,
      });
    if (!tall)
      for (const [name, x, y, z, s, turn, bend] of around.slice(0, 6))
        stuff.add(name, W * (1 - x * 0.7), H * (0.1 + y * 0.8), Z - z - 4, k * s * 1.3, {
          turn: turn + 0.4,
          bend,
          sway: 0.05,
        });
    // the leaf itself goes on below the words, however many there are, and then the next one
    const lx = tall ? W * 0.5 : W * 0.47,
      ly = tall ? py + 34 * k : H * 0.5,
      ls = tall ? (W * 1.5) / 470 : max((W * 0.86) / 560, (H * 1.2) / 470);
    const table = { turn: tall ? 1.52 : 0.08, sway: 0.012, haze: 0, close: 1.4 };
    stuff.add('table', lx, ly, Z, ls, table);
    const deep = words.h * 1.1 + H * 0.3;
    for (let d = tall ? 400 * ls : H, i = 0; d < deep; d += 300 * ls, i++)
      stuff.add('table', W * (i % 2 ? 0.2 : 0.8), ly + d * 0.92, Z - 0.7 - i * 0.4, ls * 0.95, {
        ...table,
        turn: i % 2 ? 1.1 : 1.95,
      });
    stuff.add('web', W * (tall ? 0.84 : 0.56), high * (tall ? 0.3 : 0.2), Z - 0.9, k * (tall ? 0.72 : 1.15), {
      haze: 0,
      sway: 0.02,
    });
    stuff.add('softheart', W * -0.12, H * 0.16, -94.2, k * (tall ? 0.8 : 1.5), {
      turn: 0.5,
      sway: 0.08,
      haze: 0,
      close: 1,
    });
    stuff.add('softblade', W * 1.12, H * (tall ? 0.03 : 0.94), -94, k * (tall ? 0.9 : 1.8), {
      turn: tall ? 2.5 : 3.7,
      bend: 0.4,
      sway: 0.08,
      haze: 0,
      close: 1,
    });

    const s = tall ? 0.94 * k : 1.42 * k,
      seat = (x, y, z, m) => {
        const [a, b] = stuff.at(x, y, z);
        return { x: a, y: b, z, m: m * stuff.metre(z) };
      };
    beast.sit([
      seat(W * (tall ? 0.8 : 0.52), high * 0.42, Z - 11, s * 0.34),
      seat(W * (tall ? 0.24 : 0.2), high * 0.66, Z - 4.6, s * 0.6),
      seat(px, py, Z + 0.35, s),
    ]);

    /* ---- the lights: in front of him, behind the leaves, and a good many far away ---- */
    const n = MANY[level()];
    for (let i = perches.length; i < n; i++) {
      const back = r(),
        z = back < 0.55 ? Z - mix(1.5, 26, r()) : back < 0.85 ? Z + mix(-1, 1.8, r()) : -93 - r() * 3.4,
        x = W * mix(-0.05, 1.05, r()),
        y = high * mix(-0.05, 1.05, r());
      const [a, b] = stuff.at(x, y, z);
      if (Math.hypot(x - px, y - (py - 60 * s)) < 120 * s && z > Z - 1) continue;
      perches.push({
        x: a,
        y: b,
        z,
        r: mix(0.13, 0.2, r()),
        throws: mix(0.9, 1.7, r()),
        group: i % 5 ? 0 : 1,
      });
    }
    for (let i = 0; i < 16; i++)
      perches.push({
        x: mix(-4, 4, r()),
        y: mix(1, 9, r()),
        z: -48 - r() * 20,
        r: mix(0.16, 0.26, r()),
        throws: 2.8,
        group: 0,
      });
    for (let i = 0; i < 9; i++)
      perches.push({
        x: mix(-3, 4, (i + r()) / 9),
        y: 8.4 + 1.8 * r(),
        z: -42 - r() * 4,
        r: 0.17,
        throws: 2.1,
        group: 0,
      });
    for (let i = 0; i < 12; i++)
      perches.push({
        x: mix(-2.6, 3.4, r()),
        y: 3 + mix(-3, 2.4, r()),
        z: -123 - r() * 5,
        r: mix(0.14, 0.22, r()),
        throws: 1.9,
        group: 0,
      });
    host = flies(perches, { seed: 19 });
    const [bx, by] = path.near(-125);
    for (const [i, z] of [[0, -125.6], [1, -124.8]]) wood.stand('dyke', bx - 1 + i * 3, by + 3 + i * 0.7, z, 0.017, { haze: 0.02, close: 2.6, flip: i > 0 }); // prettier-ignore
    him = { x: bx - 0.9, y: by + 2.7, z: -126, m: 0.0195, how: { haze: 0.02, close: 2.6, big: 5 } };
    place.px = [px, py, s];
  }

  // Botch with his net. This is how they came into the jar
  function catching(t) {
    const p = him,
      k = clip(swing / 0.5),
      go = ease(k) * (1 - ease(clip((swing - 0.7) / 0.7))),
      a = mix(-1.9, -0.35, go), // where the pole points
      hand = { x: p.x + (34 + 16 * go) * p.m, y: p.y - (84 - 26 * go) * p.m, bow: 0.4 },
      tip = { x: hand.x + cos(a) * 94 * p.m, y: hand.y + sin(a) * 94 * p.m };
    robots.botch(p, t, {
      look: robots.towards(p, tip.x, tip.y),
      right: hand,
      left: { x: p.x - 38 * p.m, y: p.y - 34 * p.m, bow: 0.9 },
      nod: 0.12 * go,
      lift: 5 * sin(k * PI),
      blink: sin(t * 0.8) > 0.985,
    });
    T.put(robots.q.net, hand.x, hand.y, p.z + 0.05, p.m, { ...p.how, turn: a });
    T.put(robots.q.lantern, p.x - 38 * p.m, p.y - 40 * p.m, p.z + 0.06, p.m * 1.15, {
      ...p.how,
      glow: 0.5,
      turn: 0.06 * sin(t * 2),
    });
    T.light(p.x - 38 * p.m, p.y - 2 * p.m, p.z + 0.07, 60 * p.m, GOLD, 0.5, {
      warm: true,
      throws: 190 * p.m,
      power: 0.8,
    });
    // the ones in his net
    for (let i = 0; i < 3; i++)
      T.light(
        tip.x + sin(t * 3 + i * 2) * 9 * p.m,
        tip.y + (24 + cos(t * 2.3 + i) * 12) * p.m,
        p.z + 0.08,
        15 * p.m,
        BODY,
        0.55 + 0.45 * sin(t * 2 + i * 2.1),
        { throws: i ? 0 : 100 * p.m, power: 0.6, least: 2.5 },
      );
  }

  const place = {
    from: 0.32,
    to: 1.74,
    deep: Z, // where the words lie
    paint,
    lay,
    get host() {
      return host;
    },
    at: () => Z + 0.6,
    settle(b, t) {
      host.settle(b, t);
      beast.home();
      seen = true;
    },
    step(dt, t, b, pull, u) {
      host.step(dt, t, b, pull);
      // from the first leaf on he comes nearer in the dark
      const x = b.at(t);
      if (u > 0.72 && u < 1.4) {
        if (!seen) {
          seen = true;
          if (u < 0.95) beast.away();
        }
        if (last < 0.4 && x >= 0.4) beast.beat();
      }
      // whatever is out of step with him he takes for his: one swing of the net after each flash
      swing += dt;
      if (last < 0.12 && x >= 0.12 && u > 1.12) {
        swing = 0;
        if (u > 1.3 && u < 1.7) noise('swish');
      }
      // and the frog helps himself, now and then
      if (last < 0.3 && x >= 0.3 && u > 0.9 && u < 1.3 && beast.here && !served && ++hungry % 3 === 1)
        served = { ...bait, t: 0, gone: false };
      last = x;
      // one that can't leave him alone
      const p = place.px,
        m = stuff.metre(Z);
      bait.x = stuff.at(p[0], 0, Z)[0] + (sin(t * 0.7) * 120 + sin(t * 1.9) * 26) * p[2] * m;
      bait.y = stuff.at(0, p[1], Z)[1] + (-170 + cos(t * 0.9) * 34 + sin(t * 2.3) * 14) * p[2] * m;
      bait.z = Z + 0.5;
      if (served) {
        served.t += dt;
        if (served.t > 0.16 && !served.gone)
          served.gone = beast.feed(served.x, served.y, served.z) || served.t > 0.7;
        if (served.gone && !beast.prey) served = null;
      }
      beast.step(dt, served ?? bait);
    },
    // a tap serves one. true: this one is eaten, so it can't be found again later
    tap(x, y, z) {
      if (served || !beast.here) return false;
      served = { x, y, z, t: 0, gone: false };
      return true;
    },
    draw(t, u) {
      wood.draw(t);
      if (u < 0.99 || u > 1.01) way.draw(t);
      if (u > 0.5) {
        stuff.draw(t);
        beast.draw(t, flash(clock.at(t), clock.every), { haze: 0 });
        T.light(bait.x, bait.y, bait.z, 0.17, BODY, 0.4 + 0.5 * flash(clock.at(t), clock.every), {
          throws: 0.7,
          power: 0.5,
        });
        const p = beast.prey ?? served;
        if (p) T.light(p.x, p.y, p.z, 0.24, BODY, clip((served?.t ?? 1) * 9), { throws: 1.4, power: 0.8 });
      }
      T.swarm(host);
      if (u > 1.1) catching(t);
    },
    get fed() {
      return beast.fed;
    },
  };
  return place;
}
