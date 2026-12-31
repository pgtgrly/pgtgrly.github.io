/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The photographs of the figures, taken on the graphics card. Same lumps, lamps and camera as clay.js: every lump becomes five
   numbers-of-four in a texture, every picture is cut into tiles that only look at the lumps near them, and a batch of pictures is
   one draw into one sheet. The sheet is read back without waiting for it, then clay.js cleans up the edges and picks the palette. */
import { lens, clean, shoot } from './clay.js';
const SHEET = 1024,
  WIDE = 512,
  TILE = 8,
  EACH = 5;
const VERT = `#version 300 es
in vec4 a; in vec4 b; uniform vec2 side; flat out ivec4 I; out vec2 L;
void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); L = a.zw + q * ${TILE}.; I = ivec4(b); vec2 p = (a.xy + q * ${TILE}.) / side * 2. - 1.; gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D D; uniform int SS; flat in ivec4 I; in vec2 L; out vec4 O;
vec4 T(int i) { return texelFetch(D, ivec2(i & ${WIDE - 1}, i / ${WIDE}), 0); }
float cell(ivec3 p) { uint n = uint(p.x) * 374761393u + uint(p.y) * 668265263u + uint(p.z) * 1440662683u; n = (n ^ (n >> 13)) * 1274126177u; return float(n ^ (n >> 16)) / 4294967296. - .5; }
float noise(vec3 p) { ivec3 i = ivec3(floor(p)); vec3 f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(cell(i), cell(i + ivec3(1,0,0)), f.x), mix(cell(i + ivec3(0,1,0)), cell(i + ivec3(1,1,0)), f.x), f.y), mix(mix(cell(i + ivec3(0,0,1)), cell(i + ivec3(1,0,1)), f.x), mix(cell(i + ivec3(0,1,1)), cell(i + ivec3(1,1,1)), f.x), f.y), f.z); }
int mat; int base;
float one(int j, vec4 A, vec3 p) {
  vec4 B = T(j + 1), C = T(j + 2); int kind = int(A.x) & 3;
  if (kind == 1) { vec3 d = C.xyz - B.xyz, q = p - B.xyz; float h = clamp(dot(q, d) / max(dot(d, d), 1e-6), 0., 1.); return length(q - d * h) - mix(B.w, C.w, h); }
  vec3 X = p - B.xyz; if (A.x > 3.5) { vec3 a = T(j + 3).xyz, b = T(j + 4).xyz; X = vec3(dot(a, X), dot(b, X), dot(cross(a, b), X)); }
  if (kind == 0) { vec3 a = X / C.xyz; float k = length(a); if (k < 1e-4) return -min(C.x, min(C.y, C.z)); return k * (k - 1.) / length(a / C.xyz); }
  if (kind == 2) { vec3 a = abs(X) - C.xyz + C.w; return length(max(a, 0.)) + min(max(a.x, max(a.y, a.z)), 0.) - C.w; }
  return length(vec2(length(X.xz) - C.x, X.y)) - C.y;
}
float field(vec3 p, int from, int n) {
  float d = 1e6, near = 1e6; mat = 0;
  for (int i = 0; i < n; i++) { int j = base + ${EACH} * (from < 0 ? i : int(T(from + i / 4)[i & 3])); vec4 A = T(j); float q = one(j, A, p); if (A.z > .5) { if (-q > d) { d = -q; mat = int(A.w); } continue; } if (q < near) { near = q; mat = int(A.w); } float k = A.y; if (k > 0.) { float h = max(k - abs(d - q), 0.) / k; d = min(d, q) - h * h * k * .25; } else d = min(d, q); }
  return d;
}
void main() {
  int s = I.z; vec4 R = T(s), V = T(s + 1), U = T(s + 2), K = T(s + 3), M = T(s + 4), C = T(s + 5); base = int(C.x); int all = int(C.y), mats = int(C.z); vec3 v = V.xyz;
  vec2 px = floor(L); float n = 0., t = 0., z = 0., occ = -1., sh = 1., lit = 0.; int ms[4];
  for (int k = 0; k < SS; k++) {
    vec2 o = SS == 1 ? vec2(.5) : vec2(k & 1, k >> 1) * .5 + .25, q = vec2(px.x + o.x - V.w, U.w - px.y - o.y) / R.w; vec3 P0 = R.xyz * q.x + U.xyz * q.y; float d, r = -160.; bool hit = false;
    for (int i = 0; i < 64; i++) { d = field(P0 - v * r, I.x, I.y); if (d < .06) { hit = true; break; } r += d * .92; if (r > 160.) break; } if (!hit) continue;
    vec3 p = P0 - v * r; int m = mat; vec2 e = vec2(.35, -.35); vec3 N = normalize(e.xyy * field(p + e.xyy, I.x, I.y) + e.yyx * field(p + e.yyx, I.x, I.y) + e.yxy * field(p + e.yxy, I.x, I.y) + e.xxx * field(p + e.xxx, I.x, I.y));
    vec4 a = T(mats + m * 3), b = T(mats + m * 3 + 1), c = T(mats + m * 3 + 2); if (b.y > 0.) { vec3 g = p * b.x; N += vec3(noise(g), noise(g.yzx), noise(g.zxy)) * b.y; }
    ms[int(n)] = m; n += 1.; z -= r; if (c.y > .5) { lit += 1.; continue; }
    if (occ < 0.) { occ = 0.; for (int i = 0; i < 3; i++) { float w = i == 0 ? 1.6 : i == 1 ? 4. : 8.; occ += max(0., w - field(p + N * w, I.x, I.y)) / w; } occ = max(0., 1. - occ * .42);
      if (M.w > .5 && dot(N, K.xyz) > 0.) { float st = 1.5; for (int i = 0; i < 8; i++) { float g = field(p + N * .5 + K.xyz * st, -1, all); if (g < .15) { sh = .22; break; } st += max(1.2, g); if (st > 36.) break; } } }
    float lk = max(0., dot(N, K.xyz)) * sh, lr = max(0., dot(N, M.xyz)) * (1. - max(0., dot(N, v))), sp = pow(max(0., dot(N, normalize(K.xyz + v))), a.w) * a.z;
    t += ((K.w + .12 * N.z) * occ + lk * .62 + lr * .4) * a.x + sp + a.y; if (b.w > 0.) t += noise(p * b.z) * b.w;
    if (c.x > .5) { float g = atan(p.x, p.y) * 5., y = mod(p.z + g * .55, 5.2); t += y < .7 ? -.42 : abs(y - 2.9) < .7 && abs(fract(g * 1.5) - .5) < .24 ? -.6 : 0.; }
  }
  if (n < float(SS) * .5) { O = vec4(0.); return; }
  int best = ms[0], bc = 0; for (int i = 0; i < int(n); i++) { int c = 0; for (int j = 0; j < int(n); j++) if (ms[i] == ms[j]) c++; if (c > bc) { bc = c; best = ms[i]; } }
  float dz = (z / n + 160.) / 320. * 255.; O = vec4(float(best + 1) / 255., clamp((t / max(1., n - lit) + .5) / 2.5, 0., 1.), floor(dz) / 255., fract(dz));
}`;
export class Press {
  constructor() {
    const el = document.createElement('canvas');
    el.width = el.height = 4;
    const gl = (this.gl = el.getContext('webgl2', {
      antialias: false,
      alpha: true,
      premultipliedAlpha: false,
      depth: false,
      powerPreference: 'high-performance',
    }));
    if (!gl) throw new Error('no WebGL 2');
    const sh = (k, src) => {
        const s = gl.createShader(k);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      },
      p = (this.prog = gl.createProgram()),
      par = gl.getExtension('KHR_parallel_shader_compile');
    gl.attachShader(p, (this.vs = sh(gl.VERTEX_SHADER, VERT)));
    gl.attachShader(p, (this.fs = sh(gl.FRAGMENT_SHADER, FRAG)));
    gl.bindAttribLocation(p, 0, 'a');
    gl.bindAttribLocation(p, 1, 'b');
    gl.linkProgram(p);
    this.compiled = () => !par || gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR);
    this.jobs = [];
    this.busy = null;
    this.batch = 1;
    this.lowPower = document.documentElement.hasAttribute('data-low-power');
    this.SS = this.lowPower ? 1 : 4;
    this.made = 0;
    this.spent = 0;
    el.addEventListener('webglcontextlost', () => {
      this.dead = true;
    });
  }
  ready() {
    if (this.up) return true;
    if (!this.compiled()) return false;
    const gl = this.gl;
    if (!gl.getProgramParameter(this.prog, gl.LINK_STATUS)) {
      if (!this.dead) console.warn('press:', gl.getShaderInfoLog(this.fs) || gl.getProgramInfoLog(this.prog));
      this.dead = true;
      return false;
    }
    if (this.vs) {
      for (const shader of [this.vs, this.fs]) {
        gl.detachShader(this.prog, shader);
        gl.deleteShader(shader);
      }
      this.vs = this.fs = null;
    }
    this.sheet = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.sheet);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, SHEET, SHEET);
    this.fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.sheet, 0);
    this.data = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.data);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    this.vb = gl.createBuffer();
    this.pb = gl.createBuffer();
    gl.useProgram(this.prog);
    this.uSS = gl.getUniformLocation(this.prog, 'SS');
    this.uSide = gl.getUniformLocation(this.prog, 'side');
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    for (let i = 0; i < 2; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    this.scratch = { D: [], tiles: [], ids: [], height: 0, bytes: 0, points: 0 };
    return (this.up = true);
  }
  // These are workers' tools, not the finished cast. Return them once the jobs run out.
  release() {
    if (!this.up) return;
    const gl = this.gl;
    gl.deleteTexture(this.sheet);
    gl.deleteTexture(this.data);
    gl.deleteFramebuffer(this.fb);
    gl.deleteBuffer(this.vb);
    gl.deleteBuffer(this.pb);
    this.scratch = null;
    this.up = false;
  }
  // job: { make: () => Clay, shot: {…}, done: img => … }. The lowest `rank` goes first
  order(job) {
    this.jobs.push(job);
    this.sorted = false;
  }
  /* call it often: it starts a batch when the last one is home, and never waits */
  step() {
    if (this.dead) return;
    if (this.busy) return this.collect();
    if (!this.jobs.length || !this.ready()) return;
    if (!this.sorted) {
      this.jobs.sort((a, b) => a.rank - b.rank);
      this.sorted = true;
    }
    const gl = this.gl,
      work = this.scratch,
      { D, tiles, ids: l } = work,
      set = [];
    D.length = tiles.length = 0;
    let x = 0,
      y = 0,
      wide = 0,
      row = 0;
    const at = () => D.length / 4;
    while (this.jobs.length && set.length < this.batch) {
      const J = this.jobs[0],
        s = { up: 0.1, size: 1, w: 96, h: 96, ambient: 0.17, ...J.shot };
      s.ox ??= s.w / 2;
      s.oy ??= s.h - 6;
      const w = Math.ceil(s.w / TILE) * TILE,
        h = Math.ceil(s.h / TILE) * TILE;
      if (x + w > SHEET) {
        x = 0;
        y += row;
        row = 0;
      }
      if (y + h > SHEET) break;
      this.jobs.shift();
      const P = J.make().p,
        { Rx, V, U, Lk, Lr } = lens(s),
        mats = [...new Set(P.map((p) => p.mat))],
        b0 = at();
      for (const p of P) {
        const m = p.rot,
          lim = p.kind === 1;
        D.push(p.kind + (m ? 4 : 0), p.soft, p.cut ? 1 : 0, mats.indexOf(p.mat));
        if (lim) D.push(...p.a, p.ra, ...p.b, p.rb);
        else
          D.push(
            ...p.c,
            0,
            ...(p.kind === 0 ? [...p.r, 0] : p.kind === 2 ? [...p.h, p.e] : [p.q, p.r1, 0, 0]),
          );
        D.push(...(m ? [m[0], m[3], m[6], 0, m[1], m[4], m[7], 0] : [0, 0, 0, 0, 0, 0, 0, 0]));
      }
      const m0 = at();
      for (const m of mats)
        D.push(
          m.k || 1,
          m.t || 0,
          m.shine || 0,
          m.tight || 22,
          ...(m.bump || [0, 0]),
          ...(m.blot || [0, 0]),
          m.holes ? 1 : 0,
          m.lit ? 1 : 0,
          0,
          0,
        );
      const s0 = at();
      D.push(
        ...Rx,
        s.size,
        ...V,
        s.ox,
        ...U,
        s.oy,
        ...Lk,
        s.ambient,
        ...Lr,
        s.shadow === false ? 0 : 1,
        b0,
        P.length,
        m0,
        0,
      );
      const Q = P.map((p) => {
        const c = p.c;
        return [
          (c[0] * Rx[0] + c[1] * Rx[1] + c[2] * Rx[2]) * s.size + s.ox,
          s.oy - (c[0] * U[0] + c[1] * U[1] + c[2] * U[2]) * s.size,
          (p.R + p.soft) * s.size + 1.5,
        ];
      });
      for (let v = 0; v < h; v += TILE)
        for (let u = 0; u < w; u += TILE) {
          l.length = 0;
          let solid = false;
          for (let i = 0; i < Q.length; i++) {
            const q = Q[i];
            const dx = Math.max(u - q[0], 0, q[0] - u - TILE),
              dy = Math.max(v - q[1], 0, q[1] - v - TILE);
            if (dx * dx + dy * dy < q[2] * q[2]) {
              l.push(i);
              if (!P[i].cut) solid = true;
            }
          }
          if (!solid) continue;
          const o = at(),
            n = l.length;
          while (l.length & 3) l.push(0);
          D.push(...l);
          tiles.push(x + u, y + v, u, v, o, n, s0, 0);
        }
      set.push({ J, s, x, y, w, mats });
      x += w;
      wide = Math.max(x, wide);
      row = Math.max(row, h);
    }
    const H = Math.ceil(D.length / (4 * WIDE)),
      high = y + row;
    gl.bindTexture(gl.TEXTURE_2D, this.data);
    if (H > work.height) {
      work.height = H;
      work.A = new Float32Array(WIDE * H * 4);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, WIDE, H, 0, gl.RGBA, gl.FLOAT, null);
    }
    work.A.set(D);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, WIDE, H, gl.RGBA, gl.FLOAT, work.A);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
    if (tiles.length > work.points) {
      work.points = tiles.length;
      work.V = new Float32Array(work.points);
      gl.bufferData(gl.ARRAY_BUFFER, work.V.byteLength, gl.STREAM_DRAW);
    }
    if (tiles.length) {
      work.V.set(tiles);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, work.V, 0, tiles.length);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
    gl.viewport(0, 0, SHEET, SHEET);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, wide, high);
    gl.disable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.prog);
    gl.uniform1i(this.uSS, this.SS);
    gl.uniform2f(this.uSide, SHEET, SHEET);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, tiles.length / 8);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.pb);
    if (wide * high * 4 > work.bytes) {
      work.bytes = wide * high * 4;
      work.B = new Uint8Array(work.bytes);
    }
    // a fresh store each time: written once and read once
    gl.bufferData(gl.PIXEL_PACK_BUFFER, wide * high * 4, gl.STREAM_READ);
    gl.readPixels(0, 0, wide, high, gl.RGBA, gl.UNSIGNED_BYTE, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    this.busy = {
      set,
      wide,
      high,
      sync: gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0),
      t: performance.now(),
    };
    gl.flush();
  }
  collect() {
    const gl = this.gl,
      { set, wide, high, sync, t } = this.busy,
      st = sync ? gl.clientWaitSync(sync, 0, 0) : gl.WAIT_FAILED;
    if (st === gl.TIMEOUT_EXPIRED) return;
    if (sync) gl.deleteSync(sync);
    if (st === gl.WAIT_FAILED) {
      this.dead = true;
      return;
    }
    this.busy = null;
    const work = this.scratch,
      { B } = work;
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.pb);
    gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, B, 0, wide * high * 4);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    for (const { J, s, x, y, mats } of set) {
      const n = s.w * s.h;
      if (!work.M || work.M.length < n) {
        work.M = new Array(n);
        work.T = new Float32Array(n);
        work.Z = new Float32Array(n);
      }
      const { M, T, Z } = work;
      M.fill(null, 0, n);
      for (let v = 0; v < s.h; v++)
        for (let u = 0, i = v * s.w, j = ((y + v) * wide + x) * 4; u < s.w; u++, i++, j += 4) {
          if (!B[j]) continue;
          M[i] = mats[B[j] - 1];
          T[i] = (B[j + 1] / 255) * 2.5 - 0.5;
          Z[i] = ((B[j + 2] + B[j + 3] / 255) / 255) * 320 - 160;
        }
      J.done(clean(M, T, Z, s));
      this.made++;
    }
    if (!this.jobs.length) this.release();
    // as many at once as it can do in about a frame and a half; a slow card gets one sample a pixel instead of four
    const ms = performance.now() - t;
    this.spent += ms;
    if (ms < 24) this.batch = Math.min(this.lowPower ? 8 : 24, this.batch * 2);
    else if (ms > 60) {
      this.batch = Math.max(1, this.batch >> 1);
      if (this.batch === 1 && ms > 130) this.SS = 1;
    }
  }
}
export { shoot };
