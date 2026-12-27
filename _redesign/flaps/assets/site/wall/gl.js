/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small helpers for WebGL: programs that compile side by side, textures, buffers laid out by number.

const compile = (gl, vertex, fragment) => {
  const p = gl.createProgram();
  p.parts = [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ].map(([type, text]) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, '#version 300 es\n' + text);
    gl.compileShader(s);
    gl.attachShader(p, s);
    return s;
  });
  gl.linkProgram(p);
  return p;
};

/* { name: [vertex, fragment] } in, { name: program } out, each with its uniforms' places in `at` */
export async function programs(gl, sources) {
  const all = Object.fromEntries(Object.entries(sources).map(([k, v]) => [k, compile(gl, ...v)]));
  const side = gl.getExtension('KHR_parallel_shader_compile');
  const busy = () => Object.values(all).some((p) => !gl.getProgramParameter(p, side.COMPLETION_STATUS_KHR));
  while (side && busy()) await new Promise((done) => setTimeout(done, 20));
  for (const [name, p] of Object.entries(all)) {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw new Error(
        `${name}: ${p.parts.map((s) => gl.getShaderInfoLog(s)).join(' ')} ${gl.getProgramInfoLog(p)}`,
      );
    for (const part of p.parts) {
      gl.detachShader(p, part);
      gl.deleteShader(part);
    }
    p.parts = null;
    p.at = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const uniform = gl.getActiveUniform(p, i).name.replace('[0]', '');
      p.at[uniform] = gl.getUniformLocation(p, uniform);
    }
  }
  return all;
}

export const texture = (gl, unit, { target = gl.TEXTURE_2D, soft = gl.LINEAR_MIPMAP_LINEAR, edge } = {}) => {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(target, t);
  gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, soft);
  gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, soft === gl.NEAREST ? gl.NEAREST : gl.LINEAR);
  if (edge) {
    gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  return t;
};

/* a canvas's cover, one byte a dot */
export const cover = (canvas) => {
  const { width, height } = canvas;
  const d = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, width, height).data;
  canvas.width = canvas.height = 1;
  const out = new Uint8Array(width * height);
  for (let k = 0; k < out.length; k++) out[k] = d[k * 4 + 3];
  return out;
};

/* numbers of a buffer as the shader's inputs: [place, how many, where it starts]… */
export const inputs = (gl, stride, list, each = 0) => {
  for (const [place, n, from] of list) {
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, n, gl.FLOAT, false, stride * 4, from * 4);
    if (each) gl.vertexAttribDivisor(place, each);
  }
};
