/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { linked } from '../linking.js';
// A small WebGL2 bench: programs, meshes, targets. Nothing here knows about the note.
export const TAU = Math.PI * 2,
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, k) => a + (b - a) * k,
  smooth = (a, b, v) => {
    v = clamp((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  };
export const rng = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export let gl,
  aniso,
  soft = false;
export function open(canvas) {
  gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: true,
    powerPreference: document.documentElement.hasAttribute('data-low-power')
      ? 'low-power'
      : 'high-performance',
  });
  if (!gl) throw new Error('no WebGL2');
  gl.getExtension('EXT_color_buffer_float');
  const card = gl.getExtension('WEBGL_debug_renderer_info');
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '',
  );
  aniso = soft ? null : gl.getExtension('EXT_texture_filter_anisotropic');
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  return gl;
}

const shader = (type, src) => {
  const s = gl.createShader(type);
  gl.shaderSource(
    s,
    '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D;\n' + src,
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
  35670: (l, v) => gl.uniform1i(l, v),
  35676: (l, v) => gl.uniformMatrix4fv(l, false, v),
  35675: (l, v) => gl.uniformMatrix3fv(l, false, v),
};
export class Program {
  constructor(vs, fs) {
    const p = (this.p = gl.createProgram());
    gl.attachShader(p, shader(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs));
    ['aP', 'aN', 'aH', 'aE'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    linked(gl, p, () => {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost())
        throw new Error(
          'GL_ link: ' +
            gl.getProgramInfoLog(p) +
            gl
              .getAttachedShaders(p)
              .map((s) => gl.getShaderInfoLog(s))
              .join(' '),
        );
      this.u = {};
      let unit = 0;
      gl.useProgram(p);
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
        const a = gl.getActiveUniform(p, i),
          name = a.name.replace('[0]', ''),
          l = gl.getUniformLocation(p, a.name);
        if (a.type === gl.SAMPLER_2D) {
          gl.uniform1i(l, unit);
          this.u[name] = { l, unit: unit++ };
        } else
          this.u[name] = {
            l,
            set: a.type === 5126 && a.size > 1 ? (l, v) => gl.uniform1fv(l, v) : SET[a.type],
          };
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
// 12 floats a corner: place 3, normal 3, two lengths along the skin 2, extra 4
export class Mesh {
  constructor({ v, i }, moving = false) {
    this.vao = gl.createVertexArray();
    this.vb = gl.createBuffer();
    this.ib = gl.createBuffer();
    this.n = i.length;
    this.use = moving ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferData(gl.ARRAY_BUFFER, v instanceof Float32Array ? v : new Float32Array(v), this.use);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(i), gl.STATIC_DRAW);
    [
      [0, 3, 0],
      [1, 3, 12],
      [2, 2, 24],
      [3, 4, 32],
    ].forEach(([a, n, o]) => {
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, n, gl.FLOAT, false, 48, o);
    });
    gl.bindVertexArray(null);
  }
  put(v) {
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, v);
  }
  free() {
    gl.deleteVertexArray(this.vao);
    gl.deleteBuffer(this.vb);
    gl.deleteBuffer(this.ib);
  }
  draw() {
    gl.bindVertexArray(this.vao);
    gl.drawElements(gl.TRIANGLES, this.n, gl.UNSIGNED_INT, 0);
  }
}
let bare;
export const cover = () => {
  bare ||= gl.createVertexArray();
  gl.bindVertexArray(bare);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}; // one triangle over everything
export const BEHIND =
  'out vec2 vU; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vU = p; gl_Position = vec4(p * 2. - 1., 1., 1.); }';
export const WHOLE =
  'out vec2 vU; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vU = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }';
const filter = (min, mag, wrap) => {
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
};
// a picture to draw on, smoothed at the edges (4 samples) when asked, with smaller copies of itself
export class Target {
  constructor({ ms = 0, mip = false, depth = false } = {}) {
    Object.assign(this, { ms, mip, depth, w: 0, h: 0 });
  }
  size(w, h) {
    w = Math.max(2, Math.round(w));
    h = Math.max(2, Math.round(h));
    if (w === this.w && h === this.h) return this;
    this.free();
    this.w = w;
    this.h = h;
    this.t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.t);
    const lv = this.mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1;
    gl.texStorage2D(gl.TEXTURE_2D, lv, gl.RGBA8, w, h);
    filter(this.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE);
    if (this.mip && aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    this.f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.t, 0);
    const n = Math.min(this.ms, gl.getParameter(gl.MAX_SAMPLES));
    this.fb = this.f;
    if (n) {
      this.fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
      this.rc = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, this.rc);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.rc);
    }
    if (this.depth) {
      this.rd = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, this.rd);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rd);
    }
    return this;
  }
  begin(r = 0, g = 0, b = 0, a = 0) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
    gl.viewport(0, 0, this.w, this.h);
    gl.clearColor(r, g, b, a);
    gl.clear(gl.COLOR_BUFFER_BIT | (this.depth ? gl.DEPTH_BUFFER_BIT : 0));
    return this;
  }
  end() {
    if (this.fb !== this.f) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.fb);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.f);
      gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    }
    if (this.mip) {
      gl.bindTexture(gl.TEXTURE_2D, this.t);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    return this;
  }
  free() {
    for (const [k, f] of [
      ['t', 'deleteTexture'],
      ['f', 'deleteFramebuffer'],
      ['rc', 'deleteRenderbuffer'],
      ['rd', 'deleteRenderbuffer'],
    ])
      if (this[k]) gl[f](this[k]);
    if (this.fb && this.fb !== this.f) gl.deleteFramebuffer(this.fb);
    this.t = this.f = this.fb = this.rc = this.rd = null;
    this.w = this.h = 0;
  }
}
export function picture(
  src,
  { w, h, one = false, half = false, wrap = 'CLAMP_TO_EDGE', mip = true, old = null } = {},
) {
  // a canvas, or a list of numbers
  const t = old || gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  if (half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, src);
  else {
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, one ? gl.R8 : gl.RGBA8, one ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  }
  if (mip && !half) {
    gl.generateMipmap(gl.TEXTURE_2D);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  }
  filter(mip && !half ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR, gl.LINEAR, gl[wrap]);
  return t;
}

export const raw = (d, w, h) => {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
  gl.generateMipmap(gl.TEXTURE_2D);
  filter(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE);
  return t;
};

// matrices, column by column
export const M4 = {
  one: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
  mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++)
        o[c * 4 + r] =
          a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  },
  move: (x, y, z = 0) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]),
  size: (x, y = x, z = x) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]),
  rx(a) {
    const c = Math.cos(a),
      s = Math.sin(a);
    return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
  },
  ry(a) {
    const c = Math.cos(a),
      s = Math.sin(a);
    return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
  },
  rz(a) {
    const c = Math.cos(a),
      s = Math.sin(a);
    return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  },
  all: (...m) => m.reduce((a, b) => M4.mul(a, b)),
  at: (m, x, y, z = 0) => [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
    m[3] * x + m[7] * y + m[11] * z + m[15],
  ],
};
// one picture for the whole page, opened before anything else is made
open(document.querySelector('.world'));
