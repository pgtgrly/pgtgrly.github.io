/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The little that is needed to talk to the graphics card: a program, pictures made of numbers, and noise that repeats.
import { prepared } from './linking.js';
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const VERTEX = `#version 300 es
in vec2 at; void main() { gl_Position = vec4(at, 0., 1.); }`;

export function open(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return gl;
}
export async function program(gl, fragment) {
  const p = gl.createProgram();
  for (const [type, text] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, text);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, 'at');
  gl.linkProgram(p);
  await prepared(gl, [p]);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw new Error(gl.getShaderInfoLog(gl.getAttachedShaders(p)[1]) || gl.getProgramInfoLog(p));
  const at = {};
  for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) {
    const { name } = gl.getActiveUniform(p, i);
    at[name.replace('[0]', '')] = gl.getUniformLocation(p, name);
  }
  return { p, at };
}
// a picture on texture unit `unit`. data: numbers, `per` of them to a texel
export function picture(
  gl,
  unit,
  { data, wide, tall, per = 1, soft = true, round = false, deep = false },
  previous,
) {
  const bytes = data instanceof Uint8Array;
  const [inner, outer] = {
    1: [bytes ? gl.R8 : deep ? gl.R32F : gl.R16F, gl.RED],
    2: [gl.RG16F, gl.RG],
    4: [bytes ? gl.RGBA8 : deep ? gl.RGBA32F : gl.RGBA16F, gl.RGBA],
  }[per];
  const texture = previous?.texture ?? gl.createTexture();
  const type = bytes ? gl.UNSIGNED_BYTE : gl.FLOAT;
  const bind = () => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  };
  // The per-frame table changes its entries, not the shape of the loom.
  const fill = (from) => {
    bind();
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, wide, tall, outer, type, from);
  };
  bind();
  gl.texImage2D(gl.TEXTURE_2D, 0, inner, wide, tall, 0, outer, type, data);
  const set = (k, v) => gl.texParameteri(gl.TEXTURE_2D, k, v);
  set(gl.TEXTURE_MAG_FILTER, soft ? gl.LINEAR : gl.NEAREST);
  set(gl.TEXTURE_MIN_FILTER, bytes ? gl.LINEAR_MIPMAP_LINEAR : soft ? gl.LINEAR : gl.NEAREST);
  set(gl.TEXTURE_WRAP_S, round ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  set(gl.TEXTURE_WRAP_T, round ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  if (bytes) gl.generateMipmap(gl.TEXTURE_2D);
  return { fill, texture };
}

// a picture that is drawn on a canvas and may change from one frame to the next
export function painting(gl, unit, canvas) {
  const t = gl.createTexture();
  let size = '';
  const fill = () => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const now = `${canvas.width}x${canvas.height}`;
    if (now === size) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    size = now;
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return { fill };
}

/* ---- noise ---- */
export const dice = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// one square of soft noise, `cells` lumps across, whose edges meet
function lumps(size, cells, r) {
  const g = Float32Array.from({ length: cells * cells }, r);
  const out = new Float32Array(size * size);
  const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  for (let y = 0; y < size; y++) {
    const v = (y / size) * cells;
    const [j, fy] = [Math.floor(v), ease(v % 1)];
    for (let x = 0; x < size; x++) {
      const u = (x / size) * cells;
      const [i, fx] = [Math.floor(u), ease(u % 1)];
      const at = (a, b) => g[((j + b) % cells) * cells + ((i + a) % cells)];
      out[y * size + x] = mix(mix(at(0, 0), at(1, 0), fx), mix(at(0, 1), at(1, 1), fx), fy);
    }
  }
  return out;
}
export function noise(size, cells, seed, layers = 4) {
  const out = new Float32Array(size * size);
  const r = dice(seed);
  let [loud, all] = [1, 0];
  for (let k = 0; k < layers; k++, cells *= 2) {
    const l = lumps(size, Math.min(cells, size / 2), r);
    for (let i = 0; i < out.length; i++) out[i] += l[i] * loud;
    all += loud;
    loud *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= all;
  return out;
}
