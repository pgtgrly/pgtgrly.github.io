/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The little that is needed to talk to WebGL 2: programs, textures to draw into, and one big triangle.
import { linked } from './linking.js';
export const NOISE = `
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
`;
export function glass(gl) {
  const vs = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`,
    vao = gl.createVertexArray(),
    b = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const inspect = (s, src, name) => {
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost())
      throw new Error(
        name +
          ': ' +
          gl.getShaderInfoLog(s) +
          src
            .split('\n')
            .map((l, i) => i + 1 + ' ' + l)
            .slice(0, 60)
            .join('\n')
            .slice(0, 1800),
      );
  };
  const program = (name, fs, vert) => {
    const g = gl.createProgram(),
      src =
        `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 uv; out vec4 o;
` + fs;
    const v = compile(gl.VERTEX_SHADER, vert || vs),
      f = compile(gl.FRAGMENT_SHADER, src);
    gl.attachShader(g, v);
    gl.attachShader(g, f);
    if (!vert) gl.bindAttribLocation(g, 0, 'p');
    gl.linkProgram(g);
    const U = {};
    linked(gl, g, () => {
      inspect(v, vert || vs, name);
      inspect(f, src, name);
      gl.deleteShader(v);
      gl.deleteShader(f);
      if (!gl.getProgramParameter(g, gl.LINK_STATUS) && !gl.isContextLost())
        throw new Error(name + ' link: ' + gl.getProgramInfoLog(g));
      const n = gl.getProgramParameter(g, gl.ACTIVE_UNIFORMS);
      let unit = 0;
      for (let i = 0; i < n; i++) {
        const a = gl.getActiveUniform(g, i),
          k = a.name.replace('[0]', '');
        U[k] = {
          l: gl.getUniformLocation(g, a.name),
          t: a.type,
          n: a.size,
          u: a.type === gl.SAMPLER_2D ? unit++ : 0,
        };
      }
    });
    return { g, U };
  };
  const set = (P, v) => {
    gl.useProgram(P.g);
    for (const k in v) {
      const u = P.U[k],
        x = v[k];
      if (!u) continue;
      if (u.t === gl.SAMPLER_2D) {
        gl.activeTexture(gl.TEXTURE0 + u.u);
        gl.bindTexture(gl.TEXTURE_2D, x.t || x);
        gl.uniform1i(u.l, u.u);
      } else if (u.t === gl.FLOAT) u.n > 1 ? gl.uniform1fv(u.l, x) : gl.uniform1f(u.l, x);
      else if (u.t === gl.FLOAT_VEC2) gl.uniform2fv(u.l, x);
      else if (u.t === gl.FLOAT_VEC3) gl.uniform3fv(u.l, x);
      else if (u.t === gl.FLOAT_VEC4) gl.uniform4fv(u.l, x);
      else if (u.t === gl.INT) gl.uniform1i(u.l, x);
    }
  };
  const onto = (t) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null);
    gl.viewport(0, 0, t ? t.w : gl.drawingBufferWidth, t ? t.h : gl.drawingBufferHeight);
  };
  const pass = (P, v, to) => {
    set(P, v);
    onto(to);
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const F = {
    half4: [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT],
    half2: [gl.RG16F, gl.RG, gl.HALF_FLOAT],
    half1: [gl.R16F, gl.RED, gl.HALF_FLOAT],
    byte4: [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE],
  };
  const target = (w, h, kind = 'half4', { mips = false, wrap = gl.CLAMP_TO_EDGE, near = false } = {}) => {
    const t = gl.createTexture(),
      [a] = F[kind];
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, mips ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, a, w, h);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      mips ? gl.LINEAR_MIPMAP_LINEAR : near ? gl.NEAREST : gl.LINEAR,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { t, f, w, h, mips };
  };
  const mip = (t) => {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t.t);
      gl.generateMipmap(gl.TEXTURE_2D);
    },
    free = (t) => {
      if (t) {
        gl.deleteTexture(t.t);
        gl.deleteFramebuffer(t.f);
      }
    },
    clear = (t, c = [0, 0, 0, 0]) => {
      onto(t);
      gl.clearColor(...c);
      gl.clear(gl.COLOR_BUFFER_BIT);
    };
  const pair = (...a) => {
    let x = target(...a),
      y = target(...a);
    return {
      get a() {
        return x;
      },
      get b() {
        return y;
      },
      swap() {
        [x, y] = [y, x];
      },
      free() {
        free(x);
        free(y);
      },
    };
  };
  return { gl, program, set, pass, onto, target, pair, mip, free, clear, vao };
}
