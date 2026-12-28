/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small helper for drawing with the graphics card: programs, textures, and a triangle that covers everything.
import { prepared } from './linking.js';

export const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uvec3 pcg(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
vec3 h33(ivec3 p){ return vec3(pcg(uvec3(p+100000)))*2.3283064e-10; }
`;
export function gpu(canvas, keep) {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: keep,
  });
  if (!gl || (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')))
    throw new Error('no float pictures here');
  gl.getExtension('OES_texture_float_linear');
  const VS =
    '#version 300 es\nvoid main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }';
  const card = gl.getExtension('WEBGL_debug_renderer_info'),
    weak = /swiftshader|llvmpipe|software|basic render/i.test(
      card ? gl.getParameter(card.UNMASKED_RENDERER_WEBGL) : '',
    ); // no graphics card: the processor draws
  const all = [],
    make = (fs, vs = VS, name = '') => {
      const p = gl.createProgram();
      p.sh = [
        [gl.VERTEX_SHADER, vs],
        [gl.FRAGMENT_SHADER, fs],
      ].map(([t, s]) => {
        const o = gl.createShader(t);
        gl.shaderSource(o, s);
        gl.compileShader(o);
        gl.attachShader(p, o);
        return o;
      });
      gl.linkProgram(p);
      p.name = name;
      all.push(p);
      return p;
    };
  const ready = async () => {
    await prepared(
      gl,
      all.filter((p) => !p.u),
    );
    for (const p of all) {
      if (p.u) continue;
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw new Error(
          p.name + ' ' + p.sh.map((s) => gl.getShaderInfoLog(s)).join(' ') + gl.getProgramInfoLog(p),
        );
      for (const shader of p.sh) {
        gl.detachShader(p, shader);
        gl.deleteShader(shader);
      }
      p.sh = null;
      p.u = {};
      p.t = {};
      let n = 0;
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const a = gl.getActiveUniform(p, i),
          k = a.name.replace('[0]', '');
        p.u[k] = gl.getUniformLocation(p, a.name);
        if (a.type === gl.SAMPLER_2D) p.t[k] = n++;
      }
    }
  };
  const tex = (w, h, f = gl.RGBA16F, { mip = 0, wrap = gl.CLAMP_TO_EDGE, near = 0 } = {}) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, f, w, h);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      near ? gl.NEAREST : mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, wrap);
    return Object.assign(t, { w, h });
  };
  const target = (...ts) => {
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    ts.forEach((t, i) =>
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0),
    );
    gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    return Object.assign(f, { w: ts[0].w, h: ts[0].h, t: ts });
  };
  const depth = (f) => {
    const r = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, r);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, f.w, f.h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r);
    // Only used during the first cut of this map.
    f.depth = r;
    return f;
  };
  let cur = null;
  const use = (p, into, set = {}) => {
    cur = p;
    gl.useProgram(p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, into || null);
    const w = into ? into.w : canvas.width,
      h = into ? into.h : canvas.height;
    gl.viewport(0, 0, w, h);
    if (p.u.uRes) gl.uniform2f(p.u.uRes, w, h);
    put(set);
  };
  const put = (set) => {
    const p = cur;
    for (const k in set) {
      const v = set[k],
        at = p.u[k];
      if (at === undefined || v == null) continue;
      if (k in p.t) {
        gl.activeTexture(gl.TEXTURE0 + p.t[k]);
        gl.bindTexture(gl.TEXTURE_2D, v);
        gl.uniform1i(at, p.t[k]);
      } else if (typeof v === 'number') gl.uniform1f(at, v);
      else gl[`uniform${v.n || v.length}fv`](at, v);
    }
  };
  const tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3),
    kill = (f) => {
      if (f) {
        f.t.forEach((t) => gl.deleteTexture(t));
        if (f.depth) gl.deleteRenderbuffer(f.depth);
        gl.deleteFramebuffer(f);
      }
    };
  gl.bindVertexArray(gl.createVertexArray());
  gl.disable(gl.DITHER);
  return {
    gl,
    make,
    ready,
    tex,
    target,
    depth,
    use,
    put,
    tri,
    kill,
    weak,
    max: gl.getParameter(gl.MAX_TEXTURE_SIZE),
  };
}
