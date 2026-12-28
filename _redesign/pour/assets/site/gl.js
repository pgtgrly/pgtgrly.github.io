/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The few WebGL2 calls this design needs, and nothing else.
const VERT = '#version 300 es\nin vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
export class GL {
  constructor(canvas) {
    const gl = (this.gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    }));
    if (!gl) throw new Error('no WebGL2');
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float'))
      throw new Error('no float targets');
    gl.getExtension('OES_texture_half_float_linear');
    this.para = gl.getExtension('KHR_parallel_shader_compile');
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.DITHER);
  }
  // compiling can take a while on some machines: start() returns at once, ready() asks, use() waits if it must
  start(frag) {
    const gl = this.gl,
      p = gl.createProgram(),
      s = [
        [gl.VERTEX_SHADER, VERT],
        [
          gl.FRAGMENT_SHADER,
          '#version 300 es\nprecision highp float;precision highp int;precision highp sampler3D;in vec2 uv;out vec4 o;\n' +
            frag,
        ],
      ].map(([t, c]) => {
        const s = gl.createShader(t);
        gl.shaderSource(s, c);
        gl.compileShader(s);
        gl.attachShader(p, s);
        return s;
      });
    gl.bindAttribLocation(p, 0, 'p');
    gl.linkProgram(p);
    return { p, s, u: null };
  }
  ready(q) {
    return q.u || !this.para || this.gl.getProgramParameter(q.p, this.para.COMPLETION_STATUS_KHR);
  }
  use(q) {
    const gl = this.gl;
    if (!q.u) {
      if (!gl.getProgramParameter(q.p, gl.LINK_STATUS))
        throw new Error('GL_ ' + (gl.getShaderInfoLog(q.s[1]) || gl.getProgramInfoLog(q.p) || 'lost'));
      for (const shader of q.s) {
        gl.detachShader(q.p, shader);
        gl.deleteShader(shader);
      }
      q.s = null;
      q.u = {};
      for (let i = 0, n = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS); i < n; i++) {
        const a = gl.getActiveUniform(q.p, i),
          k = a.name.replace('[0]', '');
        q.u[k] = [gl.getUniformLocation(q.p, a.name), a.type, a.size];
      }
    }
    gl.useProgram(q.p);
    return q;
  }
  set(q, vals) {
    const gl = this.gl;
    let unit = 0;
    for (const k in q.u) {
      const [l, t, n] = q.u[k],
        v = vals[k];
      if (v === undefined || v === null) {
        if (t === gl.SAMPLER_2D || t === gl.SAMPLER_3D) unit++;
        continue;
      }
      if (t === gl.SAMPLER_2D || t === gl.SAMPLER_3D) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(t === gl.SAMPLER_3D ? gl.TEXTURE_3D : gl.TEXTURE_2D, v.t || v);
        gl.uniform1i(l, unit++);
      } else if (t === gl.FLOAT) n > 1 ? gl.uniform1fv(l, v) : gl.uniform1f(l, v);
      else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v);
      else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v);
      else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v);
      else if (t === gl.FLOAT_MAT3) gl.uniformMatrix3fv(l, false, v);
      else if (t === gl.INT) gl.uniform1i(l, v);
    }
  }
  tex(w, h, fmt = 'RGBA16F', { near = false, data = null, repeat = false } = {}) {
    const gl = this.gl,
      t = gl.createTexture(),
      F = {
        RGBA16F: [gl.RGBA16F, gl.RGBA, gl.FLOAT],
        R16F: [gl.R16F, gl.RED, gl.FLOAT],
        RG16F: [gl.RG16F, gl.RG, gl.FLOAT],
        RGBA8: [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE],
      }[fmt];
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, F[0], w, h, 0, F[1], F[2], data);
    this.how(gl.TEXTURE_2D, near, repeat);
    return { t, w, h, F };
  }
  how(k, near, repeat) {
    const gl = this.gl,
      f = near ? gl.NEAREST : gl.LINEAR,
      r = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(k, gl.TEXTURE_MIN_FILTER, f);
    gl.texParameteri(k, gl.TEXTURE_MAG_FILTER, f);
    gl.texParameteri(k, gl.TEXTURE_WRAP_S, r);
    gl.texParameteri(k, gl.TEXTURE_WRAP_T, r);
    if (k === gl.TEXTURE_3D) gl.texParameteri(k, gl.TEXTURE_WRAP_R, r);
  }
  put(t, data, h = t.h) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D, t.t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, t.w, h, t.F[1], t.F[2], data);
  }
  target(w, h, fmt, o) {
    const gl = this.gl,
      t = this.tex(w, h, fmt, o);
    t.f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.t, 0);
    return t;
  }
  volume(x, y, z) {
    const gl = this.gl,
      t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_3D, t);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA16F, x, y, z, 0, gl.RGBA, gl.HALF_FLOAT, null);
    this.how(gl.TEXTURE_3D);
    return { t, x, y, z, f: gl.createFramebuffer() };
  }
  slice(v, k) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, v.f);
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, v.t, 0, k);
    gl.viewport(0, 0, v.x, v.y);
  }
  draw(q, vals, to) {
    const gl = this.gl;
    if (to !== undefined) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null);
      gl.viewport(0, 0, to ? to.w : gl.drawingBufferWidth, to ? to.h : gl.drawingBufferHeight);
    }
    this.use(q);
    this.set(q, vals);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  free(t) {
    if (!t) return;
    if (t.f) this.gl.deleteFramebuffer(t.f);
    this.gl.deleteTexture(t.t);
  }
}
