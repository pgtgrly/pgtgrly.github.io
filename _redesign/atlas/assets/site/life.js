/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Life on the sheet: birds, ships, weather and lucky signs.
import { state } from './state.js';
import { Pen } from './atlas/pen.js';
import { mix, smooth } from './kit/shape.js';
import { cv, gl, pLine, s } from './stage.js';
import { big, seaAt } from './land.js';
import { stamp, moving, cur } from './printing.js';
import { along, sea, press2 } from './scene.js';

// ---------------------------------------------------------------- what moves on the map
export const loop = (p, t) => {
  const n = p.length,
    i = Math.floor(t),
    f = t - i,
    a = p[(i - 1 + n) % n],
    b = p[i % n],
    c = p[(i + 1) % n],
    d = p[(i + 2) % n],
    h = (k) =>
      0.5 *
      (2 * b[k] +
        (c[k] - a[k]) * f +
        (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f +
        (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f);
  return [h(0), h(1)];
};
export const ship = { t: 0.4, a: 1, x: 0, y: 0, f: 1 },
  whale = { t: 3, gone: 0 },
  vents = [],
  train = { d: 0, v: 1, stop: 0, L: null, puffs: [] };
export function life() {
  const K = big(),
    P = state.L.P,
    l = state.L.L;
  if (l.rose) stamp('rose', l.rose.x, l.rose.y, state.L.small ? 260 : 150, { alpha: 0.85 });
  stamp(
    Math.floor(s.t * 1.4) % 2 ? 'ship' : 'ship2',
    ship.x,
    ship.y - 20 * K + Math.sin(s.t * 1.3) * 1.6,
    92 * K,
    { flip: ship.f, turn: Math.sin(s.t * 1.1) * 0.035, alpha: ship.a },
  );
  stamp('light', ...P.light, 120 * K);
  const w = whale.t % 16,
    [wx, wy] = P.whale;
  if (w < 5)
    stamp('whale', wx + w * 9, wy, 120 * K, { cut: smooth(0, 0.8, w) * smooth(5, 4.2, w) * 0.72 + 0.02 });
  else if (w < 7)
    stamp('tail', wx + 60, wy, 110 * K, { cut: smooth(5, 5.6, w) * smooth(7, 6.2, w) * 0.72 + 0.02 });
  stamp(
    'serpent',
    state.L.small ? 1140 : 1700,
    state.L.stops[2] + (state.L.small ? 260 : 240) + Math.sin(s.t * 0.8) * 3,
    140 * K,
  );
  const f = P.dog,
    sl = s.ran > 0 && s.ran < 1,
    hop = !sl && s.t % 5 < 0.5;
  stamp(
    sl ? 'slide' : s.glee > 0 ? 'cheer' : s.t % 3 < 1.5 ? 'stand' : 'step',
    mix(f[0], f[2], smooth(0, 1, s.ran)),
    mix(f[1], f[3], smooth(0, 1, s.ran)) - (hop ? Math.sin(((s.t % 5) / 0.5) * Math.PI) * 12 : 0),
    state.L.small ? 178 : 118,
    { flip: f[2] > f[0] && sl ? 1 : sl ? -1 : 1 },
  );
  // Botch is on his way, and always will be
  const [vx, vy, R] = P.vol,
    [rx, ry] = P.row || [vx + R * 0.86, vy + R * 1.22];
  stamp('row', rx + Math.sin(s.t * 0.21) * 16, ry + Math.sin(s.t * 0.9) * 2.5, state.L.small ? 176 : 124, {
    turn: Math.sin(s.t * 1.1) * 0.05,
  });
  for (let i = 0; i < 3; i++)
    stamp(
      'gull',
      ((s.t * 16 + i * 40 + 300) % (state.L.SW + 200)) - 100,
      state.L.stops[1] - 40 + Math.sin(s.t * 0.3 + i) * 30 + i * 26,
      (22 - i * 3) * K,
      { turn: Math.sin(s.t * 2 + i) * 0.12 },
    );
  // the train, its smoke, and the sun on the compass
  const pen = new Pen();
  if (l.rose) {
    const a = Math.PI * 1.25 + s.sun + s.lean,
      r = state.L.small ? 142 : 84;
    pen.dot(
      l.rose.x + Math.cos(a) * r,
      l.rose.y + Math.sin(a) * r,
      6 * (state.L.small ? 1.6 : 1),
      [0.95, 0.62, 0.16, 1],
      1.4 * K,
    );
  }
  for (const p of vents)
    pen.dot(p[0], p[1], (4 + p[2] * 7) * (state.L.small ? 1.4 : 1), [
      0.42,
      0.4,
      0.44,
      0.26 * (1 - p[2] / 4) * Math.min(1, p[2] * 3),
    ]);
  if (state.rail && train.L) {
    for (let i = 0; i < 5; i++) {
      const d = train.d - i * 13 * K * train.v,
        a = along(d - 5 * K * train.v),
        b = along(d + 5 * K * train.v);
      pen.line(
        [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b],
        2.7 * K,
        i ? [0.62, 0.2, 0.14, 1] : [0.12, 0.11, 0.13, 1],
      );
    }
    for (const p of train.puffs)
      pen.dot(p[0], p[1], (2 + p[2] * 5) * K, [0.45, 0.43, 0.47, 0.4 * (1 - p[2] / 2.4)]);
  }
  if (pen.i.length) {
    moving.set(new Float32Array(pen.v), new Uint32Array(pen.i));
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    pLine.use({
      uView: [cur.x, cur.y, cur.z, 0],
      uRes: [cv.width, cv.height],
      uSwell: 1,
      uGrow: 1,
      uH: state.hT.t[0],
      uM: state.hT.t[1],
      uSea: seaAt(),
      uMask: 0,
    });
    moving.draw();
  }
}
export const LUCKY = [
    'OTTER',
    'YETI',
    'PICKLE',
    'COMET',
    'NOODLE',
    'WALRUS',
    'BISCUIT',
    'HICCUP',
    'TURNIP',
    'KAZOO',
    'MOTH',
    'WAFFLE',
  ],
  omen = (t) => {
    if (/RAIN|STORM|WET/.test(t)) press2('rain', true);
    if (/SNOW|WINTER|ICE|COLD/.test(t)) {
      s.iceTo = 1;
      s.heal = 14;
    }
    if (/FLOOD|OCEAN/.test(t)) {
      sea.value = 45;
      sea.oninput();
    }
    if (/DRY|DESERT|SUN/.test(t)) {
      press2('rain', false);
      if (/DRY|DESERT/.test(t)) {
        sea.value = -90;
        sea.oninput();
      }
    }
  };
