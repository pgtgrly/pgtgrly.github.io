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
      /* no card: the page shows the paper without the piano */
    }
    this.gl = gl;
    this.wide = !!gl?.getExtension('EXT_color_buffer_float');
    this.good = this.wide || !!gl?.getExtension('EXT_color_buffer_half_float');
    if (!this.good) return;
    this.painted = new WeakMap();
    this.patient = gl.getExtension('KHR_parallel_shader_compile');
    gl.getExtension('OES_texture_float_linear');
    const about = gl.getExtension('WEBGL_debug_renderer_info');
    // no real card, only a program that pretends to be one: ask much less of it
    this.soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(about ? about.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
    this.vertex = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(this.vertex, VERT);
    gl.compileShader(this.vertex);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    // what the light is kept in, and the small tables that must not be smoothed
    this.lean = this.wide
      ? { fmt: gl.R11F_G11F_B10F, src: gl.RGB, type: gl.UNSIGNED_INT_10F_11F_11F_REV }
      : {};
    this.table = { fmt: gl.RGBA32F, src: gl.RGBA, type: gl.FLOAT, min: gl.NEAREST, mag: gl.NEAREST };
    this.grey = { fmt: gl.R8, src: gl.RED, type: gl.UNSIGNED_BYTE };
    this.colour = { fmt: gl.RGBA8, src: gl.RGBA, type: gl.UNSIGNED_BYTE };
  }
  /* programs */
  make(source) {
    const { gl } = this,
      program = gl.createProgram(),
      shader = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, this.vertex);
    gl.attachShader(program, shader);
    gl.bindAttribLocation(program, 0, 'p');
    gl.linkProgram(program);
    return { program, shader, at: null };
  }
  done(p) {
    return !this.patient || this.gl.getProgramParameter(p.program, this.patient.COMPLETION_STATUS_KHR);
  }
  use(p) {
    const { gl } = this;
    if (!p.at) {
      if (!gl.getProgramParameter(p.program, gl.LINK_STATUS)) {
        const why = gl.getShaderInfoLog(p.shader) || gl.getShaderInfoLog(this.vertex);
        throw new Error((why || gl.getProgramInfoLog(p.program) || '').slice(0, 900));
      }
      gl.detachShader(p.program, p.shader);
      gl.deleteShader(p.shader);
      gl.detachShader(p.program, this.vertex);
      p.shader = null;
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
  // numbers for the program in use: a number, or a list of two, three or four. `lists` are longer: [values, how many to an entry]
  set(values, lists) {
    const { gl } = this,
      { at } = this.now;
    for (const k in values) {
      const v = values[k];
      if (at[k] === undefined) continue;
      Array.isArray(v) ? gl[`uniform${v.length}f`](at[k], ...v) : gl.uniform1f(at[k], v);
    }
    for (const k in lists) if (at[k]) gl[`uniform${lists[k][1]}fv`](at[k], lists[k][0]);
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
  }
  draw(box = FULL) {
    const { gl } = this;
    if (this.now.at.uBox) gl.uniform4f(this.now.at.uBox, ...box);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  /* textures, and places to draw to */
  texture(w, h, { fmt, src, type, min, mag, wrap, data = null } = {}) {
    const { gl } = this,
      t = gl.createTexture(),
      set = (what, v) => gl.texParameteri(gl.TEXTURE_2D, what, v);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, fmt ?? gl.RGBA16F, w, h, 0, src ?? gl.RGBA, type ?? gl.HALF_FLOAT, data);
    set(gl.TEXTURE_MIN_FILTER, min ?? gl.LINEAR);
    set(gl.TEXTURE_MAG_FILTER, mag ?? gl.LINEAR);
    set(gl.TEXTURE_WRAP_S, wrap ?? gl.CLAMP_TO_EDGE);
    set(gl.TEXTURE_WRAP_T, wrap ?? gl.CLAMP_TO_EDGE);
    return t;
  }
  // part of a table
  write(texture, x, y, w, h, data) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, w, h, gl.RGBA, gl.FLOAT, data);
  }
  // a painted canvas
  send(texture, canvas) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    // Two strips of tissue alternate throughout the song. Keep their
    // storage between frames, reallocating only when the roll changes size.
    const previous = this.painted.get(texture);
    if (previous?.width === canvas.width && previous.height === canvas.height) {
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      this.painted.set(texture, { width: canvas.width, height: canvas.height });
    }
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
  // three layers of light: the room and the lamp, the left candle, the right one
  layers(w, h, how) {
    return this.target(w, h, ...[0, 1, 2].map(() => this.texture(w, h, how)));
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
  soften(target) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, target.t[0]);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  drop(target) {
    if (!target) return;
    target.t.forEach((t) => this.gl.deleteTexture(t));
    this.gl.deleteFramebuffer(target.buffer);
  }
}
