/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The graphics card, with the few things asked of it: programs, pictures, pictures to draw into, and one square.
import { QUAD, THING } from './shaders.js';

export function card(canvas) {
  let gl = null;
  try {
    gl = canvas.getContext('webgl2', {
      antialias: false,
      depth: false,
      alpha: false,
      powerPreference: 'default',
    });
  } catch {
    return null;
  }
  const deep = gl?.getExtension('EXT_color_buffer_float') || gl?.getExtension('EXT_color_buffer_half_float');
  return deep ? tools(gl) : null;
}

function tools(gl) {
  const shader = (kind, source) => {
      const s = gl.createShader(kind);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      return s;
    },
    flat = shader(gl.VERTEX_SHADER, QUAD),
    placed = shader(gl.VERTEX_SHADER, THING);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // a program. It is only looked at when it is first used, so many can be made side by side
  const make = (source, place = false) => {
    const p = gl.createProgram(),
      h = shader(gl.FRAGMENT_SHADER, source);
    gl.attachShader(p, place ? placed : flat);
    gl.attachShader(p, h);
    gl.bindAttribLocation(p, 0, 'p');
    gl.linkProgram(p);
    return { p, h, u: null };
  };
  const places = (x) => {
    if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) {
      const why = [x.h, flat, placed].map((s) => gl.getShaderInfoLog(s)).find(Boolean);
      throw new Error((why || gl.getProgramInfoLog(x.p) || '').slice(0, 900));
    }
    gl.detachShader(x.p, x.h);
    gl.deleteShader(x.h);
    x.h = null;
    const u = {};
    for (let i = gl.getProgramParameter(x.p, gl.ACTIVE_UNIFORMS); i--;) {
      const { name } = gl.getActiveUniform(x.p, i);
      u[name.replace('[0]', '')] = gl.getUniformLocation(x.p, name);
    }
    return u;
  };
  const use = (x) => {
    x.u ||= places(x);
    gl.useProgram(x.p);
    return x.u;
  };
  const set = (u, values) => {
    for (const [k, v] of Object.entries(values)) {
      if (!u[k]) continue;
      if (Array.isArray(v)) gl[`uniform${v.length}f`](u[k], ...v);
      else gl.uniform1f(u[k], v);
    }
  };
  const bind = (u, pictures) => {
    let i = 0;
    for (const [k, t] of Object.entries(pictures)) {
      if (!u[k]) continue;
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(u[k], i++);
    }
  };
  const draw = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  const tex = (w, h, { bytes = false, mips = false, wrap = gl.CLAMP_TO_EDGE } = {}) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    const [inside, type] = bytes ? [gl.RGBA8, gl.UNSIGNED_BYTE] : [gl.RGBA16F, gl.HALF_FLOAT];
    gl.texImage2D(gl.TEXTURE_2D, 0, inside, w, h, 0, gl.RGBA, type, null);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, wrap],
      [gl.TEXTURE_WRAP_T, wrap],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const mips = (t) => {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  const target = (w, h, how) => {
    const t = tex(w, h, how),
      b = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, b);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { b, t, w, h };
  };
  const onto = (s, w = s?.w, h = s?.h) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, s?.b ?? null);
    gl.viewport(0, 0, w, h);
  };
  const drop = (s) => {
    if (!s) return;
    gl.deleteTexture(s.t);
    gl.deleteFramebuffer(s.b);
  };
  const prints = new WeakMap();
  // a drawing from a canvas
  const show = (t, from, soft = false) => {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, soft);
    const old = prints.get(t);
    if (old && old.width === from.width && old.height === from.height)
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, from);
    else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, from);
      prints.set(t, { width: from.width, height: from.height });
    }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  const info = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
  return { gl, soft, make, use, set, bind, draw, tex, mips, target, onto, drop, show };
}
