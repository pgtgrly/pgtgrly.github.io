/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lamps and dusty light in the gallery.
import * as T from './kit/three.min.js';
import { turn, Many } from './kit/geo.js';
import { motes, beam } from './kit/nature.js';
import { N, FLOOR, half } from './well.js';

export function* lamps({ w, D, lampsIn }) {
  const flameG = turn(
      [
        [0.0, 0],
        [0.018, 0.02],
        [0.026, 0.055],
        [0.02, 0.11],
        [0.009, 0.17],
        [0, 0.22],
      ],
      8,
    ),
    flameM = new T.ShaderMaterial({
      uniforms: { uT: w.time, uOn: { value: 1 } },
      vertexShader:
        'uniform float uT;varying float vY;void main(){vY=position.y/.25;vec3 p=position;float k=instanceMatrix[3].x*3.1+instanceMatrix[3].z*5.7;p.x+=vY*vY*.03*sin(uT*7.+k);p.z+=vY*vY*.03*sin(uT*5.3+k*2.);p.y*=1.+.16*sin(uT*11.+k);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}',
      fragmentShader:
        'uniform float uOn;varying float vY;void main(){gl_FragColor=vec4(mix(vec3(9.,4.4,1.1),vec3(7.,1.8,.2),vY)*uOn,1.);}',
    }),
    clay = new T.MeshStandardMaterial({ color: '#8a4326', roughness: 0.85 }),
    cup = turn(
      [
        [0, 0],
        [0.07, 0],
        [0.12, 0.045],
        [0.13, 0.08],
        [0.11, 0.08],
        [0.09, 0.05],
        [0, 0.045],
      ],
      12,
    );
  w.flameG = flameG;
  w.flameM = flameM;
  const hp = w.part({
      from: 4.3,
      to: 5.7,
      update(dt, u, t) {
        lampL.intensity = 26 * (0.9 + 0.1 * Math.sin(t * 9));
      },
    }),
    hf = new Many(flameG, flameM, 40, { shadow: false }),
    hc = new Many(cup, clay, 40);
  for (const [x, y, z] of lampsIn) {
    hf.put(x, y + 0.07, z, 0, 0, 0, 1.3);
    hc.put(x, y, z, 0, 0, 0, 1.4);
  }
  const lampL = new T.PointLight('#ff9a45', 26, 11, 2);
  lampL.position.set(half(N) + 8.6, FLOOR + 9.4, -1);
  const dust = motes(w, {
    n: Math.round(420 * D),
    box: [16, 9, 16],
    size: [0.008, 0.024],
    fall: [0.02, -0.03, 0],
    drift: 0.5,
    color: [1, 0.74, 0.42],
    alpha: 0.75,
    near: 0.8,
  });
  hp.group.add(hf.done().mesh, hc.done().mesh, lampL, dust);
  for (const z of [-5.4, -1.8, 1.8]) {
    const b = beam(w, { from: 0.5, to: 1.1, length: 13, color: [1, 0.66, 0.34], power: 0.06 });
    b.position.set(4, -7.2, z);
    b.rotation.set(0, 0, 1.02);
    hp.group.add(b);
  }
  yield 5;
  return { flameG, flameM, clay, cup };
}
