/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What happens over the evening. u counts the stops: 0 the name, 1 the day job, 2 the studio, 3 talks, 4 writing, 5 the morning.
// The sun is a ball: the dog takes it at the end of the studio's part, keeps it through the night, and brings it back.
import { between } from './crew/bones.js';
import { DOG, ROBOT } from './crew/poses.js';
import { smooth } from './kit/shape.js';

const mix = (a, b, t) => a + (b - a) * t;
const CHASE = 2.32; // when he sets off
export const CAUGHT = 2.66; // when he has it
const MOUTH = [0.36, -0.045, 0];
const PILLOW = [0.57, 0.165, 0.195]; // the moon under his chin: where, and how big

// a pose for every moment of u, from a list of [u, pose]
const along = (list) => (u) => {
  let i = 0;
  while (i < list.length - 1 && u >= list[i + 1][0]) i++;
  const [from, a] = list[i];
  const [to, b] = list[Math.min(list.length - 1, i + 1)];
  const t = to > from ? smooth(0, 1, (u - from) / (to - from)) : 0;
  return (time) => (t ? between(a(time), b(time), t) : a(time));
};
const GIANT = along([
  [2.32, DOG.run],
  [2.52, DOG.run],
  [2.62, DOG.leap],
  [2.72, DOG.leap],
  [2.86, DOG.hold],
  [3.35, DOG.hold],
  [3.7, DOG.rest],
  [4.35, DOG.rest],
  [4.75, DOG.push],
]);
export const SMALL = {
  dog: along([
    [0, DOG.sit],
    [2.28, DOG.sit],
    [2.38, DOG.bow],
    [2.5, DOG.bow],
    [2.6, DOG.leap],
    [2.7, DOG.leap],
    [2.84, DOG.hold],
    [3.4, DOG.hold],
    [3.7, DOG.rest],
    [4.35, DOG.rest],
    [4.75, DOG.push],
  ]),
  robot: along([
    [0, ROBOT.watch],
    [2.26, ROBOT.watch],
    [2.38, ROBOT.windup],
    [2.44, ROBOT.windup],
    [2.5, ROBOT.throw],
    [2.7, ROBOT.throw],
    [2.9, ROBOT.ask],
    [3.4, ROBOT.ask],
    [3.75, ROBOT.sleep],
    [4.4, ROBOT.sleep],
    [4.8, ROBOT.cheer],
  ]),
};
export const giantPose = (u) => GIANT(u);

// where the giant dog is at u, in the way that figure() wants it
export function giantAt(u, view, on = {}) {
  const { giant, nest, dawn, w, h, horizon } = view;
  const run = smooth(CHASE, 2.62, u);
  const land = smooth(2.68, 2.88, u);
  const settle = smooth(3.36, 3.72, u);
  const rise = smooth(4.4, 4.8, u);
  const leap = Math.sin(Math.PI * smooth(2.5, 2.9, u));
  let x = mix(mix(-0.1 * w, view.disc[0] - giant.size * 0.55, run), giant.x, land);
  let y = giant.y - leap * h * (view.wide ? 0.1 : 0.05);
  let size = giant.size;
  x = mix(x, nest.x, settle);
  y = mix(y, nest.y, settle);
  size = mix(size, nest.size, settle);
  x = mix(x, dawn[0] - giant.size * 0.56 - dawn[2] * 0.5, rise);
  y = mix(y, horizon + giant.size * (view.wide ? 0.52 : 0.4), rise);
  size = mix(size, giant.size, rise);
  // in the morning only the front of him looks over the horizon
  return Object.assign(on, { x, y, size, side: 1, front: rise > 0.5 ? 0 : -9 });
}

// the sun at u: [x, y, how big]. mouth: where the giant's mouth is now
export function sunAt(u, view, mouth) {
  const near = view.wide
    ? [view.w * 0.68, view.h * 0.5, view.span * 0.12]
    : [view.w * 0.64, view.h * 0.33, view.span * 0.12];
  const line = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  if (u < 1) return line(view.stop, near, smooth(0.15, 0.85, u));
  if (u < 2) return line(near, view.disc, smooth(0.15, 0.85, u - 1));
  const ball = view.giant.size * 0.115;
  const { x, y, size } = view.nest;
  const nest = [x + PILLOW[0] * size, y - PILLOW[1] * size, PILLOW[2] * size];
  if (u < 3.36) return line(view.disc, [...mouth, ball], smooth(2.5, CAUGHT, u));
  if (u < 4.4) return line([...mouth, ball], nest, smooth(3.36, 3.72, u));
  return line(nest, view.dawn, smooth(4.42, 4.85, u));
}

// He lets go of it, looks, and picks it up again. t: seconds since he let go
const PICKED = 1.75;
export const holding = (t) => t < 0 || t > PICKED;
export const letGo = (pose, t) => (time) => {
  const down = smooth(0.5, 1.4, t) * (1 - smooth(PICKED + 0.05, 2.6, t));
  return down > 0 ? between(pose(time), DOG.reach(time), down) : pose(time);
};
// from where he let go, down to the ground, with two bounces
export function fallen([x, y], floor, t, reach) {
  const g = 2 * reach;
  const hit = Math.sqrt((2 * Math.max(1, floor - y)) / g);
  if (t < hit) return [x, y + (g * t * t) / 2];
  const s = (t - hit) / 0.55;
  return [
    x,
    floor - Math.abs(Math.sin(Math.min(2, s) * Math.PI)) * reach * 0.12 * 0.4 ** Math.floor(Math.min(2, s)),
  ];
}
export const mouthOf = (giant, time) => giant.spot(time, 'head', MOUTH);
// how much of the studio's ring there is
export const ringAt = (u) => smooth(1.55, 1.85, u) * (1 - smooth(2.3, 2.5, u));
// in a tall window the words of the night need the room of the jetty: it goes down out of sight
export const sunkAt = (u, view) =>
  view.wide || view.band ? 0 : smooth(2.72, 2.95, u) * (1 - smooth(4.4, 4.7, u)) * view.h * 0.3;
// which of the things the birds make belongs to u
export const makingAt = (u) => (u < 0.55 ? 'name' : u < 1.55 ? 'near' : u < CHASE ? 'studio' : 'dog');
