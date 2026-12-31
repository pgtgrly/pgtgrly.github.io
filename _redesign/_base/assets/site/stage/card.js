/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The few WebGL2 calls that every part in this folder needs: programs, targets, and one triangle that fills them.
// Programs with the same text are made once, however many parts ask for them. All of them are only started here. Wait for
// kit.ready() before the first picture, so that the browser can link them side by side.
import { linked, prepared } from '../linking.js';

export const FILL = `#version 300 es
in vec2 at;
out vec2 v;
void main() {
  v = at * 0.5 + 0.5;
  gl_Position = vec4(at, 0.0, 1.0);
}`;
export const HEAD = `#version 300 es
precision highp float;
in vec2 v;
out vec4 o;
`;

export function card(gl) {
  const how = {
    [gl.FLOAT]: 'uniform1fv',
    [gl.FLOAT_VEC2]: 'uniform2fv',
    [gl.FLOAT_VEC3]: 'uniform3fv',
    [gl.FLOAT_VEC4]: 'uniform4fv',
  };
  const made = new Map(),
    kept = new Set(); // what goes when the world is put away
  const quad = gl.createBuffer(),
    all = gl.createVertexArray();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // `places` are the names of the attributes, in the order of their numbers
  function program(fragment, vertex = FILL, places = ['at']) {
    const key = vertex + fragment;
    if (made.has(key)) return made.get(key);
    const p = gl.createProgram();
    for (const [kind, text] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const s = gl.createShader(kind);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
      gl.deleteShader(s);
    }
    places.forEach((name, i) => gl.bindAttribLocation(p, i, name));
    gl.linkProgram(p);
    const where = {},
      out = { p, where };
    linked(gl, p, () => {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw new Error(gl.getProgramInfoLog(p) || 'no program');
      const list = Array.from({ length: gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) }, (_, i) => i),
        // what lies in a block has no place of its own, and every question to the card takes a while
        inside = list.length ? gl.getActiveUniforms(p, list, gl.UNIFORM_BLOCK_INDEX) : list;
      for (const i of list.reverse()) {
        if (inside[i] >= 0) continue;
        const { name, type } = gl.getActiveUniform(p, i);
        where[name.replace('[0]', '')] = { at: gl.getUniformLocation(p, name), type };
      }
    });
    made.set(key, out);
    return out;
  }
  // `values` by name: numbers, lists, and textures or targets. A name that the program doesn't have is left out
  function use({ p, where }, values) {
    gl.useProgram(p);
    let unit = 0;
    for (const name in values) {
      const u = where[name];
      if (!u) continue;
      let v = values[name];
      if (v?.t) v = v.t;
      if (u.type === gl.SAMPLER_2D || u.type === gl.SAMPLER_2D_ARRAY) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(u.type === gl.SAMPLER_2D ? gl.TEXTURE_2D : gl.TEXTURE_2D_ARRAY, v);
        gl.uniform1i(u.at, unit++);
      } else gl[how[u.type]](u.at, typeof v === 'number' ? [v] : v);
    }
  }

  function texture(round = false, filter = gl.LINEAR, kind = gl.TEXTURE_2D) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(kind, t);
    gl.texParameteri(kind, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(kind, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(kind, gl.TEXTURE_WRAP_S, round ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(kind, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    kept.add(t);
    return t;
  }
  // something to draw into, and to look at afterwards. Give back an old one to have it in another size
  function target(w, h, { round = false, reuse } = {}) {
    if (reuse && reuse.w === w && reuse.h === h) return reuse;
    const t = reuse?.t ?? texture(round);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    if (reuse) return Object.assign(reuse, { w, h });
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f, w, h };
  }
  function drop(q) {
    if (!q) return;
    kept.delete(q.t);
    gl.deleteTexture(q.t);
    if (q.f) gl.deleteFramebuffer(q.f);
  }
  // draw onto a target from here on, or onto the page's own canvas
  function onto(q, w = q?.w ?? gl.canvas.width, h = q?.h ?? gl.canvas.height) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, q?.f ?? null);
    gl.viewport(0, 0, w, h);
  }
  function fill() {
    gl.bindVertexArray(all);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return {
    gl,
    program,
    use,
    texture,
    target,
    drop,
    onto,
    fill,
    ready: () => prepared(gl),
    putAway() {
      if (gl.isContextLost()) return;
      gl.useProgram(null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      for (const t of kept) gl.deleteTexture(t);
      for (const { p } of made.values()) gl.deleteProgram(p);
      gl.deleteBuffer(quad);
      gl.deleteVertexArray(all);
    },
  };
}
