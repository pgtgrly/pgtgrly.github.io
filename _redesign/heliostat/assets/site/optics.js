/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The valley uses one sky triangle, one batch per kind of solid and
// one last batch for beams. Keep the instance buffers from frame to frame.
import { surface } from './surface.js';
import { linked, prepared } from './linking.js';
import { max } from './paintbox.js';
import { reset } from './rig.js';
import * as air from './air.js';
import * as finish from './finish.js';
import { bar, ball, wheel, ring, pane, post, cast } from './mill.js';

function link(gl, sources) {
  const p = gl.createProgram();
  const shaders = [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].map((kind, i) => {
    const s = gl.createShader(kind);
    gl.shaderSource(s, i ? sources.fragment : sources.vertex);
    gl.compileShader(s);
    gl.attachShader(p, s);
    return s;
  });
  gl.linkProgram(p);
  linked(gl, p, () => {
    const error = gl.getProgramParameter(p, gl.LINK_STATUS)
      ? ''
      : gl.getProgramInfoLog(p) || shaders.map((s) => gl.getShaderInfoLog(s)).join('\n');
    for (const s of shaders) {
      gl.detachShader(p, s);
      gl.deleteShader(s);
    }
    if (error) throw new Error(error);
  });
  return p;
}

const stride = 17;
function batch(gl, group, { vertices, indices }, slots) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buffer = (target, data) => {
    const item = gl.createBuffer();
    gl.bindBuffer(target, item);
    if (data) gl.bufferData(target, data, gl.STATIC_DRAW);
    return item;
  };
  const field = (index, n, step, offset, divisor = 0) => {
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, n, gl.FLOAT, false, 4 * step, 4 * offset);
    gl.vertexAttribDivisor(index, divisor);
  };
  const mesh = buffer(gl.ARRAY_BUFFER, new Float32Array(vertices));
  field(0, 3, 7, 0);
  field(1, 3, 7, 3);
  field(2, 1, 7, 6);
  const address = vertices.length / 7 > 65535 ? Uint32Array : Uint16Array;
  const index = buffer(gl.ELEMENT_ARRAY_BUFFER, new address(indices));
  const draw = address === Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
  const instance = buffer(gl.ARRAY_BUFFER);
  for (let i = 0; i < 4; i++) field(3 + i, 4, stride, 4 * i, 1);
  field(7, 1, stride, 16, 1);
  gl.bindVertexArray(null);
  let store = new Float32Array(stride * slots),
    size = 0,
    used = 0;
  const count = indices.length;
  function put(m, tint, mode, amount) {
    if (used === store.length) {
      const more = new Float32Array(store.length * 2);
      more.set(store);
      store = more;
    }
    store.set(m, used);
    used += 12;
    store[used++] = ((tint >> 16) & 255) / 255;
    store[used++] = ((tint >> 8) & 255) / 255;
    store[used++] = (tint & 255) / 255;
    store[used++] = mode;
    store[used++] = amount;
  }
  function flush() {
    if (!used) return;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, instance);
    if (size !== store.byteLength) {
      size = store.byteLength;
      gl.bufferData(gl.ARRAY_BUFFER, size, gl.DYNAMIC_DRAW);
    }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, store, 0, used);
    gl.drawElementsInstanced(gl.TRIANGLES, count, draw, 0, used / stride);
    used = 0;
  }
  group.add(flush);
  put.dispose = () => {
    group.delete(flush);
    gl.deleteVertexArray(vao);
    gl.deleteBuffer(mesh);
    gl.deleteBuffer(index);
    gl.deleteBuffer(instance);
  };
  return put;
}
// Compare projected diameters in device pixels. A 12-sided wheel that
// spans 14 pixels misses a circle by less than a quarter of a pixel.
function rounded(lens, small, full) {
  return (m, tint, mode, amount) => {
    const limit = (14 * (1 - m[11] / lens.depth)) / lens.scale;
    const size = max(
      m[0] ** 2 + m[1] ** 2 + m[2] ** 2,
      m[4] ** 2 + m[5] ** 2 + m[6] ** 2,
      m[8] ** 2 + m[9] ** 2 + m[10] ** 2,
    );
    const put = size <= limit * limit ? small : full;
    put(m, tint, mode, amount);
  };
}
function uniforms(gl, program) {
  const at = (k) => gl.getUniformLocation(program, k);
  const lens = at('lens'),
    view = at('view'),
    sun = at('sun'),
    weather = at('weather'),
    daylight = at('daylight');
  return (s, v) => {
    gl.useProgram(program);
    gl.uniform4f(sun, v.x, v.y, v.radius, s.t);
    gl.uniform3f(daylight, 1 - 0.38 * v.night, 1 - 0.29 * v.night, 1 - 0.11 * v.night);
    if (view) gl.uniform4f(view, s.W, s.H, s.sharp, v.horizon);
    if (weather) gl.uniform4f(weather, s.u, v.noon, v.night, v.eclipse || 0);
    if (lens) gl.uniform3f(lens, 2 / s.W, 2 / s.H, max(1090, 1.8 * s.W, 1.58 * s.H));
  };
}

export async function optics() {
  const canvas = document.querySelector('.world');
  if (
    !(await surface(canvas, {
      depth: true,
      colour: false,
      antialias: true,
      preserveDrawingBuffer: new URLSearchParams(location.search).has('u'),
    }))
  )
    return;
  const gl = canvas.getContext('webgl2');
  const sky = link(gl, air),
    silver = link(gl, finish);
  const queue = new Set(),
    lights = new Set();
  const solid = (g, n = 8) => batch(gl, queue, g, n);
  const reflection = batch(gl, lights, pane(), 128);
  const lens = {};
  const stock = {
    bar: solid(bar(), 256),
    cube: solid(bar(0.162), 64),
    peg: solid(wheel(7, true), 128),
    post: solid(post(), 256),
    cross: solid(
      cast(
        [
          [
            [-0.5, -0.5],
            [0.5, -0.5],
            [0.5, 0.5],
            [-0.5, 0.5],
          ],
        ],
        0,
      ),
      256,
    ),
    hub: rounded(lens, solid(wheel(12), 64), solid(wheel(), 64)),
    glass: solid(wheel(6, true), 640),
    lens: solid(wheel(64), 24),
    dial: solid(ring(), 48),
    ball: rounded(lens, solid(ball(12), 64), solid(ball(), 48)),
    glow: reflection,
    solid,
  };
  air.canyon(gl);
  await prepared(gl);
  const above = uniforms(gl, sky),
    here = uniforms(gl, silver);
  return {
    ...stock,
    gl,
    size(s) {
      lens.scale = s.sharp;
      lens.depth = max(1090, 1.8 * s.W, 1.58 * s.H);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    begin(s, v) {
      reset();
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.bindVertexArray(null);
      above(s, v);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      here(s, v);
    },
    finish() {
      gl.enable(gl.DEPTH_TEST);
      for (const flush of queue) flush();
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const flush of lights) flush();
      gl.bindVertexArray(null);
    },
  };
}
