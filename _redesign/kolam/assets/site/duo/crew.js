/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two of them on the floor: where they stand, how large they are, and the sheet they are drawn on.
import { flour, air, time } from '../stage.js';
import { live } from '../live.js';
import { still, raw, POWDER } from '../page.js';
import { Botch } from './botch.js';
import { Fetch } from './fetch.js';
import { Sketch } from './sketch.js';

export const crew = {
  on: false,
  robot: { sketch: new Sketch(), told: 9 }, // told: seconds since somebody touched them
  dog: { sketch: new Sketch(), told: 9 },
  apart: { k: 0, v: 0, way: [] }, // how far the blast has thrown their dots, and how fast
};
const LONG = 10.3; // how much room the dog takes, in its own dots
// p: the studio's place on the floor. Everything they are drawn on is laid twice, so that what is under them can be put back
export function gather(p, longer = 0) {
  const o = live.plan.o,
    U = live.U,
    y = o.yard,
    [x, z] = [p.x + ((y.x0 + y.x1) / 2) * U, p.y + ((y.z0 + y.z1) / 2) * U];
  Object.assign(crew, { p, o, U, on: true, k: o.robot.k });
  crew.robot.body = new Botch();
  grow(longer);
  crew.sheet = live.tiles.find((t) => x > t.x0 && x < t.x1 && z > t.z0 && z < t.z1);
  // the floor may have been laid anew since the last time
  if (!flour.tiles.includes(crew.copy))
    crew.copy = flour.twin(
      crew.sheet,
      p.x + (y.x0 - 1.3) * U,
      p.y + (y.z0 - 1.9) * U,
      p.x + (y.x1 + 0.8) * U,
      p.y + (y.z1 + 1) * U,
    );
  flour.copy(crew.sheet, crew.copy);
  crew.robot.sketch.box = crew.dog.sketch.box = null;
  crew.apart = { k: still ? 0 : 1, v: 0, way: [] };
}
// the dog gets longer, or is itself again. It has to fit in the same place
export function grow(longer) {
  const { dog } = crew.o;
  crew.dog.body = new Fetch(longer);
  crew.dk = dog.k * (LONG / (LONG + longer * 1.03)) ** 0.8;
  crew.dogX = dog.x + 6 * (dog.k - crew.dk);
  crew.apart.way = [];
}
// from a place on the floor to the measure of the robot, or of the dog
export const inRobot = ([x, z]) => {
  const { p, U, o, k } = crew;
  return [((x - p.x) / U - o.robot.x) / k, (o.robot.z - (z - p.y) / U) / k];
};
export const inDog = ([x, z]) => {
  const { p, U, o, dk } = crew;
  return [((x - p.x) / U - crew.dogX) / dk, (o.dog.z - (z - p.y) / U) / dk];
};
// grains that jump off the floor and fall again
export function dust(x, z, r, n, up = 0.7) {
  for (let i = 0; i < n; i++) {
    const t = Math.random() * 6.28,
      d = Math.sqrt(Math.random()) * r,
      v = 0.1 + Math.random() * 0.5,
      c = Math.random() < 0.4 ? raw(POWDER.orange) : [1, 0.97, 0.9];
    air.add(
      time.value,
      0.4 + Math.random() * 0.4,
      x + Math.cos(t) * d,
      0.01,
      z + Math.sin(t) * d,
      Math.cos(t) * v,
      up * (0.5 + Math.random()),
      Math.sin(t) * v,
      ...c,
    );
  }
}
