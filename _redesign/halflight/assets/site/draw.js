/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lays every picture down in one pass: bodies, leaves, outlines and sky, then the pencil strokes, then the paint.
import { program, texture, depthMap, M, rng, noise, clamp, add } from './gl.js';
import * as K from './look.js';
import { sides, strokes, place, away } from './lots.js';
const { LAMPS } = K,
  L6 = LAMPS;
export class Draw {
  constructor(cv, keep) {
    const gl = (this.gl = cv.getContext('webgl2', {
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: !!keep,
    }));
    this.cv = cv;
    gl.getExtension('KHR_parallel_shader_compile');
    gl.getExtension('EXT_color_buffer_float');
    const none = 'void main(){}',
      body = ['aP', 'aN', 'aUV', 'aC', 'aBone', 'aX'],
      line = ['aT', 'aA', 'aB', 'aC', 'aN', 'aQ', 'aBone', 'aK'],
      dab = ['aT', 'aP', 'aD', 'aN', 'aS', 'aC', 'aQ', 'aBone', 'aO'],
      leaf = ['aV', 'aP', 'aN', 'aD', 'aS'];
    this.P = {
      body: program(gl, K.BODY_V, K.BODY_F, body),
      hull: program(gl, K.BODY_V, K.HULL_F, body),
      depth: program(gl, K.DEPTH_V, K.DEPTH_F, body),
      line: program(gl, K.LINE_V, K.LINE_F, line),
      dab: program(gl, K.DAB_V, K.DAB_F, dab),
      leaf: program(gl, K.LEAF_V, K.LEAF_F, leaf),
      leafd: program(gl, K.LEAF_V, none, leaf),
      sky: program(gl, K.SKY_V, K.SKY_F),
    };
    this.noise = this.grain();
    const small = Math.min(innerWidth, innerHeight) < 600;
    this.maps = {
      sun: depthMap(gl, small ? 1792 : 3000),
      mir: depthMap(gl, small ? 896 : 1400),
      lamp: depthMap(gl, small ? 1536 : 2600),
    };
    this.bones = texture(gl, 3, 256, {
      inside: gl.RGBA32F,
      format: gl.RGBA,
      type: gl.FLOAT,
      wrap: gl.CLAMP_TO_EDGE,
      near: true,
    });
    this.boneData = new Float32Array(256 * 12);
    this.empty = gl.createVertexArray();
    this.sett = texture(gl, 1, 1, { data: new Uint8Array([128, 200, 0, 255]) });
    this.name = texture(gl, 1, 1, { data: new Uint8Array([0, 0, 0, 0]) });
    this.sets = [];
    this.leafSets = [];
    this.tris = 0;
    this.calls = 0;
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  grain() {
    const N = 256,
      d = new Uint8Array(N * N * 4),
      r = rng(77),
      w = new Float32Array(N * N).map(() => r()),
      at = (x, y) => w[(y & 255) * N + (x & 255)];
    const o = (x, y, s, f, n) => {
      let k = 0.5,
        v = 0,
        t = 0;
      for (let i = 0; i < n; i++) {
        v += k * noise((x * f) / N, (y * f) / N, s + i, f);
        t += k;
        f *= 2;
        k *= 0.54;
      }
      return v / t;
    };
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const i = (y * N + x) * 4,
          a = o(x, y, 1, 8, 5),
          b = o(x, y, 21, 8, 5),
          g = (at(x, y) * 2 + at(x + 1, y) + at(x, y + 1) + at(x - 1, y) + at(x, y - 1)) / 6,
          tooth = o(x, y, 41, 64, 2);
        d[i] = clamp((a - 0.5) * 1.55 + 0.5) * 255;
        d[i + 1] = clamp((b - 0.5) * 1.55 + 0.5) * 255;
        d[i + 2] = clamp((g * 0.55 + tooth * 0.45 - 0.5) * 1.9 + 0.5) * 255;
        d[i + 3] = at(x, y) * 255;
      }
    this.grainData = d;
    return texture(this.gl, N, N, { data: d, mips: true });
  }
  // the same grain, read on this side of the wire
  sample(u, v, c) {
    const d = this.grainData,
      x = u * 256 - 0.5,
      y = v * 256 - 0.5,
      i = Math.floor(x),
      j = Math.floor(y),
      a = x - i,
      b = y - j,
      g = (p, q) => d[((q & 255) * 256 + (p & 255)) * 4 + c] / 255;
    return (
      (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b
    );
  }
  worn(x, y) {
    return (
      this.sample(x * 0.041 + 0.37, y * 0.041 + 0.37, 1) + (this.sample(x * 0.33, y * 0.33, 0) - 0.5) * 0.1
    );
  }
  wobble(x, z, i) {
    return (
      (this.sample(x * 0.011 + i * 0.37, z * 0.011 + i * 0.37, 0) - 0.5) * 1.5 +
      (this.sample(x * 0.045 + i, z * 0.045 + i, 1) - 0.5) * 0.34
    );
  }
  heights(d, n) {
    this.gl.deleteTexture(this.sett);
    this.sett = texture(this.gl, n, n, { data: d, mips: true });
  }
  letters(c) {
    const gl = this.gl;
    gl.deleteTexture(this.name);
    this.name = texture(gl, c.cw, c.ch, {
      data: c.data,
      inside: gl.R16F,
      format: gl.RED,
      type: gl.FLOAT,
      wrap: gl.CLAMP_TO_EDGE,
    });
  }
  discard(s) {
    const gl = this.gl;
    for (const v of [s.body, s.line, s.dab, s.vao]) if (v) gl.deleteVertexArray(v);
    for (const b of s.bufs || []) gl.deleteBuffer(b);
    this.sets.splice(this.sets.indexOf(s), 1);
  }
  clear() {
    const gl = this.gl;
    for (const s of [...this.sets, ...this.leafSets]) {
      for (const v of [s.body, s.line, s.dab, s.vao]) if (v) gl.deleteVertexArray(v);
      (s.bufs || []).forEach((b) => gl.deleteBuffer(b));
    }
    this.sets = [];
    this.leafSets = [];
  }
  // sends one finished heap of things to the card
  load(mk, o = {}) {
    const gl = this.gl,
      S = { on: true, parts: [], lines: [], dabs: [], ...o };
    S.bufs = [];
    const vbo = (b, t = gl.ARRAY_BUFFER) => {
        const o = gl.createBuffer();
        S.bufs.push(o);
        gl.bindBuffer(t, o);
        gl.bufferData(t, b, gl.STATIC_DRAW);
        return o;
      },
      on = (i, n, t, norm, st, off, div = 0) => {
        gl.enableVertexAttribArray(i);
        if (norm === null) gl.vertexAttribIPointer(i, n, t, st, off);
        else gl.vertexAttribPointer(i, n, t, norm, st, off);
        if (div) gl.vertexAttribDivisor(i, div);
      };
    if (mk.idx.length + mk.idr.length) {
      S.body = gl.createVertexArray();
      gl.bindVertexArray(S.body);
      vbo(mk.body.bytes());
      on(0, 3, gl.FLOAT, false, 32, 0);
      on(1, 4, gl.BYTE, true, 32, 12);
      on(2, 2, gl.FLOAT, false, 32, 16);
      on(3, 4, gl.UNSIGNED_BYTE, true, 32, 24);
      on(4, 1, gl.UNSIGNED_SHORT, null, 32, 28);
      on(5, 2, gl.UNSIGNED_BYTE, null, 32, 30);
      const { order, lots } = sides(mk.body, mk.idx, mk.idr, mk.with);
      S.parts = lots;
      vbo(order, gl.ELEMENT_ARRAY_BUFFER);
    }
    if (mk.lines.n) {
      const t = [];
      for (let i = 0; i <= 3; i++) t.push(i / 3, -1, i / 3, 1);
      for (let i = 0; i <= 2; i++) t.push(i / 2, -1, i / 2, 1);
      /* a stroke in three parts, and one in two parts for far away */ const T = vbo(new Float32Array(t)),
        { data, lots } = strokes(mk.lines, {
          points: [3, 0, 6],
          normal: 36,
          bone: 44,
          size: () => 0.05,
          rank: (h, i) => (h.u[i * 52 + 46] ? 0 : h.u[i * 52 + 42] ? 2 : 1),
          whole: mk.with,
        });
      S.lines = lots;
      S.line = gl.createVertexArray();
      gl.bindVertexArray(S.line);
      gl.bindBuffer(gl.ARRAY_BUFFER, T);
      on(0, 2, gl.FLOAT, false, 8, 0);
      S.lineB = vbo(data);
      S.lineAt = (s) => {
        on(1, 3, gl.FLOAT, false, 52, s, 1);
        on(2, 3, gl.FLOAT, false, 52, s + 12, 1);
        on(3, 3, gl.FLOAT, false, 52, s + 24, 1);
        on(4, 4, gl.BYTE, true, 52, s + 36, 1);
        on(5, 4, gl.UNSIGNED_BYTE, true, 52, s + 40, 1);
        on(6, 1, gl.UNSIGNED_SHORT, null, 52, s + 44, 1);
        on(7, 3, gl.UNSIGNED_BYTE, null, 52, s + 46, 1);
      };
    }
    if (mk.dabs.n) {
      const t = [];
      for (let i = 0; i <= 2; i++) t.push(i / 2, 0, i / 2, 1);
      const T = vbo(new Float32Array(t)),
        { data, lots } = strokes(mk.dabs, {
          points: [0],
          normal: 16,
          bone: 36,
          size: (h, i) => Math.hypot(h.f[i * 11 + 5], h.f[i * 11 + 6]) / 2 + 0.05,
          rank: (h, i) => (h.u[i * 44 + 33] ? 1 : 0),
          whole: mk.with,
        });
      S.dabs = lots;
      S.dab = gl.createVertexArray();
      gl.bindVertexArray(S.dab);
      gl.bindBuffer(gl.ARRAY_BUFFER, T);
      on(0, 2, gl.FLOAT, false, 8, 0);
      S.dabB = vbo(data);
      S.dabAt = (s) => {
        on(1, 3, gl.FLOAT, false, 44, s, 1);
        on(2, 4, gl.BYTE, true, 44, s + 12, 1);
        on(3, 4, gl.BYTE, true, 44, s + 16, 1);
        on(4, 2, gl.FLOAT, false, 44, s + 20, 1);
        on(5, 4, gl.UNSIGNED_BYTE, true, 44, s + 28, 1);
        on(6, 4, gl.UNSIGNED_BYTE, true, 44, s + 32, 1);
        on(7, 1, gl.UNSIGNED_SHORT, null, 44, s + 36, 1);
        on(8, 1, gl.UNSIGNED_BYTE, null, 44, s + 40, 1);
      };
    }
    gl.bindVertexArray(null);
    this.sets.push(S);
    return S;
  }
  // shapes: a leaf from close by, from further off, as a shadow, and from very far off: [x, y, how far from the edge] three at a time
  leaves(shapes, L, col) {
    const gl = this.gl,
      bytes = L.bytes(),
      n = L.a.length,
      box = { lo: [99, 99, 99], hi: [-99, -99, -99] };
    for (const [p] of L.a)
      for (let a = 0; a < 3; a++) {
        box.lo[a] = Math.min(box.lo[a], p[a]);
        box.hi[a] = Math.max(box.hi[a], p[a]);
      }
    const S = { col, n, box, v: [] };
    let first = 0;
    for (const s of shapes) {
      S.v.push([first, s.length / 3]);
      first += s.length / 3;
    }
    const buf = (b, i, k, t, norm, st, off, div) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, k, t, norm, st, off);
      gl.vertexAttribDivisor(i, div);
    };
    S.vao = gl.createVertexArray();
    gl.bindVertexArray(S.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(shapes.flat()), gl.STATIC_DRAW);
    buf(0, 0, 3, gl.FLOAT, false, 12, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.STATIC_DRAW);
    buf(0, 1, 3, gl.FLOAT, false, 36, 0, 1);
    buf(0, 2, 4, gl.BYTE, true, 36, 12, 1);
    buf(0, 3, 4, gl.BYTE, true, 36, 16, 1);
    buf(0, 4, 4, gl.FLOAT, false, 36, 20, 1);
    gl.bindVertexArray(null);
    this.leafSets.push(S);
    return S;
  }
  bone(i, m) {
    const d = this.boneData,
      o = i * 12;
    for (let r = 0; r < 3; r++) {
      d[o + r * 4] = m[r];
      d[o + r * 4 + 1] = m[4 + r];
      d[o + r * 4 + 2] = m[8 + r];
      d[o + r * 4 + 3] = m[12 + r];
    }
  }
  // everything the light can hit, seen from where the light is
  // is any part of a box of air in front of this lens
  sees(m, z) {
    const out = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 8; i++) {
      const p = [
          i & 1 ? z.hi[0] + 0.4 : z.lo[0] - 0.4,
          i & 2 ? z.hi[1] + 0.4 : z.lo[1] - 0.4,
          i & 4 ? z.hi[2] + 0.4 : z.lo[2] - 0.4,
        ],
        w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15],
        x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
        y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13];
      out[0] += x < -w;
      out[1] += x > w;
      out[2] += y < -w;
      out[3] += y > w;
      out[4] += w <= 0;
      out[5] += m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14] > w;
    }
    return !out.some((n) => n === 8);
  }
  // the triangles of the lots that pass `ok`, neighbours in one go. kinds: f the flat ones, r the round ones
  tri(parts, ok, kinds = ['f', 'r']) {
    let from = 0,
      n = 0;
    const flush = () => {
      if (!n) return;
      this.gl.drawElements(this.gl.TRIANGLES, n, this.gl.UNSIGNED_INT, from * 4);
      this.tris += n / 3;
      this.calls++;
    };
    for (const k of kinds)
      for (const z of parts) {
        const [at, many] = z[k];
        if (!many || !ok(z)) continue;
        if (at !== from + n) {
          flush();
          from = at;
          n = 0;
        }
        n += many;
      }
    flush();
  }
  // strokes: [first, how many] of each lot, neighbours in one go. at(): from where the card reads them
  rows(list, at, stride, first, corners) {
    let from = 0,
      n = 0;
    const flush = () => {
      if (!n) return;
      at(from * stride);
      this.gl.drawArraysInstanced(this.gl.TRIANGLE_STRIP, first, corners, n);
      this.tris += n * (corners - 2);
      this.calls++;
    };
    for (const [p, many] of list) {
      if (p !== from + n) {
        flush();
        from = p;
        n = 0;
      }
      n += many;
    }
    flush();
  }
  dark(m, prog, leaves, s, skip) {
    const gl = this.gl;
    prog.depth.use().set({ uVP: m, uBones: 6 });
    for (const S of this.sets)
      if (S.on && S.body && S.casts !== false) {
        gl.bindVertexArray(S.body);
        this.tri(S.parts, (z) => !(skip && z.right) && this.sees(m, z));
      }
    if (leaves) {
      prog.leafd.use().set({ ...s, uVP: m, uDepth: 1, uLampy: 0 });
      for (const S of this.leafSets)
        if (this.sees(m, S.box)) {
          gl.bindVertexArray(S.vao);
          gl.drawArraysInstanced(gl.TRIANGLES, ...S.v[2], S.n);
          this.tris += (S.v[2][1] / 3) * S.n;
          this.calls++;
        }
    }
  }
  frame(st) {
    const { gl, P, maps } = this,
      W = this.cv.width,
      H = this.cv.height;
    this.tris = this.calls = 0;
    for (const s of this.sets)
      if (s.on) for (const z of [...s.parts, ...s.lines, ...s.dabs]) if (z.moves) place(z, this.boneData);
    [this.noise, null, null, null, this.name, this.sett, this.bones].forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
    });
    gl.activeTexture(gl.TEXTURE6);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 3, 256, gl.RGBA, gl.FLOAT, this.boneData);
    const view = M.look(st.eye, st.at, st.up),
      asp = W / H,
      fov = st.fov,
      vp = M.mul(M.lens(fov, asp, 0.25, 260), view);
    this.vp = vp;
    this.view = view;
    this.focal = H / 2 / Math.tan(fov / 2);
    const bias = [0.5, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0.5, 0, 0.5, 0.5, 0.5, 1],
      S = {
        uEye: st.eye,
        uFocal: this.focal,
        uPx: st.px,
        uT: st.t,
        uNoise: 0,
        uSh: 1,
        uMSh: 2,
        uLSh: 3,
        uName: 4,
        uSett: 5,
        uBones: 6,
        uNameAt: st.nameAt,
        uKey: [...st.key, st.isSun ? 1 : 0],
        uKeyOn: st.keyOn ? 1 : 0,
        uCloud: st.clouds.flat(),
        uMir: st.mir,
        uMirS: st.mirS,
        uLP: st.lampP,
        uLD: st.lampD,
        uNight: st.night,
        uSwap: 0,
        uBlast: st.blast,
        uVP: vp,
        uSunC: st.sunC,
        uSkyC: st.skyC,
        uExp: st.exp,
        uDraw: st.draw,
        uMoonOn: st.isSun ? 0 : st.keyOn ? 1 : 0,
        uView: [W, H],
        uZen: st.zen,
        uHor: st.hor,
        uGlow: st.glow,
      };
    // the shadows, one map for each light
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.colorMask(false, false, false, false);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.disable(gl.CULL_FACE);
    gl.polygonOffset(1.4, 2);
    const into = (m, x, y, w, h) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, m.f);
      gl.viewport(x, y, w, h);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(x, y, w, h);
      gl.clear(gl.DEPTH_BUFFER_BIT);
    };
    const rest = this.moonMap && !st.isSun && this.count % 2;
    /* moonlight hardly moves, so its shadows are drawn every other time */ this.moonMap =
      st.keyOn && !st.isSun;
    if (st.keyOn && rest && !st.all) S.uShM = this.shm;
    else if (st.keyOn) {
      const was = this.tris,
        c = st.shadeAt,
        k = add(c, st.key, 70),
        m = M.mul(
          M.flat(st.shadeR, 5, 135),
          M.look(k, c, Math.abs(st.key[1]) > 0.98 ? [0, 0, 1] : [0, 1, 0]),
        );
      S.uShM = this.shm = M.mul(bias, m);
      into(maps.sun, 0, 0, maps.sun.s, maps.sun.s);
      this.dark(m, P, true, S, st.skip);
      if (st.all && !st.isSun) this.tris -= (this.tris - was) / 2;
    }
    if (st.mir[3] > 0) {
      const m = M.mul(
        M.lens(st.mirFov, 1, 1, 90),
        M.look(st.mir, st.mirTo, [Math.sin(st.mirTurn), Math.cos(st.mirTurn), 0]),
      );
      S.uMShM = this.mm = M.mul(bias, m);
      into(maps.mir, 0, 0, maps.mir.s, maps.mir.s);
      this.dark(m, P, true, S);
    }
    let lamps = 0;
    if (st.lampOn) {
      this.lm = this.lm || new Float32Array(16 * L6);
      const w = Math.floor(maps.lamp.s / 3),
        h = Math.floor(maps.lamp.s / 2);
      for (let i = 0; i < L6; i++) {
        if (st.lampP[i * 4 + 3] <= 0) {
          this.lampDone && (this.lampDone[i] = 0);
          continue;
        }
        this.lampDone = this.lampDone || [];
        if (this.lampDone[i] && (this.count + i) % 3 && !st.all) continue;
        this.lampDone[i] = 1;
        const p = [0, 1, 2].map((k) => st.lampP[i * 4 + k]),
          d = [0, 1, 2].map((k) => st.lampD[i * 4 + k]),
          m = M.mul(
            M.lens(2.4, 1, 0.12, 12),
            M.look(p, add(p, d), Math.abs(d[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]),
          );
        this.lm.set(M.mul(bias, m), i * 16);
        into(maps.lamp, (i % 3) * w, Math.floor(i / 3) * h, w, h);
        const was = this.tris;
        this.dark(m, P, true, S);
        lamps += this.tris - was;
      }
      S.uLM = this.lm;
      if (st.all)
        this.tris -=
          (lamps * 2) / 3; /* what a moving picture costs: a third of the lamps are done each time */
    }
    this.count = (this.count || 0) + 1;
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.colorMask(true, true, true, true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    [maps.sun, maps.mir, maps.lamp].forEach((m, i) => {
      gl.activeTexture(gl.TEXTURE1 + i);
      gl.bindTexture(gl.TEXTURE_2D, m.t);
    });
    for (const s of this.sets)
      for (const z of [...s.parts, ...s.lines, ...s.dabs]) {
        z.seen = s.on && this.sees(vp, z) && !(z.from >= 0 && away(z, st.eye));
        let d = 0;
        for (let a = 0; a < 3; a++) d += Math.max(z.lo[a] - st.eye[a], 0, st.eye[a] - z.hi[a]) ** 2;
        z.ppm = this.focal / st.px / Math.max(0.1, Math.sqrt(d)) / (st.thin || 1);
        if (z.moves) z.ppm = Math.min(st.crowd, z.ppm * 1.7);
      }
    gl.clearColor(0.95, 0.93, 0.88, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const body = (p, set, round) => {
      p.use().set(set);
      for (const s of this.sets)
        if (s.on && s.body) {
          gl.bindVertexArray(s.body);
          this.tri(s.parts, (z) => z.seen, round ? ['r'] : undefined);
        }
    };
    gl.colorMask(false, false, false, false);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1, 2);
    body(P.depth, { uVP: vp, uBones: 6 });
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.colorMask(true, true, true, true);
    body(P.body, { ...S, uHull: 0 });
    P.leaf.use().set({ ...S, uDepth: 0, uLampy: st.lampOn ? 1 : 0 });
    for (const s of this.leafSets)
      if (this.sees(vp, s.box)) {
        P.leaf.set({ uLeaf: s.col });
        gl.bindVertexArray(s.vao);
        const c = [0, 1, 2].map((a) => (s.box.lo[a] + s.box.hi[a]) / 2 - st.eye[a]),
          ppm = this.focal / st.px / Math.hypot(...c),
          v = s.v[ppm > 110 ? 0 : ppm > 44 ? 1 : 3];
        gl.drawArraysInstanced(gl.TRIANGLES, ...v, s.n);
        this.tris += (v[1] / 3) * s.n;
        this.calls++;
      }
    body(P.hull, { ...S, uHull: 2.1 }, true);
    gl.depthMask(false);
    P.sky.use().set({ ...S, uInv: inverse(vp) });
    gl.bindVertexArray(this.empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.calls++;
    gl.enable(gl.BLEND);
    P.line.use().set(S);
    for (const s of this.sets)
      if (s.on && s.line) {
        gl.bindVertexArray(s.line);
        gl.bindBuffer(gl.ARRAY_BUFFER, s.lineB);
        /* from far away a place is drawn with fewer strokes. They come one by one as you get closer */ const near =
            [],
          far = [];
        for (const z of s.lines) {
          if (!z.seen) continue;
          const [always, most, fine] = z.rank,
            n =
              always +
              (z.ppm > 90
                ? most + ((fine * Math.min(1, (z.ppm - 90) / 50)) | 0)
                : (most * Math.max(0.4, z.ppm / 90)) | 0);
          if (n) (z.ppm < 85 ? far : near).push([z.from, n]);
        }
        this.rows(near, s.lineAt, 52, 0, 8);
        this.rows(far, s.lineAt, 52, 8, 6);
      }
    if (st.lampOn) {
      P.dab.use().set(S);
      for (const s of this.sets)
        if (s.on && s.dab) {
          gl.bindVertexArray(s.dab);
          gl.bindBuffer(gl.ARRAY_BUFFER, s.dabB);
          const list = [];
          for (const z of s.dabs) {
            if (!z.seen) continue;
            const n = (z.rank[0] + z.rank[1] * Math.min(1, Math.max(0.4, z.ppm / 60))) | 0;
            if (n) list.push([z.from, n]);
          }
          this.rows(list, s.dabAt, 44, 0, 6);
        }
    }
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
  }
}
export function inverse(m) {
  const a = [0, 1, 2, 3].map((r) =>
    [0, 1, 2, 3].map((c) => m[c * 4 + r]).concat([0, 1, 2, 3].map((c) => +(c === r))),
  );
  for (let i = 0; i < 4; i++) {
    let p = i;
    for (let r = i + 1; r < 4; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r;
    [a[i], a[p]] = [a[p], a[i]];
    const v = a[i][i];
    for (let c = 0; c < 8; c++) a[i][c] /= v;
    for (let r = 0; r < 4; r++)
      if (r !== i) {
        const f = a[r][i];
        for (let c = 0; c < 8; c++) a[r][c] -= f * a[i][c];
      }
  }
  const o = [];
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o.push(a[r][4 + c]);
  return o;
}
