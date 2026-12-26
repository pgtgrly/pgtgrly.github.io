/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dog, as the nodding toy on your own dashboard: turned wood under a lot of varnish, a painted saddle cloth, and a head on a spring.
import * as T from '../kit/three.min.js';
import { at, ball, box, can, mesh, paint, pipe, V } from '../kit/geo.js';
import { FETCH_POSES, Puppet } from '../kit/mascot.js';
import { clamp } from '../kit/shape.js';
import { chromeM } from '../trucks/materials.js';
import { tassels } from '../trucks/tassels.js';
import { barrel, glow, solid, stand, turned } from './coats.js';

const IVORY = '#f6efdf';
const TEAL = '#0f8f86';
const wood = (g, col, rough = 0.2) => solid(paint(g, col, rough));

function head(p) {
  const j = p.add('head', 'body', [0, 0.32, 0.5]);
  j.add(
    wood(at(box(0.6, 0.54, 0.52, 0.17, 5), 0, 0.26, 0.06), IVORY),
    wood(at(box(0.5, 0.1, 0.42, 0.05, 3), 0, 0.52, 0.05), TEAL),
    wood(at(box(0.5, 0.3, 0.06, 0.03, 3), 0, 0.31, 0.31), '#ffc917'),
    wood(at(box(0.45, 0.25, 0.06, 0.03, 3), 0, 0.31, 0.325), '#10151e', 0.1),
    wood(at(box(0.36, 0.2, 0.36, 0.09, 4), 0, 0.07, 0.4), IVORY),
    wood(at(ball(0.075, 14, 10), 0, 0.17, 0.58), '#c9141b', 0.12),
    wood(at(ball(0.05, 12, 8), 0, 0.585, 0.16), '#c9141b'),
  );
  const eye = glow('#c0f79e', 1.5);
  const bar = (w, h, x, turn = 0) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), eye);
    m.position.x = x;
    m.rotation.z = turn;
    return m;
  };
  const pairs = {
    open: (s) => [bar(0.08, 0.17, s * 0.11)],
    happy: (s) => [-1, 1].map((k) => bar(0.09, 0.038, s * 0.11 + k * 0.028, k * -0.75)),
    shut: (s) => [bar(0.11, 0.032, s * 0.11)],
  };
  for (const [name, make] of Object.entries(pairs))
    p.add(name, 'head', [0, 0.32, 0.358]).add(...make(-1), ...make(1));
  // two ears on one hinge, long enough to catch the wind
  const ears = p.add('ear', 'head', [0, 0.46, 0]);
  for (const s of [-1, 1]) {
    const e = wood(at(box(0.09, 0.42, 0.26, 0.045, 3), 0, -0.17, 0), TEAL);
    e.position.set(s * 0.33, 0, 0);
    e.rotation.z = s * 0.2;
    ears.add(e);
  }
  const a = p.add('antenna', 'head', [0.16, 0.55, -0.06]);
  a.add(mesh(pipe([V(0, 0, 0), V(0.02, 0.17, 0), V(0.05, 0.32, 0)], 0.018, 7, 8), chromeM));
  a.add(wood(at(ball(0.07, 12, 9), 0.05, 0.36, 0), '#ff5a1f', 0.5));
}

function body(p) {
  const b = p.add('body', null, [0, 0.62, 0]);
  const drum = turned([
    [0.001, -0.5],
    [0.17, -0.48],
    [0.25, -0.4],
    [0.28, -0.15],
    [0.27, 0.15],
    [0.25, 0.36],
    [0.17, 0.46],
    [0.001, 0.48],
  ]);
  // laid on its side, with the middle of the painting on top
  drum.rotateX(Math.PI / 2);
  drum.rotateZ(Math.PI);
  b.add(
    mesh(drum, barrel()),
    // the spring in the neck shows
    mesh(at(spring(), 0, 0.1, 0.42, 0.5), chromeM),
    wood(at(new T.TorusGeometry(0.2, 0.045, 10, 26), 0, 0.17, 0.42, Math.PI / 2 + 0.6), '#c9141b'),
  );
  const bells = tassels(5, (t) => [(t - 0.5) * 0.34, 0.05 - Math.abs(t - 0.5) * -0.16, 0.6], 1.15);
  b.add(bells);
  const tail = p.add('tail', 'body', [0, 0.16, -0.46]);
  tail.add(
    mesh(
      pipe([V(0, 0, 0), V(0, 0.16, -0.12), V(0, 0.36, -0.14)], (t) => 0.05 - t * 0.02, 9, 10),
      chromeM,
    ),
    wood(at(ball(0.075, 12, 9), 0, 0.39, -0.14), '#ffc917'),
  );
  for (const [name, x, z] of [
    ['legFL', -0.17, 0.3],
    ['legFR', 0.17, 0.3],
    ['legBL', -0.17, -0.3],
    ['legBR', 0.17, -0.3],
  ])
    p.add(name, 'body', [x, -0.16, z]).add(
      wood(at(can(0.075, 0.06, 0.36, 14), 0, -0.2, 0), IVORY),
      wood(at(can(0.095, 0.105, 0.1, 16), 0, -0.41, 0.01), TEAL),
    );
}
const spring = () => {
  const line = Array.from({ length: 50 }, (_, i) =>
    V(Math.cos(i * 0.7) * 0.11, (i / 49) * 0.3, Math.sin(i * 0.7) * 0.11),
  );
  return pipe(line, 0.016, 6, 150);
};

export function fetch() {
  const p = new Puppet(FETCH_POSES, { seed: 2 });
  body(p);
  head(p);
  const foot = new T.Group();
  const plinth = mesh(at(can(0.62, 0.66, 0.1, 40), 0, 0.02, 0), stand());
  foot.add(plinth, wood(at(can(0.6, 0.6, 0.02, 40), 0, 0.075, 0), '#0b7a43', 0.2));
  const whole = new T.Group();
  p.group.position.y = 0.05;
  whole.add(foot, p.group);
  const nod = { a: 0, v: 0, side: 0, sv: 0 };
  // the head hangs in a group of its own, so the spring and the poses don't pull at the same joint
  const { head: skull, ear, body: trunk } = p.joints;
  const neck = new T.Group();
  neck.position.copy(skull.position);
  skull.position.set(0, 0, 0);
  trunk.add(neck.add(skull));
  return {
    group: whole,
    puppet: p,
    knock(k) {
      nod.v += k;
    },
    // push and lean: what the road and the wheel do to a head on a spring; wind: how fast you are going, 0 to 1
    tick(dt, { push = 0, lean = 0, wind = 0 }) {
      p.tick(dt);
      const h = Math.min(dt, 0.04);
      nod.v += (push - nod.a * 62 - nod.v * 1.9) * h;
      nod.a = clamp(nod.a + nod.v * h, -0.5, 0.5);
      nod.sv += (lean - nod.side * 40 - nod.sv * 2.2) * h;
      nod.side = clamp(nod.side + nod.sv * h, -0.5, 0.5);
      neck.rotation.set(nod.a, 0, nod.side);
      ear.rotation.x = -0.1 - wind * (0.35 + Math.sin(p.t * 17) * 0.12) - nod.a * 0.8;
      return this;
    },
  };
}
