/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One triangle over a whole target: how every picture-to-picture step is drawn.
import * as T from '../kit/three.min.js';

const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  tri = new T.BufferGeometry();
tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));

export const VERT =
  'varying vec2 uv_; void main(){ uv_ = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';

export class Pass {
  constructor(fragment, uniforms = {}, more = {}) {
    this.mat = new T.ShaderMaterial({
      uniforms,
      vertexShader: VERT,
      fragmentShader: 'varying vec2 uv_;\n' + fragment,
      depthTest: false,
      depthWrite: false,
      ...more,
    });
    this.u = this.mat.uniforms;
    this.scene = new T.Scene();
    const m = new T.Mesh(tri, this.mat);
    m.frustumCulled = false;
    this.scene.add(m);
  }
  draw(gl, to = null, set = {}) {
    for (const k in set) this.u[k].value = set[k];
    gl.setRenderTarget(to);
    gl.render(this.scene, cam);
  }
}

export const target = (w, h, more = {}) =>
  new T.WebGLRenderTarget(w, h, {
    type: T.HalfFloatType,
    format: T.RGBAFormat,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
    depthBuffer: false,
    ...more,
  });
