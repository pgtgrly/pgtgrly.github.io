/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Building the shaders takes some machines longer than anything else, so it is done while the first set is still being modelled.
import * as T from '../kit/three.min.js';
import { KIND, met, stuff } from './stuff.js';
import { target } from './skin.js';

// where the browser can build shaders beside the page, wait for that. Where it can't, three.js would complain about it, so don't ask
export const built = (gl, o, cam, scene) =>
  gl.extensions.has('KHR_parallel_shader_compile')
    ? gl.compileAsync(o, cam, scene)
    : new Promise((r) => (gl.compile(o, cam, scene), setTimeout(r, 10)));

// returns a function that draws one ball of the next kind of stuff, for as long as there are kinds left. Call it once for every pose
export function warm(gl, samples) {
  const ball = new T.SphereGeometry(1, 8, 6),
    eye = new T.PerspectiveCamera(40, 1, 0.1, 9),
    plain = target(16, 16, { depthBuffer: true, samples }),
    passed = target(16, 16, { depthBuffer: true, count: 3 }),
    line = [];
  eye.position.z = 3;
  ball.setAttribute(
    'fold',
    new T.BufferAttribute(new Float32Array(ball.attributes.position.count).fill(1), 1),
  );
  const add = (m, to) => {
    const one = new T.Scene();
    one.add(new T.Mesh(ball, m));
    built(gl, one, eye).then(() => line.push([one, to]));
  };
  for (const kind of Object.keys(KIND)) {
    const m = stuff({ kind }, true);
    add(m, plain);
    add(met(m), passed);
  }
  return () => {
    const next = line.shift();
    if (!next) return;
    gl.setRenderTarget(next[1]);
    gl.render(next[0], eye);
  };
}
