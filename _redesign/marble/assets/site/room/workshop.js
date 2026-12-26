/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What else is in the workshop: a clock that is right, a lamp on the bench, shavings, and the tools on the wall.
import * as T from '../kit/three.min.js';
import { rng, TAU } from '../kit/shape.js';
import { V, at, ball, box, can, drawn, join, mesh, paint, pipe, ring, turn } from '../kit/geo.js';
import { BRASS } from '../shared.js';
import { WALL } from '../run/lay.js';

const INK = '#1b1712',
  RED = '#8e1f16',
  BEECH = '#b98350',
  ROPE = '#c9a05a';
const gilt = (g) => paint(g, ...BRASS);

const dial = () =>
  drawn(512, 512, (c, n) => {
    c.fillStyle = '#f3ead3';
    c.fillRect(0, 0, n, n);
    c.translate(n / 2, n / 2);
    c.fillStyle = INK;
    for (let i = 0; i < 60; i++) {
      const hour = i % 5 === 0;
      c.save();
      c.rotate((i / 60) * TAU);
      c.fillRect(hour ? -6 : -2, -238, hour ? 12 : 4, hour ? 34 : 14);
      c.restore();
    }
  });
function clock(w, { brass, glossy }, [x, y], size) {
  const g = new T.Group(),
    face = new T.MeshStandardMaterial({ map: dial(), roughness: 0.6 });
  g.position.set(x, y, WALL + 0.3);
  g.scale.setScalar(size);
  g.add(
    mesh(at(new T.CircleGeometry(0.98, 64), 0, 0, 0.1), face),
    mesh(at(ring(1, 0.1, 72, 12), 0, 0, 0.1), brass),
  );
  const hand = (long, wide) => {
    const k = new T.Group();
    k.add(mesh(paint(at(box(wide, long, 0.03, 0.01), 0, long * 0.4, 0.16), INK, 0.5), glossy));
    g.add(k);
    return k;
  };
  const [hours, minutes, seconds] = [hand(0.55, 0.07), hand(0.8, 0.045), hand(0.85, 0.015)];
  w.scene.add(g);
  w.acts.push(() => {
    const d = new Date(),
      s = w.still ? 0 : d.getSeconds(),
      m = d.getMinutes() + s / 60;
    seconds.rotation.z = (-s / 60) * TAU;
    minutes.rotation.z = (-m / 60) * TAU;
    hours.rotation.z = (-((d.getHours() % 12) + m / 60) / 12) * TAU;
  });
}

// it is lit in the evening, and near the bench it is the light of the room
function lamp(w, { glossy }, x, top) {
  const g = new T.Group();
  g.position.set(x, top, 1.4);
  const shade = turn(
    [
      [0.35, 1.1],
      [0.5, 1.05],
      [0.62, 0.5],
      [1.35, -0.45],
      [1.4, -0.5],
      [1.3, -0.45],
      [0.56, 0.45],
      [0.3, 0.9],
    ],
    40,
  );
  g.add(
    mesh(
      join([
        paint(at(can(1.1, 1.2, 0.3, 40), 0, 0.15, 0), RED, 0.3),
        gilt(at(can(0.1, 0.1, 4.2, 10), -0.5, 2.2, 0, 0, 0, 0.24)),
        gilt(at(can(0.1, 0.1, 3.2, 10), -2.43, 4.97, 0, 0, 0, 1.1)),
        gilt(at(ball(0.2, 16, 12), -1, 4.24, 0)),
        gilt(at(ball(0.2, 16, 12), -3.85, 5.69, 0)),
        at(paint(shade, RED, 0.3), -4.1, 4.62, 0, 0, 0, -0.25),
      ]),
      glossy,
    ),
  );
  const bulb = mesh(
    at(ball(0.42, 20, 14), -4.2, 4.3, 0),
    new T.MeshBasicMaterial({ color: new T.Color(12, 7.5, 3.4) }),
    { cast: false },
  );
  g.add(bulb);
  w.scene.add(g);
  w.acts.push(() => {
    const k = w.light.moon[1];
    bulb.material.color.setRGB(12 * k, 7.5 * k, 3.4 * k);
    if (Math.abs(w.A.y - top) > 24) return;
    w.lamp.position.set(x - 4.3, top + 3.5, 1.8);
    w.lamp.intensity = k * 330;
  });
}

// a mallet, and what the plane left
function bench({ put, glossy }, x, top, wide) {
  const mallet = [
    paint(at(box(2.2, 1.15, 1.3, 0.1), x, top + 0.6, 1.6, 0, 0.5), BEECH, 0.5),
    paint(at(can(0.17, 0.2, 3.6, 12), x + 0.7, top + 1.35, 3, 0, 0, 1.2), '#c99b62', 0.5),
  ];
  const r = rng(5);
  const curl = (_, k) => {
    const a = k * 0.8,
      wide = 0.28 - k * 0.012;
    return V(Math.cos(a) * wide, k * 0.05, Math.sin(a) * wide);
  };
  const shavings = Array.from({ length: 26 }, (_, i) => {
    const g = paint(pipe(Array.from({ length: 12 }, curl), 0.035, 4, 30), i % 2 ? '#d2a268' : '#8a5630', 0.7);
    return at(g, (r() - 0.5) * wide, top + 0.12, 1 + r() * 3.5, r() * 3, r() * 6);
  });
  put(join([...mallet, ...shavings]), glossy);
}

// a hammer, a square and a coil of rope, each on its own nail
function wallTools({ put, brass, glossy }, C) {
  const near = WALL + 0.5;
  const hang = (x, y, up, parts) => {
    put(join(parts), glossy);
    put(at(can(0.07, 0.07, 1, 8), x, y + up, near, Math.PI / 2), brass);
  };
  let [x, y] = [-11.5, C[2][1] + 9.2];
  hang(x, y, 2.6, [
    paint(at(can(0.16, 0.2, 4.4, 12), x, y, near, 0, 0, 0.1), BEECH, 0.5),
    paint(at(box(2.2, 0.7, 0.7, 0.1), x - 0.2, y + 2.2, near, 0, 0, 0.1), '#6d7378', 0.3, 1),
  ]);
  [x, y] = [10.6, C[3][1] - 6.6];
  hang(x, y, 2.6, [
    paint(at(box(0.55, 4.6, 0.12, 0.02), x, y, WALL + 0.3), '#a9aeb2', 0.3, 1),
    paint(at(box(3.4, 0.55, 0.12, 0.02), x + 1.45, y - 2.05, WALL + 0.3), '#7a4a24', 0.4),
  ]);
  [x, y] = [-12.2, C[4][1] - 8];
  hang(x, y, 1.1, [
    paint(at(ring(1.1, 0.16, 48, 10), x, y, WALL + 0.4), ROPE, 0.8),
    paint(at(ring(1.2, 0.16, 48, 10), x + 0.1, y - 0.15, WALL + 0.6), ROPE, 0.8),
    paint(at(ring(1.05, 0.16, 48, 10), x - 0.05, y - 0.1, WALL + 0.75), ROPE, 0.8),
  ]);
}

export function workshop(w, k) {
  const { M } = w,
    top = w.bench + 0.5;
  if (M.narrow) {
    clock(w, k, [0, M.H + 9], 2);
    lamp(w, k, 5, top);
    bench(k, -5.6, top, 14);
    return;
  }
  clock(w, k, [-8.2, M.C[4][1] - 3.6], 2.9);
  lamp(w, k, 11, top);
  bench(k, -10, top, 30);
  wallTools(k, M.C);
}
