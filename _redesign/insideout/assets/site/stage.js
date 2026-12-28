/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The drawing machine: one ball, its shadow, the shade in its folds, the room behind it.
import { table, FOLDS } from './turn.js';
import * as G from './cloth.js';
const { sin, cos, min, max, hypot } = Math;
export const m3 = {
  mul: (a, b) => {
    const o = [];
    for (let c = 0; c < 3; c++)
      for (let r = 0; r < 3; r++)
        o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2];
    return o;
  },
  x: (a) => [1, 0, 0, 0, cos(a), sin(a), 0, -sin(a), cos(a)],
  y: (a) => [cos(a), 0, -sin(a), 0, 1, 0, sin(a), 0, cos(a)],
  z: (a) => [cos(a), sin(a), 0, -sin(a), cos(a), 0, 0, 0, 1],
  id: () => [1, 0, 0, 0, 1, 0, 0, 0, 1],
  on: (m, v) => [0, 1, 2].map((r) => m[r] * v[0] + m[3 + r] * v[1] + m[6 + r] * v[2]),
};
export const m4 = {
  mul: (a, b) => {
    const o = [];
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++) {
        let s = 0;
        for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
        o.push(s);
      }
    return o;
  },
  lens: (tx, ty, n, f, up = 0, side = 0) => [
    1 / tx,
    0,
    0,
    0,
    0,
    1 / ty,
    0,
    0,
    -side,
    -up,
    (f + n) / (n - f),
    -1,
    0,
    0,
    (2 * f * n) / (n - f),
    0,
  ],
  flat: (r, n, f) => [1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, 2 / (n - f), 0, 0, 0, (f + n) / (n - f), 1],
  look: (e, at, up) => {
    const z = unit(sub(e, at)),
      x = unit(cross(up, z)),
      y = cross(z, x);
    return [
      x[0],
      y[0],
      z[0],
      0,
      x[1],
      y[1],
      z[1],
      0,
      x[2],
      y[2],
      z[2],
      0,
      -dot(x, e),
      -dot(y, e),
      -dot(z, e),
      1,
    ];
  },
  inv: (m) => {
    const o = [],
      a = m;
    const n = 4,
      M = [...Array(4)].map((_, r) =>
        [...Array(4)].map((_, c) => a[c * 4 + r]).concat([0, 1, 2, 3].map((c) => +(c === r))),
      );
    for (let i = 0; i < n; i++) {
      let p = i;
      for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r;
      [M[i], M[p]] = [M[p], M[i]];
      const d = M[i][i];
      for (let c = 0; c < 8; c++) M[i][c] /= d;
      for (let r = 0; r < n; r++)
        if (r !== i) {
          const f = M[r][i];
          for (let c = 0; c < 8; c++) M[r][c] -= f * M[i][c];
        }
    }
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o.push(M[r][4 + c]);
    return o;
  },
};
export const sub = (a, b) => a.map((v, i) => v - b[i]),
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit = (a) => {
    const l = hypot(...a) || 1;
    return a.map((v) => v / l);
  };
export const LAMP = unit([-0.52, 0.66, 0.62]);
export function stage(gl, soft, compact) {
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float'))
    throw Error('no soft light here');
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic'),
    COLS = soft ? 108 : compact ? 198 : 300,
    ACROSS = soft ? 32 : compact ? 58 : 88,
    SH = soft ? 768 : compact ? 1024 : 2048;
  const jobs = [],
    prog = (v, f) => {
      const p = gl.createProgram();
      for (const [k, s] of [
        [gl.VERTEX_SHADER, v],
        [gl.FRAGMENT_SHADER, f],
      ]) {
        const o = gl.createShader(k);
        gl.shaderSource(o, s);
        gl.compileShader(o);
        gl.attachShader(p, o);
      }
      gl.linkProgram(p);
      const P = { p, u: {}, units: {} };
      jobs.push(P);
      return P;
    };
  const V = G.VERT(COLS),
    A = {
      back: prog(G.FULL, G.BACK),
      cloth: prog(V, G.CLOTH),
      depth: prog(V, G.DEPTH),
      thin: prog(V, G.THIN),
      shade: prog(G.FULL, G.SHADE),
      smooth: prog(G.FULL, G.SMOOTH),
      solid: prog(G.SOLID_V, G.SOLID),
      spark: prog(G.SPARK, G.SPARK_F),
      bright: prog(G.FULL, G.BRIGHT),
      blur: prog(G.FULL, G.BLUR),
      last: prog(G.FULL, G.LAST),
    };
  const ext = gl.getExtension('KHR_parallel_shader_compile');
  const ready = async () => {
    if (ext)
      while (jobs.some((j) => !gl.getProgramParameter(j.p, ext.COMPLETION_STATUS_KHR)))
        await new Promise((r) => setTimeout(r, 16));
    for (const j of jobs) {
      if (!gl.getProgramParameter(j.p, gl.LINK_STATUS))
        throw Error(
          [gl.getProgramInfoLog(j.p), ...gl.getAttachedShaders(j.p).map((s) => gl.getShaderInfoLog(s))]
            .join('\n')
            .slice(0, 900),
        );
      const n = gl.getProgramParameter(j.p, gl.ACTIVE_UNIFORMS);
      let t = 0;
      gl.useProgram(j.p);
      for (let i = 0; i < n; i++) {
        const a = gl.getActiveUniform(j.p, i),
          name = a.name.replace('[0]', ''),
          l = gl.getUniformLocation(j.p, a.name);
        j.u[name] = [l, a.type, a.size];
        if ([gl.SAMPLER_2D, gl.SAMPLER_2D_SHADOW].includes(a.type)) {
          gl.uniform1i(l, t);
          j.units[name] = t++;
        }
      }
    }
  };
  const set = (P, o) => {
    for (const k in o) {
      const u = P.u[k];
      if (!u) continue;
      const [l, t] = u,
        v = o[k];
      switch (t) {
        case gl.FLOAT:
          gl.uniform1f(l, v);
          break;
        case gl.INT:
          gl.uniform1i(l, v);
          break;
        case gl.FLOAT_VEC2:
          gl.uniform2fv(l, v);
          break;
        case gl.FLOAT_VEC3:
          gl.uniform3fv(l, v);
          break;
        case gl.FLOAT_VEC4:
          gl.uniform4fv(l, v);
          break;
        case gl.INT_VEC2:
          gl.uniform2iv(l, v);
          break;
        case gl.FLOAT_MAT3:
          gl.uniformMatrix3fv(l, false, v);
          break;
        case gl.FLOAT_MAT4:
          gl.uniformMatrix4fv(l, false, v);
          break;
        default:
          gl.activeTexture(gl.TEXTURE0 + P.units[k]);
          gl.bindTexture(gl.TEXTURE_2D, v);
      }
    }
  };
  const use = (P, o) => {
    gl.useProgram(P.p);
    set(P, o);
  };
  const tex = (w, h, inner, fmt, type, filter = gl.LINEAR, px = null) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, fmt, type, px);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, k, filter);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    return t;
  };
  const target = (w, h, depth, filter) => {
    const t = tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, filter),
      f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    let r = null;
    if (depth) {
      r = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, r);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r);
    }
    return {
      t,
      f,
      r,
      w,
      h,
      end() {
        gl.deleteTexture(t);
        gl.deleteFramebuffer(f);
        if (r) gl.deleteRenderbuffer(r);
      },
    };
  };
  const nothing = gl.createVertexArray(),
    ball = gl.createVertexArray();
  {
    gl.bindVertexArray(ball);
    const p = [],
      ix = [];
    for (let j = 0; j <= ACROSS; j++) for (let i = 0; i <= COLS; i++) p.push(i, j / ACROSS);
    for (let j = 0; j < ACROSS; j++)
      for (let i = 0; i < COLS; i++) {
        const a = j * (COLS + 1) + i,
          b = a + COLS + 1;
        ix.push(a, b, b + 1, a, b + 1, a + 1);
      }
    const vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(p), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
  }
  const COUNT = COLS * ACROSS * 6,
    tab = table(COLS),
    uTab = tex(tab.w, tab.h, gl.RGBA32F, gl.RGBA, gl.FLOAT, gl.NEAREST);
  let tabAt = -1;
  const zt = tex(SH, SH, gl.DEPTH_COMPONENT32F, gl.DEPTH_COMPONENT, gl.FLOAT, gl.NEAREST),
    zf = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, zf);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, zt, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  const cmp = gl.createSampler();
  for (const [k, v] of [
    [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
    [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.samplerParameteri(cmp, k, v);
  const shadowOn = (P) => {
      if ('uShade' in P.units) gl.bindSampler(P.units.uShade, cmp);
    },
    shadowOff = (P) => {
      if ('uShade' in P.units) gl.bindSampler(P.units.uShade, null);
    };
  let B = null,
    W = 0,
    H = 0,
    MS = soft ? 0 : min(compact ? 2 : 4, gl.getParameter(gl.MAX_SAMPLES));
  const size = (w, h) => {
    if (w === W && h === H) return;
    W = w;
    H = h;
    if (B) {
      for (const k of ['main', 'thin', 'ao', 'ao2']) B[k].end();
      B.glow.forEach((g) => g.end());
      gl.deleteFramebuffer(B.f);
      gl.deleteRenderbuffer(B.c);
      gl.deleteRenderbuffer(B.d);
    }
    B = {
      main: target(w, h),
      thin: target(max(1, w >> 1), max(1, h >> 1), true, gl.NEAREST),
      ao: target(max(1, w >> 1), max(1, h >> 1)),
      ao2: target(max(1, w >> 1), max(1, h >> 1)),
      glow: [2, 3, 4, 5].map((k) => target(max(1, w >> k), max(1, h >> k))),
    };
    B.f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, B.f);
    B.c = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, B.c);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, MS, gl.RGBA16F, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, B.c);
    B.d = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, B.d);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, MS, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, B.d);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw Error('no soft light here');
  };
  const plates = new WeakMap();
  const picture = (c, old, mip = true) => {
    const t = old || gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const size = plates.get(t);
    if (size?.w === c.width && size?.h === c.height)
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, c);
    else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, c);
      plates.set(t, { w: c.width, h: c.height });
    }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  };

  function solid(pos, nor, ix) {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    [pos, nor].forEach((a, i) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { v, n: ix.length };
  }
  const sv = gl.createVertexArray(),
    sb = gl.createBuffer();
  gl.bindVertexArray(sv);
  gl.bindBuffer(gl.ARRAY_BUFFER, sb);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const full = () => {
      gl.bindVertexArray(nothing);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    onto = (t, w = t.w, h = t.h) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.f);
      gl.viewport(0, 0, w, h);
    },
    cloth = () => {
      gl.bindVertexArray(ball);
      gl.drawElementsInstanced(gl.TRIANGLES, COUNT, gl.UNSIGNED_SHORT, 0, FOLDS);
    };

  function draw(s, canvasW, canvasH) {
    // s: everything about this moment
    if (s.turn !== tabAt) {
      tabAt = s.turn;
      tab.at(s.turn);
      gl.bindTexture(gl.TEXTURE_2D, uTab);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, tab.w, tab.h, gl.RGBA, gl.FLOAT, tab.px);
    }
    const shape = {
        uTab,
        uTurn: s.tip,
        uSpin: s.spin,
        uShape: s.shape,
        uDent: s.dent,
        uWob: s.wob,
        uTime: s.time,
        uSize: s.size,
        uRestA: s.restA,
        uRestB: s.restB,
      },
      lampVP = m4.mul(
        m4.flat(1.75, 0.5, 7.5),
        m4.look(
          s.lamp.map((v) => v * 4),
          [0, 0, 0],
          [0, 1, 0],
        ),
      );
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.depthMask(true);
    onto({ f: zf, w: SH, h: SH });
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.5, 3);
    use(A.depth, { ...shape, uVP: lampVP });
    cloth();
    gl.disable(gl.POLYGON_OFFSET_FILL);
    onto(B.thin);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    use(A.thin, { ...shape, uVP: s.VP, uView: s.view });
    cloth();
    gl.disable(gl.DEPTH_TEST);
    onto(B.ao);
    use(A.shade, { uThin: B.thin.t, uLens: [s.tan[0], s.tan[1], 1 / B.ao.w, 1 / B.ao.h], uShift: s.shift });
    full();
    for (const [a, b, st] of [
      [B.ao, B.ao2, [1 / B.ao.w, 0]],
      [B.ao2, B.ao, [0, 1 / B.ao.h]],
    ]) {
      onto(b);
      use(A.smooth, { uSrc: a.t, uThin: B.thin.t, uStep: st });
      full();
    }
    const room = {
      uWall: s.wall,
      uFloor: s.floor,
      uLamp: s.lamp,
      uEye: s.eye,
      uKey: s.key,
      uCard: s.card,
      uShade: zt,
      uShadeZ: zt,
      uLampVP: lampVP,
      uThinness: s.solid,
      uDown: s.down,
    };
    gl.bindFramebuffer(gl.FRAMEBUFFER, B.f);
    gl.viewport(0, 0, W, H);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.depthMask(false);
    use(A.back, { ...room, uInv: m4.inv(s.VP), uDisc: s.disc, uDiscCol: s.discCol, uRing: s.ring });
    shadowOn(A.back);
    full();
    shadowOff(A.back);
    gl.depthMask(true);
    gl.enable(gl.DEPTH_TEST);
    use(A.cloth, {
      ...shape,
      ...room,
      uVP: s.VP,
      uPx: [1 / W, 1 / H],
      uAO: B.ao.t,
      uPageA: s.page[0],
      uPageB: s.page[1],
      uArtA: s.art[0],
      uArtB: s.art[1],
      uPrintA: s.print[0],
      uPrintB: s.print[1],
      uHush: s.hush,
      uKind: s.kind,
      uPages: s.pages,
      uArts: s.arts,
      uRaise: s.raise,
      uStitch: s.stitch,
      uLoose: s.loose,
      uMid: s.mid,
      uSew: s.sew,
      uNear: s.near,
      uTile: [1, 0, s.thread, s.far],
      uCol: s.col,
      uCol2: s.col2,
    });
    if (s.holes) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    shadowOn(A.cloth);
    cloth();
    shadowOff(A.cloth);
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    if (s.solids.length) {
      gl.useProgram(A.solid.p);
      shadowOn(A.solid);
      for (const o of s.solids) {
        use(A.solid, { ...room, uVP: s.VP, uAt: o.at, uInk: o.ink, uStuff: o.stuff, uTwist: o.twist || 0 });
        gl.bindVertexArray(o.mesh.v);
        gl.drawElements(gl.TRIANGLES, o.mesh.n, gl.UNSIGNED_SHORT, 0);
      }
      shadowOff(A.solid);
    }
    if (s.sparks?.length) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.depthMask(false);
      use(A.spark, { uVP: s.VP, uPt: H * 0.06, uInk: s.sparkInk });
      gl.bindVertexArray(sv);
      gl.bindBuffer(gl.ARRAY_BUFFER, sb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(s.sparks), gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.POINTS, 0, s.sparks.length / 4);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, B.f);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, B.main.f);
    gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.invalidateFramebuffer?.(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    gl.disable(gl.DEPTH_TEST);
    let src = B.main;
    B.glow.forEach((g, i) => {
      onto(g);
      use(A.bright, { uSrc: src.t, uStep: [0.5 / g.w, 0.5 / g.h], uCut: i ? 0 : 1.15 });
      full();
      src = g;
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = B.glow.length - 1; i > 0; i--) {
      const a = B.glow[i],
        b = B.glow[i - 1];
      onto(b);
      use(A.blur, { uSrc: a.t, uMore: none_, uStep: [1 / a.w, 1 / a.h], uMix: 1 });
      full();
    }
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvasW, canvasH);
    use(A.last, {
      uSrc: B.main.t,
      uGlow: B.glow[0].t,
      uPx: [1 / W, 1 / H],
      uGrain: s.still ? 0 : (s.time * 60) % 97,
      uVig: 0.5,
    });
    full();
  }
  const none_ = tex(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST, new Uint8Array(4));
  return { ready, size, draw, picture, solid, none: none_, gl, tris: () => (COUNT / 3) * FOLDS * 3 };
}
