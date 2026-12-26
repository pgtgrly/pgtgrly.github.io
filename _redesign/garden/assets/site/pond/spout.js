/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Bamboo that fills, tips over and knocks on its stone, all day long.
import * as T from '../kit/three.min.js';
import { mix, smooth } from '../kit/shape.js';
import { at, can, join, mesh, paint, ring } from '../kit/geo.js';
import { boulderish } from '../things/stones.js';
import { LEVEL } from './water.js';

const AWAY = [0.9, 0.436], // which way it points: into the water
  FULL = 7.6; // seconds until it tips

// a piece of cane, lying along z
const cane = (l, a, colour, knots) => {
  const L = [paint(at(can(a, a, l, 16, true), 0, 0, 0, Math.PI / 2), colour, 0.42)];
  for (const y of knots) {
    L.push(paint(at(ring(a * 1.01, a * 0.1, 18, 6), 0, 0, y), '#5d6428', 0.5));
    L.push(
      paint(at(can(a * 1.012, a * 1.012, 0.03, 16, true), 0, 0, y - 0.028, Math.PI / 2), '#c9c88a', 0.6),
    );
  }
  return L;
};
const post = (x, z, h) => [
  paint(at(can(0.036, 0.04, h + 0.1, 12), x, h / 2 - 0.05, z), '#8b8a3c', 0.5),
  paint(at(ring(0.038, 0.006, 14, 5), x, h * 0.55, z, Math.PI / 2), '#5d6428', 0.5),
  paint(at(can(0.037, 0.037, 0.012, 12), x, h + 0.004, z), '#d8cf9a', 0.7),
];
// the inside of an open cane: the same tube, seen from within
const inside = (l, a, z) => {
  const g = paint(at(can(a, a, l, 14, true), 0, 0, z, Math.PI / 2), '#e6dcae', 0.7),
    i = g.index.array;
  for (let j = 0; j < i.length; j += 3) [i[j], i[j + 1]] = [i[j + 1], i[j]];
  return g;
};

export class Spout {
  /* p: where it stands. k: how big. pond: who gets the water */
  constructor(w, S, p, k, pond) {
    Object.assign(this, { w, k, pond });
    this.t = 5.2; // seconds into filling up
    const g = (this.group = new T.Group());
    g.position.set(p[0], 0, p[1]);
    g.rotation.y = Math.atan2(...AWAY);
    g.scale.setScalar(k);
    g.add(mesh(this.frame(), S.plain));
    this.tube = new T.Group();
    this.tube.position.set(0, 0.56, 0);
    this.tube.add(
      mesh(
        join([
          ...cane(1.22, 0.07, '#a3a048', [-0.42, -0.02, 0.3]),
          inside(0.3, 0.06, 0.46),
          paint(at(can(0.068, 0.068, 0.01, 14), 0, 0, -0.605, Math.PI / 2), '#d9cf9c', 0.7),
        ]),
        S.plain,
      ),
    );
    this.stream = mesh(
      can(0.014, 0.01, 1, 8, true),
      new T.MeshPhysicalMaterial({
        color: '#dff0f2',
        roughness: 0.06,
        transparent: true,
        opacity: 0.55,
        clearcoat: 1,
      }),
      { cast: false },
    );
    this.stream.renderOrder = 4;
    const stone = mesh(boulderish(9, 0.2, 0.17, 0.17, 0.06, 3), S.granite);
    stone.position.set(0, 0, -0.52);
    g.add(this.tube, this.stream, stone);
    this.pose(0.42, 0);
  }
  frame() {
    return join([
      ...post(-0.13, 0, 0.66),
      ...post(0.13, 0, 0.66),
      paint(at(can(0.014, 0.014, 0.36, 8), 0, 0.56, 0, 0, 0, Math.PI / 2), '#6b5a2c', 0.7),
      ...post(0, -0.82, 1.02),
      ...cane(1.55, 0.042, '#93963f', [-0.45, 0.05, 0.5]).map((g) => at(g, 0, 1.02, -0.2, 0.1)),
      ...[0.5, 0.62].map((y) =>
        paint(at(ring(0.052, 0.01, 12, 5), -0.13, y, 0, Math.PI / 2), '#33261a', 0.9),
      ),
    ]);
  }
  pose(a, t) {
    this.tube.rotation.x = -a;
    const top = 0.935,
      low = a > 0.05 ? 0.56 + Math.sin(a) * 0.5 : LEVEL / this.k;
    this.stream.position.set(0, (top + low) / 2, 0.575);
    this.stream.scale.set(1 + 0.25 * Math.sin(t * 31), top - low, 1 + 0.25 * Math.sin(t * 27));
  }
  // how far it leans, so many seconds in: it fills, tips, pours, and falls back on its stone
  lean(t) {
    const s = t - FULL;
    if (s < 0) return 0.42 - 0.1 * smooth(-1.6, 0, s);
    if (s < 0.55) return mix(0.32, -0.58, (s / 0.55) ** 2);
    if (s < 1.35) return -0.58 + 0.03 * Math.sin((s - 0.55) * 24) * Math.exp(-(s - 0.55) * 5);
    if (s < 1.85) return mix(-0.58, 0.42, ((s - 1.35) / 0.5) ** 2);
    return 0.42 + 0.05 * Math.abs(Math.sin((s - 1.85) * 14)) * Math.exp(-(s - 1.85) * 6);
  }
  // so far in front of it, on the ground
  before(f) {
    const { x, z } = this.group.position;
    return [x + AWAY[0] * f * this.k, z + AWAY[1] * f * this.k];
  }
  step(dt) {
    const { w, pond, k } = this,
      was = this.t,
      t = (this.t += dt),
      a = this.lean(t),
      hit = (s) => was < FULL + s && t >= FULL + s,
      pan = this.group.position.x / w.span;
    this.pose(a, w.t);
    if (t > FULL + 0.4 && t < FULL + 1.25 && !w.still) {
      const [x, z] = this.before(0.52 + 0.1 * Math.sin(t * 40));
      pond.pour(x, 0.27 * k, z, AWAY);
    }
    if (hit(0.62)) pond.ring(...this.before(0.8), 0.03);
    if (hit(0.66)) w.sound.play('splash', { gain: 0.25, pitch: 1.3, pan });
    if (hit(1)) pond.ring(...this.before(0.86), 0.018);
    if (hit(1.85)) {
      w.sound.play('knock', { pan, pitch: 1.2, gain: 0.7 });
      this.knocked = w.t;
      this.t = 0;
    }
    if (a < 0.05 && w.random() < dt * 5) pond.ring(...this.before(0.575), 0.006);
  }
}
