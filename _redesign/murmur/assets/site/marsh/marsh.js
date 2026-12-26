/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Draws the marsh behind everything: see sky.glsl.js for the picture, plants.js for what grows there.
import { bind, load, texture } from '../gl.js';
import { VERTEX, FRAGMENT } from './sky.glsl.js';
import { land, noise, reeds } from './plants.js';

const SHOW = [
  `layout(location = 0) in vec2 corner; out vec2 at; void main() { at = corner * .5 + .5; gl_Position = vec4(corner, 0., 1.); }`,
  `in vec2 at; uniform sampler2D uPicture; out vec4 colour; void main() { colour = texture(uPicture, at); }`,
];
export const SHADERS = { sky: [VERTEX, FRAGMENT], show: SHOW };

export function marsh(gl, { sky, show }) {
  const corners = gl.createVertexArray();
  gl.bindVertexArray(corners);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  const mist = texture(gl, { repeat: true });
  const { size, data } = noise();
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  const trees = texture(gl, { repeat: true });
  load(gl, trees, land());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const front = texture(gl);

  const size2 = { w: 0, h: 0 };
  // on a slow machine the marsh is painted once in a while on a sheet of its own, which costs next to nothing to show again
  const sheet = { t: texture(gl), frame: gl.createFramebuffer(), w: 0, h: 0, age: 0 };
  const paint = (view, light, time, ring, tall) => {
    const { at } = sky;
    gl.useProgram(sky);
    gl.uniform2f(at.uView, view.w, view.h);
    gl.uniform1f(at.uDpr, tall / view.h);
    gl.uniform1f(at.uTime, time);
    gl.uniform1f(at.uHorizon, view.horizon);
    gl.uniform1f(at.uSpan, view.span);
    gl.uniform1f(at.uHaze, light.haze);
    gl.uniform1f(at.uSunny, light.sun);
    gl.uniform1f(at.uStars, light.stars);
    gl.uniform1f(at.uRing, ring);
    gl.uniform3f(at.uSun, ...view.sun);
    for (const [name, colour] of [
      ['uTop', light.top],
      ['uMiddle', light.middle],
      ['uLow', light.low],
      ['uGlow', light.glow],
      ['uDisc', light.disc],
      ['uInk', light.ink],
    ])
      gl.uniform3f(at[name], ...colour);
    bind(gl, at.uNoise, mist, 0);
    bind(gl, at.uLand, trees, 1);
    bind(gl, at.uReeds, front, 2);
    gl.bindVertexArray(corners);
    gl.disable(gl.BLEND);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return {
    every: 1, // one new picture of the marsh in so many frames
    // new reeds for a new window
    resize(view, scale) {
      if (size2.w === view.w && size2.h === view.h) return;
      Object.assign(size2, { w: view.w, h: view.h });
      load(gl, front, reeds(view.w, view.span * 0.5, Math.min(scale, 1.5), view.reeds, view.sun[0] / view.w));
    },
    draw(view, light, time, ring = 0) {
      const { width, height } = gl.canvas;
      if (this.every === 1) return paint(view, light, time, ring, height);
      const [w, h] = [width >> 1, height >> 1];
      if (sheet.w !== w || sheet.h !== h) {
        Object.assign(sheet, { w, h, age: 0 });
        gl.bindTexture(gl.TEXTURE_2D, sheet.t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      }
      if (sheet.age++ % this.every === 0) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, sheet.frame);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sheet.t, 0);
        gl.viewport(0, 0, w, h);
        paint(view, light, time, ring, h);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, width, height);
      }
      gl.useProgram(show);
      bind(gl, show.at.uPicture, sheet.t, 0);
      gl.bindVertexArray(corners);
      gl.disable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
