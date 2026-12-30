/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ledge in the ice where the studio is: Botch turns the crank of a small dynamo, a wire goes from it to the tail of the
// dog, and out comes one orange spark. Above them the ice shows the apps.
import { ICE } from './hide.js';
import { BONES } from './solid.js';
import { shelf, wall } from './ice.js';
import { patch } from './land.js';
import { forms } from './forms.js';
import { posedBotch } from './botch.js';
import { runner } from './runner.js';
import { DOG, dogAtRest } from './dog.js';
import { PARTS } from './gait.js';
import { toys } from './toys.js';
import { WALL } from './path.js';
import { seenFrom } from './stage/flight.js';
import { clip } from './paintbox.js';
import { RAY, SPARK } from './sprites.js';

const { sin, cos, PI, max, min } = Math;
const TURN = -0.72; // he works with half an eye on whoever comes past
// from the dynamo's own directions to his
const reach = (x, y, z) => [x * cos(TURN) - z * sin(TURN), y, x * sin(TURN) + z * cos(TURN)];
const FRONT = -0.55; // how far back on the ledge they stand

function dynamo(share) {
  const f = forms(share),
    IRON = [0.09, 0.12, 0.15],
    BRASS = [0.72, 0.46, 0.16];
  f.ball([0, 0.2, 0], [0.26, 0.17, 0.16], { hue: [0.05, 0.26, 0.28], gloss: 0.5, square: 0.45 });
  f.ball([0, 0.04, 0], [0.3, 0.045, 0.2], { hue: IRON, gloss: 0.7, square: 0.5 });
  for (let i = 0; i < 5; i++)
    f.rod([-0.14 + i * 0.07, 0.39, -0.1], [-0.14 + i * 0.07, 0.39, 0.1], 0.034, 0.034, {
      hue: BRASS,
      gloss: 0.9,
      fine: 9,
    });
  f.rod([0.2, 0.36, 0], [0.2, 0.5, 0], 0.02, 0.016, { hue: IRON, gloss: 0.8 });
  f.ball([0.2, 0.53, 0], 0.036, { hue: [1, 0.45, 0.1], gloss: -1.4 });
  // the wheel with its handle, bone 1: it turns round its own middle
  const ring = Array.from({ length: 25 }, (_, i) => [
    cos((i / 24) * 2 * PI) * 0.17,
    sin((i / 24) * 2 * PI) * 0.17,
    0,
  ]);
  f.tube(ring, 0.019, { hue: BRASS, gloss: 0.9, bone: 1 });
  for (let i = 0; i < 3; i++)
    f.rod([0, 0, 0], ring[i * 8], 0.012, 0.012, { hue: BRASS, gloss: 0.8, bone: 1, fine: 6 });
  f.rod([0.13, 0, 0], [0.13, 0, 0.12], 0.018, 0.022, { hue: [0.8, 0.25, 0.1], gloss: 0.4, bone: 1 });
  return f.done();
}

export function workshop(w) {
  const { hide, hard, white, loose, cut, next } = w,
    toy = toys(w),
    bones = new Float32Array(BONES * 12),
    his = new Float32Array(BONES * 12),
    wire = cut.list(22);
  const pup = runner(DOG, dogAtRest(), { bones: BONES, parts: PARTS, floor: () => 0 });
  let ice,
    snow,
    engine,
    ledge = 3,
    size = 0.85,
    x0 = WALL,
    crank = 0,
    quick = 0,
    wait = 1,
    spark = 0,
    seen = false;
  next.add(() => (engine = hard.load(dynamo(w.how.fine))), { at: 1.6 });
  next.add(
    function* () {
      snow = white.load(yield* patch(WALL - 14, WALL + 14, -3, 10, 0.34, shelf));
    },
    { at: 1.7 },
  );
  const handle = () => [0.13 * cos(crank), 0.36 + 0.13 * sin(crank)];
  return {
    pup,
    toy,
    // where the ledge goes through the window, and what is left for the apps above it
    *fit(s, pose, tall) {
      const eye = seenFrom(pose, s.W, s.H),
        f = s.frames[2],
        px = (x, y, z) => eye.meets(x, y, z);
      const low = f.y + f.h * (tall ? 0.985 : 0.86),
        top = f.y + (tall ? 58 : s.H * 0.1),
        middle = f.x + f.w / 2;
      size = tall ? 0.84 : 0.95;
      ledge = px(middle, low, 0.3)[1];
      x0 = px(middle, low, FRONT)[0];
      const z = -1.05,
        a = px(f.x + f.w * (tall ? 0.09 : 0.1), top, z),
        b = px(f.x + f.w * (tall ? 0.91 : 0.9), low, z);
      const bottom = ledge + (tall ? 1.3 : 1.5) * size,
        h = a[1] - bottom,
        wide = min(b[0] - a[0], h * 1.75);
      yield;
      toy.size({ x: (a[0] + b[0]) / 2, y: bottom + h / 2, w: wide, h, z });
      const again = () =>
        next.add(
          function* () {
            const old = ice;
            ice = yield* hide.load(wall({ x: WALL, ledge, high: ledge + 9.5 }));
            if (old) hide.drop(old);
          },
          { at: 1.8 },
        );
      again();
      pup.size = size;
    },
    spark(strong = 1) {
      spark = 1;
      loose.ember(tip(), strong, 3);
      w.noise('spark');
      quick = 1;
    },
    settle: () => toy.settle(),
    step(s, dt) {
      const { u, t } = s;
      seen = u > 1.6 && u < 2.4;
      if (!seen) return;
      quick = max(0, quick - dt * 0.5);
      spark = max(0, spark - dt * 1.6);
      crank -= dt * (3.2 + 9 * quick + min(6, Math.abs(s.speed) * 4));
      wait -= dt;
      if (wait < 0) {
        wait = 2.9;
        this.spark(0.8);
        quick = 0.2;
      }
      pup.over = 1;
      pup.lift = 0.25 + 0.5 * spark;
      pup.step(dt, 0, { clock: t, look: 1, still: true });
      for (const e of toy.step(dt, (u - 1.7) / 0.6, s.speed)) {
        if (e.what === 'pop' || e.what === 'shatter') {
          loose.fire(e.at, 0.5 + 0.2 * min(3, e.power ?? 1), e.what === 'pop' ? 8 : 4);
          w.noise('ice');
          if ((e.power ?? 0) > 2) w.flick(0.5);
        }
      }
    },
    opaque(s, light) {
      if (!seen) return;
      if (ice) hide.draw(ice, null, { material: ICE, exposure: 1.05 }, light, w.speck);
      if (!engine) return;
      const [hx, hy] = handle(),
        ex = x0 - (0.55 + 0.02) * size;
      bones.fill(0);
      const put = (i, x, y, a) =>
        bones.set(
          [
            cos(a) * size,
            -sin(a) * size,
            0,
            ex + x * size,
            sin(a) * size,
            cos(a) * size,
            0,
            ledge + y * size,
            0,
            0,
            size,
            FRONT,
          ],
          i * 12,
        );
      put(0, 0, 0, 0);
      bones.set(
        [
          cos(crank) * size,
          -sin(crank) * size,
          0,
          ex,
          sin(crank) * size,
          cos(crank) * size,
          0,
          ledge + 0.36 * size,
          0,
          0,
          size,
          FRONT + 0.17 * size,
        ],
        12,
      );
      hard.draw(engine, bones, { glow: 0.7 + spark }, light);
      const bx = -0.44;
      posedBotch(his, {
        at: [ex + bx * size, ledge, FRONT + 0.1 * size],
        turn: TURN,
        size,
        clock: s.t,
        hands: [reach(hx - bx, hy, 0.18), reach(-bx - 0.12, 0.38, 0.0)],
        look: 0.16 - 0.5 * spark,
        nod: 0.12 + 0.05 * sin(crank),
        bob: 0.018 * sin(crank),
        lean: 0.08 + 0.05 * cos(crank),
        blink: s.t % 3.7 < 0.13 ? 1 : 0,
      });
      hard.draw(w.botch(), his, { glow: 1 }, light);
      for (let i = 0; i < PARTS; i++) {
        // he stands to the right of it
        bones.set(pup.out.subarray(i * 12, i * 12 + 12), i * 12);
        bones[i * 12 + 3] += dogX();
        bones[i * 12 + 7] += ledge;
        bones[i * 12 + 11] += FRONT + 0.1;
      }
      hard.draw(w.dog(), bones, { glow: 0.8 + 0.8 * spark }, light);
      toy.solid(light);
    },
    snow: () => seen && snow && white.draw(snow),
    marks(s, marks, dark) {
      if (!seen) return;
      for (const [x, r] of [
        [x0 - 1.0 * size, 0.24],
        [x0 - 0.57 * size, 0.34],
        [dogX() - 0.24 * size, 0.2],
        [dogX() + 0.24 * size, 0.2],
      ])
        marks.flat([x, ledge + 0.045, FRONT + 0.1], [r * 1.2, 0, 0], [0, 0, r * 0.7], dark);
    },
    soft(s, eye) {
      if (!seen) return;
      toy.soft(eye, 0);
      // the wire from the dynamo to the end of his tail, and what comes out of it
      wire.clear();
      const a = [x0 - 0.35 * size, ledge + 0.5 * size, FRONT],
        b = tip(),
        n = 9;
      let p = a;
      for (let i = 1; i <= n; i++) {
        const k = i / n,
          q = [
            a[0] + (b[0] - a[0]) * k,
            a[1] + (b[1] - a[1]) * k - 0.16 * size * sin(PI * k),
            a[2] + (b[2] - a[2]) * k,
          ];
        const d = [(q[0] - p[0]) / 2, (q[1] - p[1]) / 2, (q[2] - p[2]) / 2],
          l = Math.hypot(...d) || 1;
        const lit = clip(1 - Math.abs(k - (1 - spark) * 1.6) * 5) * (spark > 0.3 ? 1 : 0);
        wire.flat(
          [p[0] + d[0], p[1] + d[1], p[2] + d[2]],
          [(-d[1] / l) * 0.02, (d[0] / l) * 0.02, 0],
          [d[0] * 1.15, d[1] * 1.15, d[2]],
          { shape: RAY, hue: lit ? [1, 0.6, 0.2] : [0.5, 0.42, 0.32], alpha: 1, add: lit },
        );
        p = q;
      }
      wire.face(b, (0.07 + 0.22 * spark) * size, {
        shape: SPARK,
        hue: [1, 0.45, 0.08],
        alpha: 0.5 + 0.5 * spark,
        add: 1,
      });
      wire.draw(eye);
    },
    lamp: () => ({ at: tip(), hue: [1.6 * spark, 0.62 * spark, 0.12 * spark], reach: 0.8 }),
  };
  function dogX() {
    return x0 + 0.92 * size;
  }
  function tip() {
    const p = pup.bones[15] ? pup.point(pup.bones[15][1]) : [0, 0.6, 0];
    return [p[0] + dogX(), p[1] + ledge, p[2] + FRONT + 0.1];
  }
}
