/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where every moving part of the table is just now, from a few plain numbers.
import { PART, PARTS } from './parts.js';
import { BOMB, LANTERN, PERCH, SPINNER, flippers } from './table.js';
import { NECK, stand } from './figures.js';
import { place } from './view.js';

const DOWN = 0.45; // how far a resting flipper hangs
export const rest = () => ({
  bats: [DOWN, DOWN],
  rings: [0, 0, 0], // 1: snapped shut
  bomb: { nod: 0.22, lean: -0.42, jump: 0 },
  lantern: 0, // turned by so much
  robot: { x: 0, y: 0, turn: 0.35, look: 0.25, nod: 0.05, arm: 0.2, up: 0, bow: 0, tip: 0 },
  dog: { x: 0, y: 0, turn: -0.45, look: -0.1, nod: 0.02, tail: 0, up: 0, bow: 0, tip: 0 },
  guest: { up: 1, turn: 0.9, nod: 0 }, // up: 0 when he is not there
  spinner: 0.1,
  targets: [0, 0, 0, 0, 0], // 1: fallen
});
const HIGH = 1.15; // the sheets the two stand on

export function setParts(into, pose) {
  const put = (name, ...how) => into.set(place(...how), PART[name] * 16);
  into.set(place(), 0);
  flippers.forEach((f, i) => put('bat' + i, f.x, 0, f.z, -f.side * pose.bats[i]));
  pose.rings.forEach((d, i) => {
    put('ring' + i, 0, -0.62 * d, 0);
    put('cap' + i, 0, -0.05 * d, 0);
  });
  const { nod, lean, jump } = pose.bomb;
  put('bomb', BOMB.x, pose.medallion ? -20 : BOMB.y + jump, BOMB.z, 0, nod, lean);
  put(
    'medallion',
    BOMB.x,
    pose.medallion ? BOMB.y + 0.08 + jump : -20,
    BOMB.z,
    pose.swivel || 0,
    0.87 + nod * 0.45,
    (lean + 0.42) * 0.52,
  );
  put('lantern', LANTERN.x, LANTERN.y, LANTERN.z, pose.lantern);
  const [[rx, rz], [dx, dz]] = stand;
  const { robot: r, dog: d } = pose;
  put('robot', rx + r.x, HIGH + r.y, rz, r.turn);
  put('robotHead', rx + r.x, HIGH + r.y + NECK.robot + r.up, rz, r.turn + r.look, r.nod + r.bow, r.tip);
  const at = (x, z, t, ox) => [x + Math.cos(t) * ox, z - Math.sin(t) * ox];
  const [ax, az] = at(rx + r.x, rz, r.turn, 0.56);
  put('robotArm', ax, HIGH + r.y + 1.22, az, r.turn, 0, r.arm);
  put('dog', dx + d.x, HIGH + d.y, dz, d.turn);
  put('dogHead', dx + d.x, HIGH + d.y + NECK.dog + d.up, dz + 0.06, d.turn + d.look, d.nod + d.bow, d.tip);
  put(
    'dogTail',
    dx + d.x - Math.sin(d.turn) * 0.72,
    HIGH + d.y + 0.4,
    dz - Math.cos(d.turn) * 0.72,
    d.turn,
    0,
    d.tail,
  );
  const { up, turn, nod: bow } = pose.guest;
  put('guest', PERCH[0], up > 0.01 ? HIGH - (1 - up) * 2.2 : -9, PERCH[1], turn, bow);
  put('spinner', SPINNER.x, 1.05, SPINNER.z, 0, pose.spinner);
  pose.targets.forEach((t, i) => put('target' + i, 0, -1.12 * t, 0));
  return into;
}
export const parts = () => new Float32Array(16 * PARTS);
