/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The inside of a very tall white church on a bright morning, except that the piers are racks of machines and somebody is giving a talk.
import * as T from './kit/three.min.js';
import { V, painted } from './kit/geo.js';
import { rng } from './kit/shape.js';
import { through } from './still.js';
import { nave } from './nave.js';
import { air } from './air.js';
import { talk } from './talk.js';

export function church(w) {
  const S = new T.Scene(),
    r = rng(8),
    plain = painted({
      side: T.DoubleSide,
      head: '',
      frag: 'float cn=fract(sin(dot(floor(vWp*7.),vec3(12.98,78.23,37.7)))*43758.5);diffuseColor.rgb*=.97+.05*cn;',
      key: 'ch',
    }),
    win = [-4.75, -0.55, 4.75, 11.6],
    cam = through(win, [-1.05, 2.0, 11.5], 90),
    BAY = 5.6,
    N = 8,
    X = 3.75,
    H = 7.0,
    side = 8.6,
    DIR = V(-0.8, 0.56, -0.2).normalize();
  const { dots } = nave({ S, r, plain, BAY, N, X, H, side });
  air({ S, plain, BAY, N, side, DIR, dots });
  talk({ w, S, r, plain, X });
  const sun = new T.DirectionalLight('#fff0d2', 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 22, bottom: -14, near: 1, far: 110 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.05;
  sun.target.position.set(0, 3, -15);
  sun.userData.reach = 50;
  S.add(sun, sun.target);
  for (const o of S.children)
    if (o.material === plain && o.geometry?.boundingBox === null) o.geometry.computeBoundingSphere();
  S.environment = w.room;
  return {
    scene: S,
    cam,
    sun,
    win,
    A: (win[2] - win[0]) / (win[3] - win[1]),
    from: [DIR.x, DIR.y, DIR.z],
    soft: 0.05,
    power: 9,
    fill: 0.75,
    fillC: '#e2d3b4',
    lit: (k) => {
      S.environmentIntensity = k ? 0.6 : 0;
      S.userData.shut.visible = k;
    },
  };
}
