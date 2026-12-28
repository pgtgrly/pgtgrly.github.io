/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that talks to the graphics card.
export function open(canvas, keep) {
  let gl = null;
  try {
    gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: !!keep,
    });
  } catch {}
  if (!gl) return null;
  if (
    !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')) ||
    gl.isContextLost()
  )
    return null;
  const compile = (t, s) => {
    const h = gl.createShader(t);
    gl.shaderSource(h, s);
    gl.compileShader(h);
    return h;
  };
  const prog = (v, f, at = ['p']) => {
    const P = gl.createProgram(),
      a = compile(gl.VERTEX_SHADER, v),
      b = compile(gl.FRAGMENT_SHADER, f);
    gl.attachShader(P, a);
    gl.attachShader(P, b);
    at.forEach((n, i) => gl.bindAttribLocation(P, i, n));
    gl.linkProgram(P);
    return { P, a, b, U: null };
  };
  const ready = (q) => {
    if (q.U) return q;
    if (!gl.getProgramParameter(q.P, gl.LINK_STATUS))
      throw new Error(
        'shader: ' +
          (gl.getShaderInfoLog(q.a) || '') +
          (gl.getShaderInfoLog(q.b) || '') +
          gl.getProgramInfoLog(q.P),
      );
    q.U = {};
    for (let i = 0; i < gl.getProgramParameter(q.P, gl.ACTIVE_UNIFORMS); i++) {
      const n = gl.getActiveUniform(q.P, i);
      q.U[n.name.replace('[0]', '')] = [gl.getUniformLocation(q.P, n.name), n.type];
    }
    return q;
  };
  const set = (q, ...os) => {
    ready(q);
    gl.useProgram(q.P);
    let unit = 0;
    for (const k in q.U) {
      const [l, t] = q.U[k];
      let v;
      for (const o of os) if (o[k] !== undefined) v = o[k];
      if (t === gl.SAMPLER_2D) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, v?.t || v || null);
        gl.uniform1i(l, unit++);
        continue;
      }
      if (v === undefined) continue;
      if (t === gl.FLOAT) gl.uniform1f(l, v);
      else if (t === gl.INT) gl.uniform1i(l, v);
      else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v);
      else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v);
      else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v);
    }
  };
  const edge = (min, mag, wrap = gl.CLAMP_TO_EDGE) => {
    for (const [k, v] of [
      [gl.TEXTURE_WRAP_S, wrap],
      [gl.TEXTURE_WRAP_T, wrap],
      [gl.TEXTURE_MIN_FILTER, min],
      [gl.TEXTURE_MAG_FILTER, mag],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
  };
  // something to draw into: n pictures at once, with or without smaller copies
  const target = (w, h, { mip = false, n = 1, byte = false, sharp = false, wrap = false } = {}) => {
    const T = [],
      b = gl.createFramebuffer();
    for (let i = 0; i < n; i++) {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      byte
        ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
        : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      const m = mip && (!i || mip === 2);
      edge(
        m ? gl.LINEAR_MIPMAP_LINEAR : sharp ? gl.NEAREST : gl.LINEAR,
        sharp ? gl.NEAREST : gl.LINEAR,
        wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE,
      );
      if (m) gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0);
      T.push(t);
    }
    gl.drawBuffers(T.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return {
      t: T[0],
      T,
      b,
      w,
      h,
      mips(i = 0) {
        gl.bindTexture(gl.TEXTURE_2D, T[i]);
        gl.generateMipmap(gl.TEXTURE_2D);
      },
      drop() {
        for (const t of T) gl.deleteTexture(t);
        gl.deleteFramebuffer(b);
      },
    };
  };
  // numbers in a picture: one row of four numbers for each thing
  const table = (w, h) => {
    const t = gl.createTexture(),
      a = new Float32Array(w * h * 4);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, a);
    edge(gl.NEAREST, gl.NEAREST);
    return {
      t,
      a,
      w,
      h,
      send() {
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.FLOAT, a);
      },
    };
  };
  const image = (w, h, data, kind = 'half') => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    kind === 'grey'
      ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, data)
      : kind === 'height'
        ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, data)
        : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, data);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    edge(gl.LINEAR, gl.LINEAR);
    return {
      t,
      w,
      h,
      drop() {
        gl.deleteTexture(t);
      },
    };
  };
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const plain = gl.createVertexArray();
  gl.bindVertexArray(plain);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const full = () => {
    gl.bindVertexArray(plain);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  // many small things in one go, each with k groups of four numbers
  const many = (max, k) => {
    const b = gl.createBuffer(),
      v = gl.createVertexArray();
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, max * k * 16, gl.DYNAMIC_DRAW);
    for (let i = 0; i < k; i++) {
      gl.enableVertexAttribArray(i + 1);
      gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, k * 16, i * 16);
      gl.vertexAttribDivisor(i + 1, 1);
    }
    return (data, n) => {
      if (!n) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, n * k * 4));
      gl.bindVertexArray(v);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    };
  };
  const onto = (t, w, h) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.b : null);
    gl.viewport(0, 0, t ? t.w : w, t ? t.h : h);
  };
  const par = gl.getExtension('KHR_parallel_shader_compile'),
    busy = (P) =>
      !!par && Object.values(P).some((q) => !gl.getProgramParameter(q.P, par.COMPLETION_STATUS_KHR));
  return { gl, prog, set, target, table, image, full, many, onto, busy };
}
