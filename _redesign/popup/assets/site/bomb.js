/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's mark, folded: a paper sun, a disc, a bomb that is a honeycomb ball, and a flower at the end of its fuse.
import { V, join } from './kit/geo.js';
import { TAU } from './kit/shape.js';
import { D, PI, put, smoothTop, sp, spring } from './pop.js';
import { both, card, circle, honeycomb, move, rect, round, star, strip } from './paper.js';

const DISC = 4.9, // the middle of the disc
  BOMB = 4.25, // and of the bomb
  ROUND = 2.75, // the bomb's radius
  END = [4.75, 7.45]; // where the fuse ends

// The bomb: tissue leaves that open with the fold behind them, and a crack that is a small fold of its own
function ball(p, v, K, cut) {
  const R = ROUND * K,
    o = honeycomb(R, 40, 9, '#26272e');
  p.group.add(o);
  o.matrixAutoUpdate = false;
  p.each(() => {
    const s = v.s,
      n = V().crossVectors(s.xr, s.c);
    o.matrix.makeBasis(s.xr, s.c, n).setPosition(
      s.o
        .clone()
        .addScaledVector(s.c, BOMB * K)
        .addScaledVector(n, 0.1),
    );
    o.open.value = s.front.th;
  });
  const zigzag = [
      [-0.62, 0.95],
      [-0.02, 0.6],
      [-0.28, 0.22],
      [0.52, -0.02],
      [0.2, -0.4],
      [0.95, -0.98],
      [0.02, -0.52],
      [0.28, -0.14],
      [-0.5, 0.1],
      [-0.2, 0.5],
    ].map(([x, y]) => [x * 1.25, y * 1.25]),
    crack = cut([[zigzag, '#f4f0e6', {}]]).map((g) => p.mesh(g)),
    dir = (s, a) =>
      s.xr.clone().multiplyScalar(Math.cos(a)).addScaledVector(V().crossVectors(s.xr, s.c), Math.sin(a));
  p.each(() => {
    const s = v.s,
      th = s.front.th,
      at = s.o
        .clone()
        .addScaledVector(s.c, (BOMB + 0.75) * K)
        .addScaledVector(dir(s, th / 2), R + 0.02),
      bend = (((PI / 2) * th) / v.rest.front.th) * 1.12;
    crack.forEach((q, i) => {
      const X = dir(s, th / 2 + (i ? -1 : 1) * bend);
      if (!i) X.negate();
      q.matrix.makeBasis(X, s.c, V().crossVectors(X, s.c)).setPosition(at);
    });
  });
  return [o, ...crack];
}

// Its cap, the cord, and the flower that somebody has to pull
function fuse(p, v, K) {
  const cap = join([
      card(move(round(-0.95, -0.42, 1.9, 0.84, 0.16), 1.75, 6.95, -33.5 * D), '#26272e', {
        z: 1.05,
        t: 0.3,
        edge: '#3b3e47',
      }),
      card(move(round(-0.7, -0.5, 1.4, 0.6, 0.1), 1.52, 6.55, -33.5 * D), '#17181c', {
        z: 0.9,
        t: 0.3,
        edge: '#2b2d35',
      }),
    ]).scale(K, K, K),
    cord = card(
      strip(
        smoothTop([
          [1.7, 6.5],
          [2.15, 7.35],
          [2.9, 8.05],
          [3.9, 8.1],
          [END[0], END[1]],
        ]),
        0.28,
      ),
      '#c9a477',
      { z: 1.12, t: 0.08 },
    ).scale(K, K, K),
    petals = (wide, long, c, z, t) =>
      Array.from({ length: 6 }, (_, i) =>
        card(move(round(-wide, 0, 2 * wide, long, wide * 0.96), 0, 0, (i * TAU) / 6), c, { z, t, edge: c }),
      ),
    flower = join([
      petals(0.25, 1.18, '#f4f0e6', 0, 0.09),
      petals(0.4, 1.36, '#15161a', -0.09, 0.07),
      card(circle(0, 0, 0.3, 24), '#ff5a1f', { z: 0.1, t: 0.05 }),
    ]),
    slide = sp(),
    turn = sp(),
    x = () => slide.x * 1.15 * K,
    y = () => slide.x * 0.6 * K;
  const top = p.on(v, cap, 1, () => put(0, 0, 0)),
    line = p.on(v, cord, 1, (dt) => {
      spring(slide, p.pull, dt, 140, 16);
      return put(x(), y(), 0);
    }),
    end = p.on(v, flower, 1, (dt) => {
      spring(turn, p.pull * 2.2 + (p.hot || 0) * Math.sin(p.t * 40) * 0.3, dt, 60, 4);
      return put(
        END[0] * K + x(),
        END[1] * K + y(),
        1.25 * K,
        0.1 * Math.sin(p.t * 1.3),
        0.16 * Math.sin(p.t),
        turn.x + Math.sin(p.t * 0.8) * 0.06,
        K * 1.12 * (1 + (p.hot || 0) * 0.12 * Math.sin(p.t * 33)),
      );
    });
  p.handle(end, {
    kind: 'pull',
    axis: () => v.s.xr.clone().multiplyScalar(0.84).addScaledVector(v.s.c, 0.54),
    length: 1.6 * K,
    label: 'Pull the fuse',
    size: 1.5,
  });
  return { pieces: [top, line, end], end };
}

export function bomb(p, z, K) {
  const cut = (art) => both(art).map((g) => g && g.scale(K, K, K)),
    sun = (n, a, b, c, at) => [star(0, DISC, a, b, n), c, { z: at }],
    rays = p.v(z - 0.6, 80, cut([sun(18, 6.7, 4.9, '#ffd465', -0.3)])),
    v = p.v(
      z,
      80,
      cut([
        [circle(0, DISC, 4.75, 72), '#f4f0e6', { z: -0.1 }],
        [circle(0, DISC, 4.12, 72), '#ff5a1f', { z: 0.02 }],
        [rect(-2.6, 0, 5.2, 0.7), '#f4f0e6', { z: -0.1 }],
      ]),
    ),
    body = ball(p, v, K, cut),
    line = fuse(p, v, K),
    flash = p.v(
      z + 0.2,
      80,
      cut([
        sun(16, 8.2, 4.6, '#ffd465', 0.1),
        sun(14, 6.1, 3.5, '#ff5a1f', 0.3),
        sun(12, 4.0, 2.2, '#f4f0e6', 0.5),
      ]),
    );
  p.star = line.end;
  return {
    v,
    K,
    DISC,
    BOMB,
    ROUND,
    all: [rays.L, rays.R, v.L, v.R, ...body, ...line.pieces],
    flash: [flash.L, flash.R],
    end: line.end,
  };
}
