/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Tassels by the hundred, swinging with the wind of the road and the bumps in it.
import * as T from '../kit/three.min.js';
import { at, ball, can, join, paint, painted, turn } from '../kit/geo.js';

export const wind = { value: 0 },
  bump = { value: 0 };
const tasselG = join(
    [
      paint(at(can(0.006, 0.006, 0.07, 5), 0, -0.035, 0), '#2a1a12'),
      paint(at(ball(0.03, 9, 7), 0, -0.075, 0), '#ffffff', 0.4),
      paint(
        turn(
          [
            [0, 0],
            [0.024, -0.005],
            [0.03, -0.03],
            [0.042, -0.16],
            [0.05, -0.19],
            [0.035, -0.187],
            [0.03, -0.17],
            [0, -0.175],
          ],
          11,
        ),
        '#ffffff',
        0.85,
      ),
    ].map((g, i) => (i === 2 ? at(g, 0, -0.09, 0) : g)),
  ),
  threadM = painted({
    vary: 0,
    vhead: 'uniform float uWind,uBump;',
    uniforms: { uWind: wind, uBump: bump },
    vert: '{float k=min(0.,position.y),ph=0.;\n#ifdef USE_INSTANCING\nph=instanceMatrix[3].x*3.1+instanceMatrix[3].z*2.;\n#endif\ntransformed.z+=k*(.35*sin(uWind*5.+ph)*.5+.25+uBump*.5)*-1.;transformed.x+=k*.28*sin(uWind*3.7+ph*1.7);}',
    frag: 'diffuseColor.rgb*=.72+.28*sin(atan(vO.z,vO.x)*22.);',
    key: 'tassel',
    side: T.DoubleSide,
  });
export const TAS = ['#d4121c', '#ffc414', '#0d9a4c', '#1a56d6', '#e0218a', '#ff7a14'];
export function tassels(n, place, s = 1, cols = TAS) {
  const m = new T.InstancedMesh(tasselG, threadM, n),
    M = new T.Matrix4(),
    c = new T.Color();
  for (let i = 0; i < n; i++) {
    const [x, y, z, q = 1] = place(i / Math.max(1, n - 1), i);
    M.makeScale(s * q, s * q, s * q);
    M.setPosition(x, y, z);
    m.setMatrixAt(i, M);
    m.setColorAt(i, c.set(cols[i % cols.length]));
  }
  m.castShadow = true;
  return m;
}
