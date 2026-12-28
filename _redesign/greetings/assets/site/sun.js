/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the sun can see. One wide picture for the whole valley, and one close one for each view.
import * as T from './kit/three.min.js';
import { SUN, air } from './paint.js';

const plain = new T.ShaderMaterial({
  vertexShader: `void main() { vec4 p = vec4(position, 1.);
    #ifdef USE_INSTANCING
    p = instanceMatrix * p;
    #endif
    gl_Position = projectionMatrix * modelViewMatrix * p; }`,
  fragmentShader: 'void main() { gl_FragColor = vec4(1.); }',
  side: T.DoubleSide,
  colorWrite: false,
});

export class Shade {
  constructor(size) {
    this.size = size;
    this.map = new T.WebGLRenderTarget(size, size, {
      // Only the depth attachment is sampled. A one-channel colour
      // attachment keeps the target renderable without a second RGBA image.
      format: T.RedFormat,
      depthTexture: new T.DepthTexture(size, size, T.UnsignedIntType),
    });
    this.map.depthTexture.minFilter = this.map.depthTexture.magFilter = T.NearestFilter;
    this.eye = new T.OrthographicCamera(-1, 1, 1, -1, 1, 900);
    this.see = new T.Matrix4();
  }
  // look at a round place of this size
  aim([x, y, z], r) {
    const e = this.eye;
    e.left = e.bottom = -r;
    e.right = e.top = r;
    e.position.set(x, y, z).addScaledVector(SUN, 420);
    e.lookAt(x, y, z);
    e.updateProjectionMatrix();
    e.updateMatrixWorld();
    this.see.multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse);
    return this;
  }
  draw(renderer, scene) {
    scene.overrideMaterial = plain;
    renderer.setRenderTarget(this.map);
    renderer.clear();
    renderer.render(scene, this.eye);
    scene.overrideMaterial = null;
    renderer.setRenderTarget(null);
    return this;
  }
  use(which) {
    air[which === 'far' ? 'tFar' : 'tNear'].value = this.map.depthTexture;
    air[which === 'far' ? 'mFar' : 'mNear'].value.copy(this.see);
    air.uTexel.value[which === 'far' ? 'y' : 'x'] = 1 / this.size;
  }
}
