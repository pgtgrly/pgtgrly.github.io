/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fourth part, the day job: a keyboard to run along, and the talks as slides on a light box.
import { clamp } from './kit/shape.js';
import { at, box, join, paint, pipe } from './kit/geo.js';
import { keyboard } from './keyboard.js';
import { slides } from './slides.js';
import { lightBox } from './light-box.js';
import { stages } from './talks.js';
import { way } from './job-way.js';
const { abs, floor } = Math;

const KEY = 1.9, // how wide a key is
  HIGH = 0.95; // and how high the keyboard
// the keys give way under his feet, and come up again
const springs = ({ keys, kd, kv, nx, kx0, ky }, dt) => {
  for (let i = 0; i < kd.length; i++) {
    kv[i] += (-420 * kd[i] - 26 * kv[i]) * dt;
    kd[i] = clamp(kd[i] + kv[i] * dt, 0, 0.5);
    if (abs(kd[i]) < 0.001 && kv[i] <= 0.001) continue;
    const row = floor(i / nx);
    keys.put(kx0 + ((i % nx) + 0.5) * KEY, ky - (row + 0.5) * KEY, HIGH - 0.375 - kd[i], 0, 0, 0, 1, 1, 1, i);
    keys.dirty = 1;
  }
  if (!keys.dirty) return;
  keys.mesh.instanceMatrix.needsUpdate = true;
  keys.dirty = 0;
};
// the keyboard's cable goes up the desk: he can climb it
const cable = ({ L, D, z, P, x, ky, top }) => {
  const way = [
    [x - P(0.7, 0.3), P(11, 15), 0.2],
    [x - 0.15, P(8.4, 9), 0.2],
    [x, top + 1, 0.16],
    [x + 0.03, (top + ky) / 2, 0.16],
    [x, ky + 1.2, 0.3],
    [x + 0.05, ky + 0.1, 0.42],
  ];
  D.add(paint(pipe(way, 0.15, 10, 90), '#1d1f24', 0.5));
  D.add(join([paint(at(box(0.62, 0.9, 0.5, 0.1), x + 0.05, ky + 0.15, 0.42), '#23262c', 0.5)]));
  L.ladders.push({ x, y0: ky, y1: top + 0.1, zone: z });
};

export function job({ L, D, scene, tall, art, ledge, zone, boxed, P, topOf }) {
  const cx = P(98.8, 49),
    ky = P(-5.3, -7.9),
    z = zone(cx, 0, P(26.8, 13.4), P(16.8, 27.4), { z: HIGH }),
    board = { ky, ...keyboard({ D, scene, art, ledge, P, topOf, cx, z, ky, kp: KEY, kz: HIGH }) },
    laid = slides({ P, cx }),
    { zl, zs, stage } = lightBox({ D, scene, art, ledge, topOf, z, slides: laid }),
    shows = stages({ D, ledge, topOf, z, zs, stage }),
    lb = laid.box;
  z.floor = ky - 2;
  z.sole = (y) => (y < ky + 0.4 ? 'key' : 'glass'); // what he runs on, for the ear
  z.rest = P([cx + 7, -8.6], [cx + 2, -13]);
  z.settle = shows.settle;
  z.tick = (dt, { A, hero }) => {
    springs(board, dt);
    shows.tick(
      dt,
      (s) => A.i === z.i && abs(hero.x - s.X) < s.w / 2 && abs(hero.y + 0.6 - s.Y) < s.h / 2 + 0.6,
    );
  };
  z.height = (x, y) => {
    if (y < ky + 0.35) return HIGH;
    if (x < lb[0] || x > lb[2] || y < lb[1] - 0.3) return 0.1;
    return stage.some((s) => abs(x - s.X) < s.w / 2 && abs(y + 0.5 - s.Y) < s.h / 2 + 0.8) ? zs + 0.01 : zl;
  };
  const cord = P(cx - 7.55, cx - 6.45);
  cable({ L, D, z, P, x: cord, ky, top: stage[0].fy });

  // the words: a yellow note for the job, and a card or a place on the light box for every talk
  const [nx, ny, nw, low] = P([cx - 13.05, 7.5, 5.15, -0.9], [cx - 6.4, 13.6, 12.8, 8.75]);
  D.sheet(nx + nw / 2, (ny + low) / 2, nw, ny - low, 0.06, D.paper([0.98, 0.84, 0.36], {}), {
    lift: 0.6,
    corner: [P(-1, 1), -1],
  });
  boxed(z, '.b-job', nx + 0.42, ny - P(0.5, 0.38), nw - P(0.6, 0.8), {
    z: 0.066,
    fs: P(27, 33),
    h: ny - low - 0.7,
  });
  for (const [i, { card, text }] of laid.list.entries()) {
    if (card) {
      const { x, y, w, h, colour, corner } = card;
      D.sheet(x, y, w, h, 0.05, D.paper(colour, { pat: 2, ox: x - w / 2, oy: y + h / 2 - 0.93 }), {
        lift: 0.25,
        corner,
      });
    }
    boxed(z, `.b-talk${i + 1}`, text.x, text.y, text.w, {
      z: card ? 0.055 : zl + 0.008,
      fs: text.fs,
      h: text.h,
      wait: 0.15 + i * 0.12,
    });
  }
  way({ L, z, cx, P, tall, stage, cord, board, kp: KEY });
}
