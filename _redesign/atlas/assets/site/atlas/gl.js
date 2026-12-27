/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The few pieces of WebGL2 this page needs.
export function make(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  if (!gl) throw new Error('no WebGL2');
  const full = !!gl.getExtension('EXT_color_buffer_float');
  if (!full && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('no float pictures');
  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const program = (v, f, names = ['a']) => {
    const p = gl.createProgram(),
      s = [
        [gl.VERTEX_SHADER, v],
        [gl.FRAGMENT_SHADER, f],
      ].map(([t, src]) => {
        const o = gl.createShader(t);
        gl.shaderSource(o, src);
        gl.compileShader(o);
        gl.attachShader(p, o);
        return o;
      });
    names.forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    let u = null;
    const look = () => {
      if (u) return u;
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw new Error(
          'shader: ' + s.map((o) => gl.getShaderInfoLog(o)).join('\n') + gl.getProgramInfoLog(p),
        );
      for (const shader of s) {
        gl.detachShader(p, shader);
        gl.deleteShader(shader);
      }
      s.length = 0;
      u = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const a = gl.getActiveUniform(p, i);
        u[a.name.replace('[0]', '')] = {
          at: gl.getUniformLocation(p, a.name),
          type: a.type,
          many: a.size > 1,
        };
      }
      return u;
    };
    return {
      p,
      use(set) {
        const u = look();
        gl.useProgram(p);
        let unit = 0;
        for (const n in set) {
          const q = u[n],
            v = set[n];
          if (!q) continue;
          if (q.type === gl.SAMPLER_2D) {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, v.tex || v);
            gl.uniform1i(q.at, unit++);
          } else if (q.type === gl.FLOAT) q.many ? gl.uniform1fv(q.at, v) : gl.uniform1f(q.at, v);
          else if (q.type === gl.FLOAT_VEC2) gl.uniform2fv(q.at, v);
          else if (q.type === gl.FLOAT_VEC3) gl.uniform3fv(q.at, v);
          else if (q.type === gl.FLOAT_VEC4) gl.uniform4fv(q.at, v);
        }
      },
    };
  };
  const texture = (w, h, kind = 'rgba8', smooth = true, data = null) => {
    const t = gl.createTexture(),
      F = {
        rgba8: [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE],
        half: [gl.RGBA16F, gl.RGBA, gl.FLOAT],
        float: full ? [gl.RGBA32F, gl.RGBA, gl.FLOAT] : [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT],
      }[kind];
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, F[0], w, h, 0, F[1], F[2], data);
    const s = smooth ? gl.LINEAR : gl.NEAREST;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, s);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, s);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return { tex: t, w, h };
  };
  const target = (w, h, kinds) => {
    const f = gl.createFramebuffer(),
      t = kinds.map(([k, s]) => texture(w, h, k, s));
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    t.forEach((q, i) =>
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, q.tex, 0),
    );
    gl.drawBuffers(t.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw new Error('no float pictures');
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return {
      f,
      t,
      w,
      h,
      drop() {
        t.forEach((q) => gl.deleteTexture(q.tex));
        gl.deleteFramebuffer(f);
      },
    };
  };
  const cover = () => {
    gl.bindVertexArray(quad);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const picture = (canvas) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return { tex: t };
  };
  const mesh = (sizes, data, index, moving) => {
    const v = gl.createVertexArray(),
      b = gl.createBuffer(),
      e = gl.createBuffer(),
      n = sizes.reduce((a, q) => a + q, 0);
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, moving ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    let o = 0;
    sizes.forEach((s, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, s, gl.FLOAT, false, n * 4, o * 4);
      o += s;
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, moving ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return {
      n: index.length,
      draw() {
        gl.bindVertexArray(v);
        gl.drawElements(gl.TRIANGLES, this.n, gl.UNSIGNED_INT, 0);
      },
      set(d, i) {
        gl.bindVertexArray(null);
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.DYNAMIC_DRAW);
        this.n = i.length;
      },
      drop() {
        gl.deleteVertexArray(v);
        gl.deleteBuffer(b);
        gl.deleteBuffer(e);
      },
    };
  };
  return { gl, program, texture, target, cover, picture, mesh };
}
