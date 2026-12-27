/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The paper. An opening is cut with a counting mask: every outline that goes round a point adds one, every gap takes one away, and where the count is not nought you see through.
import { gl, Program, Sheet, WHOLE, cover, rng } from './gl.js';
import { prepared } from '../linking.js';
import { source } from './worlds.js';
import { box, solid } from './shapes.js';
const VS =
  'in vec2 aA; uniform vec2 uView, uShift; void main(){ vec2 p = (aA + uShift) / uView * 2. - 1.; gl_Position = vec4(p.x, -p.y, 0., 1.); }';
const FILL =
  'out vec4 oC; uniform vec4 uFlat, uClip; uniform vec2 uView; uniform float uK; uniform int uMode; uniform sampler2D uW; void main(){ vec2 p = vec2(gl_FragCoord.x, uView.y * uK - gl_FragCoord.y) / uK; if (uClip.w > 0.) { float d = distance(p, uClip.xy); if (d > uClip.w || d < uClip.z) discard; } oC = uMode == 0 ? uFlat : vec4(textureLod(uW, gl_FragCoord.xy / (uView * uK), 0.).rgb, 1.); }';
export class Paper {
  constructor() {
    this.fill = new Program(VS, FILL);
    this.vao = gl.createVertexArray();
    this.b = gl.createBuffer();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.b);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.p = {};
    this.s = {};
    const d = new Uint8Array(262144),
      r = rng(7),
      a = Uint8Array.from({ length: 65536 }, () => r() * 256),
      b = Uint8Array.from({ length: 65536 }, () => r() * 256),
      g = (v, x, y) => v[(x & 255) + (y & 255) * 256];
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 256; x++) {
        const i = (y * 256 + x) * 4;
        d[i] = g(a, x, y);
        d[i + 1] = g(b, x + 37, y + 17);
        d[i + 2] = g(a, x + 5, y + 90);
        d[i + 3] = g(b, x, y);
      }
    const t = (this.noise = gl.createTexture());
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.REPEAT],
      [gl.TEXTURE_WRAP_T, gl.REPEAT],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
  }
  prepare(...places) {
    for (const name of places) this.p[name] = new Program(WHOLE, source(name));
    return prepared(gl);
  }
  // items, back to front: { shape, world | flat, rim, shift, clip } ; frames: { world: { mid, size, eye, hot } }
  draw(W, H, K, res, t, papers, items, frames) {
    let n = 0;
    const data = [];
    for (const i of items) {
      i.box = box(i.shape);
      if (i.box[2] < -4 || i.box[0] > W + 4 || i.box[3] < -4 || i.box[1] > H + 4) {
        i.n = 0;
        continue;
      }
      i.at = n;
      for (const p of i.shape) {
        const q = p.gap ? p : solid(p),
          [x, y] = q[0];
        for (let j = 1; j < q.length - 1; j++) {
          data.push(x, y, q[j][0], q[j][1], q[j + 1][0], q[j + 1][1]);
          n += 3;
        }
      }
      i.n = n - i.at;
    }
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
    gl.enable(gl.STENCIL_TEST);
    gl.enable(gl.SCISSOR_TEST);
    const count = (i, x, y) => {
      gl.colorMask(false, false, false, false);
      gl.stencilFunc(gl.ALWAYS, 0, 255);
      gl.stencilOpSeparate(gl.FRONT, gl.KEEP, gl.KEEP, gl.INCR_WRAP);
      gl.stencilOpSeparate(gl.BACK, gl.KEEP, gl.KEEP, gl.DECR_WRAP);
      this.fill.set({ uShift: [x, y] });
      gl.drawArrays(gl.TRIANGLES, i.at, i.n);
      gl.colorMask(true, true, true, true);
    };
    const cut = (b, k, h) => {
      const x = Math.max(0, Math.floor(b[0] * k) - 4),
        y = Math.max(0, Math.floor(h - b[3] * k) - 4);
      gl.scissor(
        x,
        y,
        Math.max(1, Math.ceil(b[2] * k) + 5 - x),
        Math.max(1, Math.ceil(h - b[1] * k) + 5 - y),
      );
    };
    // first the places themselves, each only where something opens on to it
    const need = {};
    for (const i of items) if (i.n && i.world) (need[i.world] ||= []).push(i);
    this.used = Object.keys(need);
    for (const name in need) {
      const s = (this.s[name] ||= new Sheet('col')),
        w = Math.round(W * res),
        h = Math.round(H * res),
        f = frames[name];
      if (s.w !== w || s.h !== h) {
        s.size(w, h);
        if (s.rb) gl.deleteRenderbuffer(s.rb);
        s.rb = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, s.rb);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.STENCIL_INDEX8, w, h);
        gl.bindFramebuffer(gl.FRAMEBUFFER, s.f);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.STENCIL_ATTACHMENT, gl.RENDERBUFFER, s.rb);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, s.f);
      gl.viewport(0, 0, w, h);
      gl.scissor(0, 0, w, h);
      gl.stencilMask(255);
      gl.clearStencil(0);
      gl.clear(gl.STENCIL_BUFFER_BIT);
      gl.bindVertexArray(this.vao);
      this.fill.use({ uView: [W, H], uW: this.noise });
      const e = 1.7 / res,
        all = [1e9, 1e9, -1e9, -1e9];
      for (const i of need[name]) {
        for (const [x, y] of [
          [0, 0],
          [e, e],
          [-e, e],
          [e, -e],
          [-e, -e],
        ])
          count(i, x, y);
        all[0] = Math.min(all[0], i.box[0] - e);
        all[1] = Math.min(all[1], i.box[1] - e);
        all[2] = Math.max(all[2], i.box[2] + e);
        all[3] = Math.max(all[3], i.box[3] + e);
      }
      cut(all, res, h);
      gl.stencilFunc(gl.NOTEQUAL, 0, 255);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
      this.p[name].use({
        uRes: [w, h],
        uMid: [f.mid[0] * res, f.mid[1] * res],
        uS: f.size * res,
        uE: f.eye,
        uHot: f.hot || [0.18, -0.12],
        uT: t,
        uN: this.noise,
      });
      cover();
    }
    // then the sheets of paper, then every opening in them
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const h = Math.round(H * K);
    gl.viewport(0, 0, Math.round(W * K), h);
    gl.scissor(0, 0, Math.round(W * K), h);
    gl.stencilMask(255);
    gl.clear(gl.STENCIL_BUFFER_BIT);
    for (const [y0, y1, c] of papers) {
      const a = Math.max(0, Math.round(h - y1 * K)),
        b = Math.min(h, Math.round(h - y0 * K));
      if (b <= a) continue;
      gl.scissor(0, a, Math.round(W * K), b - a);
      gl.clearColor(...c, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindVertexArray(this.vao);
    this.fill.use({ uView: [W, H], uK: K, uW: this.noise });
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    for (const i of items) {
      if (!i.n) continue;
      const b = i.box.slice(),
        sh = i.shift || [0, 0],
        m = Math.max(Math.abs(sh[0]), Math.abs(sh[1])) + 2;
      b[0] -= m;
      b[1] -= m;
      b[2] += m;
      b[3] += m;
      if (i.within) {
        b[1] = Math.max(b[1], i.within[0]);
        b[3] = Math.min(b[3], i.within[1]);
        if (b[3] <= b[1]) continue;
      }
      cut(b, K, h);
      if (i.within) {
        const y = Math.max(0, Math.round(h - b[3] * K)),
          x = Math.max(0, Math.floor(b[0] * K));
        gl.scissor(x, y, Math.ceil(b[2] * K) - x + 1, Math.max(1, Math.round(h - b[1] * K) - y));
      }
      this.fill.set({ uClip: i.clip || [0, 0, 0, 0] });
      count(i, 0, 0);
      const paint = (o) => {
        this.fill.set(o);
        this.all();
      };
      if (i.rim && (sh[0] || sh[1])) {
        gl.stencilFunc(gl.NOTEQUAL, 128, 127);
        gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
        paint({ uMode: 0, uFlat: [...i.rim, 1], uShift: [0, 0] });
        gl.stencilMask(127);
        gl.bindVertexArray(this.vao);
        count(i, sh[0], sh[1]);
        gl.stencilMask(255);
        gl.stencilFunc(gl.LESS, 128, 255);
      } else gl.stencilFunc(gl.NOTEQUAL, 0, 255);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
      if (i.world) paint({ uMode: 1, uW: this.s[i.world], uShift: [0, 0] });
      else {
        if (i.flat.length > 3) gl.enable(gl.BLEND);
        paint({ uMode: 0, uFlat: [...i.flat, ...(i.flat.length > 3 ? [] : [1])], uShift: [0, 0] });
        gl.disable(gl.BLEND);
      }
      gl.clear(gl.STENCIL_BUFFER_BIT);
      gl.bindVertexArray(this.vao);
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.STENCIL_TEST);
  }
  all() {
    if (!this.big) {
      this.big = gl.createVertexArray();
      const b = gl.createBuffer();
      gl.bindVertexArray(this.big);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1e5, -1e5, 3e5, -1e5, -1e5, 3e5]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    }
    gl.bindVertexArray(this.big);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
