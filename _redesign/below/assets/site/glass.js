/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Shows the sheets: keeps the pages on the graphics card and draws everything from the last sheet forward in one go. Knows nothing about what is on them.
import { prepared } from './linking.js';
import { fragment, vertex } from './paint.js';
import { rng } from './kit/shape.js';

export const EACH = 32; // numbers for one thing
const MOST = 2400; // things in one picture

export class Glass {
  constructor(canvas) {
    const gl = (this.gl = canvas.getContext('webgl2', {
      alpha: false,
      depth: false,
      antialias: false,
      powerPreference: 'high-performance',
    }));
    if (!gl) throw new Error('no WebGL2');
    this.canvas = canvas;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    this.soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
  }
  async start() {
    const { gl } = this;
    const p = (this.p = gl.createProgram()),
      shaders = [];
    this.tex = null;
    for (const [type, text] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
      shaders.push(s);
    }
    gl.linkProgram(p);
    await prepared(gl, [p]);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    for (const shader of shaders) {
      gl.detachShader(p, shader);
      gl.deleteShader(shader);
    }
    gl.useProgram(p);
    this.u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(p, i);
      this.u[name.replace('[0]', '')] = gl.getUniformLocation(p, name);
    }
    gl.bindVertexArray(gl.createVertexArray());
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.list = new Float32Array(MOST * EACH);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, this.list.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < EACH / 4; i++) {
      gl.enableVertexAttribArray(i + 1);
      gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, EACH * 4, i * 16);
      gl.vertexAttribDivisor(i + 1, 1);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    this.brush();
    gl.uniform1i(this.u.pages, 0);
    gl.uniform1i(this.u.brush, 1);
  }
  // the marks of a wide brush, for paint, rock and mist alike
  brush() {
    const { gl } = this;
    const n = 512;
    const c = Object.assign(document.createElement('canvas'), { width: n, height: n });
    const x = c.getContext('2d');
    const r = rng(12);
    x.fillStyle = '#808080';
    x.fillRect(0, 0, n, n);
    for (let i = 0; i < 1500; i++) {
      const [a, b, l, w, k] = [
        r() * n,
        r() * n,
        30 + r() * 150,
        3 + r() * 26 * (1 - i / 1700),
        r() < 0.5 ? 0 : 255,
      ];
      const lean = (r() - 0.5) * 0.9;
      x.strokeStyle = `rgba(${k},${k},${k},${0.05 + r() * 0.07})`;
      x.lineWidth = w;
      x.lineCap = 'round';
      for (const [dx, dy] of [
        [0, 0],
        [n, 0],
        [-n, 0],
        [0, n],
        [0, -n],
      ]) {
        x.beginPath();
        x.moveTo(a + dx, b + dy);
        x.quadraticCurveTo(a + dx + l / 2, b + dy + lean * l - 8, a + dx + l, b + dy + lean * l * 0.6);
        x.stroke();
      }
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    c.width = c.height = 1;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.activeTexture(gl.TEXTURE0);
  }
  // room for `many` pages of `size` by `size` dots, each with `levels` pictures of itself
  pages(size, many, levels) {
    const { gl } = this;
    if (this.tex && this.size === size) return;
    this.size = size;
    if (this.tex) gl.deleteTexture(this.tex);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, (this.tex = gl.createTexture()));
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, size, size, many);
    for (const [k, v] of [
      ['MIN_FILTER', 'LINEAR_MIPMAP_LINEAR'],
      ['WRAP_S', 'CLAMP_TO_EDGE'],
      ['WRAP_T', 'CLAMP_TO_EDGE'],
    ])
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl[`TEXTURE_${k}`], gl[v]);
    gl.uniform1f(this.u.page, size);
  }
  // one thing on its place, large and small
  put(page, x, y, pictures) {
    const { gl } = this;
    pictures.forEach((c, i) => {
      gl.texSubImage3D(
        gl.TEXTURE_2D_ARRAY,
        i,
        x >> i,
        y >> i,
        page,
        c.width,
        c.height,
        1,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        c,
      );
      if (c.close) c.close();
      else c.width = c.height = 1;
    });
  }
  // does a picture from a worker arrive with its colours already multiplied, as one from a canvas does?
  trusts() {
    const { gl } = this;
    if (this.trusted !== undefined) return this.trusted;
    const c = new OffscreenCanvas(1, 1);
    const x = c.getContext('2d');
    if (!x || !c.transferToImageBitmap) return false;
    x.fillStyle = 'rgba(255,0,0,.5)';
    x.fillRect(0, 0, 1, 1);
    const [t, f, dot] = [gl.createTexture(), gl.createFramebuffer(), new Uint8Array(4)];
    gl.bindTexture(gl.TEXTURE_2D, t);
    const bitmap = c.transferToImageBitmap();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
    bitmap.close();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(f);
    gl.deleteTexture(t);
    return (this.trusted = Math.abs(dot[0] - 128) < 4);
  }
  // `many` things are in `list`, from the last to the first
  draw(many, set) {
    const { gl, u, canvas } = this;
    gl.viewport(0, 0, canvas.width, canvas.height);
    for (const k in set) {
      if (!u[k]) continue;
      const v = set[k];
      if (typeof v === 'number') gl.uniform1f(u[k], v);
      else if (k === 'ramp') gl.uniform3fv(u[k], v);
      else if (k === 'lamp') gl.uniform4fv(u[k], v);
      else gl[`uniform${v.length}fv`](u[k], v);
    }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.list, 0, many * EACH);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, many);
  }
}
