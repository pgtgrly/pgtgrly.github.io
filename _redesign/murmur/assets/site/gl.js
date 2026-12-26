/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The little WebGL that the marsh and the flock share: programs that compile side by side, and textures.
const compile = (gl, [vertex, fragment]) => {
  const p = gl.createProgram();
  p.parts = [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ].map(([type, text]) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, `#version 300 es\nprecision highp float;precision highp int;\n${text}`);
    gl.compileShader(s);
    gl.attachShader(p, s);
    return s;
  });
  gl.linkProgram(p);
  return p;
};

// { name: [vertex, fragment] } in, { name: program } out, each with the places of its uniforms in `at`
export async function programs(gl, sources) {
  const all = Object.fromEntries(Object.entries(sources).map(([name, pair]) => [name, compile(gl, pair)]));
  const side = gl.getExtension('KHR_parallel_shader_compile');
  const busy = () => Object.values(all).some((p) => !gl.getProgramParameter(p, side.COMPLETION_STATUS_KHR));
  while (side && busy()) await new Promise((done) => setTimeout(done, 20));
  for (const [name, p] of Object.entries(all)) {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw new Error(
        `${name}: ${p.parts.map((s) => gl.getShaderInfoLog(s)).join(' ')} ${gl.getProgramInfoLog(p)}`,
      );
    p.at = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const uniform = gl.getActiveUniform(p, i).name.replace('[0]', '');
      p.at[uniform] = gl.getUniformLocation(p, uniform);
    }
  }
  return all;
}

export const texture = (gl, { repeat = false } = {}) => {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  return t;
};

// a canvas into a texture, its colours already multiplied by how solid they are
export const load = (gl, t, canvas) => {
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
};

export const bind = (gl, where, t, unit) => {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.uniform1i(where, unit);
};
