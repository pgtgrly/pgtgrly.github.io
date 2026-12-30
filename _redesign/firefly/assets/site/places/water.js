/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Still water with the stars in it, and a lily that is shut by day. It opens one step with every flash. When it stands open
// the moth comes.
import { random, mix, sin, cos, ease, clip, max, min, TAU } from '../paintbox.js';
import * as P from '../paint/lily.js';
import { flies } from '../flies.js';
import { things } from '../things.js';
import { flash } from '../beat.js';
import { GOLD } from '../moods.js';

const Z = -224,
  MANY = { full: 150, light: 56, still: 56 },
  STEPS = 6,
  UP = 0.42; // radians: how far from above one looks at it
//             how many, length, how high they stand when it is open, when it is shut, where the first one points
const RINGS = [
  [10, 1.06, 0.1, 1.42, 0.2],
  [9, 0.98, 0.5, 1.46, 0.5],
  [8, 0.8, 0.92, 1.5, 0.1],
];

export function water(tools) {
  const { S, T, level, clock, noise, robots } = tools,
    q = Object.create(tools.flora.q),
    stuff = things(T, q);
  let host = null,
    lily = null,
    small = null,
    steps = 0,
    open = 0,
    speed = 0,
    last = 0,
    her = {
      x: 0,
      y: 0,
      z: -170,
      m: 0.0115,
      pace: 0,
      going: 0,
      flip: true,
      how: { haze: 0, close: 2, big: 4 },
    },
    home = { x: 0, y: 0, z: 0 },
    step = 0.033,
    near = [Z, 0],
    shore = [-290, 0],
    visit = 0, // how near the moth is
    shake = 0;

  function* paint() {
    for (let i = 0; i < 3; i++) {
      q['petal' + i] = S.paint(124, 50, (c) => P.petal(c, 118, 48, i), { ax: 0.02 });
      yield;
    }
    q.core = S.paint(112, 74, P.heartOf, { ax: 0.5, ay: 0.82 });
    yield;
    q.pad0 = S.paint(180, 180, (c) => P.pad(c, 86, 4), { fine: S.fine * 0.8 });
    yield;
    q.pad1 = S.paint(140, 140, (c) => P.pad(c, 66, 9, ['#2a5f62', '#4f9a7c', '#d9ea96']), {
      fine: S.fine * 0.8,
    });
    yield;
    q.rushes = S.paint(230, 270, (c) => P.rushes(c, 250, 6), { ax: 0.5, ay: 0.98 });
    yield;
    q.wing = S.paint(92, 158, P.wing, { ax: 0.02, ay: 0.32 });
    yield;
    q.moth = S.paint(54, 66, P.moth, { ay: 0.5 });
  }

  const bankAt = (z) => mix(4.4, 5.2, clip((-z - 174) / 40));

  function lay({ path, frame, words }) {
    const e = path.eye(3),
      { W, H } = e,
      r = random(83),
      tall = W < H * 1.05;
    stuff.from(e);
    const k = tall ? min(frame.h / 370, W / 370) : min(H / 640, frame.w / 560),
      line = tall ? frame.y + frame.h * 0.44 : H * 0.42,
      cx = tall ? W * 0.5 : frame.x + frame.w * 0.52,
      cy = tall ? frame.y + frame.h * 0.8 : H * 0.7;
    const perches = [];
    // the far shore
    stuff.add('ridge2', W * 0.3, line + 14, -640, 1.5 * max(1, W / 560), { haze: 0.62 });
    stuff.add('ridge', W * 0.7, line + 12, -520, 1.5 * max(1, W / 620), { haze: 0.46 });
    for (let x = -0.5 * W, i = 0; x < W * 1.5; x += mix(76, 120, r()) * k, i++)
      stuff.add('copse' + (i % 4), x, line + 5 * k + (i % 2) * 3, -300 - (i % 3), k * mix(0.42, 0.66, r()), {
        haze: 0.24,
        flip: r() < 0.5,
        close: 9,
      });
    for (let i = 0; i < 4; i++)
      stuff.add('wisp', W * (i * 0.32 - 0.35), line - 74 * k, -298 + i * 0.4, k * 1.2, {
        haze: 1,
        alpha: 0.42,
        close: 14,
        drift: r() * 9,
      });
    // banks between the fields, one behind the other
    for (let i = 0; i < 8; i++) {
      const z = -174 - i * 6.4;
      stuff.stand('dyke', sin(i * 2.1) * 2.4, bankAt(z) + 0.42, z - 0.4, 0.03, {
        haze: 0.02,
        close: 3,
        flip: i % 2 > 0,
      });
    }
    stuff.add(
      'dyke',
      tall ? W * 0.9 : frame.x + frame.w * 0.82,
      (tall ? frame.y + frame.h * 0.73 : H * 0.72) + 5 * k,
      Z - 5.2,
      k * 0.62,
      { haze: 0.03, close: 2 },
    );
    // mist that lies on the water
    for (const [x, z, y] of [[-7, -236, 5.4], [-1, -248, 5.6], [-12, -262, 6]]) stuff.stand('wisp', x, y - 2.6, z, 0.026, { haze: 1, alpha: 0.3, close: 16, drift: x }); // prettier-ignore
    // the water goes on below the words
    const deep = H - line + words.h + H * 0.5;
    stuff.add('sheet', W / 2, line, -290, (W * 3) / 24, {
      lit: -1,
      haze: 0,
      tint: [0, 1.15, 0.75],
      tall: deep / (W * 3),
      close: 0.1,
      mirror: 0,
    });
    // pads, the further the flatter
    const pad = (x, y, s, i) =>
      stuff.add('pad' + (i % 2), x, y, Z - 6 + ((y - line) / (H - line)) * 9, s, {
        tall: 0.3 + 0.14 * clip((y - line) / (H - line)),
        haze: 0.02,
        close: 1,
        sway: 0,
      });
    for (const [x, y, s] of tall
      ? [[0.16, 0.66, 0.5], [0.86, 0.6, 0.42], [0.95, 0.9, 0.8], [0.04, 1.0, 0.85], [0.74, 0.7, 0.36], [0.34, 0.6, 0.3]] // prettier-ignore
      : [
          [0.12, 0.64, 0.7],
          [0.9, 0.56, 0.5],
          [0.96, 0.84, 1.1],
          [0.05, 0.96, 1.25],
          [0.72, 0.62, 0.42],
          [0.3, 0.56, 0.36],
          [0.62, 1.0, 1.0],
        ])
      // prettier-ignore
      pad(tall ? W * x : frame.x + frame.w * x, tall ? frame.y + frame.h * y : H * y, k * s, Math.round(x * 100));
    const low = tall ? words.y : H * 1.2;
    for (let y = low + H * 0.12, i = 0; y < low + words.h + H * 0.3; y += H * 0.2, i++)
      pad(W * (i % 2 ? 0.02 : 1.0), y, k * mix(0.8, 1.2, r()), i);
    stuff.add('rushes', tall ? W * 0.02 : W * 0.03, tall ? frame.h * 0.86 : H * 0.8, Z - 1, k * 1.05, {
      upright: true,
      sway: 0.05,
      haze: 0.02,
    });
    stuff.add('rushes', tall ? W * 0.99 : W * 0.985, tall ? frame.h * 0.72 : H * 0.62, Z - 3.4, k * 0.85, {
      upright: true,
      sway: 0.05,
      flip: true,
      haze: 0.04,
    });
    stuff.add('softblade', W * -0.2, H * (tall ? 0.14 : 1.0), -218.6, k * 0.8, {
      turn: tall ? -0.9 : -0.8,
      bend: 0.5,
      sway: 0.08,
      haze: 0,
      close: 1,
    });
    // the way here: over the fields, and out over the ridge
    for (const [z, y, m] of [
      [-178, 4.6, 0.05],
      [-187, 5.2, 0.056],
      [-197, 6, 0.062],
      [-209, 7.2, 0.07],
    ]) {
      // prettier-ignore
      stuff.stand('paddy', sin(z) * 3, y, z, m, { lit: -1, haze: 0.03, tint: [0, 1.5, 0.9], tall: 0.62, close: 6, mirror: 0, flip: z % 2 > 0 });
      for (let i = 0; i < 7; i++)
        stuff.stand(
          i % 3 ? 'grass' + (i % 3) : 'rushes',
          mix(-9, 9, (i + r()) / 7),
          y + 0.5 + r(),
          z + 0.6,
          0.0075 * mix(0.6, 1.3, r()),
          { upright: true, sway: 0.06, flip: i % 2 > 0, close: 3 },
        );
      perches.push(
        ...Array.from({ length: 7 }, () => ({
          x: mix(-6, 6, r()),
          y: y + mix(-1.2, 2.4, r()),
          z: z + 1 + r(),
          r: mix(0.12, 0.2, r()),
          throws: 1.6,
          group: 0,
        })),
      );
    }

    const [hx, hy] = stuff.at(
      tall ? W * 0.83 : frame.x + frame.w * 0.8,
      tall ? frame.y + frame.h * 0.73 : H * 0.72,
      Z - 5,
    );
    home = { x: hx, y: hy, z: Z - 5, m: k * 0.62 * stuff.metre(Z - 5) };
    const [x, y] = stuff.at(cx, cy, Z);
    lily = { x, y, z: Z, m: k * 1.02 * stuff.metre(Z) };
    const [sx, sy] = stuff.at(
      tall ? W * 0.13 : frame.x + frame.w * 0.13,
      tall ? frame.y + frame.h * 0.655 : H * 0.63,
      Z - 2,
    );
    near = [Z, y];
    shore = [-290, stuff.at(0, line, -290)[1]];
    small = { x: sx, y: sy, z: Z - 2, m: k * 0.42 * stuff.metre(Z - 2) };

    for (let i = 0; i < MANY[level()]; i++) {
      const far = r() < 0.55,
        z = far ? -296 - r() * 4 : Z + mix(-24, 1.6, r()),
        py = far ? line - mix(2, 46, r()) * k : mix(line - 0.1 * H, tall ? frame.y + frame.h : H * 0.96, r()),
        [a, b] = stuff.at(W * r(), py, z);
      perches.push({
        x: a,
        y: b,
        z,
        r: far ? mix(0.45, 0.8, r()) : mix(0.13, 0.22, r()),
        throws: far ? 3.4 : mix(0.8, 1.6, r()),
        group: i % 7 ? 0 : 1,
      });
    }
    host = flies(perches, { seed: 37 });
  }

  // The lily, or what the water makes of it: `side` is -1 there
  function flower(p, t, how, wide, side = 1, lift = 0) {
    const spread = ease(wide);
    RINGS.forEach(([many, long, flat, shut, from], ring) => {
      const E = mix(shut, flat, clip(spread * 1.5 - ring * 0.2));
      for (let i = 0; i < many; i++) {
        const a = ((i + from) / many) * TAU,
          e = E + 0.05 * sin(i * 2.7 + ring),
          x = cos(a) * cos(e),
          y = sin(e) * cos(UP) - sin(a) * cos(e) * sin(UP),
          seen = Math.hypot(x, y),
          front = sin(a);
        // each one bends up at its tip
        const curl = -Math.sign(x || 1) * (0.5 * spread + 0.16) * (0.4 + Math.abs(x)) * (0.4 + 0.6 * cos(e)),
          push = shake * sin(t * 15 + i) * 0.05;
        T.put(
          q['petal' + ring],
          p.x + x * 5 * p.m,
          p.y - side * (y * 3 + lift) * p.m,
          p.z + side * (front * 0.1 + ring * 0.02 - (front > 0.3 ? ring * 0.05 : 0)) + (side < 0 ? -0.4 : 0),
          p.m * long * max(0.24, seen),
          {
            ...how,
            turn: side * (Math.atan2(-y, x) - curl * 0.5 + push),
            bend: side * curl,
            tall: (side * mix(0.72, 1.05, Math.abs(cos(a)))) / max(0.36, seen),
          },
        );
      }
    });
    if (spread > 0.2)
      T.put(
        q.core,
        p.x,
        p.y - side * (10 + lift) * p.m,
        p.z + side * 0.03 + (side < 0 ? -0.4 : 0),
        p.m * spread * 0.92,
        { ...how, tall: side },
      );
  }

  // Fetch runs ahead through the reeds with a jar of light, and wherever she has been they flash together. She only runs
  // when somebody follows. By the water she waits
  function errand(t, u, dt) {
    const go = ease(clip((u - 2.2) / 0.68)),
      p = her,
      e = T.e,
      z = max(home.z, e.z - mix(9.5, 13.5, go)),
      x = mix(e.x - 2.6, home.x, go) + 0.9 * sin(go * TAU),
      moved = Math.hypot(x - p.x, z - p.z);
    if (moved > 0.0005) p.flip = x > p.x;
    p.going += (clip(moved / max(dt, 0.008) / 1.6) - p.going) * min(1, dt * 7);
    p.pace += moved * 0.42;
    Object.assign(p, { x, z, y: mix(bankAt(z), home.y, go ** 4), m: mix(0.0168, home.m, go) });
    const at = robots.trot(p, t, {
      pace: p.pace,
      going: p.going,
      look: p.going < 0.2 ? [0.3 * sin(t * 0.4), 0.2] : [0, 0],
      blink: sin(t * 0.77) > 0.985,
    });
    T.light(at.x, at.y, at.z, 90 * p.m, GOLD, 0.7, { warm: true, throws: 360 * p.m, power: 2.2 });
  }

  const place = {
    from: 2.1,
    to: 3.68,
    quick: 0.05,
    deep: Z,
    paint,
    lay,
    get host() {
      return host;
    },
    at: () => Z + 0.8,
    // how high the water is at that depth: from here it seems to rise towards the far shore
    surface: (z) => mix(near[1], shore[1], (z - near[0]) / (shore[0] - near[0])),
    settle(b, t) {
      host.settle(b, t);
      steps = STEPS;
      open = 1;
      visit = 1;
    },
    step(dt, t, b, pull, u) {
      host.step(dt, t, b, pull);
      step = dt;
      const x = b.at(t);
      // it moves with the flash itself
      if (x < last && Math.abs(u - 3) < 0.3 && steps < STEPS) {
        steps++;
        noise('open');
      }
      last = x;
      const to = steps / STEPS;
      speed += dt * (38 * (to - open) - 7.5 * speed);
      open += dt * speed;
      shake = max(0, shake - dt * 0.9);
      visit += ((steps >= STEPS - 1 ? 1 : 0) - visit) * min(1, dt * 0.55);
    },
    tap() {
      // whoever taps the water helps it along, but no faster than it can open
      if (shake < 0.5 && steps < STEPS) {
        steps++;
        noise('open');
      }
      shake = 1;
      return false;
    },
    draw(t, u) {
      stuff.draw(t);
      T.swarm(host);
      if (u < 3.2) errand(t, u, step);
      if (u < 2.55) return;
      const on = flash(clock.at(t), clock.every),
        bob = sin(t * 0.8) * 1.5,
        wide = clip(open);
      flower(small, t, { haze: 0.03, close: 1 }, wide * 0.45, 1, -bob);
      flower(lily, t, { haze: 0, close: 1, alpha: 0.3, tint: [0.45, 0.6, 0.9] }, wide, -1, bob - 6);
      flower(lily, t, { haze: 0, close: 1 }, wide, 1, bob);
      const m = lily.m;
      // the gold in its middle shines through the petals
      T.light(lily.x, lily.y - 26 * m, lily.z + 0.06, 74 * m, GOLD, wide * (0.1 + 0.5 * on), {
        throws: 150 * m,
        power: 0.75,
        warm: true,
      });
      if (visit > 0.02) {
        const s = ease(visit),
          x = lily.x + (mix(230, 34, s) + sin(t * 0.63) * 34) * m,
          y = lily.y - (mix(330, 166, s) + sin(t * 1.1) * 14 + cos(t * 0.43) * 10) * m,
          beat = 0.5 + 0.5 * sin(t * 7.2),
          flap = mix(0.3, 1, beat),
          tip = 0.24 * sin(t * 0.63 + 1);
        for (const s of [-1, 1])
          T.put(q.wing, x, y + 2 * m, lily.z + 0.4, m * 0.78 * flap, {
            haze: 0,
            close: 1,
            flip: s < 0,
            tall: 1 / flap,
            turn: tip + s * (1 - flap) * 0.35,
            alpha: clip(visit * 6),
          });
        T.put(q.moth, x, y, lily.z + 0.41, m * 0.78, {
          haze: 0,
          close: 1,
          turn: tip,
          alpha: clip(visit * 6),
        });
      }
    },
  };
  return place;
}
