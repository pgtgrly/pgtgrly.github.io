/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The photograph. One place is drawn many times, each time lit from one point of the sun or one patch of sky and through a slightly
// different part of the lens; added up, that gives soft shadows, shafts in the mist and a real blur. It keeps what it knows of every
// point (how far, which way it faces, what it is, where on its own surface) so that later things can happen on the bark and not on the screen.
import { HEAD, QUAD, NOISE, KINDS } from './stuff.js';
import { EDGE, AVERAGE } from './mind.js';
import { rng } from './kit/shape.js';
import { M4, norm, cross, frame } from './see.js';
const LIGHT = `uniform vec3 uL, uLc, uEye, uGap, uPool, uAmb; uniform float uSun, uMist; uniform mat4 uSM; uniform sampler2DShadow tS; uniform sampler2D tG;
float leaves(vec3 P, vec3 L) { vec2 q = P.xz + L.xz / max(L.y, .1) * 9.; float open = smoothstep(uPool.z, uPool.z * .45, length((P.xz - uPool.xy) * vec2(1., 1.2))); float a = textureLod(tG, q * .105, 1.).r, b = textureLod(tG, q * .043 + .37, 0.).r; return mix(a * b, mix(a, 1., .5) * mix(b, 1., .35), open); }
float shade_(vec3 P) { vec4 s = uSM * vec4(P, 1.); vec3 c = s.xyz * .5 + .5; if (any(greaterThan(abs(c - .5), vec3(.497)))) return 1.; return texture(tS, c); }
vec3 sky(vec3 P, vec3 L) { vec2 q = P.xz + L.xz / max(L.y, .06) * 9.; float open = smoothstep(uGap.z * 1.5, uGap.z * .35, length(q - uGap.xy)); return mix(vec3(.13, .155, .115), vec3(.92, 1.0, 1.14), open) + vec3(.30, .30, .22) * smoothstep(.35, .0, L.y); }
// what is meant to be found lies in the one gap the sun has
vec3 reach(vec3 P, float found) { float v = shade_(P); return uSun > .5 ? uLc * mix(v, 1., found * .3) * mix(leaves(P, uL), .8, found) : sky(P, uL) * uLc * v; }
`;
const SHADE =
  `layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2; ` +
  LIGHT +
  `
void main() { Mat m = look(); vec3 V = normalize(uEye - vP), n = m.n; float thin = max(m.tr.r, m.tr.g); if (dot(n, V) < 0.) { n = -n; } float d = dot(n, uL); vec3 li = reach(vP + n * .004 + uL * (thin > .01 ? .010 : .004), FOUND); vec3 c = (m.al * max(d, 0.) + m.tr * max(-d, 0.) * .8) * li; vec3 H = normalize(uL + V); float a = m.ro * m.ro, a2 = a * a, nh = max(dot(n, H), 0.), k = nh * nh * (a2 - 1.) + 1., F = .04 + .96 * pow(1. - clamp(dot(V, H), 0., 1.), 5.); c += li * min(a2 / (k * k * 3.1416) * F * m.sp * max(d, 0.) * .8, uSun > .5 ? 5. : 1.2);
  if (uSun < .5) c += m.al * uAmb * (.65 - .35 * n.y) * li.g; o0 = vec4(c + EM * 2., distance(vP, uEye)); o1 = vec4(m.s, m.id, RN > 0. ? RN : vI.x); o2 = vec4(n * .5 + .5, 1.); }`;
const ADD =
  HEAD +
  LIGHT +
  `in vec2 uv; layout(location=0) out vec4 o; uniform sampler2D tC; uniform mat3 uRay; uniform float uK, uFar; uniform vec4 uFog; uniform sampler2D uN; uniform vec3 uGlow;
void main() { vec4 c = texelFetch(tC, ivec2(gl_FragCoord.xy), 0); vec3 rd = normalize(uRay * vec3(uv * 2. - 1., 1.)); bool gone = c.a <= 0.; float D = gone ? uFar : c.a; vec3 back = vec3(0.);
  if (gone) { float az = atan(rd.x, -rd.z); vec4 n = textureLod(uN, vec2(az * 6. / TAU, rd.y * .9), 1.), t = textureLod(uN, vec2(az * 19. / TAU, rd.y * .05), 1.); float hole = smoothstep(.50, .72, n.r * .7 + n.b * .3 + .16 * smoothstep(-.1, .5, rd.y)); float trunk = smoothstep(.50, .60, t.g); back = mix(vec3(.055, .070, .040), vec3(.62, .70, .60), hole * .55) * (1. - .75 * trunk); if (rd.y > .3) { n = textureLod(uN, rd.xz / rd.y * .4, 2.); back = mix(back, vec3(.62, .78, .98) * (.30 + .22 * n.a), smoothstep(.3, .75, rd.y)); } back *= uSun > .5 ? vec3(0.) : uLc * 1.2; }
  float T = exp(-D * uFog.x); vec3 s = (gone ? back : c.rgb) * T; float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy + uK * 5.588, vec2(.06711056, .00583715))) + uK * .618), step_ = min(D, 15.) / 8.; vec3 f = vec3(0.); float ph = uSun > .5 ? .35 + 2.6 * pow(max(dot(rd, uL), 0.), 5.) : .75;
  for (int i = 0; i < 8; i++) { float t = (float(i) + j) * step_; vec3 P = uEye + rd * t; float den = uFog.x * exp(-max(P.y - .1, 0.) * uFog.y) * (.55 + .9 * textureLod(uN, P.xz * .06 + P.y * .05, 0.).a); if (uMist > 0.) den *= mix(.16, 1., smoothstep(uMist * .8, uMist * 1.5, t)); f += reach(P, 0.) * den * step_ * exp(-t * uFog.x) * ph; }
  s += f * uFog.z * uGlow; o = vec4(s * uFog.w, gone ? 0. : 1.); }`;
const SHUT = `#version 300 es
precision highp float; void main() {}`;
const KEEP =
  HEAD +
  `in vec2 uv; out vec4 o; uniform sampler2D t; uniform float k; void main() { o = vec4(texture(t, uv).rgb * k, 1.); }`;

export function makeLight(gl, { big = 2048 } = {}) {
  const T2 = gl.TEXTURE_2D,
    U = new Map();
  gl.getExtension('EXT_color_buffer_float');
  gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('OES_texture_float_linear');
  const fast = gl.getExtension('KHR_parallel_shader_compile');
  const make = (v, f, tag = '') => {
    const p = gl.createProgram(),
      S = [
        [gl.VERTEX_SHADER, v],
        [gl.FRAGMENT_SHADER, f],
      ].map(([t, s]) => {
        const h = gl.createShader(t);
        gl.shaderSource(h, s);
        gl.compileShader(h);
        gl.attachShader(p, h);
        return h;
      });
    gl.linkProgram(p);
    p.S = S;
    p.tag = tag;
    return p;
  };
  const done = (p) => !fast || p.ok || gl.getProgramParameter(p, fast.COMPLETION_STATUS_KHR);
  const use = (p) => {
    if (!p.ok) {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw Error(p.tag + ' ' + p.S.map((s) => gl.getShaderInfoLog(s)).join(' ') + gl.getProgramInfoLog(p));
      for (const shader of p.S) {
        gl.detachShader(p, shader);
        gl.deleteShader(shader);
      }
      p.S = null;
      p.ok = 1;
      const m = {};
      U.set(p, m);
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
        const u = gl.getActiveUniform(p, i),
          k = u.name.replace('[0]', '');
        m[k] = [gl.getUniformLocation(p, u.name), u.type, u.size];
      }
    }
    gl.useProgram(p);
  };
  const set = (p, o) => {
    const m = U.get(p);
    for (const k in o) {
      const u = m[k];
      if (!u) continue;
      const v = o[k];
      switch (u[1]) {
        case gl.FLOAT:
          u[2] > 1 ? gl.uniform1fv(u[0], v) : gl.uniform1f(u[0], v);
          break;
        case gl.FLOAT_VEC2:
          gl.uniform2fv(u[0], v);
          break;
        case gl.FLOAT_VEC3:
          gl.uniform3fv(u[0], v);
          break;
        case gl.FLOAT_VEC4:
          gl.uniform4fv(u[0], v);
          break;
        case gl.FLOAT_MAT4:
          gl.uniformMatrix4fv(u[0], false, v);
          break;
        case gl.FLOAT_MAT3:
          gl.uniformMatrix3fv(u[0], false, v);
          break;
        default:
          gl.uniform1i(u[0], v);
      }
    }
  };
  const tex = (
    w,
    h,
    inner,
    fmt,
    type,
    { data = null, wrap = gl.CLAMP_TO_EDGE, near = false, mip = false } = {},
  ) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(T2, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(T2, 0, inner, w, h, 0, fmt, type, data);
    gl.texParameteri(T2, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(T2, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(T2, gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(
      T2,
      gl.TEXTURE_MIN_FILTER,
      near ? gl.NEAREST : mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
    );
    t.w = w;
    t.h = h;
    return t;
  };
  const fbo = (ts, depth) => {
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    ts.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, T2, t, 0));
    if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, T2, depth, 0);
    gl.drawBuffers(ts.length ? ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i) : [gl.NONE]);
    return f;
  };
  const bind = (u, t) => {
      gl.activeTexture(gl.TEXTURE0 + u);
      gl.bindTexture(T2, t);
    },
    empty = gl.createVertexArray(),
    tri = () => {
      gl.bindVertexArray(empty);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  const P = {};
  for (const k in KINDS) {
    P[k] = make(KINDS[k].v, KINDS[k].f + SHADE, k);
    P[k + '_'] = make(KINDS[k].v, SHUT, k + ' shadow');
  }
  const pNoise = make(QUAD, NOISE, 'noise'),
    pAdd = make(QUAD, ADD, 'add'),
    pKeep = make(QUAD, KEEP, 'keep');
  let noise = null;
  const makeNoise = () => {
    if (noise) return noise;
    noise = tex(512, 512, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, { wrap: gl.REPEAT, mip: true });
    const f = fbo([noise]);
    gl.viewport(0, 0, 512, 512);
    use(pNoise);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    tri();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    bind(15, noise);
    gl.generateMipmap(T2);
    const an = gl.getExtension('EXT_texture_filter_anisotropic');
    if (an) gl.texParameterf(T2, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    gl.deleteFramebuffer(f);
    return noise;
  };
  // the leaves high above, as holes that light falls through
  const gobo = (() => {
    const N = 512,
      c = document.createElement('canvas');
    c.width = c.height = N;
    const x = c.getContext('2d'),
      r = rng(77);
    x.fillStyle = '#fff';
    x.fillRect(0, 0, N, N);
    x.fillStyle = '#000';
    for (let i = 0; i < 1500; i++) {
      const a = r() * 6.3,
        g = Math.sin(i * 0.13) * 40,
        X = (r() * N + g + N) % N,
        Y = r() * N,
        l = 9 + r() * 15;
      if (Math.sin(X * 0.0245 + 1) + Math.cos(Y * 0.0368) > 1.15) continue;
      for (const dx of [0, -N, N])
        for (const dy of [0, -N, N]) {
          if (X + dx < -30 || X + dx > N + 30 || Y + dy < -30 || Y + dy > N + 30) continue;
          x.save();
          x.translate(X + dx, Y + dy);
          x.rotate(a);
          x.beginPath();
          x.ellipse(0, 0, l, l * 0.5, 0, 0, 6.3);
          x.fill();
          x.restore();
        }
    }
    const t = tex(1, 1, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, { wrap: gl.REPEAT, mip: true });
    bind(15, t);
    gl.texImage2D(T2, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(T2);
    return t;
  })();
  const sm = tex(big, big, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, { near: true });
  bind(15, sm);
  gl.texParameteri(T2, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(T2, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  gl.texParameteri(T2, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(T2, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const fS = fbo([], sm);
  // meshes and the things made of them
  const shape = (parts, idx) => {
    const m = {
      b: parts.map((d) => {
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
        return b;
      }),
      n: idx.length,
    };
    m.i = gl.createBuffer();
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    m.type = idx instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
    return m;
  };
  const many = (kind, m, data) => {
    const va = gl.createVertexArray();
    gl.bindVertexArray(va);
    m.b.forEach((b, i) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 0, 0);
    });
    const ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, ib);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    for (let i = 0; i < 3; i++) {
      gl.enableVertexAttribArray(4 + i);
      gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 48, i * 16);
      gl.vertexAttribDivisor(4 + i, 1);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i);
    gl.bindVertexArray(null);
    return {
      kind,
      m,
      va,
      ib,
      count: data.length / 12,
      tris: ((m.n / 3) * data.length) / 12,
      drop() {
        gl.deleteVertexArray(va);
        gl.deleteBuffer(ib);
      },
    };
  };
  const draw = (things, shadow, o) => {
    for (const g of things) {
      if (shadow ? g.noShadow : g.onlyShadow) continue;
      const p = P[g.kind + (shadow ? '_' : '')];
      use(p);
      set(p, { ...o, ...(g.u || {}) });
      gl.bindVertexArray(g.va);
      gl.drawElementsInstanced(gl.TRIANGLES, g.m.n, g.m.type, 0, g.count);
    }
  };

  // the plate that one view is exposed on
  const F16 = gl.RGBA16F,
    HF = gl.HALF_FLOAT,
    desks = new Map(),
    desk = (w, h) => {
      const k = w + 'x' + h;
      if (!desks.has(k)) {
        const C = tex(w, h, F16, gl.RGBA, HF),
          Z = tex(w, h, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, { near: true }),
          G2 = tex(w, h, F16, gl.RGBA, HF, { near: true }),
          N2 = tex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, { near: true }),
          E2 = tex(w, h, gl.R8, gl.RED, gl.UNSIGNED_BYTE);
        desks.set(k, { C, f: fbo([C, G2, N2], Z), E2, fE: fbo([E2]) });
      }
      return desks.get(k);
    };
  // Reflections only use the sky and sun layers, never surface data.
  function plate(w, h, reflection = false) {
    const A = [0, 1, 2].map(() => tex(w, h, F16, gl.RGBA, HF)),
      G = reflection ? null : tex(w, h, F16, gl.RGBA, HF, { near: true }),
      N = reflection ? null : tex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, { near: true }),
      D = reflection ? null : tex(w, h, gl.R16F, gl.RED, HF, { near: true }),
      E = reflection ? null : tex(w, h, gl.R8, gl.RED, gl.UNSIGNED_BYTE),
      d = desk(w, h);
    return {
      w,
      h,
      C: d.C,
      f: d.f,
      desk: d,
      A,
      G,
      N,
      D,
      E,
      fa: A.map((a) => fbo([a])),
      fG: G && fbo([G]),
      fN: N && fbo([N]),
      fD: D && fbo([D]),
      fE: E && fbo([E]),
      k: 0,
      n: [0, 0, 0],
      drop() {
        [...this.A, G, N, D, E].forEach((t) => gl.deleteTexture(t));
        [...this.fa, this.fG, this.fN, this.fD, this.fE].forEach((f) => gl.deleteFramebuffer(f));
      },
    };
  }
  // when a plate has had enough light it is kept in a third of the room
  // The canopy alone needs the alpha layer, to see through its branches.
  const settle = (p, canopy) => {
    const colour = () => tex(p.w, p.h, gl.R11F_G11F_B10F, gl.RGB, HF);
    const B = [canopy ? tex(p.w, p.h, F16, gl.RGBA, HF) : colour(), colour(), colour()],
      f = fbo(B);
    gl.viewport(0, 0, p.w, p.h);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    p.A.forEach((a, i) => bind(4 + i, a));
    use(pAvg);
    set(pAvg, { a: 4, b: 5, c: 6, k: p.n.map((n) => 1 / Math.max(1, n)) });
    tri();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(f);
    p.A.forEach((t) => gl.deleteTexture(t));
    p.fa.forEach((f) => gl.deleteFramebuffer(f));
    p.fa = [];
    p.A = B;
    p.n = p.n.map((n) => (n ? 1 : 0));
    p.done = true;
  };
  const wipe = (p) => {
    p.k = 0;
    p.n = [0, 0, 0];
    for (const f of p.fa) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
  };
  // one more sample on the plate. v: { eye, yaw, pitch, fov, asp, near, focus, ap, centre, reach, sun: [{ dir, col }, { dir, col }], fog, gap, glow }
  const hal = (i, b) => {
    let f = 1,
      r = 0;
    for (i++; i > 0; i = Math.floor(i / b)) {
      f /= b;
      r += f * (i % b);
    }
    return r;
  };
  function expose(p, v, things) {
    makeNoise();
    const i = p.k,
      kind = [0, 1, 0, 2][i % 4],
      j = p.n[kind],
      { F, R, U: Up } = frame(v.yaw, v.pitch),
      ty = Math.tan(v.fov / 2);
    const jx = i ? hal(i, 2) - 0.5 : 0,
      jy = i ? hal(i, 3) - 0.5 : 0,
      la = i ? Math.sqrt(hal(i, 5)) * v.ap : 0,
      lt = hal(i, 7) * 6.283,
      lx = la * Math.cos(lt),
      ly = la * Math.sin(lt),
      eye = v.eye.map((e, q) => e + R[q] * lx + Up[q] * ly),
      n = 0.06,
      sx = lx / v.focus / (ty * v.asp),
      sy = ly / v.focus / ty;
    const L4 = M4.lens(ty, v.asp, n, 60, -sx + (jx * 2) / p.w, -sy + (jy * 2) / p.h),
      VP = M4.mul(L4, M4.view(R, Up, F, eye));
    let L,
      Lc,
      sun = kind ? 1 : 0;
    if (kind) {
      const s = v.sun[kind - 1],
        d = norm(s.dir),
        a = norm(cross(d, [0, 1, 0.01])),
        b = cross(a, d),
        r = 0.012 * Math.sqrt(hal(j, 2)),
        t = hal(j, 3) * 6.283;
      L = norm(d.map((x, q) => x + a[q] * r * Math.cos(t) + b[q] * r * Math.sin(t)));
      Lc = s.col;
    } else {
      const y = 0.06 + 0.94 * hal(j, 2),
        t = hal(j, 3) * 6.283,
        s = Math.sqrt(1 - y * y);
      L = [s * Math.cos(t), y, s * Math.sin(t)];
      Lc = v.sky || [1.5, 1.5, 1.5];
    }
    const lf = norm(L.map((x) => -x)),
      lr = norm(cross(lf, [0.02, 1, 0.03])),
      lu = cross(lr, lf),
      SM = M4.mul(M4.flat(v.reach, 22), M4.view(lr, lu, lf, v.centre));
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fS);
    gl.viewport(0, 0, big, big);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.5, 3);
    bind(0, noise);
    bind(2, null);
    draw(things, true, { uVP: SM, uN: 0, uEyes: v.eyes || new Float32Array(24) });
    gl.disable(gl.POLYGON_OFFSET_FILL);
    bind(1, gobo);
    bind(2, sm);
    const li = {
      uL: L,
      uLc: Lc,
      uSun: sun,
      uEye: v.eye,
      uGap: v.gap,
      uPool: kind ? v.sun[kind - 1].pool || [0, -3, 3] : [0, 0, 1],
      uAmb: v.amb || [0.5, 0.42, 0.26],
      uSM: SM,
      tS: 2,
      tG: 1,
      uN: 0,
      uEyes: v.eyes || new Float32Array(24),
    };
    gl.bindFramebuffer(gl.FRAMEBUFFER, p.f);
    gl.viewport(0, 0, p.w, p.h);
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
    gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 0]);
    gl.clearBufferfv(gl.COLOR, 2, [0, 0, 0, 0]);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    draw(things, false, { ...li, uVP: VP });
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!i && p.G)
      for (const [, f, m] of [
        [1, p.fG, gl.COLOR_ATTACHMENT1],
        [2, p.fN, gl.COLOR_ATTACHMENT2],
      ]) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, p.f);
        gl.readBuffer(m);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, f);
        gl.blitFramebuffer(0, 0, p.w, p.h, 0, 0, p.w, p.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      }
    if (!i && p.G) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, p.fD);
      use(pDist);
      bind(3, p.C);
      set(pDist, { t: 3 });
      tri();
      use(pEdge);
      gl.bindFramebuffer(gl.FRAMEBUFFER, p.desk.fE);
      bind(3, p.G);
      set(pEdge, { t: 3, dir: [1.5 / p.w, 0], first: 1 });
      tri();
      gl.bindFramebuffer(gl.FRAMEBUFFER, p.fE);
      bind(3, p.desk.E2);
      set(pEdge, { t: 3, dir: [0, 1.5 / p.h], first: 0 });
      tri();
    }
    const X = R.map((x) => x * ty * v.asp),
      Y = Up.map((x) => x * ty);
    bind(3, p.C);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, p.fa[kind]);
    use(pAdd);
    set(pAdd, {
      ...li,
      uPool: (kind && v.sun[kind - 1].mist) || li.uPool,
      tC: 3,
      uRay: [...X, ...Y, ...F],
      uK: i,
      uFar: 40,
      uMist: v.mist || 0,
      uFog: v.fog,
      uGlow: sun ? v.sun[kind - 1].glow || [1, 1, 1] : [1, 1, 1],
      uFogOff: 0,
    });
    tri();
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    p.n[kind]++;
    p.k++;
  }
  const pEdge = make(QUAD, EDGE, 'edge'),
    pAvg = make(QUAD, AVERAGE, 'average'),
    pDist = make(
      QUAD,
      HEAD +
        `in vec2 uv; out vec4 o; uniform sampler2D t; void main() { o = vec4(texelFetch(t, ivec2(gl_FragCoord.xy), 0).a, 0., 0., 1.); }`,
      'dist',
    );
  return {
    gl,
    make,
    use,
    set,
    tex,
    fbo,
    bind,
    tri,
    done,
    shape,
    many,
    plate,
    settle,
    wipe,
    expose,
    sm,
    big,
    makeNoise,
    gobo,
    P,
    pAdd,
    pKeep,
    get noise() {
      return makeNoise();
    },
  };
}
