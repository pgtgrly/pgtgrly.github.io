/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The heights of the ground, in four maps one inside the other, round wherever we are. Veins are drawn into them as strokes.
import { FLAT } from '../glsl.js';
import { SEG_V, SEG_F, SOIL } from './bake.glsl.js';

const SIZE = { small: [300, 860, 2400, 7000], large: [420, 1200, 3400, 9600] };

export function heights(gl, tools, { small, n }) {
  const { make, use, tex, fbo, on, buf, vao } = tools,
    size = SIZE[small ? 'small' : 'large'],
    where = new Float32Array(16); // for each map: its corner, how big it is, and how big one dot of it is
  make('seg', SEG_V, SEG_F);
  make('soil', FLAT, SOIL);
  const maps = gl.createTexture(),
    bind = (at) => {
      gl.activeTexture(gl.TEXTURE0 + at);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, maps);
    };
  bind(7);
  gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA16F, n, n, 4, 0, gl.RGBA, gl.HALF_FLOAT, null);
  for (const way of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, way, gl.LINEAR);
  for (const way of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, way, gl.CLAMP_TO_EDGE);
  const layers = size.map((_, i) => {
      const f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, maps, 0, i);
      return f;
    }),
    raw = fbo(tex(gl.RGBA16F, n, n, gl.RGBA, gl.HALF_FLOAT)),
    box = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])),
    whole = vao(buf(new Float32Array([-1, -1, 3, -1, -1, 3])), 2),
    strokes = buf(),
    stroke = vao(box, 2, strokes);
  let many = 0;
  const veins = (W, uEye) => {
    if (!many) return;
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(stroke);
    use('seg', { uW: W, uEye });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, many);
    gl.blendEquation(gl.FUNC_ADD);
    gl.disable(gl.BLEND);
  };
  return {
    where,
    bind,
    whole,
    // x0 y0 x1 y1 | r0 r1 whose, which way it flows
    veins(list, count) {
      many = count;
      gl.bindBuffer(gl.ARRAY_BUFFER, strokes);
      gl.bufferData(gl.ARRAY_BUFFER, list.subarray(0, count * 8), gl.DYNAMIC_DRAW);
    },
    // which: the maps to do again. The small ones go out of date soonest
    bake(eye, ahead, soil, which = [0, 1, 2, 3]) {
      gl.disable(gl.DEPTH_TEST);
      for (const i of which) {
        const z = size[i],
          dot = z / n,
          step = dot * 8,
          corner = (k) => Math.round((eye[k] + ahead[k] * z * 0.42 - z / 2) / step) * step,
          W = [corner(0), corner(1), z, dot];
        where.set(W, i * 4);
        gl.bindFramebuffer(gl.FRAMEBUFFER, raw.f);
        gl.viewport(0, 0, n, n);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        veins(W, eye);
        gl.bindFramebuffer(gl.FRAMEBUFFER, layers[i]);
        on(0, raw.t);
        gl.bindVertexArray(whole);
        use('soil', { uA: 0, uW: W, ...soil });
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.bindVertexArray(null);
    },
  };
}
