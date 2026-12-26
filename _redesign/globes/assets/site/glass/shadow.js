/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lamp's shadow inside one globe: how far the light gets, seen from the lamp, in a small picture.
import * as T from '../kit/three.min.js';
import { light } from './mini.js';

const depth = new T.ShaderMaterial({
  vertexShader:
    'varying float vZ; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); vZ = gl_Position.z * .5 + .5; }',
  fragmentShader: 'varying float vZ; void main(){ gl_FragColor = vec4(vZ, 0., 0., 1.); }',
  side: T.DoubleSide,
});

export class Shadow {
  constructor(size = 512) {
    this.target = new T.WebGLRenderTarget(size, size, {
      type: T.HalfFloatType,
      format: T.RedFormat,
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
    });
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 4);
    this.scene = new T.Scene();
    this.mesh = new T.Mesh(undefined, depth);
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);
    this.at = new T.Vector3();
    this.was = new T.Color();
  }

  // everything in the ball's own measure: its middle is 0 and its radius 1
  cast(renderer, mini) {
    const { uC, uR } = mini.place;
    const lamp = light.uLampAt.value;
    this.at.set(lamp.x, lamp.y, lamp.z).sub(uC.value).divideScalar(uR.value).normalize();
    this.at.y = Math.max(this.at.y, 0.35);
    this.cam.position.copy(this.at.normalize()).multiplyScalar(2);
    this.cam.lookAt(0, 0, 0);
    this.cam.updateMatrixWorld();
    this.mesh.geometry = mini.solid.geometry;
    this.mesh.quaternion.copy(mini.group.quaternion);
    const was = renderer.getRenderTarget();
    const [colour, alpha] = [renderer.getClearColor(this.was), renderer.getClearAlpha()];
    renderer.setRenderTarget(this.target);
    renderer.setClearColor(0xffffff, 1);
    renderer.clear();
    renderer.render(this.scene, this.cam);
    renderer.setRenderTarget(was);
    renderer.setClearColor(colour, alpha);
    mini.u.uShade.value = this.target.texture;
    mini.u.uShadeM.value.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse);
    mini.u.uShadeOn.value = 1;
  }
}
