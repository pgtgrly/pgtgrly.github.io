/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The graphics card, with the few habits of this world: programs that know their own numbers, pictures to draw into, one big triangle.
import { HEAD, VERT } from '../glsl/head.js';

export function open(canvas, keep) {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: keep,
  });
  if (!gl || (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')))
    throw new Error('no 3D here');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return new Card(gl);
}

// which picture sits where, so that nobody takes a neighbour's place
export const AT = {
  angles: 0,
  paths: 1,
  crooked: 2,
  cloud: 3,
  sky: 4,
  words: 5,
  from: 6,
  glow: 7,
  things: 8,
  ground: 9,
  moon: 10,
  crew: 11,
  marks: 12,
};

class Card {
  constructor(gl) {
    this.gl = gl;
    this.flat = gl.TEXTURE_2D;
    this.par = gl.getExtension('KHR_parallel_shader_compile');
    const card = gl.getExtension('WEBGL_debug_renderer_info');
    const name = gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    this.slow = /swiftshader|llvmpipe|software|basic render/i.test(name);
  }
  /* starts to build a program, and does not wait for it */
  make(fragment) {
    const { gl } = this;
    const program = gl.createProgram();
    program.shaders = [];
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, HEAD + fragment],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      program.shaders.push(shader);
    }
    gl.bindAttribLocation(program, 0, 'p');
    gl.linkProgram(program);
    return program;
  }
  done(...programs) {
    return !this.par || programs.every((p) => this.gl.getProgramParameter(p, this.par.COMPLETION_STATUS_KHR));
  }
  /* reads the places of its numbers; throws when it could not be built */
  look(program) {
    const { gl } = this;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error(gl.getShaderInfoLog(program.shaders[1]) || gl.getProgramInfoLog(program));
    for (const shader of program.shaders) {
      gl.detachShader(program, shader);
      gl.deleteShader(shader);
    }
    program.shaders.length = 0;
    program.u = {};
    for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
      const info = gl.getActiveUniform(program, i);
      const name = info.name.replace('[0]', '');
      program.u[name] = { at: gl.getUniformLocation(program, name), type: info.type, many: info.size > 1 };
    }
    return program;
  }
  /* gives a program all its numbers by name. What the program does not have is passed over */
  tell(program, values) {
    const { gl } = this;
    gl.useProgram(program);
    for (const [name, v] of Object.entries(values)) {
      const u = program.u[name];
      if (!u) continue;
      if (u.type === gl.FLOAT) gl.uniform1f(u.at, v);
      else if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.at, v);
      else if (u.type === gl.FLOAT_VEC3) gl.uniform3fv(u.at, v);
      else if (u.type === gl.FLOAT_VEC4) gl.uniform4fv(u.at, v);
      else if (u.type === gl.FLOAT_MAT3) gl.uniformMatrix3fv(u.at, false, v);
      else gl.uniform1i(u.at, v);
    }
  }
  bind(place, texture, kind = this.flat) {
    this.gl.activeTexture(this.gl.TEXTURE0 + place);
    this.gl.bindTexture(kind, texture);
    return texture;
  }
  set(kind, values) {
    for (const [k, v] of Object.entries(values))
      this.gl.texParameteri(kind, this.gl[`TEXTURE_${k}`], this.gl[v]);
  }
  /* smooth or not, and it ends at its edges */
  finish(kind, how) {
    this.set(kind, { MIN_FILTER: how, MAG_FILTER: how, WRAP_S: 'CLAMP_TO_EDGE', WRAP_T: 'CLAMP_TO_EDGE' });
  }
  /* a table of numbers that the shader reads cell by cell */
  table(place, w, h, wide) {
    const { gl, flat } = this;
    const t = this.bind(place, gl.createTexture());
    gl.texImage2D(flat, 0, wide ? gl.RGBA32F : gl.R32F, w, h, 0, wide ? gl.RGBA : gl.RED, gl.FLOAT, null);
    this.finish(flat, 'NEAREST');
    return t;
  }
  /* a picture to draw into, with room for light brighter than white */
  target(place, w, h, how = 'LINEAR') {
    const { gl, flat } = this;
    const t = this.bind(place, gl.createTexture());
    const f = gl.createFramebuffer();
    gl.texImage2D(flat, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    this.finish(flat, how);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, flat, t, 0);
    return { t, f, w, h };
  }
  drop({ t, f }) {
    this.gl.deleteTexture(t);
    this.gl.deleteFramebuffer(f);
  }
  into(target, x = 0, y = 0, w = target.w, h = target.h) {
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, target.f);
    this.gl.viewport(x, y, w, h);
  }
  paint() {
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 3);
  }
}
