/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Sparks: off the fuse, off a hammer.
import * as T from './kit/three.min.js';
import { TAU } from './kit/shape.js';

const MOST = 300;

export class Sparks {
  constructor(scene, r) {
    const g = new T.BufferGeometry(),
      dots = new T.Points(
        g,
        new T.ShaderMaterial({
          transparent: true,
          uniforms: { uS: { value: 8 } },
          vertexShader:
            'attribute float l;varying float vL;uniform float uS;void main(){vL=l;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=uS*l;}',
          fragmentShader:
            'varying float vL;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>.9)discard;gl_FragColor=vec4(mix(vec3(1.,.12,.01),vec3(1.8,.85,.14),vL),1.);}',
        }),
      );
    this.at = new Float32Array(MOST * 3);
    this.left = new Float32Array(MOST);
    g.setAttribute('position', new T.BufferAttribute(this.at, 3));
    g.setAttribute('l', new T.BufferAttribute(this.left, 1));
    dots.frustumCulled = false;
    dots.renderOrder = 30;
    dots.visible = false;
    scene.add(dots);
    Object.assign(this, { r, dots, all: [] });
  }
  /** H: how many millimetres high the picture is, so that they look as big close up as far away. */
  fly(from, n, H) {
    const { r } = this;
    for (let i = 0; i < n; i++) {
      const a = r() * TAU,
        b = r() * TAU,
        far = H * (0.08 + r() * 0.5);
      this.all.push({
        p: from.clone(),
        v: new T.Vector3(Math.cos(a) * Math.cos(b) * far, Math.sin(a) * far + H * 0.1, Math.sin(b) * far),
        l: 1,
        life: 0.18 + r() * 0.5,
        g: H / 110,
      });
    }
  }
  step(dt) {
    this.all = this.all.filter((s) => (s.l -= dt / s.life) >= 0);
    for (const s of this.all) {
      s.v.y -= 60 * dt * s.g;
      s.v.multiplyScalar(Math.exp(-dt * 2));
      s.p.addScaledVector(s.v, dt);
    }
  }
  hide() {
    this.dots.visible = false;
  }
  /** high: of the picture, in pixels. */
  show(high) {
    const { dots, all, at, left } = this,
      n = Math.min(MOST, all.length);
    for (let i = 0; i < n; i++) {
      all[i].p.toArray(at, i * 3);
      left[i] = all[i].l;
    }
    dots.geometry.setDrawRange(0, n);
    dots.geometry.attributes.position.needsUpdate = dots.geometry.attributes.l.needsUpdate = true;
    dots.visible = n > 0;
    dots.material.uniforms.uS.value = high * 0.011;
  }
}
