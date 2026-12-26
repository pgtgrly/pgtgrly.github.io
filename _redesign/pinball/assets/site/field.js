/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything on the table that stops a ball, throws it or feels it, built from the places in table.js.
import { Bat, Field, Wire } from './ball.js';
import {
  ARCH,
  BALL,
  BOMB,
  RAMP,
  SAUCER,
  SPINNER,
  SHOOTER,
  WIDE,
  bumpers,
  flippers,
  gate,
  guides,
  hoops,
  islands,
  lanes,
  rails,
  ramps,
  targets,
  wires,
} from './table.js';

const RUBBER = 0.39; // from the middle of a post to the outside of its rubber
export const HOME = [9.36, 19.0]; // where a ball waits to be sent up

// up a ramp and in front of its city; there the ball waits, then rolls on along the wires
const { near, top, high, wide } = RAMP;
const climb = ({ x }) => [
  [x, BALL, near],
  [x, BALL + high * 0.02, near - 0.08],
  [x, BALL + high, top],
  [x, BALL + high, 1.62],
];
const leave = ({ x }) => {
  const line = [[x, BALL + high, 1.62], ...wires.filter(([wx], i) => i || wx > x + 0.1)];
  // round corners: every place is the middle of its neighbours
  return line.flatMap((p, i) =>
    i && i < line.length - 1 ? [p.map((v, k) => (2 * v + line[i - 1][k] + line[i + 1][k]) / 4)] : [p],
  );
};

export function field(feels = {}) {
  const f = new Field();
  const TALL = { high: 99 }; // nothing flies over the sides: the glass is there
  // the outside
  f.line([[-WIDE, 22], [-WIDE, ARCH.z], ...rails.arch, [WIDE, ARCH.z], [WIDE, 22]], 0.035, 'steel', TALL);
  f.line(rails.shooter, 0.17, 'wood', TALL);
  f.wall([SHOOTER, 19.6], [WIDE, 19.6], 0.05, 'wood', { name: 'start' });
  for (const g of guides) f.line(g, 0.03, 'steel');
  f.wall(...gate, 0.05, 'steel', { oneWay: [-0.53, -0.85] });
  for (const side of [rails.left, rails.right]) f.line(side, 0.07, 'steel');
  for (const [x, a, b] of hoops) f.wall([x, a], [x, b], 0.055, 'steel', { name: 'hoop' });

  // rubber round the posts; two of them have a coil behind the rubber
  islands.forEach(({ pegs, kick }, i) => {
    f.loop(pegs, RUBBER, 'rubber', { name: 'rubber' });
    if (kick)
      f.wall(pegs[0], pegs[2], RUBBER + 0.02, 'rubber', {
        name: 'sling',
        id: i,
        kick: 74,
        even: true,
        wake: 9,
      });
  });
  bumpers.forEach((b, i) =>
    f.post([b.x, b.z], 0.98, 'plastic', { name: 'bumper', id: i, kick: 88, wake: 1.5, high: 2.1 }),
  );
  f.targets = targets.map((t, i) =>
    f.wall([t.x, t.z - t.w / 2 + 0.07], [t.x, t.z + t.w / 2 - 0.07], 0.07, 'plastic', {
      name: 'target',
      id: i,
    }),
  );
  f.wall([-9.1, 1.2], [-9.1, 8.0], 0.05, 'wood');

  f.post([BOMB.x, BOMB.z], BOMB.r - 0.12, 'plastic', { name: 'bomb', kick: 46, wake: 14, high: 3 });

  // the ramps: posts between them, and the way up. Too slow, and the ball rolls back down
  const [l, r] = [ramps[0].x - wide / 2 - 0.05, ramps.at(-1).x + wide / 2 + 0.05];
  f.line(
    [
      [l, 0.3],
      [l, near + 0.1],
    ],
    0.05,
    'plastic',
  );
  f.line(
    [
      [r, 0.7],
      [r, near + 0.1],
    ],
    0.05,
    'plastic',
  );
  for (const k of [0.5, 1.5]) {
    const x = ramps[0].x + k * 1.6;
    f.line(
      [
        [x, near - 0.6],
        [x, near + 0.1],
      ],
      0.05,
      'plastic',
    );
  }
  f.climbs = ramps.map((o) => new Wire(climb(o), { drag: 0.5 }));
  f.leaves = ramps.map((o) => new Wire(leave(o), { drag: 0.35 }));
  ramps.forEach((o, i) => {
    f.wall([o.x - 0.7, near - 0.55], [o.x + 0.7, near - 0.55], 0.02, 'plastic', {
      touch(ball) {
        if (ball.vz >= 0) return;
        f.climbs[i].take(ball, -ball.vz);
        ball.x = o.x;
        feels.climb?.(i, ball);
      },
    });
    f.climbs[i].off = (ball, end) => {
      if (!end) return Object.assign(ball, { y: BALL, z: near + 0.05 });
      feels.city?.(i, ball);
      f.leaves[i].take(ball, 9);
    };
    f.leaves[i].off = (ball) => feels.home?.(ball);
  });

  // the hole takes a slow ball and throws it back; the plate at the side only whirls
  f.pad(SAUCER.x, SAUCER.z, 0.42, (ball) => ball.speed < 90 && feels.saucer?.(ball));
  f.pad(SPINNER.x, SPINNER.z, 0.6, (ball) => feels.spin?.(ball));

  f.bats = flippers.map((o) => new Bat(o));
  // the ten lanes of the name, and the place where a ball is lost
  lanes.forEach((l, i) => f.pad(l.x, l.z + 1.78, 0.75, (ball) => feels.lane?.(i, ball)));
  for (const x of [-8.6, -5.4, -2.2, 1, 4.2, 7])
    f.pad(x, 21.6, 1.75, (ball) => ball.y < BALL + 0.4 && feels.drain?.(ball));
  return f;
}
