/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The graphics card: programs, textures and one buffer for a square.
export function open(canvas) {
  try {
    return canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }
}

export class Card {
  constructor(gl) {
    this.gl = gl;
    this.par = gl.getExtension('KHR_parallel_shader_compile');
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    // no real card: everything is worked out by the processor, so it starts with half as many pixels
    this.soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
    this.programs = [];
    this.quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  }
  // starts compiling; `ready` and `check` come later, so the page is not held up
  program(vertex, fragment) {
    const { gl } = this,
      p = gl.createProgram(),
      made = [
        [gl.VERTEX_SHADER, vertex],
        [gl.FRAGMENT_SHADER, fragment],
      ].map(([type, source]) => {
        const h = gl.createShader(type);
        gl.shaderSource(h, source);
        gl.compileShader(h);
        gl.attachShader(p, h);
        return h;
      });
    gl.bindAttribLocation(p, 0, 'p');
    gl.linkProgram(p);
    const it = { p, made, u: {} };
    this.programs.push(it);
    return it;
  }
  get ready() {
    const { gl, par } = this;
    return !par || this.programs.every((q) => gl.getProgramParameter(q.p, par.COMPLETION_STATUS_KHR));
  }
  check() {
    const { gl } = this;
    for (const { p, made, u } of this.programs) {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw new Error(
          [...made.map((h) => gl.getShaderInfoLog(h)), gl.getProgramInfoLog(p)].join('\n').slice(0, 900),
        );
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const a = gl.getActiveUniform(p, i);
        u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name);
      }
    }
  }
  texture(filter = this.gl.NEAREST, wrap = this.gl.CLAMP_TO_EDGE) {
    const { gl } = this,
      t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  }
  square() {
    const { gl } = this;
    gl.enableVertexAttribArray(0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }
}
