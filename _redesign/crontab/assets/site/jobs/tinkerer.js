/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The day job: somebody at a bench, hitting a wheel until it fits.
import { rooms } from '../clock/rooms.js';
import { prop, pt, S0, spark } from './props.js';
import { join, at, box, can, ring, mesh } from '../kit/geo.js';
import { doll } from '../parts/dolls.js';
import { wheel } from '../parts/wheels.js';
import { W0, gold } from '../clock/stuffs.js';
import { playAt } from '../clock/sound.js';
import { r } from '../clock/page.js';
import { TAU } from '../kit/shape.js';

function tinkerer() {
  const R = rooms[0];
  prop(
    R,
    join([
      pt(at(box(1.9, 0.09, 0.6, 0.02), 0, 0.62, -0.52), '#7a4a22'),
      ...[-1, 1].flatMap((s) => [
        pt(at(box(0.1, 0.6, 0.1, 0.02), s * 0.82, 0.3, -0.3), '#5d3617'),
        pt(at(box(0.1, 0.6, 0.1, 0.02), s * 0.82, 0.3, -0.72), '#5d3617'),
      ]),
      pt(at(box(0.26, 0.14, 0.22, 0.03), 0.28, 0.73, -0.42), '#3a3f47', 0.35, 0.8),
      pt(at(can(0.09, 0.08, 0.16, 18), -0.72, 0.75, -0.5), '#a3231a'),
      ...[0, 1, 2].map((i) =>
        pt(
          at(can(0.012, 0.012, 0.3, 8), -0.74 + i * 0.03, 0.9, -0.5, 0, 0, 0.16 - i * 0.14),
          '#d8a548',
          0.4,
          0.3,
        ),
      ),
      pt(at(ring(0.1, 0.012, 24, 6), 0.72, 0.72, -0.42, 0, 0.5), '#d8a548', 0.3, 1),
      pt(at(box(0.34, 0.03, 0.24), -0.4, 0.68, -0.36, 0, 0.3), '#f4ead2'),
    ]),
  );
  const d = doll(W0, { coat: '#2d6f6a', hat: ['cap', '#c8472a'], specs: true, armLen: 0.46 });
  d.g.position.set(0.02, 0.1, -0.98);
  R.g.add(d.g);
  const ham = mesh(
    join([
      pt(at(can(0.022, 0.026, 0.42, 10), 0, 0, 0), '#c8955a'),
      pt(at(box(0.24, 0.1, 0.1, 0.015), 0, 0.2, 0), '#4a4f57', 0.3, 0.9),
    ]),
    W0,
  );
  ham.position.set(0, -0.5, 0.03);
  ham.rotation.set(Math.PI / 2, Math.PI / 2, 0);
  d.R.add(ham);
  const gw = mesh(wheel(18, 0.034, { thick: 0.06, spokes: 4 }), gold);
  gw.position.set(0.28, 0.83, -0.42);
  gw.rotation.x = -Math.PI / 2 + 0.25;
  R.g.add(gw);
  R.act = (t, dt) => {
    const c = (t * 1.15) % 1,
      up = c < 0.62 ? S0(c, 0, 0.55) : 1 - S0(c, 0.62, 0.72);
    d.R.rotation.x = -0.75 - up * 1.45;
    d.R.rotation.z = -0.12;
    d.L.rotation.x = -1.05;
    d.L.rotation.z = 0.2;
    d.head.rotation.x = 0.3 - up * 0.16;
    d.head.rotation.y = 0.16 + Math.sin(t * 0.6) * 0.12;
    d.g.position.y = 0.1 + up * 0.02;
    gw.position.y = 0.83 + (c > 0.71 && c < 0.8 ? 0.012 : 0);
    if (R.lastC < 0.71 && c >= 0.71) {
      playAt('tap', R.x);
      for (let i = 0; i < 12; i++) {
        const a = r() * TAU;
        spark.add(
          R.x + 0.28,
          R.y - R.h / 2 + 0.9,
          -0.4,
          Math.cos(a) * (0.4 + r()),
          1 + r() * 1.6,
          Math.sin(a) * 0.8 + 0.5,
          0.35 + r() * 0.3,
          0.014,
          7,
          3.4,
          0.9,
        );
      }
    }
    R.lastC = c;
  };
}
tinkerer();
