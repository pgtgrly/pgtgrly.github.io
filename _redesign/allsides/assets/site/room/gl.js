/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small WebGL2 bench: programs, sheets to paint on (with depth, and smooth edges if asked), and the few matrices a camera needs.
import { linked } from '../linking.js';
export const TAU = Math.PI * 2,
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, k) => a + (b - a) * k,
  smooth = (a, b, v) => {
    v = clamp((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  },
  mixes = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export const rng = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export let gl,
  soft = false,
  most = 0;
export function open(canvas) {
  gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'high-performance',
  });
  if (!gl) throw new Error('no WebGL2');
  if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('no fine sheets');
  gl.getExtension('OES_texture_float_linear');
  const card = gl.getExtension('WEBGL_debug_renderer_info');
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '',
  );
  most = Math.max(0, ...gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES));
  fine = soft ? null : gl.getExtension('EXT_texture_filter_anisotropic');
  limit = fine ? Math.min(8, gl.getParameter(fine.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 1;
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  return gl;
}
const shader = (type, src) => {
  const s = gl.createShader(type);
  gl.shaderSource(
    s,
    '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;\n' +
      src,
  );
  gl.compileShader(s);
  return s;
};
const SET = {
  5126: (l, v) => gl.uniform1f(l, v),
  35664: (l, v) => gl.uniform2fv(l, v),
  35665: (l, v) => gl.uniform3fv(l, v),
  35666: (l, v) => gl.uniform4fv(l, v),
  5124: (l, v) => gl.uniform1i(l, v),
  35676: (l, v) => gl.uniformMatrix4fv(l, false, v),
};
export class Program {
  constructor(vs, fs, names = []) {
    const p = (this.p = gl.createProgram());
    const shaders = [shader(gl.VERTEX_SHADER, vs), shader(gl.FRAGMENT_SHADER, fs)];
    for (const shader of shaders) gl.attachShader(p, shader);
    names.forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    linked(gl, p, () => {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost())
        throw new Error(
          'link: ' +
            gl.getProgramInfoLog(p) +
            gl
              .getAttachedShaders(p)
              .map((s) => gl.getShaderInfoLog(s))
              .join(' '),
        );
      for (const shader of shaders) {
        gl.detachShader(p, shader);
        gl.deleteShader(shader);
      }
      this.u = {};
      let unit = 0;
      gl.useProgram(p);
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
        const a = gl.getActiveUniform(p, i),
          name = a.name.replace('[0]', ''),
          l = gl.getUniformLocation(p, a.name);
        if (a.type === gl.SAMPLER_2D || a.type === gl.SAMPLER_2D_SHADOW) {
          gl.uniform1i(l, unit);
          this.u[name] = { l, unit: unit++ };
        } else this.u[name] = { l, set: SET[a.type] };
      }
    });
  }
  use(...lists) {
    gl.useProgram(this.p);
    return this.set(...lists);
  }
  set(...lists) {
    for (const o of lists)
      for (const k in o) {
        const u = this.u[k];
        if (!u || o[k] == null) continue;
        if (u.set) u.set(u.l, o[k]);
        else {
          gl.activeTexture(gl.TEXTURE0 + u.unit);
          gl.bindTexture(gl.TEXTURE_2D, o[k].t || o[k]);
        }
      }
    return this;
  }
}
let bare;
export const cover = () => {
  bare ||= gl.createVertexArray();
  gl.bindVertexArray(bare);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}; // one triangle over everything
export const WHOLE =
  'out vec2 vU; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vU = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }';
const tex = (w, h, f, { near = false, wrap = gl.CLAMP_TO_EDGE } = {}) => {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texStorage2D(gl.TEXTURE_2D, 1, f, w, h);
  const q = near ? gl.NEAREST : gl.LINEAR;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, q);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, q);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  return t;
};
export class Sheet {
  // a picture in fine light; smooth > 0 paints on a finer one first and settles it into t; deep gives it depth
  constructor({ smooth: s = 0, deep = false } = {}) {
    this.s = s;
    this.deep = deep;
    this.w = this.h = 0;
  }
  size(w, h, s = this.s) {
    w = Math.max(2, Math.round(w));
    h = Math.max(2, Math.round(h));
    if (w === this.w && h === this.h && s === this.s) return this;
    this.free();
    this.w = w;
    this.h = h;
    this.s = s;
    this.t = tex(w, h, gl.RGBA16F);
    this.f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.t, 0);
    const ground = s ? (this.g = gl.createFramebuffer()) : this.f;
    if (s) {
      this.c = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, this.c);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.RGBA16F, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, ground);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.c);
    }
    if (this.deep) {
      this.d = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, this.d);
      s
        ? gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.DEPTH_COMPONENT24, w, h)
        : gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, ground);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.d);
    }
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw new Error('no fine sheets');
    return this;
  }
  begin(clear) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.s ? this.g : this.f);
    gl.viewport(0, 0, this.w, this.h);
    if (clear) gl.clearBufferfv(gl.COLOR, 0, clear);
    if (this.deep) {
      gl.depthMask(true);
      gl.clearBufferfv(gl.DEPTH, 0, [1]);
    }
    return this;
  }
  end() {
    if (!this.s) return this;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.g);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.f);
    gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    return this;
  }
  free() {
    if (!this.f) return;
    gl.deleteTexture(this.t);
    gl.deleteFramebuffer(this.f);
    if (this.g) gl.deleteFramebuffer(this.g);
    if (this.c) gl.deleteRenderbuffer(this.c);
    if (this.d) gl.deleteRenderbuffer(this.d);
    this.f = this.g = this.c = this.d = this.t = null;
    this.w = this.h = 0;
  }
}
export class Shade {
  // what the sun can see
  constructor(n) {
    this.n = n;
    this.t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, n, n);
    for (const [a, b] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
      [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
    ])
      gl.texParameteri(gl.TEXTURE_2D, a, b);
    this.f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.t, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
  }
  begin() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.f);
    gl.viewport(0, 0, this.n, this.n);
    gl.depthMask(true);
    gl.clearBufferfv(gl.DEPTH, 0, [1]);
  }
}
let fine, limit;
export const sharp = () => {
  if (fine) gl.texParameterf(gl.TEXTURE_2D, fine.TEXTURE_MAX_ANISOTROPY_EXT, limit);
}; // keeps the ground crisp when it is seen from low down
export function picture(src, { wrap = 'CLAMP_TO_EDGE', mip = true } = {}) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
  if (mip) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl[wrap]);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl[wrap]);
  return t;
}
export const vec = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: (a) => {
    const l = Math.hypot(...a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
};
export const mul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] =
        a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
};
export const lens = (f, asp, n, r, sy = 0) =>
    new Float32Array([
      f / asp,
      0,
      0,
      0,
      0,
      f,
      0,
      0,
      0,
      sy,
      (r + n) / (n - r),
      -1,
      0,
      0,
      (2 * r * n) / (n - r),
      0,
    ]),
  box = (w, h, n, r) =>
    new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / (r - n), 0, 0, 0, -(r + n) / (r - n), 1]);
export function look(e, a, up = [0, 1, 0]) {
  const z = vec.norm(vec.sub(e, a)),
    x = vec.norm(vec.cross(up, z)),
    y = vec.cross(z, x);
  return new Float32Array([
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
    -vec.dot(x, e),
    -vec.dot(y, e),
    -vec.dot(z, e),
    1,
  ]);
}
export const frame = (p, s = 1, yaw = 0, pitch = 0, roll = 0) => {
  const a = Math.cos(yaw),
    b = Math.sin(yaw),
    c = Math.cos(pitch),
    d = Math.sin(pitch),
    e = Math.cos(roll),
    f = Math.sin(roll),
    S = Array.isArray(s) ? s : [s, s, s];
  return new Float32Array([
    (a * e + b * d * f) * S[0],
    c * f * S[0],
    (-b * e + a * d * f) * S[0],
    0,
    (-a * f + b * d * e) * S[1],
    c * e * S[1],
    (b * f + a * d * e) * S[1],
    0,
    b * c * S[2],
    -d * S[2],
    a * c * S[2],
    0,
    p[0],
    p[1],
    p[2],
    1,
  ]);
};
