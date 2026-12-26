/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The graphics card: programs, textures and the pictures drawn into them.
import * as G from './worlds.js';
import { pinned0, canvas } from './zoom.js';

export const gl = canvas.getContext('webgl2', {
  antialias: false,
  alpha: false,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: pinned0 != null,
});
if (!gl || (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')))
  throw 'no 3D here';
gl.getExtension('OES_texture_float_linear');
export const par = gl.getExtension('KHR_parallel_shader_compile'),
  T2 = gl.TEXTURE_2D;
export const make = (f) => {
  const p = gl.createProgram();
  for (const [t, s] of [
    [gl.VERTEX_SHADER, G.VERT],
    [gl.FRAGMENT_SHADER, f],
  ]) {
    const x = gl.createShader(t);
    gl.shaderSource(x, s);
    gl.compileShader(x);
    gl.attachShader(p, x);
    p.s = x;
  }
  gl.bindAttribLocation(p, 0, 'p');
  gl.linkProgram(p);
  return p;
};
export const done = (p) => p.u || !par || gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR);
export const use = (p) => {
  if (!p.u) {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw gl.getShaderInfoLog(p.s) || gl.getProgramInfoLog(p);
    p.u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const a = gl.getActiveUniform(p, i),
        n = a.name.replace('[0]', '');
      p.u[n] = [gl.getUniformLocation(p, n), a.type];
    }
  }
  gl.useProgram(p);
  return p;
};
export const set = (p, o) => {
  for (const k in o) {
    const u = p.u[k],
      v = o[k];
    if (!u) continue;
    const [l, t] = u;
    if (t === gl.FLOAT) gl.uniform1f(l, v);
    else if (t === gl.INT || t === gl.SAMPLER_2D) gl.uniform1i(l, v);
    else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v);
    else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v);
    else gl.uniform4fv(l, v);
  }
};
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
export const tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
export const tex = (w, h, inner, fmt, type, data = null, wrap = gl.CLAMP_TO_EDGE, mip = false) => {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE7);
  gl.bindTexture(T2, t);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(T2, 0, inner, w, h, 0, fmt, type, data);
  gl.texParameteri(T2, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(T2, gl.TEXTURE_WRAP_T, wrap);
  gl.texParameteri(T2, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(T2, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  t.w = w;
  t.h = h;
  return t;
};
export const bind = (unit, t) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(T2, t);
  },
  frame = (...ts) => {
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    ts.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, T2, t, 0));
    gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    return f;
  };
export const bake = (p, w, h, inner, type, wrap, o) => {
  const t = tex(w, h, inner, gl.RGBA, type, null, wrap, true),
    f = frame(t);
  gl.viewport(0, 0, w, h);
  use(p);
  set(p, o);
  gl.disable(gl.BLEND);
  tri();
  bind(7, t);
  gl.generateMipmap(T2);
  gl.deleteFramebuffer(f);
  return t;
};
