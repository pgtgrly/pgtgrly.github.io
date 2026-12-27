/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The little that is needed to talk to the graphics card: programs, meshes, and somewhere to draw.
import { linked } from '../linking.js';
import { FLOATS } from './form.js';

export function open(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  return gl;
}
export function program(gl, vertex, fragment) {
  const p = gl.createProgram();
  const made = [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ].map(([type, text]) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, `#version 300 es\nprecision highp float;\nprecision highp int;\n${text}`);
    gl.compileShader(s);
    gl.attachShader(p, s);
    return s;
  });
  gl.linkProgram(p);
  const at = {};
  linked(gl, p, () => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw new Error(made.map((s) => gl.getShaderInfoLog(s)).join('\n') || gl.getProgramInfoLog(p));
    for (const shader of made) {
      gl.detachShader(p, shader);
      gl.deleteShader(shader);
    }
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) {
      const { name } = gl.getActiveUniform(p, i);
      at[name.replace('[0]', '')] = gl.getUniformLocation(p, name);
    }
  });
  return { p, at };
}

// a body on the card
export function mesh(gl, form) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(form.spots), gl.STATIC_DRAW);
  let off = 0;
  [3, 3, 1, 2, 4, 2].forEach((n, k) => {
    gl.enableVertexAttribArray(k);
    gl.vertexAttribPointer(k, n, gl.FLOAT, false, FLOATS * 4, off * 4);
    off += n;
  });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(form.dyes), gl.STATIC_DRAW);
  for (const k of [0, 1]) {
    gl.enableVertexAttribArray(6 + k);
    gl.vertexAttribPointer(6 + k, 4, gl.UNSIGNED_BYTE, true, 8, k * 4);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  // WebGL reserves the highest index for primitive restart. The smaller
  // figures fit the rest of the range, with no reduction in detail.
  const small = form.count <= 65535,
    Index = small ? Uint16Array : Uint32Array;
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Index(form.corners), gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, many: form.corners.length, type: small ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT };
}

// The bench: one big place to draw with smooth edges, shared by every plate, because it is needed for a moment only
export class Bench {
  constructor(gl, many = 4) {
    Object.assign(this, {
      gl,
      many: Math.min(many, gl.getParameter(gl.MAX_SAMPLES)),
      w: 0,
      h: 0,
      stores: {},
    });
    this.into = gl.createFramebuffer();
  }
  // always a little bigger than the print: some cards lose a picture that is taken off the whole bench at once
  fit(w, h) {
    if (w < this.w && h < this.h) return;
    const { gl } = this;
    [this.w, this.h] = [Math.max(w + 4, this.w), Math.max(h + 4, this.h)];
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.into);
    for (const [kind, point] of [
      [gl.RGBA8, gl.COLOR_ATTACHMENT0],
      [gl.RGBA8, gl.COLOR_ATTACHMENT1],
      [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT],
    ]) {
      const r = (this.stores[point] ??= gl.createRenderbuffer());
      gl.bindRenderbuffer(gl.RENDERBUFFER, r);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, this.many, kind, this.w, this.h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, point, gl.RENDERBUFFER, r);
    }
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  }
}
// What comes off it: two pictures of the same place, one with the ink and one with the colours
export class Print {
  constructor(gl) {
    Object.assign(this, { gl, w: 0, h: 0, pictures: null });
  }
  fit(w, h) {
    if (this.pictures && w === this.w && h === this.h) return false;
    const { gl } = this;
    [this.w, this.h] = [w, h];
    this.pictures ??= [0, 1].map(() => gl.createTexture());
    this.outs ??= this.pictures.map(() => gl.createFramebuffer());
    this.pictures.forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const k of [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_MIN_FILTER])
        gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.outs[i]);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    });
    return true;
  }
  // from the bench to here, only the part that was cut again
  take(bench, [x, y, w, h]) {
    const { gl } = this;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, bench.into);
    this.outs.forEach((f, i) => {
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, f);
      gl.readBuffer(gl.COLOR_ATTACHMENT0 + i);
      gl.blitFramebuffer(x, y, x + w, y + h, x, y, x + w, y + h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    });
  }
  free() {
    const { gl } = this;
    this.pictures?.forEach((t) => gl.deleteTexture(t));
    this.outs?.forEach((f) => gl.deleteFramebuffer(f));
    this.pictures = this.outs = null;
  }
}
// numbers as a picture
export function numbers(gl, unit, { data, wide, tall, round = true, soft = true }) {
  const t = gl.createTexture();
  const bytes = data instanceof Uint8Array;
  const per = data.length / wide / tall;
  const fill = (from) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (bytes)
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        per === 4 ? gl.RGBA8 : gl.R8,
        wide,
        tall,
        0,
        per === 4 ? gl.RGBA : gl.RED,
        gl.UNSIGNED_BYTE,
        from,
      );
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, wide, tall, 0, gl.RGBA, gl.FLOAT, from);
  };
  fill(data);
  const how = bytes && soft;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, how ? gl.LINEAR : gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, how ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, k, round ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  if (how) gl.generateMipmap(gl.TEXTURE_2D);
  return { t, fill };
}
