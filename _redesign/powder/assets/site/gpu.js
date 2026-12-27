/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small helper for the graphics card: programs, textures, and a triangle that covers everything.
import { prepared } from './linking.js';
import { rng, clamp } from './kit/shape.js';

const WHOLE = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;

export class Gpu {
  #programs = {};
  constructor(canvas, keep) {
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: keep,
    });
    if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')))
      throw new Error('This browser cannot run the grains.');
    gl.getExtension('OES_texture_float_linear');
    gl.bindVertexArray(gl.createVertexArray());
    gl.disable(gl.DITHER);
    this.gl = gl;
    this.longest = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  }
  /* ---- programs ---- */
  add(name, fragment, vertex = WHOLE) {
    const { gl } = this;
    const p = gl.createProgram();
    p.parts = [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ].map(([type, text]) => {
      const part = gl.createShader(type);
      gl.shaderSource(part, text);
      gl.compileShader(part);
      gl.attachShader(p, part);
      return part;
    });
    gl.linkProgram(p);
    this.#programs[name] = p;
  }
  /* the driver builds them in the background; the words are already on the page */
  async ready() {
    const { gl } = this;
    const all = Object.entries(this.#programs);
    await prepared(
      gl,
      all.map(([, p]) => p),
    );
    for (const [name, p] of all) {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw new Error(
          `${name} ${p.parts.map((s) => gl.getShaderInfoLog(s)).join(' ')} ${gl.getProgramInfoLog(p)}`,
        );
      for (const shader of p.parts) {
        gl.detachShader(p, shader);
        gl.deleteShader(shader);
      }
      delete p.parts;
      p.at = {};
      p.unit = {};
      let units = 0;
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const u = gl.getActiveUniform(p, i);
        const key = u.name.replace('[0]', '');
        p.at[key] = { where: gl.getUniformLocation(p, u.name), type: u.type };
        if (u.type === gl.SAMPLER_2D || u.type === gl.UNSIGNED_INT_SAMPLER_2D) p.unit[key] = units++;
      }
    }
  }
  /* use a program: where it draws to (null is the screen), and its settings by name */
  use(name, into, set) {
    const { gl } = this;
    this.now = this.#programs[name];
    gl.useProgram(this.now);
    if (into !== undefined) this.into(into);
    if (set) this.set(set);
  }
  into(target, w = target?.w, h = target?.h) {
    const { gl } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.viewport(0, 0, w ?? gl.canvas.width, h ?? gl.canvas.height);
  }
  set(values) {
    const { gl, now } = this;
    for (const [key, v] of Object.entries(values)) {
      const u = now.at[key];
      if (!u) continue;
      if (key in now.unit) {
        gl.activeTexture(gl.TEXTURE0 + now.unit[key]);
        gl.bindTexture(gl.TEXTURE_2D, v);
        gl.uniform1i(u.where, now.unit[key]);
      } else if (u.type === gl.FLOAT) v.length ? gl.uniform1fv(u.where, v) : gl.uniform1f(u.where, v);
      else if (u.type === gl.INT) gl.uniform1i(u.where, v);
      else if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.where, v);
      else if (u.type === gl.FLOAT_VEC3) gl.uniform3fv(u.where, v);
      else if (u.type === gl.FLOAT_VEC4) gl.uniform4fv(u.where, v);
      else if (u.type === gl.INT_VEC2) gl.uniform2iv(u.where, v);
      else if (u.type === gl.INT_VEC4) gl.uniform4iv(u.where, v);
    }
  }
  fill() {
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 3);
  }
  /* ---- textures ---- */
  texture(w, h, format, { levels = 1, smooth = true, round = false } = {}) {
    const { gl } = this;
    const t = gl.createTexture();
    const set = (key, v) => gl.texParameteri(gl.TEXTURE_2D, gl[key], v);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, levels, format, w, h);
    set('TEXTURE_MIN_FILTER', levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : smooth ? gl.LINEAR : gl.NEAREST);
    set('TEXTURE_MAG_FILTER', smooth ? gl.LINEAR : gl.NEAREST);
    set('TEXTURE_WRAP_S', round ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    set('TEXTURE_WRAP_T', round ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    return Object.assign(t, { w, h });
  }
  target(...textures) {
    const { gl } = this;
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    const slots = textures.map((t, i) => {
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0);
      return gl.COLOR_ATTACHMENT0 + i;
    });
    gl.drawBuffers(slots);
    return Object.assign(f, { w: textures[0].w, h: textures[0].h, t: textures });
  }
  /* whole numbers, four to a cell: the grains themselves */
  cells(w, h, data) {
    const t = this.texture(w, h, this.gl.RGBA8UI, { smooth: false });
    if (data) this.write(t, 0, 0, w, h, data);
    return t;
  }
  write(t, x, y, w, h, data) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, w, h, gl.RGBA_INTEGER, gl.UNSIGNED_BYTE, data);
  }
  blend(t) {
    this.gl.bindTexture(this.gl.TEXTURE_2D, t);
    this.gl.generateMipmap(this.gl.TEXTURE_2D);
  }
  kill(...targets) {
    for (const f of targets) {
      if (!f) continue;
      for (const t of f.t) this.gl.deleteTexture(t);
      this.gl.deleteFramebuffer(f);
    }
  }
}

/* a tile of soft noise that can be repeated without a seam, four different ones in its four channels */
export function noiseTile(gpu, n = 256) {
  const { gl } = gpu;
  const d = new Uint8Array(n * n * 4);
  const ease = (t) => t * t * (3 - 2 * t);
  for (let c = 0; c < 4; c++) {
    const R = rng(c + 5);
    const f = new Float32Array(n * n);
    let much = 0.5;
    for (const m of [16, 32, 64, 128]) {
      const v = Float32Array.from({ length: m * m }, R);
      const get = (p, q) => v[(p % m) + (q % m) * m];
      const s = n / m;
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const i = (x / s) | 0;
          const j = (y / s) | 0;
          const u = ease(x / s - i);
          const w = ease(y / s - j);
          const above = get(i, j) * (1 - u) + get(i + 1, j) * u;
          const below = get(i, j + 1) * (1 - u) + get(i + 1, j + 1) * u;
          f[x + y * n] += much * (above * (1 - w) + below * w);
        }
      much *= 0.5;
    }
    for (let i = 0; i < f.length; i++) d[i * 4 + c] = clamp((f[i] - 0.47) * 1.7 + 0.5) * 255;
  }
  const t = gpu.texture(n, n, gl.RGBA8, { levels: 9, round: true });
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, n, n, gl.RGBA, gl.UNSIGNED_BYTE, d);
  gpu.blend(t);
  return t;
}
