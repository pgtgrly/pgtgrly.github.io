/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One shadow map that follows you, from the sun or from the moon, whichever is up.
import * as T from '../kit/three.min.js';
import { V } from './mould.js';

const SIZE = 1536;
const REACH = 62; // metres each way

export function shadows(scene, { U, depth }) {
  const target = new T.WebGLRenderTarget(SIZE, SIZE, { depthTexture: new T.DepthTexture(SIZE, SIZE) });
  target.depthTexture.compareFunction = T.LessEqualCompare ?? 515;
  target.depthTexture.minFilter = target.depthTexture.magFilter = T.LinearFilter;
  U.tShade.value = target.depthTexture;
  const cam = new T.OrthographicCamera(-REACH, REACH, REACH, -REACH, 1, 400);
  const middle = V();
  return (renderer, eye, dir, night) => {
    const light = night > 0.5 ? U.uMoon.value : U.uSun.value;
    middle.copy(eye).addScaledVector(dir, REACH * 0.62);
    // whole steps, so the edges don't crawl as you walk
    middle.set(Math.round(middle.x / 2) * 2, 6, Math.round(middle.z / 2) * 2);
    cam.position.copy(middle).addScaledVector(V(light.x, Math.max(light.y, 0.16), light.z).normalize(), 180);
    cam.lookAt(middle);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    U.uShade.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    scene.overrideMaterial = depth;
    renderer.setRenderTarget(target);
    renderer.clear(true, true, false);
    renderer.render(scene, cam);
    scene.overrideMaterial = null;
  };
}
