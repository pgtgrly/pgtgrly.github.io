/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The card, with as little ceremony as possible: programs, pictures, places to draw into, one quad, many quads.
export class Card {
  constructor(canvas) {
    const gl = (this.gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    }));
    if (!gl) throw Error('no WebGL2');
    gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
    gl.getExtension('OES_texture_float_linear');
    this.canvas = canvas;
    this.targets = {};
    gl.bindVertexArray(gl.createVertexArray());
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    // each of many quads brings eight numbers of its own, as two vectors
    this.each = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.each);
    for (const i of [1, 2]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bufferData(gl.ARRAY_BUFFER, 32, gl.DYNAMIC_DRAW);
  }
  // a program knows its own settings by name: P.u.uSize = [where, type]
  make(vertex, fragment) {
    const gl = this.gl,
      P = gl.createProgram(),
      parts = [
        [gl.VERTEX_SHADER, vertex],
        [gl.FRAGMENT_SHADER, fragment],
      ].map(([kind, text]) => {
        const s = gl.createShader(kind);
        gl.shaderSource(s, text);
        gl.compileShader(s);
        gl.attachShader(P, s);
        return s;
      });
    ['p', 'a', 'b'].forEach((name, i) => gl.bindAttribLocation(P, i, name));
    gl.linkProgram(P);
    P.ready = () => {
      if (P.u) return P;
      if (!gl.getProgramParameter(P, gl.LINK_STATUS))
        throw Error(parts.map((s) => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(P));
      for (const shader of parts) {
        gl.detachShader(P, shader);
        gl.deleteShader(shader);
      }
      parts.length = 0;
      P.u = {};
      for (let i = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); i--;) {
        const a = gl.getActiveUniform(P, i);
        P.u[a.name.replace('[0]', '')] = [gl.getUniformLocation(P, a.name), a.type];
      }
      return P;
    };
    return P;
  }
  // a picture that comes from a canvas
  image() {
    const gl = this.gl,
      t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    this.#smooth(false);
    return t;
  }
  #smooth(mips) {
    const gl = this.gl;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  sizes = new WeakMap();
  put(t, canvas, mips) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    const before = this.sizes.get(t);
    if (before && before.w === canvas.width && before.h === canvas.height) {
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      this.sizes.set(t, { w: canvas.width, h: canvas.height });
    }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    this.#smooth(mips);
  }
  // a place to draw into, kept until its size changes
  target(name, w, h, format = 'RGBA', mips = false) {
    const gl = this.gl,
      old = this.targets[name];
    w = Math.max(2, Math.round(w));
    h = Math.max(2, Math.round(h));
    if (old && old.w === w && old.h === h) return old;
    if (old) {
      gl.deleteTexture(old.tex);
      gl.deleteFramebuffer(old.fb);
    }
    const tex = gl.createTexture(),
      fb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(
      gl.TEXTURE_2D,
      mips ? 1 + Math.floor(Math.log2(Math.max(w, h))) : 1,
      format === 'RG' ? gl.RG16F : gl.RGBA16F,
      w,
      h,
    );
    this.#smooth(mips);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    this.targets[name] = { tex, fb, w, h };
    this.empty(this.targets[name]);
    return this.targets[name];
  }
  empty(to) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  // which program, into what (null is the screen), its settings, and how it mixes with what is there
  use(P, to, settings = {}, blend) {
    const gl = this.gl;
    P.ready();
    gl.useProgram(P);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fb : null);
    gl.viewport(0, 0, to ? to.w : this.canvas.width, to ? to.h : this.canvas.height);
    let unit = 0;
    for (const [name, value] of Object.entries(settings)) {
      if (!P.u[name]) continue;
      const [at, type] = P.u[name];
      if (type === gl.SAMPLER_2D) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, value.tex || value);
        gl.uniform1i(at, unit++);
      } else if (type === gl.FLOAT) gl.uniform1f(at, value);
      else if (type === gl.FLOAT_VEC2) gl.uniform2fv(at, value);
      else if (type === gl.FLOAT_VEC3) gl.uniform3fv(at, value);
      else gl.uniform4fv(at, value);
    }
    gl.activeTexture(gl.TEXTURE0);
    if (!blend) return gl.disable(gl.BLEND);
    gl.enable(gl.BLEND);
    gl.blendEquation(blend[2] || gl.FUNC_ADD);
    gl.blendFunc(blend[0], blend[1]);
  }
  quad() {
    this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
  }
  many(numbers, n) {
    if (!n) return;
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.each);
    gl.bufferData(gl.ARRAY_BUFFER, numbers.subarray(0, n * 8), gl.DYNAMIC_DRAW);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  }
  mip(to) {
    this.gl.bindTexture(this.gl.TEXTURE_2D, to.tex);
    this.gl.generateMipmap(this.gl.TEXTURE_2D);
  }
}
