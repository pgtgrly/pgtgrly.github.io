/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The few things this design asks of WebGL2: programs, pictures to draw into, and blocks of numbers.
const CORNERS = `#version 300 es
void main(){ vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; gl_Position = vec4(p, 0., 1.); }`;
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2D;
`;

export function open(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
  gl.getExtension('OES_texture_float_linear');
  gl.bindVertexArray(gl.createVertexArray());
  const compile = (type, text) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, text);
    gl.compileShader(s);
    return s;
  };
  const corners = compile(gl.VERTEX_SHADER, CORNERS);
  const beside = gl.getExtension('KHR_parallel_shader_compile');
  const made = [];
  /** When every program there is has been put together, without holding up the page for it. */
  const ready = async () => {
    while (beside && made.some((p) => !gl.getProgramParameter(p, beside.COMPLETION_STATUS_KHR))) {
      if (gl.isContextLost()) throw new Error('Cannot finish the sky.');
      await new Promise(requestAnimationFrame);
    }
  };

  /** A program for a whole picture. `set` takes { name: number | array | texture }. */
  const program = (body, defines = {}, vertex = null) => {
    const flags = Object.entries(defines).map(([k, v]) => `#define ${k} ${v}\n`);
    const fs = compile(gl.FRAGMENT_SHADER, HEAD + flags.join('') + body);
    const p = gl.createProgram();
    const vs = vertex ? compile(gl.VERTEX_SHADER, HEAD + flags.join('') + vertex) : corners;
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    made.push(p);
    let known = null;
    const find = () => {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw new Error(gl.getShaderInfoLog(vs) || gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(p));
      known = {};
      let unit = 0;
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const u = gl.getActiveUniform(p, i);
        const sampler = u.type === gl.SAMPLER_2D || u.type === gl.SAMPLER_3D;
        const at = gl.getUniformLocation(p, u.name);
        known[u.name.replace('[0]', '')] = { at, type: u.type, unit: sampler ? unit++ : -1, size: u.size };
      }
    };
    const set = (values) => {
      if (!known) find();
      gl.useProgram(p);
      for (const [name, v] of Object.entries(values)) {
        const u = known[name];
        if (!u) continue;
        if (u.unit >= 0) {
          gl.activeTexture(gl.TEXTURE0 + u.unit);
          gl.bindTexture(v.target, v.tex);
          gl.uniform1i(u.at, u.unit);
        } else if (u.type === gl.INT) gl.uniform1i(u.at, v);
        else if (typeof v === 'number') gl.uniform1f(u.at, v);
        else if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.at, v);
        else if (u.type === gl.FLOAT_VEC3) gl.uniform3fv(u.at, v);
        else if (u.type === gl.FLOAT_VEC4) gl.uniform4fv(u.at, v);
        else gl.uniform1fv(u.at, v);
      }
    };
    return { set };
  };

  const dress = (target, linear, wrap) => {
    const f = linear ? gl.LINEAR : gl.NEAREST;
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, f);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, f);
    const [s, t, r] = Array.isArray(wrap) ? wrap : [wrap, wrap, wrap];
    gl.texParameteri(target, gl.TEXTURE_WRAP_S, s ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(target, gl.TEXTURE_WRAP_T, t ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    if (target === gl.TEXTURE_3D)
      gl.texParameteri(target, gl.TEXTURE_WRAP_R, r ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  };

  /** A flat texture. One byte for jitter, four channels for colour. */
  const flat = (w, h, { kind = 'RGBA16F', data = null, linear = true, wrap = false } = {}) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (kind === 'R8') gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, data);
    else if (data?.BYTES_PER_ELEMENT === 1)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    else if (data) gl.texImage2D(gl.TEXTURE_2D, 0, gl[kind], w, h, 0, gl.RGBA, gl.FLOAT, data);
    else gl.texStorage2D(gl.TEXTURE_2D, 1, gl[kind], w, h);
    dress(gl.TEXTURE_2D, linear, wrap);
    /** New numbers in the same place: the first `rows` of it. */
    const fill = (more, rows = h) => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, rows, gl.RGBA, gl.FLOAT, more);
    };
    return { tex, w, h, target: gl.TEXTURE_2D, fill, free: () => gl.deleteTexture(tex) };
  };

  /** A block of numbers, w by h by d. */
  const block = (w, h, d, { kind = 'R16F', data = null, wrap = false } = {}) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_3D, tex);
    gl.texStorage3D(gl.TEXTURE_3D, 1, gl[kind], w, h, d);
    if (data) {
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      const form = { RGBA8: gl.RGBA, RG16F: gl.RG, R16F: gl.RED }[kind];
      const type = kind === 'RGBA8' ? gl.UNSIGNED_BYTE : gl.FLOAT;
      gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, w, h, d, form, type, data);
    }
    dress(gl.TEXTURE_3D, true, wrap);
    return { tex, w, h, d, target: gl.TEXTURE_3D, free: () => gl.deleteTexture(tex) };
  };

  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const board = gl.createFramebuffer();
  /** Draw a whole picture into textures, or on the page; `slice` of a block; `part` [x, y, w, h] of it. `quads`: that many of a program's own instead, `over` what is there already, or keeping the `most` of both. */
  const draw = (into, { slice = 0, part = null, quads = 0, over = false, most = false } = {}) => {
    const list = into ? [].concat(into) : [];
    gl.bindFramebuffer(gl.FRAMEBUFFER, list.length ? board : null);
    list.forEach((t, i) => {
      const at = gl.COLOR_ATTACHMENT0 + i;
      if (t.d) gl.framebufferTextureLayer(gl.FRAMEBUFFER, at, t.tex, 0, slice);
      else gl.framebufferTexture2D(gl.FRAMEBUFFER, at, gl.TEXTURE_2D, t.tex, 0);
    });
    if (list.length) {
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + list.length, gl.TEXTURE_2D, null, 0);
      gl.drawBuffers(list.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    }
    const { w, h } = list[0] ?? { w: canvas.width, h: canvas.height };
    gl.viewport(0, 0, w, h);
    if (part) {
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(...part);
    }
    if (most) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    if (over || most) gl.enable(gl.BLEND);
    gl.blendEquation(most ? gl.MAX : gl.FUNC_ADD);
    if (quads) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, quads);
    else gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (over || most) gl.disable(gl.BLEND);
    if (part) gl.disable(gl.SCISSOR_TEST);
  };

  /** Wait for everything asked so far; only for measuring. */
  const wait = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  };
  return { gl, ready, program, flat, block, draw, wait };
}
