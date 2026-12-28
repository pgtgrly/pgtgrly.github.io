/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { linked } from './linking.js';
// A small helper for drawing with the graphics card: programs, textures and the pictures it draws into.
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp samplerCube;
`;

const COVER = `#version 300 es
out vec2 at;
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); at=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;

// which call takes which kind of value
const SETTERS = (gl) => ({
  [gl.FLOAT]: 'uniform1fv',
  [gl.FLOAT_VEC2]: 'uniform2fv',
  [gl.FLOAT_VEC3]: 'uniform3fv',
  [gl.FLOAT_VEC4]: 'uniform4fv',
  [gl.INT]: 'uniform1iv',
  [gl.FLOAT_MAT3]: 'uniformMatrix3fv',
  [gl.FLOAT_MAT4]: 'uniformMatrix4fv',
});

function link(gl, name, fragment, vertex = COVER) {
  const setters = SETTERS(gl);
  const p = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source.startsWith('#version') ? source : HEAD + source);
    gl.compileShader(s);
    gl.attachShader(p, s);
    gl.deleteShader(s);
  }
  gl.linkProgram(p);
  linked(gl, p, () => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + ': ' + gl.getProgramInfoLog(p));
    p.at = {};
    p.unit = {};
    p.set = {};
    let units = 0;
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const u = gl.getActiveUniform(p, i);
      const key = u.name.replace('[0]', '');
      p.at[key] = gl.getUniformLocation(p, u.name);
      if (u.type === gl.SAMPLER_2D || u.type === gl.SAMPLER_CUBE) p.unit[key] = units++;
      if (u.type === gl.SAMPLER_CUBE) p.cube = key;
      p.set[key] = setters[u.type];
    }
  });
  return p;
}

function texture(gl, w, h, format, { levels = 1, wrap = 0, near = false } = {}) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texStorage2D(gl.TEXTURE_2D, levels, format, w, h);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    near ? gl.NEAREST : levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE);
  return Object.assign(t, { w, h, levels });
}

// something to draw into. With `samples` its edges are smooth, and settle() moves the result into its texture; with `depth` near things hide far ones
function target(gl, w, h, { format = 0, levels = 1, samples = 0, second = null, depth = false } = {}) {
  format ||= gl.RGBA16F;
  const most = Math.min(
    samples,
    ...[format, ...(second ? [second] : [])].map(
      (f) => gl.getInternalformatParameter(gl.RENDERBUFFER, f, gl.SAMPLES)?.[0] ?? 0,
    ),
  );
  samples = most > 1 ? most : 0;
  const formats = second ? [format, second] : [format];
  const pictures = formats.map((f) => texture(gl, w, h, f, { levels }));
  const t = pictures[0];
  const slots = formats.map((_, i) => gl.COLOR_ATTACHMENT0 + i);
  const frame = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  pictures.forEach((p, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, slots[i], gl.TEXTURE_2D, p, 0));
  gl.drawBuffers(slots);
  const it = { w, h, t, second: pictures[1], frame, into: frame };
  if (samples) {
    it.into = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, it.into);
    it.stores = formats.map((f, i) => {
      const store = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, store);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, f, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, slots[i], gl.RENDERBUFFER, store);
      return store;
    });
    gl.drawBuffers(slots);
  }
  if (depth) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, it.into);
    it.deep = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, it.deep);
    if (samples) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h);
    else gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, it.deep);
  }
  it.settle = () => {
    if (samples) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, it.into);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, frame);
      slots.forEach((slot, i) => {
        gl.readBuffer(slot);
        gl.drawBuffers(slots.map((s, k) => (k === i ? s : gl.NONE)));
        gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      });
      gl.drawBuffers(slots);
    }
    if (levels > 1) {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
  };
  it.drop = () => {
    for (const p of pictures) gl.deleteTexture(p);
    gl.deleteFramebuffer(frame);
    if (it.deep) gl.deleteRenderbuffer(it.deep);
    if (samples) {
      gl.deleteFramebuffer(it.into);
      for (const s of it.stores) gl.deleteRenderbuffer(s);
    }
  };
  return it;
}

export function gpu(canvas, keep) {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: keep,
  });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null; // the page then stays a sheet of words
  gl.disable(gl.DITHER);
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const basic =
    /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER),
    ) && !new URLSearchParams(location.search).has('still');

  const into = (it) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, it ? it.into : null);
    gl.viewport(0, 0, it ? it.w : canvas.width, it ? it.h : canvas.height);
  };

  function use(p, values) {
    gl.useProgram(p);
    for (const key in values) {
      const v = values[key];
      const at = p.at[key];
      if (at === undefined || v === undefined || v === null) continue;
      if (key in p.unit) {
        gl.activeTexture(gl.TEXTURE0 + p.unit[key]);
        gl.bindTexture(p.cube === key ? gl.TEXTURE_CUBE_MAP : gl.TEXTURE_2D, v);
        gl.uniform1i(at, p.unit[key]);
      } else if (p.set[key].startsWith('uniformMatrix')) gl[p.set[key]](at, false, v);
      else gl[p.set[key]](at, typeof v === 'number' ? [v] : v);
    }
  }

  const empty = gl.createVertexArray();
  const cover = () => {
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const bound = (make) => make.bind(null, gl);
  return {
    gl,
    basic,
    canvas,
    program: bound(link),
    texture: bound(texture),
    target: bound(target),
    into,
    use,
    cover,
    empty,
  };
}
