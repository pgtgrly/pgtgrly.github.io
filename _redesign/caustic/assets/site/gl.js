/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The graphics card, in as few words as possible: programs, textures, places to draw to, and a rectangle to draw.
import { VERT } from './shaders/common.js';

const FULL = [0, 0, 1, 1];

export class Card {
  constructor(canvas) {
    let gl = null;
    try {
      gl = canvas.getContext('webgl2', {
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      /* no card: the page shows the words without the light */
    }
    this.gl = gl;
    this.good = !!gl?.getExtension('EXT_color_buffer_float');
    if (!this.good) return;
    this.patient = gl.getExtension('KHR_parallel_shader_compile');
    gl.getExtension('OES_texture_float_linear');
    gl.getExtension('EXT_float_blend');
    const about = gl.getExtension('WEBGL_debug_renderer_info');
    // no real card, only a program that pretends to be one: ask much less of it
    this.soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(about ? about.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
    this.vertex = this.#shader(gl.VERTEX_SHADER, VERT);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    // small tables that must not be smoothed, and pictures that are smaller and smaller
    this.exact = { type: gl.FLOAT, min: gl.NEAREST, mag: gl.NEAREST };
    this.table = { fmt: gl.RGBA32F, src: gl.RGBA, ...this.exact };
    this.colour = { fmt: gl.RGBA8, src: gl.RGBA, type: gl.UNSIGNED_BYTE };
    this.grey = { fmt: gl.R8, src: gl.RED, type: gl.UNSIGNED_BYTE };
    this.small = { min: gl.LINEAR_MIPMAP_LINEAR };
    this.noise = this.#noise();
  }
  // sixty-four by sixty-four grains, the same every time
  #noise() {
    const { gl } = this,
      a = new Uint8Array(4096);
    let s = 9;
    for (let i = 0; i < 4096; i++) {
      s = (s * 16807) % 2147483647;
      a[i] = s & 255;
    }
    return this.texture(64, 64, { ...this.grey, wrap: gl.REPEAT, data: a });
  }
  /* programs */
  #shader(kind, source) {
    const { gl } = this,
      s = gl.createShader(kind);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  }
  make(source, vertex) {
    const { gl } = this,
      program = gl.createProgram(),
      shader = this.#shader(gl.FRAGMENT_SHADER, source),
      first = vertex ? this.#shader(gl.VERTEX_SHADER, vertex) : this.vertex;
    gl.attachShader(program, first);
    gl.attachShader(program, shader);
    gl.bindAttribLocation(program, 0, 'p');
    gl.linkProgram(program);
    return { program, shader, first, at: null };
  }
  done(p) {
    return !this.patient || this.gl.getProgramParameter(p.program, this.patient.COMPLETION_STATUS_KHR);
  }
  use(p) {
    const { gl } = this;
    if (!p.at) {
      if (!gl.getProgramParameter(p.program, gl.LINK_STATUS)) {
        const why = gl.getShaderInfoLog(p.shader) || gl.getShaderInfoLog(p.first);
        throw new Error((why || gl.getProgramInfoLog(p.program) || '').slice(0, 900));
      }
      for (const shader of [p.shader, p.first]) {
        gl.detachShader(p.program, shader);
        // Other passes may still need the shared full-screen vertex shader.
        if (shader !== this.vertex) gl.deleteShader(shader);
      }
      p.shader = p.first = null;
      p.at = {};
      const n = gl.getProgramParameter(p.program, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const { name } = gl.getActiveUniform(p.program, i);
        p.at[name.replace('[0]', '')] = gl.getUniformLocation(p.program, name);
      }
    }
    gl.useProgram(p.program);
    this.now = p;
  }
  // numbers for the program in use: a number, or a list of two, three or four
  set(values) {
    const { gl } = this,
      { at } = this.now;
    for (const k in values) {
      const v = values[k];
      if (at[k] === undefined) continue;
      Array.isArray(v) ? gl[`uniform${v.length}f`](at[k], ...v) : gl.uniform1f(at[k], v);
    }
  }
  // longer lists: [values, how many to an entry]
  lists(all) {
    for (const k in all) if (this.now.at[k]) this.gl[`uniform${all[k][1]}fv`](this.now.at[k], all[k][0]);
  }
  textures(list) {
    const { gl } = this,
      { at } = this.now;
    let i = 0;
    for (const k in list) {
      if (!at[k]) continue;
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, list[k]);
      gl.uniform1i(at[k], i++);
    }
    if (!at.tN) return;
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, this.noise);
    gl.uniform1i(at.tN, i);
  }
  draw(box = FULL) {
    const { gl } = this;
    if (this.now.at.uBox) gl.uniform4f(this.now.at.uBox, ...box);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  /* textures, and places to draw to */
  texture(w, h, { fmt, src, type, min, mag, wrap, down, data = null } = {}) {
    const { gl } = this,
      t = gl.createTexture(),
      set = (what, v) => gl.texParameteri(gl.TEXTURE_2D, what, v);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, fmt ?? gl.RGBA16F, w, h, 0, src ?? gl.RGBA, type ?? gl.HALF_FLOAT, data);
    set(gl.TEXTURE_MIN_FILTER, min ?? gl.LINEAR);
    set(gl.TEXTURE_MAG_FILTER, mag ?? gl.LINEAR);
    set(gl.TEXTURE_WRAP_S, wrap ?? gl.CLAMP_TO_EDGE);
    set(gl.TEXTURE_WRAP_T, down ?? wrap ?? gl.CLAMP_TO_EDGE);
    return t;
  }
  // a painted canvas
  send(texture, canvas) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  }
  target(w, h, ...textures) {
    const { gl } = this,
      buffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    textures.forEach((x, i) =>
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0),
    );
    gl.drawBuffers(textures.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    return { buffer, t: textures, w, h };
  }
  // the corners of a net of a by b, three to a triangle: { buffer, count }
  net(a, b) {
    const { gl } = this,
      buffer = gl.createBuffer(),
      list = new Uint32Array((a - 1) * (b - 1) * 6);
    let count = 0;
    for (let y = 0; y < b - 1; y++)
      for (let x = 0; x < a - 1; x++) {
        const i = y * a + x;
        list.set([i, i + 1, i + a, i + 1, i + a + 1, i + a], count);
        count += 6;
      }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, list, gl.STATIC_DRAW);
    return { buffer, count };
  }
  drawNet({ buffer, count }, times) {
    const { gl } = this;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer);
    gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0, times);
  }
  onto(target) {
    const { gl } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.buffer ?? null);
    gl.viewport(0, 0, target?.w ?? gl.canvas.width, target?.h ?? gl.canvas.height);
    gl.disable(gl.BLEND);
  }
  over(on) {
    const { gl } = this;
    on ? gl.enable(gl.BLEND) : gl.disable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  // light on light: it adds up
  add() {
    const { gl } = this;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
  }
  soften(...textures) {
    const { gl } = this;
    for (const t of textures) {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
  }
  drop(target) {
    if (!target) return;
    target.t.forEach((t) => this.gl.deleteTexture(t));
    this.gl.deleteFramebuffer(target.buffer);
  }
}
