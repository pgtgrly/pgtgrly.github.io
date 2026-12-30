/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first place: a hill across the rice fields, on a night without a moon. Hundreds of lights in its trees, each in its own
// time, until they agree. Then for a moment they are a name.
import { nameRows } from '../words.js';
import { random, mix, sin, clip, max, min } from '../paintbox.js';
import { copse, ridge, paddy, hut, bank, wisp } from '../paint/hill.js';
import { written } from '../lettering.js';
import { flies } from '../flies.js';
import { things } from '../things.js';
import { WARM } from '../moods.js';

const HILL = -58, // where the name stands
  MANY = { full: [520, 620], light: [270, 90], still: [270, 90] }; // lights of the name, and others

export function hills(tools) {
  const { S, T, s, level } = tools,
    q = tools.flora.q, // the trees and the water are seen again further on
    stuff = things(T, q),
    { add, at: world } = stuff;
  let host = null,
    lamp = null,
    title = null,
    foot = 0;

  // what is painted, a piece at a time
  function* paint() {
    const box = (name, w, h, draw, how) =>
      (q[name] = S.paint(w, h, draw, { corner: true, ax: 0.5, ay: 1, ...how }));
    for (let i = 0; i < 4; i++) {
      box('copse' + i, 250, 150, (c) =>
        copse(c, 250, 150, 11 + i * 7, { palms: i % 2, stems: i > 1 ? 1 : 0 }),
      );
      yield;
    }
    box('ridge', 700, 110, (c) => ridge(c, 700, 110, 2.1), { fine: 0.7 });
    box('ridge2', 700, 90, (c) => ridge(c, 700, 90, 5.3), { fine: 0.7 });
    yield;
    const w = min(760, ((s.W / s.H) * 820 + 80) | 0);
    box('paddy', w, 200, (c) => paddy(c, w, 200, 4), { ay: 0 });
    yield;
    box('bank', 520, 170, (c) => bank(c, 520, 170, 3));
    yield;
    box('wisp', 520, 150, (c) => wisp(c, 520, 150, 8), { ax: 0, ay: 0, fine: 0.16 });
    q.hut = S.paint(100, 92, (c) => hut(c, 1), { ax: 0.5, ay: 0.94 });
  }

  function lay({ path, title: frame }) {
    const eye0 = path.eye(0);
    stuff.from(eye0);
    const { W, H } = eye0,
      r = random(77),
      tall = W < H * 1.05;
    // the hill: its crest, and where it stands in the water
    title = frame;
    foot = tall ? mix(title.y + title.h, H, 0.34) : max(H * 0.62, title.y + title.h * 1.12);
    const high = foot - title.y + (tall ? 0.03 : 0.05) * H;
    place.horizon = (title.y + 10) / H;
    // the trees that the name stands before are the darkest ones, or its lights could not be told from what they light
    const shade = (x, y, r) => {
      const away = Math.hypot(
          max(0, title.x - x, x - title.x - title.w) / 50,
          max(0, title.y - y, y - title.y - title.h) / 34,
        ),
        b = mix(0.2, 1, clip(away));
      return [b * mix(0.84, 1.08, r()), b, b * mix(0.84, 1.1, r())];
    };
    const crest = (x) =>
      foot - high * (0.66 + 0.34 * Math.exp(-(((x / W - 0.46) / 0.42) ** 2)) + 0.05 * sin((x / W) * 9));
    add('ridge2', W * 0.36, foot - high * 0.62, -420, max(1, W / 520), { haze: 0.8 });
    add('ridge', W * 0.62, foot - high * 0.5, -260, max(1, W / 560), { haze: 0.62 });
    const k = max(0.82, min(1.35, H / 900)),
      wide = 250 * k,
      rows = Math.ceil(high / (46 * k));
    for (let i = 0; i <= rows; i++) {
      const t = i / rows;
      for (
        let j = 0, x = -wide * mix(0.1, 0.4, r());
        x < W + wide * 0.5;
        x += wide * mix(0.5, 0.68, r()), j++
      ) {
        const y = mix(crest(x) + 112 * k, foot + 6, t ** 0.86);
        add('copse' + Math.floor(r() * 4), x, y, HILL - 8 + 9 * t, k * mix(0.88, 1.12, r()), {
          flip: r() < 0.5,
          haze: mix(0.42, 0.05, t),
          tint: shade(x, y - 60 * k, r),
          close: 14,
        });
      }
    }
    for (let x = -20 * k, i = 0; x < W + 40; x += mix(26, 48, r()) * k, i++) {
      add(
        'grass' + (i % 3),
        x,
        foot + mix(2, 9, r()) * k,
        HILL + 6 + (i % 5) * 0.1,
        k * mix(0.16, 0.3, r()),
        {
          upright: true,
          haze: 0.05,
          close: 9,
          flip: r() < 0.5,
          tint: [0.8, 0.86, 1],
        },
      );
    }
    for (const x of [-0.25, 0.3, 0.7])
      add('wisp', W * x - 200 * k, foot - 62 * k, HILL + 7, k * mix(1, 1.3, r()), {
        haze: 1,
        alpha: 0.5,
        close: 14,
        drift: r() * 9,
      });
    // in front of every tree that reaches up to there
    const row = (py, px) => HILL - 7 + 9 * clip((py + 118 * k - crest(px)) / (foot - crest(px))) ** 1.16;
    for (let i = 0; i < 4; i++)
      add(
        'wisp',
        W * (r() - 0.15) - 260 * k,
        mix(foot - high * 0.9, foot - 60, 0.1 + i * 0.27),
        HILL - 6 + i * 2.2,
        k * mix(1.1, 1.7, r()),
        { haze: 1, alpha: 0.4, close: 14, drift: r() * 9 },
      );
    // the fields. The hill stands in them upside down
    const deep = (tall ? 0.33 : 0.36) * H,
      field = (W * 1.36) / q.paddy.w;
    add('paddy', W / 2, foot - 6 * k, -36, field, {
      lit: -1,
      haze: 0.04,
      tint: [0, tall ? 1.5 : 1.7, 1],
      tall: deep / 200 / field,
      close: 9,
      mirror: 6,
    });
    for (const [t, z, s] of [
      [0.72, -29, 1.2],
      [1.5, -23, 1.3],
      [2.3, -17.5, 1.4],
    ])
      // prettier-ignore
      add('paddy', W * (0.5 + 0.1 * (s - 1.3)), foot + deep * t, z, field * s, { lit: -1, haze: 0.02, tint: [0, 1.5, 1], tall: (deep / 200 / field) * 1.15, close: 7, mirror: 6, flip: s === 1.3 });
    const hx = tall ? W * 0.83 : W * 0.84,
      hy = foot + deep * 0.13;
    add('hut', hx, hy, -35, k * 0.66, { haze: 0.05, close: 8 });
    const [lx, ly] = world(hx - 1, hy - 19 * k, -34.9);
    lamp = { x: lx, y: ly, z: -34.9 };
    add('palm', hx + 32 * k, hy + 3, -35.4, k * 0.9, { haze: 0.05, close: 8, sway: 0.02, upright: true });
    add('palm', W * 0.07, foot + deep * 0.05, -40, k * 0.78, {
      haze: 0.08,
      close: 8,
      flip: true,
      sway: 0.02,
      upright: true,
    });
    // the near bank, and what grows on it right before us
    const many = tall ? 7 : 15;
    add('bank', W / 2, H + 12, -7, max(1.02, (W * 1.2) / 520), {
      haze: 0,
      close: 3,
      tall: (0.24 * H) / 170 / max(1.02, (W * 1.2) / 520),
    });
    for (let i = 0; i < many; i++) {
      const x = W * mix(-0.04, 1.04, (i + r() * 0.6) / many),
        side = Math.abs(x / W - 0.5) * 2;
      add(
        'grass' + (i % 3),
        x,
        H * mix(1.04, 1.09, r()),
        -5.5 - r(),
        k * mix(0.6, 0.95, r()) * mix(0.55, 1.2, side),
        { upright: true, sway: 0.09, haze: 0, flip: r() < 0.5 },
      );
    }
    add('heart', -W * 0.03, H * 0.97, -3.6, k * 0.8, { turn: -0.62, sway: 0.07, haze: 0 });
    add('heart', W * 1.03, H * 1.0, -3.2, k * 0.86, { turn: 3.75, sway: 0.07, haze: 0 });
    add('softblade', W * 1.2, H * 0.05, -1.6, k * 0.95, {
      turn: 2.2,
      bend: 0.5,
      sway: 0.08,
      haze: 0,
      close: 1,
    });
    add('softheart', -W * 0.16, H * 0.56, -1.4, k * 0.72, { turn: 0.9, sway: 0.08, haze: 0, close: 1 });
    add('fern', -W * 0.1, H * 0.1, -2.9, k * 0.8, { turn: 0.2, bend: 0.4, sway: 0.08, haze: 0 });

    /* ---- the lights ---- */
    const [mine, others] = MANY[level()],
      text = written(W < H * 1.05 ? nameRows : [nameRows.filter(Boolean).join(' ')], title, mine),
      perches = [];
    for (const [px, py] of text.dots) {
      // from here they stand in one plane. From anywhere else they don't
      const z = row(py, px) + 1.2 * r(),
        [x, y] = world(px, py, z);
      perches.push({ x, y, z, r: 0.62 * mix(0.88, 1.16, r()), throws: 1.05, group: 0 });
    }
    const near = text.gap * 2.1;
    for (let i = 0, tries = 0; i < others && tries < 9000; tries++) {
      const px = W * mix(-0.1, 1.1, r()),
        low = r() < 0.3,
        py = low ? mix(foot, H * 0.93, r()) : mix(crest(px) + 4, foot, r());
      if (!low && text.dots.some(([a, b]) => Math.abs(a - px) < near && Math.abs(b - py) < near)) continue;
      const z = low ? mix(-30, -7, r()) : row(py, px) + r(),
        [x, y] = world(px, py, z);
      perches.push({
        x,
        y,
        z,
        r: (low ? 0.24 : 0.42) * mix(0.75, 1.2, r()),
        throws: low ? 1.3 : 1.6,
        group: low ? 0 : 1,
      });
      i++;
    }
    // the very first: over the water, near us and all alone
    for (const [x, y, z, m] of [
      [0.3, 0.27, -19, 0.42], [0.7, 0.36, -19, 0.36],
    ]) {
      // prettier-ignore
      const [a, b] = world(W * x, foot + deep * y, z);
      perches.push({ x: a, y: b, z, r: m, throws: 2.6, group: 0 });
    }
    host = flies(perches, { seed: 5 });
    host.text = text;
  }

  const place = {
    horizon: 0.3,
    paint,
    lay,
    get host() {
      return host;
    },
    // 0 where it can't be seen, for whoever would work for it in vain
    from: 0,
    to: 0.72,
    // the rice fields are nearer than the hill
    at: (y) => (y > foot ? -20 : HILL + 2),
    settle: (b, t) => host?.settle(b, t),
    begin() {
      // the first one is in the wrong place: over the water, away from all the others
      const n = host.n,
        name = MANY[level()][0];
      host.wake(0.72, 1.0, [
        [n - 2, 0.22],
        [n - 1, 0.6],
        [Math.floor(name * 0.4), 0.66],
        [name + 3, 0.7],
        [n - 6, 0.76],
      ]);
    },
    step(dt, t, b, pull) {
      host.step(dt, t, b, pull);
    },
    draw(t) {
      stuff.draw(t);
      T.swarm(host);
      const f = 0.9 + 0.1 * sin(t * 7.3) * sin(t * 4.1);
      T.light(lamp.x, lamp.y, lamp.z, 1.5, WARM, 0.62 * f, { warm: true, throws: 4.6, power: 0.75 });
    },
  };
  return place;
}
