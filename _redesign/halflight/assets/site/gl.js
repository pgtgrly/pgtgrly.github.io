/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The little that is needed to talk to the graphics card, and the sums that go with it.
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
  mix = (a, b, t) => a + (b - a) * t,
  TAU = Math.PI * 2,
  PI = Math.PI;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// points and directions are plain [x, y, z]
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ],
  len = (a) => Math.hypot(a[0], a[1], a[2]),
  unit = (a) => {
    const l = len(a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  lerp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
// four by four, columns first
export const M = {
  one: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul(a, b) {
    const o = new Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++)
        o[c * 4 + r] =
          a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  },
  at: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
  size: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  rx(a) {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
  },
  ry(a) {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
  },
  rz(a) {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  },
  all: (...m) => m.reduce((a, b) => M.mul(a, b)),
  look(e, t, up = [0, 1, 0]) {
    const z = unit(sub(e, t)),
      x = unit(cross(up, z)),
      y = cross(z, x);
    return [
      x[0],
      y[0],
      z[0],
      0,
      x[1],
      y[1],
      z[1],
      0,
      x[2],
      y[2],
      z[2],
      0,
      -dot(x, e),
      -dot(y, e),
      -dot(z, e),
      1,
    ];
  },
  lens(fov, aspect, n, f) {
    const k = 1 / Math.tan(fov / 2);
    return [k / aspect, 0, 0, 0, 0, k, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0];
  },
  flat: (r, n, f) => [1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1],
  point: (m, p) => {
    const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
    return [
      (m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w,
      (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w,
      (m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]) / w,
      w,
    ];
  },
  turn: (m, p) => [
    m[0] * p[0] + m[4] * p[1] + m[8] * p[2],
    m[1] * p[0] + m[5] * p[1] + m[9] * p[2],
    m[2] * p[0] + m[6] * p[1] + m[10] * p[2],
  ],
};
// noise that repeats every n, 0 to 1
const H = (x, y, s) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export function noise(x, y, s = 0, n = 0) {
  let X = Math.floor(x),
    Y = Math.floor(y);
  const u = x - X,
    v = y - Y,
    a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v),
    m = (k) => (n ? ((k % n) + n) % n : k);
  return mix(
    mix(H(m(X), m(Y), s), H(m(X + 1), m(Y), s), a),
    mix(H(m(X), m(Y + 1), s), H(m(X + 1), m(Y + 1), s), a),
    b,
  );
}
export function fbm(x, y, s = 0, o = 4, n = 0) {
  let k = 0.5,
    v = 0;
  for (let i = 0; i < o; i++) {
    v += k * noise(x, y, s + i, n);
    x *= 2;
    y *= 2;
    n *= 2;
    k *= 0.5;
  }
  return v / (1 - 2 * k);
}

import { linked } from './linking.js';
export function program(gl, vs, fs, names = []) {
  const p = gl.createProgram(),
    make = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(
        o,
        '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;precision highp sampler2D;\n' +
          (t === gl.VERTEX_SHADER ? '#define VERT\n' : '') +
          s,
      );
      gl.compileShader(o);
      gl.attachShader(p, o);
      return o;
    },
    a = make(gl.VERTEX_SHADER, vs),
    b = make(gl.FRAGMENT_SHADER, fs);
  names.forEach((n, i) => n && gl.bindAttribLocation(p, i, n));
  gl.linkProgram(p);
  const U = {};
  let ok = false;
  const ready = () => {
    if (ok) return true;
    ok = true;
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const why = [a, b].map((o) => gl.getShaderInfoLog(o)).join('\n') + gl.getProgramInfoLog(p);
      console.error('GL_ ' + why.slice(0, 1400));
      throw new Error('a program did not link');
    }
    for (const shader of [a, b]) {
      gl.detachShader(p, shader);
      gl.deleteShader(shader);
    }
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const u = gl.getActiveUniform(p, i),
        k = u.name.replace('[0]', '');
      U[k] = [gl.getUniformLocation(p, u.name), u.type, u.size];
    }
    return true;
  };
  linked(gl, p, ready);
  return {
    p,
    ready,
    use() {
      ready();
      gl.useProgram(p);
      return this;
    },
    set(o) {
      for (const k in o) {
        const u = U[k];
        if (!u) continue;
        const v = o[k],
          [l, t] = u;
        if (t === gl.FLOAT) typeof v === 'number' ? gl.uniform1f(l, v) : gl.uniform1fv(l, v);
        else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v);
        else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v);
        else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v);
        else if (t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(l, false, v);
        else gl.uniform1i(l, v);
      }
      return this;
    },
  };
}
export function texture(
  gl,
  w,
  h,
  {
    data = null,
    inside = gl.RGBA8,
    format = gl.RGBA,
    type = gl.UNSIGNED_BYTE,
    wrap = gl.REPEAT,
    mips = false,
    near = false,
    compare = false,
  } = {},
) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  if (data && data.getContext) {
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, inside, format, type, data);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  } else gl.texImage2D(gl.TEXTURE_2D, 0, inside, w, h, 0, format, type, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    near ? gl.NEAREST : mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
  );
  if (mips) {
    gl.generateMipmap(gl.TEXTURE_2D);
    const e = gl.getExtension('EXT_texture_filter_anisotropic');
    if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 6);
  }
  if (compare) {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  }
  return t;
}
// a picture that only remembers how far away things are
export function depthMap(gl, s) {
  const t = texture(gl, s, s, {
      inside: gl.DEPTH_COMPONENT24,
      format: gl.DEPTH_COMPONENT,
      type: gl.UNSIGNED_INT,
      wrap: gl.CLAMP_TO_EDGE,
      compare: true,
    }),
    f = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { t, f, s };
}
