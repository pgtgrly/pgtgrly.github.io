/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The moon as it is tonight, and the key that winds the clock.
import * as T from '../kit/three.min.js';
import { L } from './places.js';
import { add, gold, brass } from './stuffs.js';
import { printed } from '../kit/press.js';
import { at, mesh, ball, ring, join, can } from '../kit/geo.js';
import { lathe as turn } from '../parts/shapes.js';
import { dome, enamel } from '../parts/enamel.js';
import { rng, TAU } from '../kit/shape.js';
import { scene } from './workshop.js';

const face = { value: 0 };
const light = { value: 1 };
// phase: 0 is a new moon, 0.5 a full one
export const shine = (phase, bright) => {
  face.value = phase;
  light.value = bright;
};
function moon([x, y, R]) {
  add(
    at(
      turn(
        [
          [R * 0.93, 0.1],
          [R, 0.16],
          [R * 1.1, 0.12],
          [R * 1.15, 0],
        ],
        60,
      ),
      0,
      0,
      0,
      Math.PI / 2,
    ),
    gold,
    x,
    y,
    0,
  );
  const tx = printed(512, 512, (x) => {
    x.fillStyle = '#0e1f4d';
    x.fillRect(0, 0, 512, 512);
    const q = rng(3);
    for (let i = 0; i < 90; i++) {
      x.fillStyle = '#e9c46a';
      const s = 2 + q() * 5;
      x.save();
      x.translate(q() * 512, q() * 512);
      x.rotate(q() * 3);
      x.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = (k * TAU) / 10,
          R = k % 2 ? s * 0.4 : s;
        x.lineTo(Math.cos(a) * R, Math.sin(a) * R);
      }
      x.fill();
      x.restore();
    }
  });
  add(dome(R * 0.95, 0.02), enamel(tx), x, y, 0.04);
  const m = mesh(
    ball(R * 0.62, 48, 32),
    new T.ShaderMaterial({
      uniforms: { uP: face, uL: light },
      vertexShader:
        'varying vec3 vN,vO;void main(){vN=normal;vO=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec3 vN,vO;uniform float uP,uL;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z);}void main(){vec3 N=normalize(vN);float a=uP*6.28318;float l=dot(N,normalize(vec3(sin(a),.05,-cos(a))));vec3 p=vO*6.;float k=n(p)*.6+n(p*2.3)*.3+n(p*6.)*.1;vec3 c=mix(vec3(.62,.60,.55),vec3(1.,.97,.88),smoothstep(.35,.6,k));gl_FragColor=vec4(c*(.02+1.05*smoothstep(-.03,.22,l))*uL,1.);}',
    }),
  );
  m.position.set(x, y, 0.1);
  m.scale.z = 0.5;
  scene.add(m);
}
moon(L.moon);
export const key = new T.Group();
function winder([x, y, R]) {
  key.position.set(x, y, 0.3);
  const wing = (s) => at(ring(R * 0.36, R * 0.1, 40, 12), s * R * 0.52, 0, 0.34);
  key.add(
    mesh(
      join([
        wing(1),
        wing(-1),
        at(can(0.12, 0.12, 0.5, 18), 0, 0, 0.15, Math.PI / 2),
        at(ball(R * 0.2, 18, 12), 0, 0, 0.36),
        at(can(0.17, 0.2, 0.1, 24), 0, 0, -0.02, Math.PI / 2),
      ]),
      gold,
    ),
  );
  scene.add(key);
  add(
    at(
      turn(
        [
          [R * 0.2, 0.06],
          [R * 0.75, 0.06],
          [R * 0.84, 0.1],
          [R * 0.95, 0.06],
          [R, 0],
        ],
        60,
      ),
      0,
      0,
      0,
      Math.PI / 2,
    ),
    brass,
    x,
    y,
    0,
  );
}
winder(L.key);
