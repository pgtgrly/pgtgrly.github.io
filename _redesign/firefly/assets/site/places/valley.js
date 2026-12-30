/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From the last ridge: the whole valley as far as one can see, dark, waiting. On one beat all of it flashes, and the name
// stands on the slope and in the water. On the next one, only the stars do it. Then nothing, and then one spark, in the
// wrong place. Everybody who tapped on the way sits here among them, in gold.
import { nameRows } from '../words.js';
import { random, mix, sin, clip, max, min, ease, PI } from '../paintbox.js';
import { WATER, specks } from '../paint/hill.js';
import { botchBack, fetchBack } from '../paint/pair.js';
import { written } from '../lettering.js';
import { flies } from '../flies.js';
import { things } from '../things.js';
import { flash } from '../beat.js';
import { BODY, GOLD, WARM } from '../moods.js';

const Z = -318, // the ridge they sit on
  LAKE = -372,
  SLOPE = -470,
  ROUND = 8, // beats, and it begins again
  NAME = { full: 340, light: 170, still: 170 },
  MANY = { full: 140, light: 46, still: 46 },
  STAR = [0.8, 0.9, 1];

export function valley(tools) {
  const { S, T, level, clock, mine, robots, noise } = tools,
    q = Object.create(tools.flora.q),
    stuff = things(T, q);
  let host = null,
    name = null,
    patches = [],
    huts = [],
    him = null,
    her = null,
    wrong = null,
    gold = [],
    beats = 0,
    last = 0,
    here = 0;

  function* paint() {
    for (let i = 0; i < 3; i++)
      q['specks' + i] = S.paint(210, 60, (c) => specks(c, 210, 60, 5 + i * 9, 80), {
        corner: true,
        ax: 0.5,
        ay: 0.5,
        fine: S.fine * 1.1,
      });
    q.lake = S.paint(24, 24, (c) => { c.fillStyle = WATER; c.beginPath(); c.ellipse(12, 12, 11.6, 11.6, 0, 0, 7); c.fill(); }, { corner: true, ax: 0.5, ay: 0, fine: 3 }); // prettier-ignore
    yield;
    q.botchBack = S.paint(118, 156, botchBack, { ax: 0.5, ay: 0.97 });
    q.fetchBack = S.paint(88, 116, fetchBack, { ax: 0.5, ay: 0.97 });
    yield* robots.paint();
  }

  function lay({ path, frame, words }) {
    const e = path.eye(4),
      { W, H } = e,
      r = random(127),
      tall = W < H * 1.05;
    stuff.from(e);
    const k = tall ? min(frame.h / 370, W / 370) : min(H / 700, W / 1250),
      high = tall ? frame.y + frame.h : H,
      horizon = high * (tall ? 0.36 : 0.4),
      foot = high * (tall ? 0.7 : 0.64),
      near = tall ? high * 0.93 : H * 0.86;
    place.horizon = (horizon + 8) / H;
    const wide = max(W, 700 * k),
      climb = [];
    // one ridge behind the other, up to where the sky begins
    patches = [];
    const LAYERS = 6;
    for (let i = 0; i < LAYERS; i++) {
      const t = i / (LAYERS - 1),
        z = mix(-900, SLOPE - 12, t ** 0.7),
        y = mix(horizon + 10 * k, foot - 6 * k, t ** 1.25),
        s = (wide * mix(1.15, 1.6, r())) / 700;
      stuff.add(i % 2 ? 'ridge' : 'ridge2', W * mix(0.3, 0.7, r()), y + mix(26, 60, t) * k, z, s, {
        haze: mix(0.82, 0.22, t),
        flip: r() < 0.5,
        tall: mix(0.7, 1.25, t),
        close: 9,
        tint: [mix(0.8, 0.62, t), 0.8, 1],
      });
      const many = Math.ceil((tall ? 3 : 7) + t * 2);
      for (let j = 0; j < many; j++) {
        const x = W * mix(-0.02, 1.02, (j + r()) / many),
          py = y + mix(2, 22, r()) * k * (0.5 + t);
        const [a, b] = stuff.at(x, py, z + 1);
        // it takes the flash a moment to get there
        patches.push({
          q: 'specks' + ((i + j) % 3),
          x: a,
          y: b,
          z: z + 1,
          m: k * mix(0.42, 1.05, t) * stuff.metre(z + 1),
          late: (1 - t) * 0.16 + 0.02 * r(),
          bright: mix(0.8, 1, t),
          flip: r() < 0.5,
          r: 74 * k * mix(0.4, 1, t) * stuff.metre(z + 1),
        });
      }
    }
    // the slope that carries the name is wooded, and stands in the lake
    for (let row = 0; row < 3; row++)
      for (let x = -60 * k; x < W + 120 * k; x += mix(74, 124, r()) * k) {
        const py = mix(foot - 26 * k, foot + 3 * k, row / 2);
        stuff.add('copse' + Math.floor(r() * 4), x, py, SLOPE + row * 3, k * mix(0.4, 0.62, r()), {
          haze: mix(0.24, 0.12, row / 2),
          flip: r() < 0.5,
          close: 9,
          tint: [0.5, 0.56, 0.7],
        });
      }
    stuff.add('lake', W * 0.5, foot - 5 * k, LAKE, (wide * 1.7) / 24, {
      lit: -1,
      haze: 0,
      tint: [0, 1.05, 0.5],
      tall: ((near - foot) * 1.0) / (wide * 1.7),
      close: 9,
      mirror: 5 * k,
    });
    const [, ly] = stuff.at(0, foot, LAKE);
    place.water = ly;
    // three huts at the shore. Somebody is awake
    huts = [
      [0.13, 0.05, 0.3],
      [0.21, 0.08, 0.26],
      [0.89, 0.07, 0.34],
    ].map(([x, y, s]) => {
      // prettier-ignore
      const px = W * x,
        py = foot + (near - foot) * y,
        it = stuff.add('hut', px, py, LAKE + 6, k * s, { haze: 0.06, close: 8 });
      return { x: it.x, y: it.y - 26 * it.m, z: it.z + 0.2, r: 30 * it.m };
    });
    // the near bank of the lake
    for (let i = 0; i < 9; i++)
      stuff.add(
        'copse' + (i % 4),
        W * mix(-0.1, 1.1, (i + r() * 0.8) / 9),
        near + 26 * k,
        -344 - (i % 3),
        k * mix(0.42, 0.62, r()),
        { haze: 0.03, flip: i % 2 > 0, close: 6, tint: [0.62, 0.66, 0.8] },
      );
    for (let i = 0; i < 3; i++)
      stuff.add('wisp', W * (i * 0.4 - 0.3), foot - 40 * k, LAKE - 1, k * 1.1, {
        haze: 1,
        alpha: 0.34,
        close: 14,
        drift: r() * 9,
      });
    // the hill we have come up, seen from behind it: trees that one passes on the last part of the way
    for (let row = 0; row < 10; row++) {
      const z = -250 - row * 6,
        y = 5 - row * 1.62;
      for (let i = 0; i < 6; i++)
        stuff.stand(
          'copse' + ((i + row) % 4),
          (i - 2.5) * 5.4 + (row % 2) * 2.4 + r(),
          y + r() * 0.9,
          z - r(),
          0.036,
          { close: 8, flip: r() < 0.5, haze: 0.05 },
        );
      stuff.stand('slope', (row % 2) * 2, y - 1.4, z + 1.2, 0.055, { close: 8, haze: 0.04 });
      climb.push(
        ...Array.from({ length: 6 }, () => ({
          x: mix(-8, 8, r()),
          y: y - mix(0.5, 5, r()),
          z: z + 1 + r() * 2,
          r: mix(0.14, 0.24, r()),
          throws: 2.4,
          group: 0,
        })),
      );
    }

    // and what grows at its foot, by the water
    for (let i = 0; i < 18; i++) {
      const at = (i + r() * 0.8) / 18 - 0.5,
        upright = i % 3 !== 1;
      stuff.stand(['grass0', 'fern', 'grass1', 'grass2', 'heart', 'palm'][i % 6], at * 15, 5 + r() * 1.4 - (upright ? 0 : 0.8), -242 - (i % 4) * 1.6, mix(0.012, 0.019, r()), upright ? { upright, sway: 0.07, close: 3, flip: i % 2 > 0 } : { turn: -PI / 2 + at * 2.4, bend: at * 1.4, sway: 0.06, close: 3 }); // prettier-ignore
      if (i % 2)
        climb.push({ x: at * 13, y: 3.4 + r() * 2.4, z: -241 - r() * 4, r: 0.17, throws: 2.2, group: 0 });
    }

    /* ---- the ridge under us, with the two of them ---- */
    const sk = max(W * 1.12, 520 * k) / 600;
    const deep = H - near + words.h + H * 0.4;
    for (let y = 0, i = 0; y < deep; y += 176 * sk, i++)
      stuff.add('slope', W * 0.5, near + 8 * k + y, Z - 0.5 + i * 0.03, sk, {
        haze: 0,
        close: 1.2,
        flip: i % 2 > 0,
      });
    const seat = (x, y, s) => {
      const [a, b] = stuff.at(x, y, Z);
      return { x: a, y: b, z: Z, m: s * stuff.metre(Z), how: { haze: 0, close: 1.2 } };
    };
    const hx = tall ? W * 0.27 : W * 0.3;
    him = seat(hx, near + 11 * k, k * 0.66);
    her = seat(hx + 78 * k, near + 14 * k, k * 0.66);
    for (let i = 0; i < 14; i++) {
      const x = W * mix(-0.03, 1.03, (i + r() * 0.7) / 14);
      if (Math.abs(x - hx - 36 * k) < 78 * k) continue;
      stuff.add(
        'grass' + (i % 3),
        x,
        near + mix(14, 26, r()) * k,
        Z + 0.2 + r() * 0.3,
        k * mix(0.24, 0.46, r()),
        { upright: true, sway: 0.09, haze: 0, flip: r() < 0.5 },
      );
    }
    if (!tall)
      stuff.add('softblade', W * -0.2, H * 0.9, -308.4, k * 0.8, {
        turn: 0.7,
        sway: 0.08,
        haze: 0,
        close: 1,
      });

    /* ---- the name on the slope, the same in the lake and in the sky ---- */
    const box = tall ? { x: W * 0.07, w: W * 0.86 } : { x: W * 0.05, w: W * 0.49 },
      rows = tall ? nameRows : [nameRows.filter(Boolean).join(' ')],
      tallest = (foot - horizon) * (tall ? 0.94 : 0.72);
    const text = written(rows, { ...box, y: foot - tallest - 15 * k, h: tallest }, NAME[level()], {
      lead: 0.86,
      seed: 9,
    });
    name = text.dots.map(([px, py], i) => {
      const [x, y] = stuff.at(px, py, SLOPE + 8),
        [wx, wy] = stuff.at(px, foot + (foot - py) * 0.62, LAKE + 1),
        sky = tall ? 0.62 : 0.8;
      return {
        x,
        y,
        wx,
        wy,
        sx: tall ? W / 2 + (px - W / 2) * 0.82 : px,
        sy: horizon * 0.86 - (foot - py) * sky,
        late: r() * 0.05,
        big: mix(0.9, 1.15, r()),
        turn: i,
      };
    });
    const [ox, oy] = stuff.at(W * (tall ? 0.8 : 0.64), near - 46 * k, Z - 3);
    wrong = { x: ox, y: oy, z: Z - 3 };
    // places for those who were tapped into being
    gold = Array.from({ length: 26 }, (_, i) => {
      const z = i % 3 ? Z + mix(-5, 0.6, r()) : LAKE + 10,
        [x, y] = stuff.at(
          W * mix(0.04, 0.96, r()),
          i % 3 ? near - mix(-6, 70, r()) * k : foot - mix(0, 30, r()) * k,
          z,
        );
      return { x, y, z };
    });
    const perches = [];
    for (let i = 0; i < MANY[level()]; i++) {
      const z = Z + mix(-26, 0.8, r()),
        [x, y] = stuff.at(W * r(), near + mix(-52, 60, r()) * k, z);
      perches.push({ x, y, z, r: mix(0.12, 0.2, r()), throws: mix(0.9, 1.6, r()), group: 0 });
    }
    host = flies([...perches, ...climb], { seed: 41 });
  }

  // how much of a beat's flash the whole valley gives
  const all = () => [1, 0.34, 0.22, 0.5, 0, 0.2, 0.5, 0.8][beats % ROUND];

  const place = {
    from: 3.2,
    to: 9,
    deep: Z,
    horizon: 0.4,
    water: 0,
    paint,
    lay,
    get host() {
      return host;
    },
    at: () => Z + 0.8,
    settle(b, t) {
      host.settle(b, t);
      beats = 0;
      here = 9;
      last = b.at(t);
    },
    step(dt, t, b, pull, u) {
      host.step(dt, t, b, pull);
      const x = b.at(t),
        near = u > 3.86;
      here = near ? here + dt : 0;
      // counted half a beat before the flash
      if (last < 0.5 && x >= 0.5) {
        beats = here < 0.4 ? ROUND - 2 : beats + 1;
        if (here && beats % ROUND === 0) noise('valley');
      }
      last = x;
    },
    draw(t, u) {
      stuff.draw(t);
      const e = T.e,
        x = clock.at(t),
        every = clock.every,
        n = beats % ROUND,
        much = all(),
        on = flash(x, every);
      for (const p of patches) {
        const late = (((x - p.late / every) % 1) + 1) % 1,
          b = flash(late, every) * much * p.bright;
        if (b < 0.01) continue;
        T.put(q[p.q], p.x, p.y, p.z, p.m, { alpha: b, glow: 1, flip: p.flip, close: 9 });
        T.light(p.x, p.y, p.z, 0.1, BODY, 0, {});
        const k = e.scale(p.z);
        tools.L.lamp(e.px(p.x, p.z), e.py(p.y, p.z), p.r * k * 1.5, b * 0.2, 1, false);
        // and in the water
        if (p.bright > 0.8)
          T.put(
            q[p.q],
            p.x,
            p.y + 2 * (place.water - p.y),
            LAKE + 2,
            p.m * (e.F / e.scale(LAKE + 2) / (e.F / e.scale(p.z))),
            { alpha: b * 0.2, glow: 1, flip: p.flip, tall: -0.6, close: 9 },
          );
      }
      const f = 0.92 + 0.08 * sin(t * 6.1);
      for (const h of huts)
        T.light(h.x, h.y, h.z, h.r * 2.4, WARM, 0.55 * f, {
          warm: true,
          throws: h.r * 7,
          power: 0.6,
          least: 4,
        });

      if (n === 0 && on > 0.004)
        for (const p of name) {
          T.light(p.x, p.y, SLOPE + 9, 2.1 * p.big, BODY, on * 1.1, { throws: 3, power: 0.09, least: 2.6 });
          T.light(p.wx + sin(t * 2.3 + p.wy * 1.7) * 0.28, p.wy, LAKE + 1.4, 1.3 * p.big, BODY, on * 0.15, {
            least: 2.6,
          });
        }
      // the stars only do it once, and slowly
      if (n === 1 || (n === 0 && x > 0.6 && x < 1)) {
        const s = n === 1 ? x : x - 1,
          b = ease(clip((s + 0.02) / 0.3)) * (1 - ease(clip((s - 0.66) / 0.3)));
        if (n === 1 && b > 0.01)
          for (const p of name) {
            const py = p.sy - (e.y + 13) * 2;
            S.spark(p.sx, py, 4.6 * p.big, STAR, b * (0.72 + 0.28 * sin(t * 5 + p.turn)) * T.hush(p.sx, py), {
              far: 1,
              z: 1500,
            });
          }
      }
      // one, in the wrong place
      const lone = n === 4 ? flash(x, every) : 0;
      if (lone) T.light(wrong.x, wrong.y, wrong.z, 0.3, BODY, lone, { throws: 2.4, power: 0.9 });
      T.swarm(host, u > 3.9 ? max(0.25, much) : 1);
      if (u > 3.5) {
        mine.list.forEach((_, i) => {
          const p = gold[i % gold.length],
            far = p.z < Z - 20;
          T.light(p.x, p.y, p.z, far ? 1.5 : 0.24, GOLD, max(on, 0.22), {
            warm: true,
            throws: far ? 5 : 1.6,
            power: 0.7,
            least: 4,
          });
        });
        const put = (s, p, dx, dy, up, how) =>
          T.put(q[s], p.x + dx * p.m, p.y + dy * p.m, p.z + up, p.m, { ...p.how, ...how });
        const nod = 0.05 * sin(t * 0.7),
          wag = 0.5 + 0.5 * on;
        put('wire', her, 0, -6, -0.02, { turn: -2.5 + 0.2 * sin(t * 2), bend: 0.8 * wag * sin(t * 11) });
        put('fetchBack', her, 0, 0, 0, {});
        put('pricked', her, 17, -102, -0.01, { turn: 0.12 });
        put('floppy', her, -20, -100, 0.02, { turn: 2.1 + 0.1 * sin(t * 1.9), bend: -0.5 });
        put('botchBack', him, 0, 0, 0.01, { turn: nod * 0.4 });
        put('antenna', him, 9, -144, 0.005, { lean: nod });
        // one of them has sat down on him
        T.light(him.x + 6 * him.m, him.y - 189 * him.m, Z + 0.1, 0.2, BODY, max(0.24, on), {
          throws: 1.7,
          power: 0.8,
        });
      }
    },
  };
  return place;
}
