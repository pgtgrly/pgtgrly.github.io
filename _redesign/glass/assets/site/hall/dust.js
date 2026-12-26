/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Dust, which is only there where light falls on it.
import * as T from '../kit/three.min.js';
import { rng } from '../kit/shape.js';
import { LIGHT } from './light.js';

export function dust(light, pl) {
  const n = pl.tall ? 700 : 1500,
    g = new T.InstancedBufferGeometry(),
    r = rng(4);
  g.setAttribute(
    'position',
    new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
  );
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute(
    'aS',
    new T.InstancedBufferAttribute(
      new Float32Array(n * 4).map(() => r()),
      4,
    ),
  );
  g.instanceCount = n;
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { ...light.u, uBox: { value: new T.Vector3(pl.W + 1, 7, 10) } },
      vertexShader:
        'precision highp float;attribute vec4 aS;uniform vec3 uS,uBox;uniform float uT;varying vec2 vQ;varying vec3 vC;' +
        LIGHT +
        `
void main(){vQ=position.xy;vec3 p=aS.xyz*uBox+vec3(sin(uT*.13+aS.w*40.)*.6,-uT*.035*(.4+aS.w)+sin(uT*.21+aS.x*50.)*.3,cos(uT*.11+aS.y*40.)*.5+uT*.03);
  p=mod(p,uBox)+vec3(-uBox.x*.5,.05,.3);vec4 v=viewMatrix*vec4(p,1.);float s=mix(.004,.013,aS.w*aS.w);
  vC=beam(p,uS,.5)*uSC*shade(p)*(.35+.9*aS.z)*.55;v.xy+=position.xy*s;gl_Position=projectionMatrix*v;}`,
      fragmentShader:
        'varying vec2 vQ;varying vec3 vC;void main(){float a=smoothstep(1.,.1,length(vQ));gl_FragColor=vec4(vC*a,1.);}',
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 5;
  return m;
}
