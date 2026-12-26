/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The skin over the trail: letters, faces and bodies, drawn into it as strokes with a height.
import { SKIN_V, SKIN_F } from './skin.glsl.js';

const THIN = 0.6, // this much of the crowd goes where a letter is
  BYTES = 32; // for one stroke: eight numbers

export const pour = (gl, b, d, n) => {
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, d.subarray(0, n * 8), gl.DYNAMIC_DRAW);
};
export function coat(gl, { make, use, buf, vao }, box) {
  make('skin', SKIN_V, SKIN_F);
  const strokes = buf(),
    V = vao(box, 2, strokes);
  let soft = 0,
    solid = 0;
  const from = (n) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, strokes);
    for (const i of [1, 2]) gl.vertexAttribPointer(i, 4, gl.FLOAT, false, BYTES, n * BYTES + (i - 1) * 16);
  };
  // first the parts that only have to be there (letters), then those that lie one over the other
  const dress = (list, a, b) => {
    [soft, solid] = [a, b];
    pour(gl, strokes, list, a + b);
  };
  const lay = (O, S, px, time) => {
    if (!soft && !solid) return;
    const U = { uO: O, uS: S, uPx: px, uTime: time };
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.bindVertexArray(V);
    if (soft) {
      // the crowd is thinned out where a letter is, and the letter goes over what is left
      from(0);
      gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
      use('skin', { ...U, uSolid: THIN });
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, soft);
      gl.blendEquation(gl.MAX);
      gl.blendFunc(gl.ONE, gl.ONE);
      use('skin', { ...U, uSolid: 0 });
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, soft);
      gl.blendEquation(gl.FUNC_ADD);
    }
    if (solid) {
      from(soft);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      use('skin', { ...U, uSolid: 1 });
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, solid);
    }
    gl.disable(gl.BLEND);
  };
  return { dress, lay };
}
