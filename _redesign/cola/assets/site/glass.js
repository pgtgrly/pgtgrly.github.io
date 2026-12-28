/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that talks to the graphics card: programs, pictures, and the order in which a frame is put together.
import { QUAD, TRACE, BLENDIN } from './optics.js';
import { BEAD, BEADV, ETCH, ETCHV, FLAT, DOWN, FINISH } from './beads.js';
export function open(canvas) {
  let gl = null;
  try {
    gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  } catch {}
  if (!gl) return null;
  const deep = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  if (!deep || gl.isContextLost()) return null;
  gl.getExtension('OES_texture_float_linear');
  const compile = (t, s) => {
    const h = gl.createShader(t);
    gl.shaderSource(h, s);
    gl.compileShader(h);
    return h;
  };
  const prog = (v, f, at = ['p', 'iA', 'iB']) => {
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
    for (const shader of [q.a, q.b]) {
      gl.detachShader(q.P, shader);
      gl.deleteShader(shader);
    }
    q.a = q.b = null;
    q.U = {};
    for (let i = 0, count = gl.getProgramParameter(q.P, gl.ACTIVE_UNIFORMS); i < count; i++) {
      const n = gl.getActiveUniform(q.P, i);
      q.U[n.name.replace('[0]', '')] = [gl.getUniformLocation(q.P, n.name), n.type];
    }
    return q;
  };
  const set = (q, o) => {
    ready(q);
    gl.useProgram(q.P);
    let unit = 0;
    for (const k in q.U) {
      const [l, t] = q.U[k],
        v = o[k];
      if (t === gl.SAMPLER_2D || t === gl.SAMPLER_3D) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(t === gl.SAMPLER_3D ? gl.TEXTURE_3D : gl.TEXTURE_2D, v || null);
        gl.uniform1i(l, unit++);
        continue;
      }
      if (v === undefined) continue;
      if (t === gl.FLOAT) gl.uniform1f(l, v);
      else if (t === gl.INT) gl.uniform1i(l, v);
      else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v);
      else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v);
      else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v);
      else if (t === gl.FLOAT_MAT3) gl.uniformMatrix3fv(l, false, v);
    }
  };
  const tex = (w, h, data = null, { deep = true, mip = false, near = false } = {}) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (deep) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, data);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      mip ? gl.LINEAR_MIPMAP_LINEAR : near ? gl.NEAREST : gl.LINEAR,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const target = (w, h, o) => {
    const t = tex(w, h, null, o),
      b = gl.createFramebuffer();
    if (o?.mip) gl.generateMipmap(gl.TEXTURE_2D); // or it reads as black until its small copies exist
    gl.bindFramebuffer(gl.FRAMEBUFFER, b);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return {
      t,
      b,
      w,
      h,
      drop() {
        gl.deleteTexture(t);
        gl.deleteFramebuffer(b);
      },
    };
  };
  const picture = (c, mono = false) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, mono ? gl.R8 : gl.RGBA, mono ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, c);
    c.width = c.height = 1;
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const cloud = (n, d) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_3D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RG8, n, n, n, 0, gl.RG, gl.UNSIGNED_BYTE, d);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    for (const k of ['S', 'T', 'R']) gl.texParameteri(gl.TEXTURE_3D, gl['TEXTURE_WRAP_' + k], gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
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
  const many = (max) => {
    const b = gl.createBuffer(),
      v = gl.createVertexArray();
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, max * 32, gl.DYNAMIC_DRAW);
    for (const i of [1, 2]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    return {
      draw(data, n) {
        if (!n) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, n * 8));
        gl.bindVertexArray(v);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      },
    };
  };
  const onto = (t, w, h) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.b : null);
    gl.viewport(0, 0, t ? t.w : w, t ? t.h : h);
  };
  const P = {
    trace: prog(QUAD, TRACE),
    mixin: prog(QUAD, BLENDIN),
    bead: prog(BEADV, BEAD),
    etch: prog(ETCHV, ETCH),
    flat: prog(QUAD, FLAT),
    down: prog(QUAD, DOWN),
    finish: prog(QUAD, FINISH),
  };
  const par = gl.getExtension('KHR_parallel_shader_compile'),
    busy = () =>
      !!par && Object.values(P).some((q) => !gl.getProgramParameter(q.P, par.COMPLETION_STATUS_KHR));
  return {
    gl,
    busy,
    prog,
    set,
    ready,
    tex,
    target,
    picture,
    cloud,
    full,
    many,
    onto,
    P,
    over: (k) => {
      if (k) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      } else gl.disable(gl.BLEND);
    },
  };
}
// soft three-dimensional noise that repeats, spread out so that it uses all of 0 to 1: a rough kind, and a smooth kind
export function noise3(n, R) {
  const lat = (m) => {
    const g = Float32Array.from({ length: m ** 3 }, R);
    return (x, y, z) => {
      const f = (v) => {
          const a = v * m,
            i = Math.floor(a),
            t = a - i;
          return [i % m, (i + 1) % m, t * t * (3 - 2 * t)];
        },
        [a, A, u] = f(x),
        [b, B, v] = f(y),
        [c, C, w] = f(z),
        L = (p, q, t) => p + (q - p) * t,
        at = (i, j, k) => g[(k * m + j) * m + i];
      return L(
        L(L(at(a, b, c), at(A, b, c), u), L(at(a, B, c), at(A, B, c), u), v),
        L(L(at(a, b, C), at(A, b, C), u), L(at(a, B, C), at(A, B, C), u), v),
        w,
      );
    };
  };
  const a = lat(5),
    b = lat(11),
    c = lat(23),
    d = new Uint8Array(2 * n ** 3),
    cut = (v) => 255 * Math.max(0, Math.min(1, (v - 0.5) * 1.75 + 0.5));
  let i = 0;
  for (let z = 0; z < n; z++)
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const p = x / n,
          q = y / n,
          r = z / n;
        const u = a(p, q, r),
          v = b(p, q, r);
        d[i++] = cut(u * 0.54 + v * 0.29 + c(p, q, r) * 0.17);
        d[i++] = cut(u * 0.86 + v * 0.14);
      }
  return d;
}
