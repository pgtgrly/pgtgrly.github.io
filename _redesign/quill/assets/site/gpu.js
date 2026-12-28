/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The graphics card, with as little in between as possible: programs, targets to draw into, tiles drawn by the thousand, and a camera.
import { linked, prepared } from './linking.js';
export let gl;
export const prepare = () => prepared(gl);
export function open(canvas) {
  gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: false,
    powerPreference: 'high-performance',
  });
  if (!gl) throw new Error('no WebGL 2');
  gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('OES_texture_half_float_linear');
  // everything that is made is written down, so that all of it can be handed back
  for (const kind of [
    'Texture',
    'Buffer',
    'Framebuffer',
    'Renderbuffer',
    'VertexArray',
    'Sampler',
    'Program',
  ]) {
    const create = gl[`create${kind}`].bind(gl);
    gl[`create${kind}`] = () => {
      const o = create();
      if (o) made.set(o, kind);
      return o;
    };
  }
  return gl;
}
const made = new Map();
export function release(resource) {
  const kind = made.get(resource);
  if (!kind) return;
  made.delete(resource);
  gl['delete' + kind](resource);
}

// The card has depth, high-dynamic-range colour and a second image for
// the lens. Limit their combined footprint on large and dense screens.
export const compact = matchMedia('(pointer:coarse)').matches || (navigator.deviceMemory ?? 8) <= 4;
export function resolution(canvas) {
  const pixels = compact ? 1.5e6 : 3e6;
  const { clientWidth: w, clientHeight: h } = canvas;
  return Math.min(devicePixelRatio || 1, 2, Math.sqrt(pixels / Math.max(1, w * h)), 4096 / Math.max(w, h, 1));
}
let empty = null;
export let halls = 0; // how many have been thrown away so far
/* throws away all that one hall was made of, before another one is built */
export function clear() {
  gl.bindVertexArray(null);
  for (const resource of made.keys()) release(resource);
  empty = null;
  halls++;
}

const HEAD = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp samplerCube;
precision highp sampler2DShadow;
`;
const numbered = (code) =>
  code
    .split('\n')
    .map((line, i) => `${i + 1}: ${line}`)
    .join('\n');
function shader(type, code) {
  const s = gl.createShader(type);
  gl.shaderSource(s, HEAD + code);
  gl.compileShader(s);
  return s;
}
/* A program. use({ uNight: 1, uSun: [1, 2, 3], uMap: texture }) sets what it needs by name. */
export class Program {
  constructor(vertex, fragment) {
    this.id = gl.createProgram();
    this.made = [shader(gl.VERTEX_SHADER, vertex), shader(gl.FRAGMENT_SHADER, fragment)];
    for (const s of this.made) gl.attachShader(this.id, s);
    gl.linkProgram(this.id);
    this.places = null;
    linked(gl, this.id, () => this.ready());
  }
  ready() {
    if (this.places) return this;
    if (!gl.getProgramParameter(this.id, gl.LINK_STATUS))
      throw new Error(
        this.made
          .map((s) => gl.getShaderInfoLog(s))
          .concat(gl.getProgramInfoLog(this.id))
          .filter(Boolean)
          .join('\n') + (location.search.includes('loud') ? numbered(gl.getShaderSource(this.made[1])) : ''),
      );
    for (const shader of this.made) {
      gl.detachShader(this.id, shader);
      gl.deleteShader(shader);
    }
    this.places = {};
    let unit = 0;
    for (let i = gl.getProgramParameter(this.id, gl.ACTIVE_UNIFORMS); i--;) {
      const { name, type, size } = gl.getActiveUniform(this.id, i);
      const plain = name.replace('[0]', '');
      const sampler = [gl.SAMPLER_2D, gl.SAMPLER_2D_SHADOW, gl.SAMPLER_CUBE].includes(type);
      this.places[plain] = {
        at: gl.getUniformLocation(this.id, name),
        type,
        size,
        unit: sampler ? unit++ : -1,
      };
    }
    return this;
  }
  use(values) {
    this.ready();
    gl.useProgram(this.id);
    for (const name in values) {
      const u = this.places[name];
      const v = values[name];
      if (!u || v == null) continue;
      if (u.unit >= 0) {
        gl.activeTexture(gl.TEXTURE0 + u.unit);
        gl.bindTexture(u.type === gl.SAMPLER_CUBE ? gl.TEXTURE_CUBE_MAP : gl.TEXTURE_2D, v.texture ?? v);
        gl.bindSampler(u.unit, v.sampler ?? null);
        gl.uniform1i(u.at, u.unit);
      } else if (u.type === gl.FLOAT) u.size > 1 ? gl.uniform1fv(u.at, v) : gl.uniform1f(u.at, v);
      else if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.at, v);
      else if (u.type === gl.FLOAT_VEC3) gl.uniform3fv(u.at, v);
      else if (u.type === gl.FLOAT_VEC4) gl.uniform4fv(u.at, v);
      else if (u.type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(u.at, false, v);
      else if (u.type === gl.INT_VEC2) gl.uniform2iv(u.at, v);
      else gl.uniform1i(u.at, v);
    }
    return this;
  }
}

/* A picture to draw into: { hdr, mips, samples, depth: false | true | 'map' (a shadow map) } */
export class Target {
  constructor(
    w,
    h,
    { hdr = true, mips = false, samples = 0, depth = false, color = true, repeat = false } = {},
  ) {
    Object.assign(this, { w, h, hdr, mips, samples, depth, color });
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    this.frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);
    if (color) {
      this.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      const levels = mips ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1;
      gl.texStorage2D(gl.TEXTURE_2D, levels, hdr ? gl.RGBA16F : gl.RGBA8, w, h);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.texture, 0);
    }
    if (depth === 'map') {
      this.map = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.map);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, w, h);
      for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
        gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
      for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.map, 0);
      if (!color) gl.drawBuffers([gl.NONE]);
    } else if (depth && !samples) {
      this.buffers = [this.#buffer(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT)];
    }
    if (samples) {
      this.many = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.many);
      this.buffers = [this.#buffer(hdr ? gl.RGBA16F : gl.RGBA8, gl.COLOR_ATTACHMENT0)];
      if (depth) this.buffers.push(this.#buffer(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT));
    }
  }
  #buffer(format, slot) {
    const b = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, b);
    const most = gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES)?.[0] ?? 0;
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(this.samples, most), format, this.w, this.h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, slot, gl.RENDERBUFFER, b);
    return b;
  }
  into() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.many ?? this.frame);
    gl.viewport(0, 0, this.w, this.h);
    return this;
  }
  done() {
    if (this.many) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.many);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.frame);
      gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    }
    if (this.mips) {
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    return this;
  }
  free() {
    release(this.texture);
    release(this.map);
    release(this.frame);
    release(this.many);
    for (const buffer of this.buffers ?? []) release(buffer);
  }
}

/* one triangle over the whole picture. `at` runs from -1 to 1 */
export const COVER = `out vec2 at;
void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); at=p; gl_Position=vec4(p,1.,1.); }`;
export function cover() {
  empty ??= gl.createVertexArray();
  gl.bindVertexArray(empty);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

export function buffer(data, kind = gl.ARRAY_BUFFER, use = gl.STATIC_DRAW) {
  const b = gl.createBuffer();
  if (kind === gl.ELEMENT_ARRAY_BUFFER) gl.bindVertexArray(null); // or whatever is bound would take it for its own
  gl.bindBuffer(kind, b);
  gl.bufferData(kind, data, use);
  return b;
}
/* [[place, buffer, size, type, normalised, stride, offset, per-instance]…] to a vertex array */
export function layout(list, index) {
  const v = gl.createVertexArray();
  gl.bindVertexArray(v);
  for (const [place, b, size, type = gl.FLOAT, normal = false, stride = 0, offset = 0, each = 0] of list) {
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, size, type, normal, stride, offset);
    gl.vertexAttribDivisor(place, each);
  }
  if (index) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
  gl.bindVertexArray(null);
  return v;
}

/* numbers a shader can look up: a texture from a typed array, one, two or four to a cell */
export function numbers(data, w, h, { size = 4, smooth = false, half = false } = {}) {
  const t = gl.createTexture();
  const bytes = data instanceof Uint8Array;
  const format = { 1: gl.RED, 2: gl.RG, 4: gl.RGBA }[size];
  const inside = bytes
    ? { 1: gl.R8, 2: gl.RG8, 4: gl.RGBA8 }[size]
    : half
      ? { 1: gl.R16F, 2: gl.RG16F, 4: gl.RGBA16F }[size]
      : { 1: gl.R32F, 2: gl.RG32F, 4: gl.RGBA32F }[size];
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texStorage2D(gl.TEXTURE_2D, 1, inside, w, h);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, format, bytes ? gl.UNSIGNED_BYTE : gl.FLOAT, data);
  const f = smooth ? gl.LINEAR : gl.NEAREST;
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, f);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  return t;
}

/* ---- just enough about directions and matrices ---- */
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const unit = (a) => {
  const l = Math.hypot(...a) || 1;
  return a.map((v) => v / l);
};
export const times = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
};
// turned about x, then y, then z, made `size` times as large, and put at p
export const place = ([x, y, z], [a, b, c] = [0, 0, 0], size = 1) => {
  const [ca, sa, cb, sb, cc, sc] = [a, b, c].flatMap((v) => [Math.cos(v), Math.sin(v)]);
  const [sx, sy, sz] = Array.isArray(size) ? size : [size, size, size];
  return new Float32Array([
    cc * cb * sx,
    sc * cb * sx,
    -sb * sx,
    0,
    (cc * sb * sa - sc * ca) * sy,
    (sc * sb * sa + cc * ca) * sy,
    cb * sa * sy,
    0,
    (cc * sb * ca + sc * sa) * sz,
    (sc * sb * ca - cc * sa) * sz,
    cb * ca * sz,
    0,
    x,
    y,
    z,
    1,
  ]);
};
// a point (w = 1) or a direction (w = 0) through such a matrix
export const carry = (m, p, w = 1) =>
  [0, 1, 2].map((i) => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i] * w);
// from the world to the eye: x to the right, y up, looking along -z
export const seen = (r, u, f, p) =>
  new Float32Array([
    r[0],
    u[0],
    -f[0],
    0,
    r[1],
    u[1],
    -f[1],
    0,
    r[2],
    u[2],
    -f[2],
    0,
    -dot(r, p),
    -dot(u, p),
    dot(f, p),
    1,
  ]);
export const flat = (l, r, b, t, n, f) =>
  new Float32Array([
    2 / (r - l),
    0,
    0,
    0,
    0,
    2 / (t - b),
    0,
    0,
    0,
    0,
    -2 / (f - n),
    0,
    (l + r) / (l - r),
    (b + t) / (b - t),
    (n + f) / (n - f),
    1,
  ]);

/* The camera: where it is, what it looks at, how tall a slice of the world it takes in (in radians), and how far to slide the picture */
export class Camera {
  constructor() {
    this.p = [0, 2, 8];
    this.to = [0, 0, 0];
    this.fov = 0.5;
    this.roll = 0;
    this.shift = [0, 0];
    this.near = 0.02;
    this.far = 60;
  }
  aim(wide) {
    const f = unit(sub(this.to, this.p));
    const r0 = unit(cross(f, [0, 1, 0]));
    const u0 = cross(r0, f);
    const [c, s] = [Math.cos(this.roll), Math.sin(this.roll)];
    const r = r0.map((v, i) => v * c + u0[i] * s);
    const u = u0.map((v, i) => v * c - r0[i] * s);
    const k = Math.tan(this.fov / 2);
    const { near: n, far: z } = this;
    Object.assign(this, { f, r, u, k, wide });
    this.view = seen(r, u, f, this.p);
    this.lens = new Float32Array([
      1 / (k * wide),
      0,
      0,
      0,
      0,
      1 / k,
      0,
      0,
      this.shift[0],
      this.shift[1],
      (z + n) / (n - z),
      -1,
      0,
      0,
      (2 * z * n) / (n - z),
      0,
    ]);
    this.all = times(this.lens, this.view);
    // a pixel's ray: uF + x uR + y uU, for x and y from -1 to 1
    this.uR = r.map((v) => v * k * wide);
    this.uU = u.map((v) => v * k);
    this.uF = f.map((v, i) => v + this.uR[i] * this.shift[0] + this.uU[i] * this.shift[1]);
    return this;
  }
  // where a point of the world is in the picture, from -1 to 1, and how far away
  on(p) {
    const m = this.all;
    const q = [0, 1, 3].map((i) => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]);
    return [q[0] / q[2], q[1] / q[2], q[2]];
  }
  // and back: where the ray through a place in the picture meets the plane y = h
  down(x, y, h = 0) {
    const d = this.uF.map((v, i) => v + x * this.uR[i] + y * this.uU[i]);
    const t = (h - this.p[1]) / d[1];
    return t > 0 ? this.p.map((v, i) => v + d[i] * t) : null;
  }
}
