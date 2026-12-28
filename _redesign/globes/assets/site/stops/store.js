/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The store room: shelves of globes on both sides of a long passage. Only the globes that light up tell you how far it goes.
import * as T from '../kit/three.min.js';
import { at, box, join, mesh } from '../kit/geo.js';
import { rng, smooth } from '../kit/shape.js';
import { Crowd } from '../glass/crowd.js';
import { DOOR, ROOM } from '../room/plan.js';

const LONG = 74; // how far it goes
const ROWS = 9;
const STEP = 1.72;
const LOW = ROOM.floor + 0.5;

export class Store {
  constructor(w, M, sheet, worlds) {
    this.w = w;
    const roll = rng(31);
    const start = ROOM.left - 2.2;
    const boards = [];
    const globes = [];
    for (const side of [-1, 1]) {
      const z = DOOR.z + side * 4.4;
      for (let k = 0; k <= ROWS; k++)
        boards.push(at(box(LONG, 0.14, 1.7, 0.03, 1), start - LONG / 2, LOW + k * STEP, z + side * 0.2));
      for (let x = 0; x <= LONG; x += 6.2)
        boards.push(
          at(box(0.2, ROWS * STEP + 0.6, 0.9, 0.03, 1), start - x, LOW + (ROWS * STEP) / 2, z + side * 0.62),
        );
      for (let k = 0; k < ROWS; k++)
        for (let x = 0.75; x < LONG - 0.4; x += 1.24) {
          if ((x + 0.62) % 6.2 < 0.5 || roll() < 0.05) continue;
          const r = 0.5 + roll() * 0.11;
          globes.push({
            x: start - x + (roll() - 0.5) * 0.1,
            y: LOW + 0.07 + k * STEP + r,
            z: z + (roll() - 0.5) * 0.2,
            r,
            tile: Math.floor(roll() * worlds),
          });
        }
    }
    const end = start - LONG;
    this.group = new T.Group();
    this.group.add(mesh(join(boards), M.trim));
    const dark = [
      at(box(1, 34, 24), end - 0.5, 4, DOOR.z),
      at(box(LONG + 4, 34, 0.6), start - LONG / 2, 4, DOOR.z - 6),
      at(box(LONG + 4, 34, 0.6), start - LONG / 2, 4, DOOR.z + 6),
      at(box(LONG + 4, 0.5, 14), start - LONG / 2, 8.6, DOOR.z),
    ];
    this.group.add(mesh(join(dark), M.trim));
    this.crowd = new Crowd({ globes, sheet, away: [start - 14, 0, DOOR.z - 12] });
    this.group.add(this.crowd.mesh);
    this.globes = globes;
    // bare bulbs down the middle. The first two light the shelves near you, the others only show how long the passage is
    const bulbs = [];
    const cords = [];
    for (let x = 6; x < LONG; x += 9) {
      bulbs.push(at(new T.SphereGeometry(0.17, 14, 10), start - x, 5.9, DOOR.z));
      cords.push(
        at(box(0.04, 2.6, 0.04), start - x, 7.3, DOOR.z),
        at(box(0.16, 0.3, 0.16, 0.03), start - x, 6.15, DOOR.z),
      );
    }
    this.bulb = new T.MeshBasicMaterial({ color: new T.Color(9, 5, 2) });
    this.group.add(new T.Mesh(join(bulbs), this.bulb), mesh(join(cords), M.dark, { cast: false }));
    for (const [x, k] of [
      [6, 150],
      [24, 150],
    ]) {
      const lamp = new T.PointLight('#ffb067', k, 34, 1.7);
      lamp.position.set(start - x, 5.4, DOOR.z);
      this.group.add(lamp);
    }
    w.scene.add(this.group);
    this.wave = null;
    this.shine = new Float32Array(globes.length);
    // a few are always awake
    this.embers = [];
    globes.forEach((_, i) => {
      if (roll() >= 0.05) return;
      this.shine[i] = 0.5 + roll() * 0.5;
      this.embers.push(i);
    });
  }
  painted() {
    this.crowd.painted();
  }
  // light runs out from one globe through all the others
  ring(i) {
    const { x, y, z } = this.globes[i];
    this.distances ??= new Float32Array(this.globes.length);
    // Only a new knock changes the distance to a given shelf.
    this.globes.forEach((g, j) => {
      this.distances[j] = Math.hypot(g.x - x, (g.y - y) * 1.4, g.z - z);
    });
    this.wave = { t: 0, i };
  }
  tick(dt, u) {
    this.group.visible = u > 1.05 && u < 2.75;
    if (!this.group.visible) return;
    const o = this.crowd.own.array,
      w = this.wave;
    const phase = this.w.t * 0.9,
      step = Math.min(1, dt * 7);
    if (w) w.t += dt;
    // On most frames, visit only the small set of lit globes.
    const n = w ? this.globes.length : this.embers.length;
    for (let j = 0; j < n; j++) {
      const i = w ? j : this.embers[j];
      let k = this.shine[i] ? this.shine[i] * (0.8 + 0.2 * Math.sin(phase + i)) : 0;
      if (w) {
        const d = w.t * 17 - this.distances[i];
        k = Math.max(
          k,
          1.7 * smooth(0, 1.2, d) * smooth(9, 0, d - 4),
          i === w.i ? 2.6 * smooth(0, 0.3, w.t) * smooth(7, 6, w.t) : 0,
        );
      }
      const slot = i * 4 + 1;
      o[slot] += (k - o[slot]) * (w?.t > 7 ? 1 : step);
    }
    this.crowd.own.needsUpdate = true;
    if (w && w.t > 7) this.wave = null;
  }
}
