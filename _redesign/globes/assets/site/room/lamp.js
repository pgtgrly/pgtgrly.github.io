/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one warm light: a brass bench lamp on a jointed arm. It lights the bench, the wall behind it and every globe.
import * as T from '../kit/three.min.js';
import { V, at, ball, can, join, mesh, paint, pipe } from '../kit/geo.js';
import { smooth } from '../kit/shape.js';
import { light } from '../glass/mini.js';
import { BENCH } from './plan.js';

const BRASS = '#c9963a';
const brass = (g, rough = 0.27) => paint(g, BRASS, rough, 1);

export class Lamp {
  constructor(w, M, { x, y, z }) {
    const g = (this.group = new T.Group());
    const foot = V(x + 2.3, BENCH.y, z - 0.6);
    const elbow = V(x + 3.1, y + 1.2, z - 0.9);
    const neck = V(x + 0.35, y + 1.5, z - 0.1);
    this.bulb = V(x, y, z);
    this.head = new T.Group();
    this.head.position.copy(neck);
    const shade = new T.LatheGeometry(
      [
        [0.24, 0.5],
        [0.3, 0.42],
        [0.42, 0.2],
        [0.95, -0.55],
        [1.5, -1.1],
        [1.52, -1.13],
        [1.46, -1.12],
        [0.9, -0.55],
        [0.38, 0.12],
        [0.24, 0.3],
      ].map(([r, h]) => new T.Vector2(r, h)),
      48,
    );
    const tilt = [0.12, 0, 0.2];
    this.head.add(
      mesh(
        join([
          paint(shade, '#1f4a46', 0.3, 0.15),
          brass(at(can(0.26, 0.26, 0.5, 20), 0, 0.62, 0)),
          brass(at(ball(0.2, 16, 10), 0, 0.92, 0)),
          brass(at(new T.TorusGeometry(1.5, 0.035, 8, 48), 0, -1.12, 0, Math.PI / 2)),
        ]),
        M.small,
      ),
    );
    this.head.rotation.set(...tilt);
    // the inside of the shade glows, and so does the bulb: soft enough for the lens to spread it
    const inside = new T.Mesh(
      new T.LatheGeometry(
        [
          [0.34, 0.06],
          [0.87, -0.58],
          [1.4, -1.09],
        ].map(([r, h]) => new T.Vector2(r, h)),
        40,
      ),
      new T.MeshBasicMaterial({ color: new T.Color(2.6, 1.35, 0.5), side: T.DoubleSide }),
    );
    const glass = new T.Mesh(
      new T.SphereGeometry(0.42, 24, 16),
      new T.MeshBasicMaterial({ color: new T.Color(11, 6.6, 3) }),
    );
    glass.position.y = -0.55;
    this.head.add(inside, glass);
    g.add(
      this.head,
      mesh(
        join([
          brass(
            at(
              new T.LatheGeometry(
                [
                  [0, 0.32],
                  [0.3, 0.3],
                  [0.5, 0.2],
                  [1.1, 0.14],
                  [1.2, 0.05],
                  [1.2, 0],
                  [0, 0],
                ].map(([r, h]) => new T.Vector2(r, h)),
                40,
              ),
              foot.x,
              foot.y,
              foot.z,
            ),
            0.3,
          ),
          brass(pipe([foot.clone().add(V(0, 0.2, 0)), foot.clone().lerp(elbow, 0.5), elbow], 0.1, 12, 6)),
          brass(pipe([elbow, elbow.clone().lerp(neck, 0.5), neck.clone().add(V(0.1, 0.9, 0))], 0.09, 12, 6)),
          brass(at(can(0.24, 0.24, 0.34, 20), elbow.x, elbow.y, elbow.z, Math.PI / 2)),
          brass(at(ball(0.2, 16, 12), neck.x + 0.1, neck.y + 0.95, neck.z)),
        ]),
        M.small,
      ),
    );
    w.scene.add(g);

    // it lights its own end of the bench
    const spot = (this.spot = new T.SpotLight('#ffb164', 1250, 30, 1.12, 0.6, 1.9));
    spot.position.copy(this.bulb);
    spot.target.position.set(x - 0.8, BENCH.y - 3, z + 0.7);
    spot.castShadow = true;
    spot.shadow.mapSize.setScalar(w.phone ? 512 : 1024);
    spot.shadow.camera.near = 1.2;
    spot.shadow.camera.far = 24;
    spot.shadow.bias = -0.002;
    spot.shadow.normalBias = 0.03;
    w.scene.add(spot, spot.target);
  }
}

// The big lamp hangs over the maker, just out of sight. It lights the wall and gives every globe its small bright window of light.
// stop, what it is turned to, half its cone, how strong, and how bright the globes on the wall look by it
const AIMS = [
  [0, -2, 3, 0, 1.02, 2100, 1],
  [1, -10, -1.4, 4.6, 0.42, 2700, 0.32],
  [2, -10, -1.4, 4.6, 0.42, 2700, 0.32],
  [2.55, -2, 3, 0, 1, 1700, 0.8],
  [3, 16.6, -1.2, 9.6, 0.36, 2100, 0.3],
  [4, 3.2, -1.4, 5, 0.38, 2500, 0.3],
  [5, 1, 3, 0, 1, 1700, 0.75],
];

export class Hanging {
  constructor(w) {
    const at = (this.at = V(3, 20, 20));
    const spot = (this.spot = new T.SpotLight('#ffcf9c', 1, 80, 1.02, 0.8, 1.7));
    spot.position.copy(at);
    spot.target.position.set(-2, 3, 0);
    spot.castShadow = true;
    spot.shadow.mapSize.setScalar(w.phone ? 1024 : 2048);
    spot.shadow.camera.near = 6;
    spot.shadow.camera.far = 60;
    spot.shadow.bias = -0.0015;
    spot.shadow.normalBias = 0.03;
    spot.shadow.radius = 4;
    // what comes back off the bench and the ceiling
    const bounce = (this.bounce = new T.PointLight('#ff9a55', 1, 60, 1.5));
    bounce.position.set(2, 4, 15);
    w.scene.add(spot, spot.target, bounce);
    this.set(1);
  }
  // turns to what you are looking at
  follow(u) {
    let i = 0;
    while (i < AIMS.length - 2 && u > AIMS[i + 1][0]) i++;
    const [a, b] = [AIMS[i], AIMS[i + 1]];
    const k = smooth(a[0], b[0], u);
    const [, x, y, z, cone, power, wall] = a.map((v, j) => v + (b[j] - v) * k);
    this.spot.target.position.set(x, y, z);
    this.spot.angle = cone;
    this.spot.intensity = power * this.power;
    this.bounce.intensity = 26 * this.power * (0.35 + 0.65 * wall);
    return wall;
  }
  // 1 is on, 0 is off
  set(k) {
    this.power = k;
    this.spot.intensity = 2100 * k;
    this.bounce.intensity = 26 * k;
    light.uLampAt.value.set(this.at.x, this.at.y, this.at.z, 0.0035);
    light.uLampC.value.set(26 * k, 15 * k, 7 * k);
  }
}
