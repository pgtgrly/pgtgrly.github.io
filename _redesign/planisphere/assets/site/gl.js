/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The graphics card, with the few helpers every part of the picture uses. Nothing here works before open() has been called.
import { prepared } from './linking.js';
export let gl = null;
export let quad = null; // one triangle over the whole picture

export function open(canvas, keep, spare) {
  gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    powerPreference: spare ? 'low-power' : 'high-performance',
    preserveDrawingBuffer: keep,
  });
  if (!gl) throw 'no 3D here';
  quad = vao([[0, buf(new Float32Array([-1, -1, 3, -1, -1, 3])), 2, 2, 0]]);
}
// is it only a program pretending to be a graphics card?
export const slow = () => {
  const card = gl.getExtension('WEBGL_debug_renderer_info');
  return /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
};
const compile = (t, s) => {
    const x = gl.createShader(t);
    gl.shaderSource(x, s);
    gl.compileShader(x);
    return x;
  },
  made = [];
// a program out of its two texts. It is only looked at in finish(), when all of them are under way
export const make = (v, f, names) => {
  const p = gl.createProgram(),
    a = compile(gl.VERTEX_SHADER, v),
    b = compile(gl.FRAGMENT_SHADER, f);
  gl.attachShader(p, a);
  gl.attachShader(p, b);
  names.forEach((n, i) => gl.bindAttribLocation(p, i, n));
  gl.linkProgram(p);
  const o = { p, a, b, u: null };
  made.push(o);
  return o;
};
const look = (o) => {
  if (!gl.getProgramParameter(o.p, gl.LINK_STATUS))
    throw gl.getShaderInfoLog(o.a) || gl.getShaderInfoLog(o.b) || gl.getProgramInfoLog(o.p);
  // Once linked, the program keeps its own compiled instructions.
  for (const k of ['a', 'b']) {
    gl.detachShader(o.p, o[k]);
    gl.deleteShader(o[k]);
    o[k] = null;
  }
  o.u = {};
  for (let i = 0; i < gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS); i++) {
    const { name, type } = gl.getActiveUniform(o.p, i),
      l = gl.getUniformLocation(o.p, name);
    o.u[name.replace('[0]', '')] = [l, type];
  }
};
export const finish = async () => {
  const batch = made.splice(0);
  await prepared(
    gl,
    batch.map((o) => o.p),
  );
  batch.forEach(look);
};
// start a program and hand it its numbers, by name
export const use = (o, vals) => {
  gl.useProgram(o.p);
  for (const k in vals) {
    const e = o.u[k];
    if (!e) continue;
    const v = vals[k];
    switch (e[1]) {
      case gl.FLOAT:
        v.length ? gl.uniform1fv(e[0], v) : gl.uniform1f(e[0], v);
        break;
      case gl.FLOAT_VEC2:
        gl.uniform2fv(e[0], v);
        break;
      case gl.FLOAT_VEC3:
        gl.uniform3fv(e[0], v);
        break;
      case gl.FLOAT_VEC4:
        gl.uniform4fv(e[0], v);
        break;
      case gl.FLOAT_MAT3:
        gl.uniformMatrix3fv(e[0], true, v);
        break;
      case gl.FLOAT_MAT4:
        gl.uniformMatrix4fv(e[0], false, v);
        break;
      default:
        gl.uniform1i(e[0], v);
    }
  }
};
export const buf = (data, how = gl.STATIC_DRAW) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, how);
    return b;
  },
  vao = (list) => {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    for (const [i, b, n, stride, off, each] of list) {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, off * 4);
      if (each) gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
    return v;
  };
export const tex = (unit, W, H, inner, fmt, type, data, near) => {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  data instanceof HTMLCanvasElement
    ? gl.texImage2D(gl.TEXTURE_2D, 0, inner, fmt, type, data)
    : gl.texImage2D(gl.TEXTURE_2D, 0, inner, W, H, 0, fmt, type, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, near ? gl.CLAMP_TO_EDGE : gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, near ? gl.NEAREST : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR);
  return t;
};

// a picture that may be shown much smaller than it is: with its smaller copies
export const smoothTex = (unit, old, send, edge = gl.CLAMP_TO_EDGE) => {
  const t = old || gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  send();
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, edge);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, edge);
  return t;
};
export const show = (unit, t) => {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
};
