/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small WebGL2 bench: programs, sheets to paint on, and lists of dabs. Row 0 of every sheet is its top.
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
    depth: false,
    powerPreference: 'high-performance',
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
const HEAD = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D;\n',
  waiting = [];
export class Program {
  constructor(vs, fs) {
    const p = (this.p = gl.createProgram());
    this.s = [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ].map(([type, src]) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, HEAD + src);
      gl.compileShader(s);
      gl.attachShader(p, s);
      return [s, src];
    });
    ['aA', 'aB', 'aC', 'aD'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    waiting.push(this);
  }
  // nothing is asked of the driver until it has had time to build this, so the page never waits
  ready() {
    const p = this.p;
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
      for (const [s, src] of this.s)
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          const e = gl.getShaderInfoLog(s),
            n = +(/0:(\d+)/.exec(e)?.[1] || 0);
          throw new Error(
            'GL_ shader: ' +
              e +
              '\n' +
              ('\n\n' + src)
                .split('\n')
                .slice(Math.max(0, n - 2), n + 1)
                .join('\n'),
          );
        }
      throw new Error('GL_ link: ' + gl.getProgramInfoLog(p));
    }
    for (const [shader] of this.s) {
      gl.detachShader(p, shader);
      gl.deleteShader(shader);
    }
    this.s = null;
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
  }
  use(...lists) {
    if (!this.u) this.ready();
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
export async function compiled(frame, list = waiting) {
  const x = gl.getExtension('KHR_parallel_shader_compile');
  for (const p of list) {
    if (p.u) continue;
    while (x && !gl.getProgramParameter(p.p, x.COMPLETION_STATUS_KHR)) await frame();
    p.ready();
    if (!x) await frame();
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
const filter = (min, mag, wrap) => {
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
};

// one or more pictures of the same size, painted in one go
const KIND = {
  col: () => [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE],
  four: () => [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT],
  one: () => [gl.R16F, gl.RED, gl.HALF_FLOAT],
  deep: () => [gl.R32F, gl.RED, gl.FLOAT],
};
export class Sheet {
  constructor(...kinds) {
    this.mip = kinds[0] === 'mip';
    this.kinds = this.mip ? kinds.slice(1) : kinds;
    this.w = this.h = 0;
  }
  size(w, h) {
    w = Math.max(2, Math.round(w));
    h = Math.max(2, Math.round(h));
    if (w === this.w && h === this.h) return this;
    this.free();
    this.w = w;
    this.h = h;
    this.f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.f);
    this.t = this.kinds.map((k, i) => {
      const t = gl.createTexture(),
        [a] = KIND[k]();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texStorage2D(gl.TEXTURE_2D, this.mip ? 1 + Math.floor(Math.log2(Math.max(w, h))) : 1, a, w, h);
      const fine = k === 'deep' ? gl.NEAREST : gl.LINEAR;
      filter(this.mip ? gl.LINEAR_MIPMAP_LINEAR : fine, fine, this.wrap || gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0);
      return t;
    });
    gl.drawBuffers(this.t.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw new Error('no fine sheets');
    return this;
  }
  begin(...clear) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.f);
    gl.viewport(0, 0, this.w, this.h);
    clear.forEach((c, i) => gl.clearBufferfv(gl.COLOR, i, c));
    return this;
  }
  mips(i = 0) {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.t[i]);
    gl.generateMipmap(gl.TEXTURE_2D);
    return this;
  }
  free() {
    if (!this.f) return;
    this.t.forEach((t) => gl.deleteTexture(t));
    gl.deleteFramebuffer(this.f);
    this.f = this.t = null;
    this.w = this.h = 0;
  }
}
export function picture(src, { mip = true, wrap = 'CLAMP_TO_EDGE', flat = false } = {}) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !flat);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  if (mip) gl.generateMipmap(gl.TEXTURE_2D);
  filter(mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR, gl.LINEAR, gl[wrap]);
  return t;
}
// a list of dabs, twelve numbers each (aA, aB, aC), drawn as one square per dab
export class Dabs {
  constructor() {
    this.vao = gl.createVertexArray();
    this.b = gl.createBuffer();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.b);
    for (let i = 0; i < 3; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
  }
  draw(list) {
    if (!list.length) return;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.DYNAMIC_DRAW);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, list.length / 12);
  }
}
let strip;
export const square = () => {
  strip ||= gl.createVertexArray();
  gl.bindVertexArray(strip);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}; // one loose square
