/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio: one soft lamp and the sky, sixteen shadow pictures a frame. Paper shades paper, paper colours paper, and the shadow falls on the real page under the canvas.
import { CELLS, FS, FS_COPY, FS_CREASE, FS_SHADOW, VS, VS_CREASE, VS_FULL } from './shaders.js';

const SMALL = 1024, // the picture that the small sheets share
  ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
// a colour as light has it
export const lin = (css) => {
  const n = parseInt(css.slice(1), 16),
    rgb = css[0] === '#' ? [n >> 16, (n >> 8) & 255, n & 255] : css.match(/[\d.]+/g).slice(0, 3);
  return rgb.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
};
const nrm = (v) => {
    const l = Math.hypot(...v);
    return v.map((x) => x / l);
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export class Light {
  constructor(canvas, { small = false } = {}) {
    const gl = (this.gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: !document.documentElement.hasAttribute('data-low-power'),
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    }));
    if (!gl) throw new Error('no webgl2');
    this.canvas = canvas;
    this.small = small;
    this.float =
      !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
    gl.getExtension('OES_texture_float_linear');
    gl.getExtension('OES_texture_half_float_linear');
    this.aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const prog = (v, f) => {
      const p = gl.createProgram();
      for (const [t, s] of [
        [gl.VERTEX_SHADER, v],
        [gl.FRAGMENT_SHADER, f],
      ]) {
        const h = gl.createShader(t);
        gl.shaderSource(h, s);
        gl.compileShader(h);
        gl.attachShader(p, h);
        p.sh = [...(p.sh || []), h];
      }
      gl.linkProgram(p);
      return p;
    };
    this.p = {
      main: prog(VS, FS),
      shade: prog(VS, FS_SHADOW),
      crease: prog(VS_CREASE, FS_CREASE),
      copy: prog(VS_FULL, FS_COPY),
    };
    const tex = (n, fmt, f, type, filter, data = null) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, fmt, n, n, 0, f, type, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    const A = (this.A = small ? 1536 : 2048);
    this.tC = tex(A, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
    this.tS = tex(A, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    const fb = (c, d) => {
      const f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0);
      if (d) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0);
      return f;
    };
    this.fS = fb(this.tC, this.tS);
    const C = (this.C = small ? 1024 : 1536);
    this.tCrease = tex(
      C,
      this.float ? gl.RGBA16F : gl.RGBA8,
      gl.RGBA,
      this.float ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
      gl.LINEAR,
    );
    this.fCrease = fb(this.tCrease);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    // the small sheets of Botch and Fetch share one
    this.tSmall = tex(
      SMALL,
      this.float ? gl.RGBA16F : gl.RGBA8,
      gl.RGBA,
      this.float ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
      gl.LINEAR,
    );
    this.fSmall = fb(this.tSmall);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.fb = fb;
    this.tex = tex;
    const vao = () => {
      const v = gl.createVertexArray(),
        b = gl.createBuffer();
      gl.bindVertexArray(v);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      [
        [0, 3, 0],
        [1, 3, 12],
        [2, 2, 24],
        [3, 1, 32],
      ].forEach(([i, n, o]) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, n, gl.FLOAT, false, 36, o);
      });
      return { v, b, n: 0 };
    };
    this.mesh = vao();
    this.bits = vao();
    this.cast = vao(); // the small sheets, already where they belong
    this.page = vao();
    {
      const v = gl.createVertexArray(),
        b = gl.createBuffer();
      gl.bindVertexArray(v);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      for (const i of [0, 1]) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
        gl.vertexAttribDivisor(i, 1);
      }
      this.creases = { v, b };
    }
    this.none = gl.createVertexArray();
    gl.bindVertexArray(null);
    this.u = {};
    this.lights(0);
    this.frame = 0;
    this.seen = 0;
  }
  ready() {
    const e = this.gl.getExtension('KHR_parallel_shader_compile');
    return !e || Object.values(this.p).every((p) => this.gl.getProgramParameter(p, e.COMPLETION_STATUS_KHR));
  }
  check() {
    const gl = this.gl;
    for (const [k, p] of Object.entries(this.p))
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw new Error(
          k + ': ' + p.sh.map((s) => gl.getShaderInfoLog(s)).join(' ') + gl.getProgramInfoLog(p),
        );
    for (const p of Object.values(this.p)) {
      for (const shader of p.sh) {
        gl.detachShader(p, shader);
        gl.deleteShader(shader);
      }
      p.sh = null;
    }
    this.shape(
      this.page,
      new Float32Array(
        [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].flatMap(([x, y]) => [x, y, 0, 0, 0, 1, 0, 0, 0]),
      ),
    );
  }
  loc(p, n) {
    const k = (this.u[p] ||= {});
    return n in k ? k[n] : (k[n] = this.gl.getUniformLocation(this.p[p], n));
  }
  // six places on the lamp and ten on the sky. f moves them, so that still pictures can add up many
  lights(f) {
    const key = nrm([-0.5, 0.56, 0.74]),
      side = nrm(cross(key, [0, 0, 1])),
      up = cross(side, key),
      D = [];
    for (let i = 0; i < 6; i++) {
      const a = (i + f * 0.618) * 2.39996,
        r = 0.15 * Math.sqrt(((i + 0.5 + f * 0.37) % 6) / 6);
      D.push(nrm(key.map((v, j) => v + side[j] * Math.cos(a) * r + up[j] * Math.sin(a) * r)));
    }
    for (let i = 0; i < 10; i++) {
      const a = i * 2.39996 + f * 1.7,
        t = ((i + 0.5 + f * 0.618) % 10) / 10,
        z = Math.sqrt(1 - t * 0.93),
        r = Math.sqrt(1 - z * z);
      D.push([Math.cos(a) * r, Math.sin(a) * r, z]);
    }
    const X = [],
      Y = [];
    for (const d of D) {
      const x = nrm(cross(Math.abs(d[2]) > 0.95 ? [0, 1, 0] : [0, 0, 1], d));
      X.push(...x);
      Y.push(...cross(d, x));
    }
    this.D = new Float32Array(D.flat());
    this.X = new Float32Array(X);
    this.Y = new Float32Array(Y);
  }
  picture(name, canvas, wrap) {
    const gl = this.gl,
      t = (this[name] ||= gl.createTexture());
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    this.sizes ??= {};
    const size = this.sizes[name];
    if (size && size[0] === canvas.width && size[1] === canvas.height)
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    else {
      gl.texImage2D(gl.TEXTURE_2D, 0, wrap ? gl.RGBA8 : gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      this.sizes[name] = [canvas.width, canvas.height];
    }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const w = wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
    if (this.aniso) gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }
  // list: ax ay bx by, hill or valley, how worn, a number of its own, 0
  crease(list) {
    this.#pressed(this.fCrease, this.C, [{ list, cell: [0, 0, 1, 1] }]);
  }
  // the same for the small sheets, each in a square of its own. big: how wide it is, next to the big sheet
  creaseSmall(sheets) {
    this.#pressed(
      this.fSmall,
      SMALL,
      sheets.map(({ list, big }, i) => ({
        list,
        cell: [(i % CELLS) / CELLS, Math.floor(i / CELLS) / CELLS, 1 / CELLS, 1 / CELLS / big],
      })),
    );
  }
  #pressed(target, size, jobs) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.viewport(0, 0, size, size);
    gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (this.float) {
      gl.useProgram(this.p.crease);
      gl.bindVertexArray(this.creases.v);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.creases.b);
      gl.enable(gl.BLEND);
      gl.enable(gl.SCISSOR_TEST);
      gl.blendFunc(gl.ONE, gl.ONE);
      for (const { list, cell } of jobs) {
        if (!list.length) continue;
        const [x, y, w] = cell.map((v) => Math.round(v * size));
        gl.scissor(x, y, w, w);
        gl.uniform4fv(this.loc('crease', 'uCell'), cell);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.DYNAMIC_DRAW);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, list.length / 8);
      }
      gl.disable(gl.SCISSOR_TEST);
      gl.disable(gl.BLEND);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  shape(m, data, n = data.length / 9) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, m.b);
    gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n * 9), gl.DYNAMIC_DRAW);
    m.n = n;
  }
  size(w, h) {
    if (this.canvas.width === w && this.canvas.height === h) return;
    this.canvas.width = w;
    this.canvas.height = h;
    if (this.keep) {
      this.keep.free();
      this.keep = null;
    }
    this.seen = 0;
  }
  // what does not change between one sheet and the next. faces: see eyes in duo.js
  base(p, s) {
    const gl = this.gl,
      L = (n) => this.loc(p, n),
      { faces } = s;
    gl.uniform3fv(L('uFront'), s.front);
    gl.uniform3fv(L('uBack'), s.back);
    gl.uniform3fv(L('uIvory'), s.ivory);
    gl.uniform3fv(L('uFronts'), s.fronts);
    gl.uniform3fv(L('uBacks'), s.backs);
    gl.uniform4fv(L('uEyes'), faces.eyes);
    gl.uniform2fv(L('uHappy'), faces.happy);
    gl.uniform1f(L('uBotch'), faces.big ? 1 : 0);
    gl.uniform1i(L('uFetch'), faces.small);
  }
  // the prints and the creases of the big sheet, or of the small ones
  #prints(p, small) {
    const gl = this.gl;
    [
      [0, small ? this.tSmallFront : this.tFront, 'tFront'],
      [1, small ? this.tSmallBack : this.tBack, 'tBack'],
      [4, small ? this.tSmall : this.tCrease, 'tCrease'],
    ].forEach(([i, t, n]) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(this.loc(p, n), i);
    });
  }
  // s: V camera, eye, M model, at + R the ball everything is in, pageA/B and edge, front, back, ivory, wear, wave, box: the part of the page to shade
  draw(s) {
    const gl = this.gl,
      A = this.A,
      T = A / 4,
      W = this.canvas.width,
      H = this.canvas.height;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fS);
    gl.viewport(0, 0, A, A);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    gl.clearColor(1, 1, 1, 1);
    gl.clearDepth(1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.p.shade);
    this.base('shade', s);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.2, 2);
    const V = new Float32Array(16),
      c = s.at,
      R = s.R;
    const draw = (p) => {
      const loc = this.loc(p, 'uM');
      this.#prints(p, false);
      gl.uniformMatrix4fv(loc, false, s.M);
      gl.bindVertexArray(this.mesh.v);
      if (this.mesh.n) gl.drawArrays(gl.TRIANGLES, 0, this.mesh.n);
      gl.uniformMatrix4fv(loc, false, ID);
      gl.bindVertexArray(this.bits.v);
      if (this.bits.n) gl.drawArrays(gl.TRIANGLES, 0, this.bits.n);
      if (!this.cast.n) return;
      this.#prints(p, true);
      gl.bindVertexArray(this.cast.v);
      gl.drawArrays(gl.TRIANGLES, 0, this.cast.n);
    };
    gl.enable(gl.SCISSOR_TEST);
    for (let i = 0; i < 16; i++) {
      const x = this.X.subarray(i * 3),
        y = this.Y.subarray(i * 3),
        d = this.D.subarray(i * 3),
        k = 0.99 / R;
      for (let j = 0; j < 3; j++) {
        V[j * 4] = x[j] * k;
        V[j * 4 + 1] = y[j] * k;
        V[j * 4 + 2] = -d[j] / R;
        V[j * 4 + 3] = 0;
      }
      V[12] = -(c[0] * x[0] + c[1] * x[1] + c[2] * x[2]) * k;
      V[13] = -(c[0] * y[0] + c[1] * y[1] + c[2] * y[2]) * k;
      V[14] = (c[0] * d[0] + c[1] * d[1] + c[2] * d[2]) / R;
      V[15] = 1;
      gl.viewport((i & 3) * T, (i >> 2) * T, T, T);
      gl.scissor((i & 3) * T, (i >> 2) * T, T, T);
      gl.uniformMatrix4fv(this.loc('shade', 'uV'), false, V);
      draw('shade');
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    const out = s.add ? (this.keep ||= this.store(W, H)) : null;
    gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.one : null);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.p.main);
    this.base('main', s);
    const L = (n) => this.loc('main', n);
    // The light already changes between exposures. Move the lens by a fraction
    // of a pixel too, to smooth the paper edges without four more full-size targets.
    V.set(s.V);
    if (out && this.seen) {
      const x = (2 * ((0.5 + 0.754877666 * this.seen) % 1) - 1) / W,
        y = (2 * ((0.5 + 0.56984029 * this.seen) % 1) - 1) / H;
      for (let k = 0; k < 16; k += 4) {
        V[k] += x * V[k + 3];
        V[k + 1] += y * V[k + 3];
      }
    }
    gl.uniformMatrix4fv(L('uV'), false, V);
    gl.uniform3fv(L('uX'), this.X);
    gl.uniform3fv(L('uY'), this.Y);
    gl.uniform3fv(L('uD'), this.D);
    gl.uniform3fv(L('uAt'), s.at);
    gl.uniform3fv(L('uEye'), s.eye);
    gl.uniform3fv(L('uPageA'), s.pageA);
    gl.uniform3fv(L('uPageB'), s.pageB);
    gl.uniform3fv(L('uKey'), s.key || [1.02, 0.042, 0.34]);
    gl.uniform3fv(L('uWave'), s.wave || [0, 0, 0]);
    gl.uniform1f(L('uR'), R);
    gl.uniform1f(L('uFrame'), s.add ? this.seen : 0);
    gl.uniform1f(L('uEdge'), s.edge);
    gl.uniform1f(L('uH'), H);
    gl.uniform1f(L('uWear'), s.wear ?? 1);
    gl.uniform1f(L('uGlow'), s.glow || 0);
    [
      [2, this.tS, 'tS'],
      [3, this.tC, 'tC'],
      [5, this.tFibre, 'tFibre'],
    ].forEach(([i, t, n]) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(L(n), i);
    });
    this.#prints('main', false);
    gl.uniform1f(L('uGround'), 1);
    gl.depthMask(false);
    const X = s.box;
    gl.uniform4fv(L('uBox'), X);
    gl.uniformMatrix4fv(
      L('uM'),
      false,
      new Float32Array([X[2], 0, 0, 0, 0, X[3], 0, 0, 0, 0, 1, 0, X[0], X[1], 0, 1]),
    );
    gl.bindVertexArray(this.page.v);
    gl.disable(gl.DEPTH_TEST);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.uniform1f(L('uGround'), 0);
    draw('main');
    gl.bindVertexArray(null);
    if (out) {
      gl.useProgram(this.p.copy);
      gl.bindVertexArray(this.none);
      gl.disable(gl.DEPTH_TEST);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(this.loc('copy', 't'), 0);
      if (!this.seen) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, out.sum);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, out.sum);
      gl.bindTexture(gl.TEXTURE_2D, out.t1);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.uniform1f(this.loc('copy', 'a'), 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.BLEND);
      this.seen++;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, out.t2);
      gl.uniform1f(this.loc('copy', 'a'), 1 / this.seen);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      this.lights(this.seen);
    }
  }
  store(w, h) {
    const gl = this.gl,
      t = (f, y) => {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, f, w, h, 0, gl.RGBA, y, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        return t;
      },
      t1 = t(gl.RGBA8, gl.UNSIGNED_BYTE),
      t2 = t(gl.RGBA16F, gl.HALF_FLOAT),
      one = this.fb(t1),
      sum = this.fb(t2),
      d = gl.createRenderbuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, one);
    gl.bindRenderbuffer(gl.RENDERBUFFER, d);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
    return {
      one,
      sum,
      t1,
      t2,
      free: () => {
        [t1, t2].forEach((x) => gl.deleteTexture(x));
        gl.deleteRenderbuffer(d);
        [one, sum].forEach((x) => gl.deleteFramebuffer(x));
      },
    };
  }
  restart() {
    this.seen = 0;
    this.lights(0);
  }
}
