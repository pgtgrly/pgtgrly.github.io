/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A table top of black lacquer, polished until it is a mirror: the scene is drawn once more, from below, and laid on it.
import * as T from '../kit/three.min.js';
import { whole } from '../kit/detail.js';
import { at, box } from '../kit/geo.js';
import { LIGHT } from './light.js';
import { lacquered, matter } from './matter.js';

const HALF = 0.5; // how sharp the reflection is, against the picture

export class Mirror {
  // a slab so wide and deep, its top at y
  constructor(flame, { wide, deep, thick = 34, x = 0, y = 0, z = 0 }) {
    this.y = y;
    this.target = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType });
    this.cam = new T.PerspectiveCamera();
    this.uniforms = {
      ...flame.uniforms,
      tMirror: { value: this.target.texture },
      uMirror: { value: new T.Matrix4() },
      uSize: { value: new T.Vector4(x, z, wide / 2, deep / 2) },
    };
    const top = new T.Mesh(
      new T.PlaneGeometry(wide, deep),
      new T.ShaderMaterial({
        uniforms: this.uniforms,
        vertexShader:
          'varying vec3 vP;varying vec4 vQ;uniform mat4 uMirror;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vQ=uMirror*w;gl_Position=projectionMatrix*viewMatrix*w;}',
        fragmentShader: /* glsl */ `
${LIGHT}
varying vec3 vP;
varying vec4 vQ;
uniform sampler2D tMirror;
uniform vec4 uSize;
void main() {
  if (uShadowPass > .5) { gl_FragColor = vec4(1.); return; }
  vec3 v = normalize(cameraPosition - vP), p = vP * .05;
  vec2 wave = (vec2(noise(p * .2), noise(p * .2 + 40.)) - .5) * .007 * min(1., 700. / distance(cameraPosition, vP)); // never quite flat
  vec2 uv = vQ.xy / vQ.w * .5 + .5 + wave;
  vec3 seenIn = vec3(0.);
  for (int i = 0; i < 6; i++) { float a = float(i) * 2.4 + dither() * 6.28, r = .0011 * sqrt(float(i) + .3); seenIn += min(texture2D(tMirror, uv + vec2(cos(a), sin(a)) * r).rgb, vec3(6.)); }
  float f = fresnel(max(v.y, 0.), .05), lit = seen(vP, vec3(0., 1., 0.)), dust = smoothstep(.55, .8, noise(vP * .9) * .6 + noise(vP * 2.7) * .4);
  vec3 l = normalize(uFlame - vP), e = arrives(vP) * lit;
  vec3 c = seenIn / 6. * (f * 1.9 + .05) + vec3(.006, .0045, .004) * e * max(l.y, 0.) + e * dust * vec3(.0035) + e * glint(vP, vec3(0., 1., 0.), v, .3) * .03;
  // the edge has been touched for four hundred years
  vec2 in_ = uSize.zw - abs(vP.xz - uSize.xy);
  c += vec3(.05, .012, .006) * e * smoothstep(7., 0., min(in_.x, in_.y) + 5. * noise(vP * .06)) * .7;
  gl_FragColor = vec4(c, 1.);
}`,
      }),
    );
    top.rotation.x = -Math.PI / 2;
    top.position.set(x, y, z);
    const slab = new T.Mesh(
      whole([lacquered(at(box(wide, thick, deep, 3), x, y - thick / 2 - 0.4, z))]),
      matter(flame),
    );
    this.group = new T.Group();
    this.group.add(top, slab);
  }
  // draw what the table sees. Call before the picture itself. dress: as in light.js
  draw(renderer, scene, cam, w, h, dress) {
    const m = this.cam,
      W = Math.max(4, Math.round(w * HALF)),
      H = Math.max(4, Math.round(h * HALF));
    if (this.target.width !== W || this.target.height !== H) this.target.setSize(W, H);
    m.copy(cam, false);
    const look = new T.Vector3(0, 0, -1).applyQuaternion(cam.quaternion),
      up = new T.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
    m.position.set(cam.position.x, 2 * this.y - cam.position.y, cam.position.z);
    m.up.set(-up.x, up.y, -up.z);
    m.lookAt(m.position.clone().add(new T.Vector3(look.x, -look.y, look.z)));
    m.projectionMatrix.copy(cam.projectionMatrix);
    m.updateMatrixWorld();
    this.uniforms.uMirror.value.multiplyMatrices(m.projectionMatrix, m.matrixWorldInverse);
    this.group.visible = false;
    dress(m, H);
    renderer.setRenderTarget(this.target);
    renderer.clear();
    renderer.render(scene, m);
    this.group.visible = true;
  }
}
