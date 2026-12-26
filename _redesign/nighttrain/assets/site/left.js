/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What people left on the platform, and the clock over it, which tells your time.
import * as T from './kit/three.min.js';
import { at, box, can, drawn, join, pipe, sheet, V } from './kit/geo.js';

export function things(place) {
  const { brass, leather } = place.stuff;
  // the clock tells your time
  const face = drawn(256, 256, (x) => {
    x.fillStyle = '#f2ead6';
    x.fillRect(0, 0, 256, 256);
    x.strokeStyle = '#14110e';
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const long = i % 5 ? 8 : 25;
      x.lineWidth = i % 5 ? 3 : 9;
      x.beginPath();
      x.moveTo(128 + Math.sin(a) * 116, 128 - Math.cos(a) * 116);
      x.lineTo(128 + Math.sin(a) * (116 - long), 128 - Math.cos(a) * (116 - long));
      x.stroke();
    }
  });
  place.clock = new T.Group();
  place.add(at(can(0.3, 0.3, 0.13, 40), 0, 0, 0, Math.PI / 2), place.iron, 0, 0, 0, place.clock);
  place.add(
    new T.CircleGeometry(0.262, 40),
    new T.MeshBasicMaterial({ map: face, color: new T.Color(0.92, 0.72, 0.46) }),
    0,
    0,
    0.068,
    place.clock,
  );
  place.add(at(new T.TorusGeometry(0.272, 0.018, 10, 44), 0, 0, 0.066), brass, 0, 0, 0, place.clock);
  place.hands = [
    [0.15, 0.02],
    [0.225, 0.013],
  ].map(([l, w], i) =>
    place.add(
      at(box(w, l + 0.04, 0.006), 0, l / 2 - 0.02, 0),
      place.iron,
      0,
      0,
      0.076 + i * 0.006,
      place.clock,
    ),
  );
  place.add(join([at(can(0.014, 0.014, 0.5, 8), 0, 0.52, 0)]), place.iron, 0, 0, 0, place.clock);
  place.clock.position.set(-0.98, 3.0, -2.9);
  place.scene.add(place.clock);
  // somebody's cases, and an umbrella left open
  const cases = new T.Group();
  place.add(box(0.62, 0.42, 0.2, 0.03, 3), leather, 0, 0.215, 0, cases);
  place.add(box(0.44, 0.3, 0.17, 0.025, 3), place.stuff.cloth, 0.03, 0.585, 0.01, cases).rotation.y = 0.12;
  place.add(
    join([-0.2, 0.2].map((x) => at(box(0.035, 0.43, 0.21, 0.004), x, 0.215, 0))),
    brass,
    0,
    0,
    0,
    cases,
  );
  place.add(
    pipe([V(-0.07, 0.735, 0), V(-0.05, 0.79, 0), V(0.09, 0.79, 0), V(0.11, 0.735, 0)], 0.011, 8),
    leather,
    0.02,
    0,
    0.01,
    cases,
  );
  cases.position.set(1.72, 0, -3.4);
  cases.rotation.y = -0.5;
  place.scene.add(cases);
  const skin = sheet(48, 10, (u, w) => {
    const a = u * Math.PI * 2;
    const rib = 1 - 0.09 * (0.5 - 0.5 * Math.cos(a * 8)) * w;
    return [
      Math.cos(a) * w * 0.52 * rib,
      0.2 * (1 - w * w) + 0.012 * Math.cos(a * 8) * w,
      Math.sin(a) * w * 0.52 * rib,
    ];
  });
  place.brolly = new T.Group();
  place.add(
    skin,
    new T.MeshPhysicalMaterial({
      color: new T.Color(0.3, 0.022, 0.014),
      roughness: 0.4,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
      side: T.DoubleSide,
    }),
    0,
    0,
    0,
    place.brolly,
  );
  place.add(
    join([
      at(can(0.007, 0.007, 0.8, 8), 0, -0.16, 0),
      pipe([V(0, -0.56, 0), V(0, -0.62, 0), V(0.035, -0.655, 0), V(0.07, -0.62, 0)], 0.011, 8),
    ]),
    brass,
    0,
    0,
    0,
    place.brolly,
  );
  place.brolly.position.set(0.55, 0.36, -1.75);
  place.brolly.rotation.set(1.05, 0.2, 0.75);
  place.scene.add(place.brolly);
}
