/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small WebGL2 bench: programs, sheets to draw on, and a picture with up to four samples a pixel.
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
  soft = false,
  samples = 4;
export function open(canvas) {
  gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'high-performance',
  });
  if (!gl) throw new Error('no WebGL2');
  if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('no float pictures');
  gl.getExtension('OES_texture_float_linear');
  const card = gl.getExtension('WEBGL_debug_renderer_info');
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '',
  );
  samples = Math.min(
    4,
    Math.max(0, ...gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)),
  );
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  return gl;
}
const HEAD =
    '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D;\n',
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
    ['aA', 'aB', 'aC'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    waiting.push(this);
  }
  get done() {
    const x = gl.getExtension('KHR_parallel_shader_compile');
    return !!this.u || !x || gl.getProgramParameter(this.p, x.COMPLETION_STATUS_KHR);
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
    for (const [s] of this.s) {
      gl.detachShader(p, s);
      gl.deleteShader(s);
    }
    this.s = null;
    this.u = {};
    let unit = 0;
    gl.useProgram(p);
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
      const a = gl.getActiveUniform(p, i),
        name = a.name.replace('[0]', ''),
        l = gl.getUniformLocation(p, a.name);
      if (a.type === gl.SAMPLER_2D || a.type === gl.SAMPLER_3D) {
        gl.uniform1i(l, unit);
        this.u[name] = { l, unit: unit++, kind: a.type === gl.SAMPLER_3D ? gl.TEXTURE_3D : gl.TEXTURE_2D };
      } else this.u[name] = { l, set: SET[a.type] };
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
          gl.bindTexture(u.kind, o[k].t || o[k]);
        }
      }
    return this;
  }
}
const SET = {
  5126: (l, v) => (v.length ? gl.uniform1fv(l, v) : gl.uniform1f(l, v)),
  35664: (l, v) => gl.uniform2fv(l, v),
  35665: (l, v) => gl.uniform3fv(l, v),
  35666: (l, v) => gl.uniform4fv(l, v),
  5124: (l, v) => gl.uniform1i(l, v),
  35676: (l, v) => gl.uniformMatrix4fv(l, false, v),
  35675: (l, v) => gl.uniformMatrix3fv(l, false, v),
};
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
export const nothing = () => {
    bare ||= gl.createVertexArray();
    gl.bindVertexArray(bare);
  },
  cover = () => {
    nothing();
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }; // one triangle over everything
export const WHOLE =
  'out vec2 vU; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vU = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }';

// At high resolution the stroke coverage in the ray marcher handles edges;
// four extra copies of the colour and depth buffers cost 48 bytes per pixel.
const ANTIALIAS = 1.4e6;
export class Sheet {
  // a picture to draw on. deep: with depth. many: render separately, handed over with `settle`
  constructor(o = {}) {
    this.o = o;
    this.w = this.h = 0;
  }
  size(w, h) {
    w = Math.max(2, Math.round(w));
    h = Math.max(2, Math.round(h));
    if (w === this.w && h === this.h) return this;
    this.free();
    this.w = w;
    this.h = h;
    const { deep, many, mip } = this.o,
      F = gl.FRAMEBUFFER,
      R = gl.RENDERBUFFER;
    const tex = (inside, filter, levels = 1) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texStorage2D(gl.TEXTURE_2D, levels, inside, w, h);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    this.t = tex(gl.RGBA16F, gl.LINEAR, mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1);
    this.f = gl.createFramebuffer();
    gl.bindFramebuffer(F, this.f);
    gl.framebufferTexture2D(F, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.t, 0);
    if (deep) {
      this.d = tex(gl.DEPTH_COMPONENT24, gl.NEAREST);
      gl.framebufferTexture2D(F, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.d, 0);
    }
    if (many) {
      // Glass needs the last resolved image while drawing the next one,
      // even on a device with no multisampling.
      this.aa = !soft && w * h <= ANTIALIAS && samples > 1 ? samples : 0;
      this.m = gl.createFramebuffer();
      gl.bindFramebuffer(F, this.m);
      this.r = [
        [gl.RGBA16F, gl.COLOR_ATTACHMENT0],
        [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT],
      ].map(([k, at]) => {
        const r = gl.createRenderbuffer();
        gl.bindRenderbuffer(R, r);
        if (this.aa) gl.renderbufferStorageMultisample(R, this.aa, k, w, h);
        else gl.renderbufferStorage(R, k, w, h);
        gl.framebufferRenderbuffer(F, at, R, r);
        return r;
      });
    }
    return this;
  }
  on() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.m || this.f);
    gl.viewport(0, 0, this.w, this.h);
    return this;
  }
  settle() {
    if (this.m) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.m);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.f);
      gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      if (this.d)
        gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    }
    if (this.o.mip) {
      gl.bindTexture(gl.TEXTURE_2D, this.t);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    return this;
  }
  free() {
    if (!this.w) return;
    gl.deleteTexture(this.t);
    if (this.d) gl.deleteTexture(this.d);
    gl.deleteFramebuffer(this.f);
    if (this.m) {
      gl.deleteFramebuffer(this.m);
      this.r.forEach((r) => gl.deleteRenderbuffer(r));
    }
    this.r = this.d = this.m = null;
    this.w = this.h = 0;
  }
}
export class Crowd {
  // many small things, one row of numbers each
  constructor(rows) {
    this.n = rows.length / 12;
    this.v = gl.createVertexArray();
    gl.bindVertexArray(this.v);
    this.b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rows), gl.STATIC_DRAW);
    for (let i = 0; i < 3; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
  }
  draw() {
    gl.bindVertexArray(this.v);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n);
  }
  free() {
    gl.deleteBuffer(this.b);
    gl.deleteVertexArray(this.v);
  }
}
export function grain() {
  // smooth noise, four of them, in a cube that repeats
  const n = 32,
    r = rng(77),
    a = new Uint8Array(n * n * n * 4);
  for (let i = 0; i < a.length; i++) a[i] = r() * 256;
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_3D, t);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, n, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, a);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.REPEAT],
    [gl.TEXTURE_WRAP_T, gl.REPEAT],
    [gl.TEXTURE_WRAP_R, gl.REPEAT],
  ])
    gl.texParameteri(gl.TEXTURE_3D, k, v);
  return t;
}
// 4 by 4 numbers, column by column
export const mul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
  return o;
};
export const lens = (fov, asp, near, far, ox = 0, oy = 0) => {
  const f = 1 / Math.tan(fov / 2);
  return new Float32Array([
    f / asp,
    0,
    0,
    0,
    0,
    f,
    0,
    0,
    ox,
    oy,
    (far + near) / (near - far),
    -1,
    0,
    0,
    (2 * far * near) / (near - far),
    0,
  ]);
};
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit = (a) => {
    const l = Math.hypot(...a) || 1;
    return a.map((v) => v / l);
  },
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const look = (e, at, roll = 0) => {
  const z = unit(sub(e, at)),
    x0 = unit(cross([Math.sin(roll), Math.cos(roll), 0], z)),
    y = cross(z, x0);
  return new Float32Array([
    x0[0],
    y[0],
    z[0],
    0,
    x0[1],
    y[1],
    z[1],
    0,
    x0[2],
    y[2],
    z[2],
    0,
    -dot(x0, e),
    -dot(y, e),
    -dot(z, e),
    1,
  ]);
};
export const vec = { sub, cross, unit, dot };
// where a thing is and how it is turned (quaternion), and the way back
export const place = (p, q = [0, 0, 0, 1]) => {
  const [x, y, z, w] = q,
    m = [
      1 - 2 * (y * y + z * z),
      2 * (x * y + z * w),
      2 * (x * z - y * w),
      0,
      2 * (x * y - z * w),
      1 - 2 * (x * x + z * z),
      2 * (y * z + x * w),
      0,
      2 * (x * z + y * w),
      2 * (y * z - x * w),
      1 - 2 * (x * x + y * y),
      0,
      ...p,
      1,
    ];
  return new Float32Array(m);
};
export const back = (m) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 4 + r] = m[r * 4 + c];
  for (let r = 0; r < 3; r++) o[12 + r] = -(m[r * 4] * m[12] + m[r * 4 + 1] * m[13] + m[r * 4 + 2] * m[14]);
  o[15] = 1;
  return o;
};
export const spin = (axis, a) => {
    const [x, y, z] = unit(axis),
      s = Math.sin(a / 2);
    return [x * s, y * s, z * s, Math.cos(a / 2)];
  },
  both = (a, b) => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
