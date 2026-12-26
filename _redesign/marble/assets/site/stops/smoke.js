/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Stop 2: what the bang leaves in the air: puffs of smoke lit from inside at first, and sparks.
import * as T from '../kit/three.min.js';
import { smooth, TAU } from '../kit/shape.js';
import { box, Many } from '../kit/geo.js';
import { S } from '../shared.js';
import { WALL } from '../run/lay.js';

const cloud = () =>
  new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: S,
    vertexShader:
      'varying vec2 q;varying vec3 k;void main(){q=position.xy/1.3;mat3 m=mat3(instanceMatrix);k=vec3(length(m[2]),instanceMatrix[3].xy);float c=m[0].x/length(m[0]),s=m[0].y/length(m[0]);q=mat2(c,s,-s,c)*q;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 q;varying vec3 k;uniform vec3 uL,uLC;uniform float uLamp;float h(vec2 p){return fract(sin(dot(floor(p),vec2(12.99,78.23)))*43758.5);}float n(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(p),h(p+vec2(1,0)),f.x),mix(h(p+vec2(0,1)),h(p+1.),f.x),f.y);}float b(vec2 p){return n(p)*.5+n(p*2.1+7.)*.27+n(p*4.3+3.)*.15+n(p*9.)*.08;}
void main(){vec2 u=q*1.7+k.yz*.7+k.x*2.;float d=b(u),e=b(u+uL.xy*.35),r=length(q),a=smoothstep(.95,.25,r+(d-.5)*1.1)*pow(k.x,.7);vec3 c=uLC*(.16+.5*clamp(.45+(d-e)*2.6+dot(q,uL.xy)*.35,0.,1.))+vec3(.12,.08,.05);c+=vec3(9.,3.,.6)*pow(k.x,7.)*(1.-r);gl_FragColor=vec4(c*.62,a*.8);}`,
  });

export function smoke({ scene, rand }) {
  const puffs = new Many(new T.PlaneGeometry(2.6, 2.6), cloud(), 90, { shadow: false }),
    glow = new T.MeshBasicMaterial({ color: new T.Color(9, 4.2, 1) }),
    sparks = new Many(box(0.05, 0.05, 0.5), glow, 80, { shadow: false }),
    air = [],
    lit = [];
  scene.add(puffs.mesh, sparks.mesh);
  const spark = (p, v) =>
    lit.push({
      x: p.x,
      y: p.y,
      z: p.z,
      vx: (rand() - 0.5) * v,
      vy: (rand() - 0.3) * v,
      vz: (rand() - 0.4) * v * 0.6,
      age: 0,
      life: 0.25 + rand() * 0.5,
    });
  const burst = (p) => {
    for (let i = 0; i < 46; i++) {
      const a = rand() * TAU,
        up = rand() * 2 - 0.7,
        v = 3 + rand() * 9;
      air.push({
        x: p.x,
        y: p.y,
        z: p.z,
        vx: Math.cos(a) * v,
        vy: up * v * 0.6,
        vz: Math.sin(a) * v * 0.3,
        age: 0,
        life: 1.4 + rand() * 2,
        r: 0.7 + rand() * 1.1,
      });
    }
    for (let i = 0; i < 40; i++) spark(p, 18);
  };
  // move everything on, and let go of what has burnt out
  const on = (list, dt, step) => {
    for (let i = list.length - 1; i >= 0; i--) {
      const q = list[i];
      if ((q.age += dt) > q.life) list.splice(i, 1);
      else step(q, q.age / q.life);
    }
  };
  return {
    spark,
    burst,
    tick(dt) {
      puffs.clear();
      on(air, dt, (q, k) => {
        const d = Math.exp(-dt * 2.4),
          e = q.r * (0.5 + 1.9 * Math.pow(k, 0.5));
        q.vx *= d;
        q.vy = q.vy * d + dt * 1.2;
        q.vz *= d;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.z = Math.max(WALL + 0.4, q.z + q.vz * dt);
        puffs.put(
          q.x,
          q.y,
          q.z + 1,
          0,
          0,
          q.life * 9 + k,
          e,
          e,
          Math.max(0.001, smooth(0, 0.06, k) * (1 - k)),
        );
      });
      puffs.done();
      sparks.clear();
      on(lit, dt, (q, k) => {
        q.vy -= 16 * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.z += q.vz * dt;
        sparks.aim(q.x, q.y, q.z, q.vx, q.vy, q.vz + 0.01, 1 - k);
      });
      sparks.done();
    },
  };
}
