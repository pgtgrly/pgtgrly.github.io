/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small painted canvases that stand in the marsh: the jetty, the two on it, the letters. Each can also be seen upside down in the water.
import { bind, load, texture } from '../gl.js';

const VERTEX = `
layout(location = 0) in vec2 corner;
uniform vec2 uView; uniform vec4 uBox; uniform float uTurn, uWater;
out vec2 at, page;
void main() {
  at = corner;
  vec2 half_ = uBox.zw * .5, c = (corner - .5) * uBox.zw;
  float s = sin(uTurn), o = cos(uTurn);
  vec2 p = uBox.xy + half_ + vec2(c.x * o - c.y * s, c.x * s + c.y * o);
  if (uWater > 0.) p.y = uWater + (uWater - p.y) * .92;
  page = p;
  gl_Position = vec4(p.x / uView.x * 2. - 1., 1. - p.y / uView.y * 2., 0., 1.);
}`;
const FRAGMENT = `
in vec2 at, page; uniform sampler2D uPicture; uniform vec4 uBox, uMist; uniform float uWater, uTime, uSolid; out vec4 colour;
void main() {
  vec2 p = at;
  float fade = 1.;
  if (uWater > 0.) {
    float deep = page.y - uWater;
    if (deep < 0.) discard;
    p.x += (sin(page.y * .33 + uTime * 1.9) * (1. + deep * .035) + sin(page.y * .12 - uTime * 1.1) * deep * .05) / uBox.z;
    fade = .62 * exp(-deep * .006);
  }
  vec4 c = texture(uPicture, p);
  c.rgb = mix(c.rgb, uMist.rgb * c.a, uWater > 0. ? min(.8, uMist.a + .22) : uMist.a);
  colour = c * fade * uSolid;
}`;
export const SHADERS = { sprite: [VERTEX, FRAGMENT] };

export function sprites(gl, { sprite }) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const { at } = sprite;
  return {
    // a picture that can be drawn: { canvas, x, y, w, h, turn, water }
    make: (canvas) => ({ canvas, t: texture(gl), x: 0, y: 0, w: 1, h: 1, turn: 0, water: 0, solid: 1 }),
    update: (s) => load(gl, s.t, s.canvas),
    draw(list, view, mist, time) {
      gl.useProgram(sprite);
      gl.bindVertexArray(vao);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(at.uView, view.w, view.h);
      gl.uniform1f(at.uTime, time);
      gl.uniform4f(at.uMist, ...mist);
      for (const wet of [true, false])
        for (const s of list) {
          if (s.solid <= 0 || (wet && !s.water)) continue;
          bind(gl, at.uPicture, s.t, 0);
          gl.uniform4f(at.uBox, s.x, s.y, s.w, s.h);
          gl.uniform1f(at.uTurn, s.turn);
          gl.uniform1f(at.uSolid, s.solid);
          gl.uniform1f(at.uWater, wet ? s.water : 0);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
    },
  };
}
