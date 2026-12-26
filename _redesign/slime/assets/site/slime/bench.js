/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The plumbing of the graphics chip: programs, pictures, buffers.
// Programs are asked for early and only waited for when they are first used.
export function bench(gl) {
  const progs = {},
    make = (k, v, f) => {
      const p = gl.createProgram(),
        S = (t, s) => {
          const x = gl.createShader(t);
          gl.shaderSource(x, s);
          gl.compileShader(x);
          gl.attachShader(p, x);
          return x;
        },
        a = S(gl.VERTEX_SHADER, v),
        b = S(gl.FRAGMENT_SHADER, f);
      ['a', 'b', 'c'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
      gl.linkProgram(p);
      progs[k] = { k, p, a, b, u: {} };
    };
  const ready = (o) => {
    if (!gl.getProgramParameter(o.p, gl.LINK_STATUS))
      throw o.k + ' ' + (gl.getShaderInfoLog(o.a) || gl.getShaderInfoLog(o.b) || gl.getProgramInfoLog(o.p));
    for (let i = 0; i < gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS); i++) {
      const { name, type } = gl.getActiveUniform(o.p, i);
      o.u[name.replace('[0]', '')] = [gl.getUniformLocation(o.p, name), type];
    }
    o.ok = true;
  };
  const use = (k, v) => {
    const o = progs[k];
    if (!o.ok) ready(o);
    gl.useProgram(o.p);
    for (const n in v) {
      const e = o.u[n];
      if (!e) continue;
      const x = v[n];
      switch (e[1]) {
        case gl.FLOAT:
          gl.uniform1f(e[0], x);
          break;
        case gl.FLOAT_VEC2:
          gl.uniform2fv(e[0], x);
          break;
        case gl.FLOAT_VEC3:
          gl.uniform3fv(e[0], x);
          break;
        case gl.FLOAT_VEC4:
          gl.uniform4fv(e[0], x);
          break;
        default:
          gl.uniform1i(e[0], x);
      }
    }
  };
  // wait for one program that is not ready yet, so that they do not all hold up the same frame
  const wake = () => {
    const o = Object.values(progs).find((o) => !o.ok);
    if (o) ready(o);
    return !!o;
  };
  const tex = (inner, w, h, fmt, type, f = gl.LINEAR, data = null) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, fmt, type, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f === gl.NEAREST ? f : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    },
    fbo = (t) => {
      const f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t, f };
    },
    drop = (o) => {
      if (o) {
        gl.deleteTexture(o.t);
        gl.deleteFramebuffer(o.f);
      }
    },
    on = (i, t) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
    };
  const buf = (d) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      if (d) gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      return b;
    },
    vao = (per, n, inst) => {
      const v = gl.createVertexArray();
      gl.bindVertexArray(v);
      if (per) {
        gl.bindBuffer(gl.ARRAY_BUFFER, per);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, n, gl.FLOAT, false, 0, 0);
      }
      if (inst) {
        gl.bindBuffer(gl.ARRAY_BUFFER, inst);
        for (const i of [1, 2]) {
          gl.enableVertexAttribArray(i);
          gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16);
          if (per) gl.vertexAttribDivisor(i, 1);
        }
      }
      gl.bindVertexArray(null);
      return v;
    };
  return { progs, wake, make, use, tex, fbo, drop, on, buf, vao };
}
