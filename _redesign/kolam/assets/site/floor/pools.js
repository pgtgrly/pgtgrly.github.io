/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cheap light on the floor: a pool under every lamp that is not worked out properly, and a soft oblong on words in flour.

// the floor works out the light of the nearest few lamps properly; under all the others lies a pool of light like this
import { T } from './things.js';
import { F, scene } from '../stage.js';
export const pools = (() => {
  const n = 90,
    g = new T.InstancedBufferGeometry(),
    q = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage),
    u = { uAmb: F.uAmb, uLc: F.uLc };
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  g.setAttribute('iP', a);
  g.instanceCount = 0;
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      blending: T.CustomBlending,
      blendEquation: T.AddEquation,
      blendSrc: T.DstColorFactor,
      blendDst: T.OneFactor,
      vertexShader:
        'attribute vec4 iP;varying vec2 vP;varying float vK;void main(){vP=position.xz*1.3;vK=iP.w;gl_Position=projectionMatrix*viewMatrix*vec4(iP.x+vP.x,.003,iP.z+vP.y,1.);}',
      fragmentShader:
        'varying vec2 vP;varying float vK;uniform vec3 uAmb,uLc;void main(){float d=dot(vP,vP)+.0064,e=smoothstep(.65,.3,length(vP));gl_FragColor=vec4(uLc*vK*(.82*.08/sqrt(d)+.16)/(d+.018)/(uAmb*1.9)*e,1.);}',
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 1;
  scene.add(m);
  return {
    begin() {
      this.i = 0;
    },
    add(x, z, k) {
      if (this.i < n && k > 0.002) a.array.set([x, 0, z, k], this.i++ * 4);
    },
    end() {
      g.instanceCount = this.i;
      a.needsUpdate = true;
      m.visible = this.i > 0;
    },
  };
})();
// words written in flour lie where the light is best: a soft oblong of it on each, while it is night
export const beams = (() => {
  const n = 12,
    g = new T.InstancedBufferGeometry(),
    q = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage),
    u = { uK: { value: 0 }, uC: { value: new T.Vector3(1, 0.9, 0.6) } };
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  g.setAttribute('iR', a);
  g.instanceCount = 0;
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      blending: T.CustomBlending,
      blendEquation: T.AddEquation,
      blendSrc: T.DstColorFactor,
      blendDst: T.OneFactor,
      vertexShader:
        'attribute vec4 iR;varying vec2 vP,vH;void main(){vH=iR.zw;vP=position.xz*2.*(iR.zw+.12);gl_Position=projectionMatrix*viewMatrix*vec4(iR.x+vP.x,.0025,iR.y+vP.y,1.);}',
      fragmentShader:
        'varying vec2 vP,vH;uniform float uK;uniform vec3 uC;void main(){float d=length(max(abs(vP)-vH+.02,0.));gl_FragColor=vec4(uC*uK*pow(smoothstep(.13,0.,d),1.6),1.);}',
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 2;
  scene.add(m);
  return {
    list: [],
    u,
    add(r) {
      this.list.push(r);
    },
    clear() {
      this.list.length = 0;
    },
    set(k) {
      const L = this.list.slice(0, n);
      L.forEach((r, i) => a.array.set([r.x, r.z, r.w / 2, r.h / 2], i * 4));
      g.instanceCount = L.length;
      a.needsUpdate = true;
      u.uK.value = k;
      m.visible = k > 0.01 && L.length > 0;
    },
  };
})();
