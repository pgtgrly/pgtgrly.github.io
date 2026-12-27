/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The red channel stores how much varnish has been removed, and alpha
// how wet the picture still is. A stroke adds to red and takes the greater
// of the two wetnesses. All the strokes can land on one sheet in one pass.
import * as T from './kit/three.min.js';
import { GLSL } from './kit/look.js';

// Three supports these blend equations internally. The small kit bundle
// omits their names from its exports (these are Three IDs, not GL enums).
const MaxEquation = 104,
  ReverseSubtractEquation = 102;
const BATCH = 512;
const vertexShader = `
attribute vec4 ends;
attribute vec3 tip;
uniform float aspect;
varying vec2 point;
varying vec4 span;
varying vec3 brush;
void main() {
  vec2 a=ends.xy, b=ends.zw;
  // Include the full noisy edge even on a diagonal.
  float r=tip.x*1.57;
  point=mix(min(a,b)-r,max(a,b)+r,position.xy);
  span=ends;
  brush=tip;
  gl_Position=vec4(point/vec2(aspect,1.)*2.-1.,0.,1.);
}`;
const fragmentShader =
  GLSL.NOISE +
  `
varying vec2 point;
varying vec4 span;
varying vec3 brush;
float vn(vec2 p) {
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);
}
void main() {
  vec2 edge=span.zw-span.xy, offset=point-span.xy;
  float t=clamp(dot(offset,edge)/max(dot(edge,edge),1e-7),0.,1.);
  float r=length(offset-edge*t)/brush.x;
  r+=(vn(point*34.)-.5)*.55 + (vn(point*110.)-.5)*.30;
  float k=1.-smoothstep(.62,1.12,r);
  gl_FragColor=vec4(k*brush.y,0.,0.,k*brush.z);
}`;
const cover = (size) =>
  new T.InstancedBufferAttribute(new Float32Array(BATCH * size), size).setUsage(T.DynamicDrawUsage);
const blend = {
  transparent: true,
  depthTest: false,
  depthWrite: false,
  blending: T.CustomBlending,
  blendSrc: T.OneFactor,
  blendDst: T.OneFactor,
  blendEquation: T.AddEquation,
  blendSrcAlpha: T.OneFactor,
  blendDstAlpha: T.OneFactor,
};

export class Swabs {
  constructor(look) {
    this.look = look;
    this.scene = new T.Scene();
    const g = (this.geometry = new T.InstancedBufferGeometry());
    g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3));
    g.setIndex([0, 1, 2, 2, 1, 3]);
    g.setAttribute('ends', cover(4));
    g.setAttribute('tip', cover(3));
    this.aspect = { value: 1 };
    const pass = new T.ShaderMaterial({
      ...blend,
      blendEquationAlpha: MaxEquation,
      uniforms: { aspect: this.aspect },
      vertexShader,
      fragmentShader,
    });
    const mesh = new T.Mesh(g, pass);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
    this.fade = look.mat('uniform float amount;void main(){gl_FragColor=vec4(0.,0.,0.,amount);}', {
      amount: { value: 0 },
    });
    Object.assign(this.fade, blend, { blendEquationAlpha: ReverseSubtractEquation });
  }
  draw(target, aspect, jobs, dry) {
    const { look, geometry: g } = this;
    if (dry > 0) {
      this.fade.uniforms.amount.value = dry;
      look.blit(this.fade, target);
    }
    this.aspect.value = aspect;
    const { ends, tip } = g.attributes;
    look.r.setRenderTarget(target);
    for (let start = 0; start < jobs.length; start += BATCH) {
      g.instanceCount = Math.min(jobs.length - start, BATCH);
      for (let i = 0; i < g.instanceCount; i++) {
        const s = jobs[start + i];
        ends.setXYZW(i, s[0], s[1], s[2], s[3]);
        tip.setXYZ(i, s[4], s[5], s[6]);
      }
      ends.needsUpdate = tip.needsUpdate = true;
      look.r.render(this.scene, look.qc);
    }
    jobs.length = 0;
    look.r.setRenderTarget(null);
  }
}
