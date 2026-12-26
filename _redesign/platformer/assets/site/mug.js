/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A mug with something hot in it.
import * as T from './kit/three.min.js';
import { at, join, pipe, turn, mesh } from './kit/geo.js';
import { U } from './pen.js';

const { PI } = Math;

export function mug({ scene, P, cx }) {
  const mx = P(cx - 8.2, cx - 1.6),
    my = P(-0.2, 8.6),
    MR = P(4.2, 3.7);
  const glaze = new T.MeshPhysicalMaterial({
      color: '#1e4f86',
      roughness: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      side: T.DoubleSide,
    }),
    k = MR / 4.2,
    mug = join([
      turn(
        [
          [0, 0],
          [3.5, 0],
          [3.9, 0.2],
          [4.15, 0.8],
          [4.2, 2],
          [4.2, 8.6],
          [4.12, 8.85],
          [3.95, 8.9],
          [3.82, 8.7],
          [3.8, 2],
          [3.5, 0.7],
          [0, 0.6],
        ],
        72,
      ),
      pipe(
        [
          [4.1, 7.2, 0],
          [5.6, 7.4, 0],
          [6.6, 6.2, 0],
          [6.6, 4.0, 0],
          [5.7, 2.6, 0],
          [4.1, 2.5, 0],
        ],
        (t) => 0.48,
        14,
        60,
      ),
    ]),
    mm = mesh(at(mug, 0, 0, 0, PI / 2), glaze);
  mm.position.set(mx, my, 0);
  mm.rotation.z = P(2.5, 2.7);
  mm.scale.set(k, k, k * P(0.62, 0.5));
  scene.add(mm);
  const tea = mesh(
    new T.CircleGeometry(3.85 * k, 64),
    new T.MeshPhysicalMaterial({ color: '#3a1908', roughness: 0.05, clearcoat: 1 }),
    { cast: false },
  );
  tea.position.set(mx, my, 7.1 * k * P(0.62, 0.5));
  scene.add(tea);
  const steam = new T.Mesh(
    new T.PlaneGeometry(7, 9),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { t: U.uTime },
      vertexShader:
        'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 v;uniform float t;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),f.x),f.y);}void main(){vec2 p=v*vec2(3.,4.);p.y-=t*.55;p.x+=(n(p*.8+t*.1)-.5)*1.4;float a=smoothstep(.35,.95,n(p)*.6+n(p*2.3+5.)*.4);a*=smoothstep(0.,.25,v.y)*smoothstep(1.,.35,v.y)*smoothstep(0.,.35,v.x)*smoothstep(1.,.65,v.x);gl_FragColor=vec4(vec3(1.),a*.42);}',
    }),
  );
  steam.position.set(mx + 0.6, my + 2.4, 9 * k * 0.7 + 2);
  steam.renderOrder = 9;
  scene.add(steam);
}
