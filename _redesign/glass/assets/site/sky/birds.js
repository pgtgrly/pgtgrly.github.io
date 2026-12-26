/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Birds go by outside, and now and then a sparrow comes in through a hole in the window, flies round the hall and leaves again.
import * as T from '../kit/three.min.js';
import { V, col, at, ball, join, paint, sheet } from '../kit/geo.js';
import { matter } from '../hall/matter.js';
import { w } from '../world.js';

const ROUND = 9; // seconds for the sparrow's tour

function sparrow() {
  const tail = sheet(1, 1, (u, v) => [(u - 0.5) * (0.05 + v * 0.05), 0.01, -0.08 - v * 0.11]),
    body = paint(
      join([
        at(ball(1, 14, 10), 0, 0, 0, 0, 0, 0, [0.05, 0.05, 0.11]),
        at(ball(1, 12, 8), 0, 0.035, 0.1, 0, 0, 0, [0.036, 0.036, 0.04]),
        at(new T.ConeGeometry(0.012, 0.04, 6), 0, 0.03, 0.15, Math.PI / 2),
        tail,
      ]),
      col('#6a4a30'),
      0.8,
      7,
    ),
    wing = (s) =>
      paint(
        sheet(5, 2, (u, v) => [
          s * (0.03 + u * 0.19),
          0.02 - u * u * 0.03,
          0.05 - v * (0.11 - u * 0.05) - u * 0.05,
        ]),
        col('#54391f'),
        0.8,
        7,
      ),
    mat = matter(w.light, w.hall.tiles, { side: T.DoubleSide }),
    group = new T.Group(),
    wings = [-1, 1].map((s) => new T.Mesh(wing(s), mat));
  group.add(new T.Mesh(body, mat), ...wings);
  group.visible = false;
  group.scale.setScalar(1.5);
  return { group, wings };
}
// in at the hole, once round the hall, and out by the same way
function tour(hole) {
  const h = V(hole.x, hole.y + w.pl.sill, 0),
    x = w.pl.tall ? 1.3 : 3.6,
    by = (...d) => h.clone().add(V(...d));
  return new T.CatmullRomCurve3(
    [
      by(-1, 1.4, -4),
      by(-0.1, 0.15, -0.8),
      by(0, 0, 0.3),
      V(x * 0.6, 3.6, 3.5),
      V(x, 2.7, 6),
      V(0, 2.2, 7.2),
      V(-x, 3.0, 5.4),
      V(-x * 0.5, 4.0, 3),
      by(0, 0, 0.3),
      by(0.1, 0.2, -0.8),
      by(1, 1.6, -4),
    ],
    false,
    'centripetal',
  );
}

export class Birds {
  // `flock`: where the ones outside are, for the shader of the window
  constructor(flock) {
    this.flock = flock;
    this.due = 5;
    this.one = sparrow();
    this.path = null;
    this.rest = 3;
    w.scene.add(this.one.group);
  }
  tick(dt, holes) {
    const f = this.flock,
      { pl } = w;
    if (f.w) {
      f.x += f.z * dt * 2.6;
      f.y += Math.sin(w.t * 0.7) * dt * 0.2;
      if (Math.abs(f.x) > pl.half + 4) f.w = 0;
    } else if ((this.due -= dt) < 0 && !w.rain && w.night < 0.5) {
      this.due = 13 + Math.random() * 10;
      const way = Math.random() < 0.5 ? 1 : -1;
      f.set(-way * (pl.half + 2.5), pl.H * (0.45 + Math.random() * 0.3), way, 1);
    }
    if (this.path) this.#fly(dt);
    else if ((this.rest -= dt) < 0 && w.night < 0.6 && !w.rain) {
      const hole = holes.find((p) => p.k >= 1 && p.area > 0.02);
      if (!hole) return;
      this.path = tour(hole);
      this.at = 0;
      this.one.group.visible = true;
    }
  }
  #fly(dt) {
    const { group, wings } = this.one;
    this.at += dt / ROUND;
    if (this.at >= 1) {
      this.path = null;
      this.rest = 16;
      group.visible = false;
      return;
    }
    group.position.copy(this.path.getPointAt(this.at));
    group.lookAt(group.position.clone().add(this.path.getTangentAt(this.at)));
    const gliding = Math.sin(this.at * 40) <= -0.5,
      beat = Math.sin(w.t * 26) * (gliding ? 0.15 : 0.9) + 0.15;
    wings.forEach((q, i) => (q.rotation.z = i ? beat : -beat));
  }
}
