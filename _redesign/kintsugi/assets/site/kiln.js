/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The five pieces share a single program and depth buffer. Each sheet of painted decoration is uploaded once.
import { linked, prepared } from './linking.js';
import { surface } from './surface.js';
import { tile } from './clay.js';
import { vertex, fragment } from './glaze.js';
import { start, pose } from './pose.js';

function link(gl) {
  const program = gl.createProgram(),
    sources = [];
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    sources.push(shader);
  }
  gl.linkProgram(program);
  linked(gl, program, () => {
    const ok = gl.getProgramParameter(program, gl.LINK_STATUS);
    const reason = ok
      ? ''
      : gl.getProgramInfoLog(program) || sources.map((shader) => gl.getShaderInfoLog(shader)).join('\n');
    for (const shader of sources) {
      gl.detachShader(program, shader);
      gl.deleteShader(shader);
    }
    if (!ok) throw new Error(reason);
  });
  return program;
}

function buffer(gl, { data, indices }) {
  const width = 10;
  const address = data.length > 65535 * width ? Uint32Array : Uint16Array;
  const vao = gl.createVertexArray(),
    vbo = gl.createBuffer(),
    ibo = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new address(indices), gl.STATIC_DRAW);
  let offset = 0;
  [3, 3, 2, 2].forEach((size, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, 4 * width, 4 * offset);
    offset += size;
  });
  gl.bindVertexArray(null);
  return {
    vao,
    count: indices.length,
    format: address === Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
    free() {
      gl.deleteVertexArray(vao);
      gl.deleteBuffer(vbo);
      gl.deleteBuffer(ibo);
    },
  };
}
function sheet(gl, source, wrap = false) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  // Paint is already in CPU memory. Supply unpremultiplied RGBA directly.
  // A strip at a time bounds the temporary copy to about half a megabyte.
  if (source) {
    const { width: w, height: h } = source;
    const c = source.getContext('2d');
    const rows = Math.max(1, Math.floor(131072 / w));
    const levels = Math.floor(Math.log2(Math.max(w, h))) + 1;
    gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, w, h);
    for (let y = 0; y < h; y += rows) {
      const count = Math.min(rows, h - y);
      const { data } = c.getImageData(0, y, w, count);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, count, gl.RGBA, gl.UNSIGNED_BYTE, data);
    }
    source.width = source.height = 1;
  } else
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([255, 255, 255, 255]),
    );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);
  return {
    texture,
    free() {
      gl.deleteTexture(texture);
    },
  };
}
const white = [1, 1, 1],
  ink = [0.016, 0.008, 0.017];
export async function kiln() {
  const canvas = document.querySelector('.world');
  const held = new URLSearchParams(location.search).has('u');
  const yes = await surface(canvas, {
    colour: false,
    alpha: true,
    depth: true,
    antialias: false,
    preserveDrawingBuffer: held,
  });
  if (!yes) return null;
  const gl = canvas.getContext('webgl2');
  const program = link(gl);
  const rectangle = buffer(gl, tile()),
    blank = sheet(gl, null);
  await prepared(gl);
  gl.useProgram(program);
  const u = (k) => gl.getUniformLocation(program, k);
  const frame = u('frame'),
    light = u('light'),
    pigment = u('pigment'),
    model = u('model'),
    repair = u('repair'),
    nearby = u('nearby'),
    forms = u('forms[0]'),
    anchors = new Float32Array(16),
    control = u('control');
  gl.uniform1i(u('sheet'), 0);
  gl.clearColor(0, 0, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const mesh = (data) => buffer(gl, data);
  const texture = (c, wrap) => sheet(gl, c, wrap);
  function size() {
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  function begin(s) {
    start();
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(light, -0.45 + 0.089 * Math.sin(s.t * 0.66), 0.61, 0.91, s.t);
    cracks();
  }
  function view(s, x, y, scale) {
    gl.uniform4f(frame, (2 * x) / s.W - 1, 1 - (2 * y) / s.H, (2 * scale) / s.W, (2 * scale) / s.H);
  }
  function cracks(x = 0, y = 0, r = 5, shine = 0) {
    gl.uniform4f(repair, x, y, r, shine);
  }
  function cover(group, pieces) {
    gl.uniform1i(nearby, group ? 1 : 0);
    if (!group) return;
    for (let j = 0; j < 4; j++) {
      const [x, y, z, r] = pieces[j];
      for (let i = 0; i < 3; i++) {
        anchors[j * 4 + i] = group[i] * x + group[4 + i] * y + group[8 + i] * z + group[12 + i];
      }
      anchors[j * 4 + 3] = r * Math.hypot(group[0], group[1], group[2]);
    }
    gl.uniform4fv(forms, anchors);
  }
  function piece(part, placement, colour = white, metal = 0, pattern, seams = 0, soft = 0) {
    gl.uniformMatrix4fv(model, false, placement);
    gl.uniform4f(pigment, colour[0], colour[1], colour[2], metal);
    gl.uniform3f(control, pattern ? 1 : 0, seams, soft);
    gl.bindTexture(gl.TEXTURE_2D, pattern?.texture ?? blank.texture);
    gl.bindVertexArray(part.vao);
    gl.drawElements(gl.TRIANGLES, part.count, part.format, 0);
  }
  function shade(x, y, w, h, value = 0.74, soft = 0.23, a = 0) {
    shadow(pose(null, x * 1.185, y * 1.185, -1, [w * 1.185, h * 1.185, 1], 0, 0, a), value, soft);
  }
  function shadow(placement, value = 0.7, soft = 0.28) {
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    piece(rectangle, placement, ink, -2, null, value, soft);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }
  function steam(placement) {
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    piece(rectangle, placement, ink, -3);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }
  return { steam, gl, mesh, texture, size, begin, view, piece, shade, shadow, cover, cracks };
}
