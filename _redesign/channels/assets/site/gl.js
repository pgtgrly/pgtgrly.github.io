/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The graphics card: programs, textures, places to draw to.
import { VERT } from './shaders/common.js';

export function open(canvas, spare) {
  try {
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      depth: false,
      powerPreference: spare ? 'low-power' : 'high-performance',
    });
    return gl && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))
      ? gl
      : null;
  } catch {
    return null;
  }
}

export const FULL = [0, 0, 1, 1];

export class Card {
  constructor(gl) {
    this.gl = gl;
    this.par = gl.getExtension('KHR_parallel_shader_compile');
    gl.getExtension('OES_texture_float_linear');
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    // no real card: the processor works everything out, so it gets fewer points to do
    this.soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
    this.vertex = this.#shader(gl.VERTEX_SHADER, VERT);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }
  #shader(type, source) {
    const { gl } = this,
      h = gl.createShader(type);
    gl.shaderSource(h, source);
    gl.compileShader(h);
    return h;
  }
  // starts compiling and does not wait for it
  program(fragment) {
    const { gl } = this,
      p = gl.createProgram(),
      h = this.#shader(gl.FRAGMENT_SHADER, fragment);
    gl.attachShader(p, this.vertex);
    gl.attachShader(p, h);
    gl.bindAttribLocation(p, 0, 'p');
    gl.linkProgram(p);
    return { p, h, u: null };
  }
  done(it) {
    // A programme we have watched before already has its uniforms.
    // Don't ask the driver about its compile status on every frame.
    return !!it.u || !this.par || this.gl.getProgramParameter(it.p, this.par.COMPLETION_STATUS_KHR);
  }
  // from here on this program does the drawing, with these numbers and these pictures
  use(it, numbers = {}, pictures = {}) {
    const { gl } = this;
    if (!it.u) this.#names(it);
    gl.useProgram(it.p);
    for (const k in numbers) {
      const at = it.u[k],
        v = numbers[k];
      if (!at) continue;
      if (Array.isArray(v)) gl[`uniform${v.length}f`](at, ...v);
      else if (v.size) gl[`uniform${v.size}fv`](at, v.list);
      else gl.uniform1f(at, v);
    }
    let i = 0;
    for (const k in pictures) {
      if (!it.u[k]) continue;
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, pictures[k]);
      gl.uniform1i(it.u[k], i++);
    }
    gl.activeTexture(gl.TEXTURE0);
  }
  #names(it) {
    const { gl } = this;
    if (!gl.getProgramParameter(it.p, gl.LINK_STATUS))
      throw new Error(
        (gl.getShaderInfoLog(it.h) || gl.getProgramInfoLog(it.p) || 'no program').slice(0, 900),
      );
    // Keep the shared vertex shader for programmes loaded later.
    // The linked programme no longer needs the fragment source.
    gl.detachShader(it.p, this.vertex);
    gl.detachShader(it.p, it.h);
    gl.deleteShader(it.h);
    it.h = null;
    it.u = {};
    const n = gl.getProgramParameter(it.p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const a = gl.getActiveUniform(it.p, i);
      it.u[a.name.replace('[0]', '')] = gl.getUniformLocation(it.p, a.name);
    }
  }
  draw() {
    this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
  }
  texture(w = 1, h = 1, { float = false, far = false } = {}) {
    const { gl } = this,
      t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (float) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, far ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  // a canvas, sent to the card
  send(t, canvas, far = false) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    if (far) gl.generateMipmap(gl.TEXTURE_2D);
  }
  target(...t) {
    const { gl } = this,
      b = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, b);
    t.forEach((x, i) =>
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0),
    );
    gl.drawBuffers(t.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    return { b, t };
  }
  drop(s) {
    if (!s) return;
    s.t.forEach((t) => this.gl.deleteTexture(t));
    this.gl.deleteFramebuffer(s.b);
  }
}
