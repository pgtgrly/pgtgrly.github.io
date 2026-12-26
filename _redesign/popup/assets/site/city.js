/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end: a city at night, in layers. The tab switches the lamp off, and the ink was the kind that glows.
import { Pop } from './pop.js';
import { rng, mix, smooth } from './kit/shape.js';
import { sp, put, spring, PI, wavy } from './pop.js';
import { arc, card, rect, circle } from './paper.js';
import { join } from './kit/geo.js';

// from back to front: how far away, how high, which blue, how wide
const LAYERS = [
  [-5.5, 6.9, '#1c2f63', 9.2],
  [-4.2, 5.4, '#24407c', 9.4],
  [-2.9, 4.1, '#2f5596', 9.3],
  [-1.5, 2.9, '#4470b3', 9.4],
  [0, 1.8, '#6590c9', 9.1],
];
// four kinds of roof: a tower with a mast, a dome, a gable, and a flat one. From right to left
const roof = (x, bw, h, kind) => {
  if (kind < 0.3)
    return [
      [0, 0],
      [0.35, 0],
      [0.35, 0.5],
      [0.45, 0.5],
      [0.5, 1],
      [0.55, 0.5],
      [0.65, 0.5],
      [0.65, 0],
      [1, 0],
    ].map(([u, up]) => [x - bw * u, h + up]);
  if (kind < 0.55) return [[x, h], ...arc(x - bw / 2, h, bw * 0.42, 0, 180, 12), [x - bw, h]];
  if (kind < 0.75)
    return [
      [x, h - 0.3],
      [x - bw / 2, h + 0.35],
      [x - bw, h - 0.3],
    ];
  return [
    [x, h],
    [x - bw, h],
  ];
};
// one row of houses: its outline, and where there is light
function street(q, H, W, k) {
  const win = [];
  let x = W;
  const top = [];
  while (x > -W + 0.4) {
    const bw = Math.min(x + W, 0.9 + q() * 1.5),
      h = H * (0.42 + q() * 0.58) * (1 - 0.25 * Math.abs(x / W) * (k ? -1 : 1));
    top.push(...roof(x, bw, h, q()));
    const cols = Math.max(1, Math.floor((bw - 0.25) / 0.36)),
      rows = Math.floor((h - 0.7) / 0.5);
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++)
        if (q() < 0.5) {
          const wx = x - bw + (bw - cols * 0.36) / 2 + i * 0.36 + 0.07,
            wy = 0.45 + j * 0.5;
          if (wx < 0.06 && wx + 0.22 > -0.06) continue;
          win.push([wx, wy, q()]);
        }
    x -= bw;
  }
  return {
    win,
    outline: [[-W, 0], [W, 0], ...top],
  };
}
const lights = (list) =>
  join(
    list.map(([x, y, a]) =>
      card(rect(x, y, 0.22, 0.3), a < 0.12 ? '#ff8a4f' : a < 0.2 ? '#c0f79e' : '#ffd98a', {
        t: 0.02,
        edge: '#ffd98a',
      }),
    ),
  );

// the moon goes over on an arm
function moonrise(p) {
  const mg = join([
    card(circle(0, 0, 1.15, 48), '#fff3d0', { t: 0.07 }),
    ...[
      [-0.35, 0.3, 0.28],
      [0.4, -0.2, 0.36],
      [0.1, 0.62, 0.17],
      [-0.5, -0.45, 0.2],
    ].map(([x, y, r]) => card(circle(x, y, r, 18), '#ecd9a6', { z: 0.07, t: 0.02 })),
  ]);
  const moon = sp(),
    m = p.mesh(mg, p.w.glowMoon);
  p.each((f, dt) => {
    const a = PI * (1 - spring(moon, 0.3 + p.pull * 0.3, dt, 14, 6)),
      x = Math.cos(a) * 6.6;
    m.matrix.copy(p.sky.R4(x)).multiply(put(x, 1.3 + Math.sin(a) * 5.9, -0.6, 0, 0, a - PI / 2));
  });
}
// a paper plane with somewhere to be
function flight(p) {
  const plane = join([
    card(
      [
        [0, 0],
        [2.0, 0.1],
        [0.25, 0.62],
      ],
      '#fffdf6',
      { t: 0.03 },
    ),
    card(
      [
        [0, 0],
        [2.0, 0.1],
        [0.3, -0.2],
      ],
      '#dfe7f2',
      { z: 0.1, t: 0.03 },
    ),
  ]);
  const pm = p.mesh(plane);
  p.each(() => {
    const u = (p.t * 0.055 + 0.35) % 1,
      x = mix(-10.5, 10.5, u),
      y = 7.3 + Math.sin(u * 9) * 0.7;
    pm.matrix.copy(p.sky.R4(x)).multiply(put(x, y, 1.4, 0.3, 0, Math.cos(u * 9) * 0.25, 0.75));
  });
}

export function city(w) {
  const p = new Pop(w, 'city'),
    q = rng(31);
  LAYERS.forEach(([z, H, c, W], k) => {
    const { win, outline } = street(q, H, W, k),
      v = p.v(z, 82, [[outline, c]]);
    for (const s of [-1, 1]) {
      const some = win.filter((a) => a[0] * s > 0);
      if (some.length) p.on(v, lights(some), s, () => put(0, 0, 0.06), w.glow);
    }
    if (k === 0) p.sky = v;
  });
  moonrise(p);
  flight(p);
  p.v(1.0, 82, [
    [wavy(-9.3, 9.3, 0.5, 0.2, 18, 13), '#7fb7a0'],
    [wavy(-9.3, 9.3, 0.26, 0.12, 22, 17), '#a6d3b4', { z: 0.1 }],
  ]);
  p.each((f, dt) => {
    w.dark(smooth(0.3, 0.95, p.pull) * smooth(PI - 0.5, PI - 0.05, f.th), dt);
  });
  p.print = (x, W, H) => {
    x.fillStyle = '#152349';
    x.fillRect(-W, -H, 2 * W, 2 * H);
    const q = rng(8);
    for (let i = 0; i < 210; i++) {
      const s = 0.015 + q() ** 3 * 0.07;
      x.fillStyle = i % 7 ? '#6f86bd' : '#ffe9b0';
      x.beginPath();
      x.arc((q() * 2 - 1) * W, -H + q() * H * (w.tight ? 1.4 : 1.36), s, 0, 7);
      x.fill();
    }
  };
  p.tab(8.6, 2.0, '#fbc64f', 'Switch the lamp off');
  return p;
}
