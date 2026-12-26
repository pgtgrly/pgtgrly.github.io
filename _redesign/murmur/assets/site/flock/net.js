/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Which birds mind which. Pick one, and its seven nearest light up, then theirs, and so on out: that is how news gets through a flock.
import { LENS } from './birds.js';

const NEAREST = 7;
const RINGS = 6;
const MOST = 900; // lines at once

const VERTEX = `
layout(location = 0) in vec3 at; // x, y, how bright
uniform vec2 uView; out float lit;
void main() { lit = at.z; gl_Position = vec4(at.x / uView.x * 2. - 1., 1. - at.y / uView.y * 2., 0., 1.); }`;
const FRAGMENT = `in float lit; uniform vec4 uColour; out vec4 colour; void main() { float a = lit * uColour.a; colour = vec4(uColour.rgb * a, a); }`;
export const SHADERS = { net: [VERTEX, FRAGMENT] };

export function net(gl, { net: program }, flock) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buffer = gl.createBuffer();
  const data = new Float32Array(MOST * 6);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  let links = []; // [bird, bird, when]
  let from = -9;

  // birds sorted into boxes, to find neighbours quickly
  const boxes = (side) => {
    const map = new Map();
    for (let i = 0; i < flock.count; i++) {
      const key = [0, 1, 2].map((k) => Math.floor(flock.at[i * 4 + k] / side)).join();
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(i);
    }
    return map;
  };
  const around = (map, side, i) => {
    const c = [0, 1, 2].map((k) => Math.floor(flock.at[i * 4 + k] / side));
    const found = [];
    for (let x = -1; x < 2; x++)
      for (let y = -1; y < 2; y++)
        for (let z = -1; z < 2; z++)
          for (const j of map.get([c[0] + x, c[1] + y, c[2] + z].join()) ?? [])
            if (j !== i)
              found.push([j, Math.hypot(...[0, 1, 2].map((k) => flock.at[i * 4 + k] - flock.at[j * 4 + k]))]);
    return found
      .sort((a, b) => a[1] - b[1])
      .slice(0, NEAREST)
      .map(([j]) => j);
  };
  const screen = (view, i) => {
    const k = LENS / Math.max(LENS - flock.at[i * 4 + 2], 60);
    return [
      view.w / 2 + (flock.at[i * 4] - view.w / 2) * k,
      view.horizon + (flock.at[i * 4 + 1] - view.horizon) * k,
    ];
  };
  return {
    // start at the bird nearest to a place on the page
    pick(view, x, y) {
      let best = 0;
      let close = Infinity;
      for (let i = 0; i < flock.count; i++) {
        const [a, b] = screen(view, i);
        const d = Math.hypot(a - x, b - y) - flock.at[i * 4 + 2] * 0.02;
        if (d < close) [best, close] = [i, d];
      }
      const side = 70;
      const map = boxes(side);
      const seen = new Set([best]);
      links = [];
      let ring = [best];
      for (let n = 0; n < RINGS && links.length < MOST; n++) {
        const next = [];
        for (const i of ring)
          for (const j of around(map, side, i)) {
            if (seen.has(j) || links.length >= MOST) continue;
            seen.add(j);
            next.push(j);
            links.push([i, j, n * 0.14]);
          }
        ring = next;
      }
      from = flock.time;
    },
    // colour: [r, g, b, a]. more: other lines that are wanted this time, [x, y, x, y, how bright]
    draw(view, colour, more = []) {
      const age = flock.time - from;
      let n = 0;
      const add = (x, y, bright) => data.set([x, y, bright], n++ * 3);
      for (const [a, b, c, d, bright = 1] of more) {
        add(a, b, bright);
        add(c, d, bright);
      }
      if (age < 3 && !more.length)
        for (const [i, j, when] of links) {
          const t = age - when;
          const lit = Math.min(1, Math.max(0, t / 0.12)) * Math.min(1, Math.max(0, (2.6 - t) / 1.7));
          add(...screen(view, i), lit);
          add(...screen(view, j), lit);
        }
      if (!n) return;
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 3);
      gl.uniform2f(program.at.uView, view.w, view.h);
      gl.uniform4f(program.at.uColour, ...colour);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.LINES, 0, n);
    },
  };
}
