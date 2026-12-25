// The studio: one soft lamp and the sky, sixteen shadow pictures a frame. Paper shades paper, paper colours paper, and the shadow falls on the real page under the canvas.
const VS = `#version 300 es
precision highp float; layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 q; layout(location=3) in float k;
uniform mat4 uV; uniform mat4 uM; out vec3 P; out vec3 N; out vec2 st; out float K;
void main() { vec4 w = uM * vec4(p, 1.); P = w.xyz; N = mat3(uM) * n; st = vec2((q.x + q.y) * .5 + .5, (q.y - q.x) * .5 + .5); K = k; gl_Position = uV * w; }`;
const INK = `uniform sampler2D tFront, tBack; uniform vec3 uFront, uBack, uIvory;
vec3 ink(bool front, vec2 st, float k) { if (k > 4.5) return vec3(1., .17, .03) * 1.4; if (k > 2.5) return uIvory; vec4 t = front ? texture(tFront, st) : texture(tBack, st); vec3 c = front ? uFront : uBack; return c * (1. - t.a) + t.rgb; }`;
const FS_SHADOW = `#version 300 es
precision mediump float; in vec3 P; in vec3 N; in vec2 st; in float K; out vec4 o; ${INK} void main() { o = vec4(sqrt(ink(gl_FrontFacing, st, K)), 1.); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow; in vec3 P; in vec3 N; in vec2 st; in float K; out vec4 o; ${INK}
uniform sampler2DShadow tS; uniform sampler2D tC, tCrease, tFibre; uniform vec3 uX[16], uY[16], uD[16], uAt, uEye, uPageA, uPageB, uKey, uWave; uniform vec4 uBox; uniform float uR, uFrame, uEdge, uGround, uWear, uLive, uTexel, uH, uGlow;
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float hit(int i, vec3 p, float r, vec2 j, out vec3 c) { vec3 d = (p - uAt) / uR; vec2 a = vec2(dot(d, uX[i]), dot(d, uY[i])) + j * r; c = vec3(0.); if (max(abs(a.x), abs(a.y)) > .985) return 1.; vec2 t = (a * .495 + .5 + vec2(i & 3, i >> 2)) * .25; float z = min(.9995, .5 - .5 * dot(d, uD[i])); float v = texture(tS, vec3(t, z - .0009)); if (v < .98) { c = texture(tC, t).rgb; c *= c; } return v; }
vec3 srgb(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
void main() {
  float an = ign(gl_FragCoord.xy + 5.588 * uFrame) * 6.2832; vec2 j = vec2(cos(an), sin(an)), jj = vec2(-j.y, j.x);
  if (uGround > .5) { // the page itself: only what the paper takes away from it, or gives back
    vec3 lit = vec3(0.); float all = 0.; for (int i = 0; i < 16; i++) { bool key = i < 6; float w = (key ? uKey.x / 6. : uKey.y) * uD[i].z; vec3 c; vec2 jt = i % 2 == 0 ? j : jj; float v; if (key) { float r = clamp(.085 * uAt.z / uR, .005, .055); vec3 c2; v = (hit(i, P, r, jt * (float(i) * .12 + .3), c) + hit(i, P, r, -jt.yx * (1. - float(i) * .1), c2)) * .5; c = (c + c2) * .5; } else v = hit(i, P, .05, jt, c); lit += w * (v + (1. - v) * c * (key ? .10 : .42)); all += w; }
    vec2 fd = abs(P.xy - uBox.xy) / uBox.zw; vec3 S = mix(lit / all, vec3(1.), smoothstep(.72, 1., max(fd.x, fd.y))); if (uWave.z > 0.) { float r = length(P.xy - uWave.xy), a = 0.; for (int k = 0; k < 3; k++) { float c = uWave.z * 1.1 - float(k) * .34; if (c > 0.) a += sin((r - c) * 34.) * exp(-pow((r - c) * 7., 2.)) * exp(-c * 1.15); } S *= 1. - .16 * a; }
    vec3 page = (uH - gl_FragCoord.y) < uEdge ? uPageA : uPageB; vec3 c = srgb(page * S), b = srgb(page); vec3 q = c / max(b, .004); float a = clamp(1. - min(q.r, min(q.g, q.b)), 0., 1.); o = vec4(clamp(c - (1. - a) * b, 0., a), a) ; o.rgb += max(vec3(0.), c - b) * .5; return; }
  vec3 n = normalize(N), V = normalize(uEye - P); bool front = gl_FrontFacing; vec3 g = front ? n : -n; if (dot(g, V) < .0) g = normalize(g - V * dot(g, V) * 1.02);
  vec3 f = texture(tFibre, st * 7.).rgb, f2 = texture(tFibre, st * 1.7 + .37).rgb; float hair = texture(tFibre, st * 11. + .21).g; vec4 cr = K < .5 || K > 1.5 && K < 2.5 ? texture(tCrease, st) : vec4(0.); vec3 alb = ink(front, st, K);
  if (K > .5 && K < 1.5) { alb = mix(alb, vec3(.93, .90, .83), .92); }
  else if (K < 2.5) { float e = 1.2 / 512.; vec2 h = vec2(texture(tFibre, st * 7. + vec2(e, 0.)).g - f.g, texture(tFibre, st * 7. + vec2(0., e)).g - f.g); vec2 tilt = cr.xy * uWear * (front ? 1. : -1.) + h * .55 + (f2.r - .5) * .10; // tilt is in sheet axes: carry it into the world
    vec3 dp1 = dFdx(P), dp2 = dFdy(P); vec2 a1 = dFdx(st), a2 = dFdy(st); float D = a1.x * a2.y - a1.y * a2.x; if (abs(D) > 1e-12) { vec3 T = normalize((dp1 * a2.y - dp2 * a1.y) / D), B = normalize((dp2 * a1.x - dp1 * a2.x) / D); g = normalize(g - (T * tilt.x + B * tilt.y)); }
    alb *= 1. + (f2.r - .5) * .16 + (hair - .5) * .16; float w = clamp(cr.z * uWear * (.35 + 1.5 * smoothstep(.40, .62, f.r * .5 + hair * .5)), 0., 1.); if (K > 1.5) w = max(w, .16 + .5 * smoothstep(.45, .6, hair)); alb = mix(alb, vec3(.94, .90, .82), w * .72); }
  vec3 geo = normalize(cross(dFdx(P), dFdy(P))); if (dot(geo, V) < 0.) geo = -geo; vec3 p = P + geo * .0032; vec3 sum = vec3(0.), thru = vec3(0.); float spec = 0.;
  for (int i = 0; i < 16; i++) { bool key = i < 6; float w = key ? uKey.x / 6. : uKey.y, d = dot(g, uD[i]), dg = dot(geo, uD[i]); vec3 c; vec2 jt = i % 2 == 0 ? j : jj;
    if (dg > 0.) { float v = hit(i, p, key ? .0045 : .022, jt, c); sum += w * max(d, 0.) * (v + (1. - v) * c * (key ? .10 : .55)); if (key) { vec3 H = normalize(uD[i] + V); spec += v * pow(max(dot(g, H), 0.), 26.) / 6.; } }
    else { float v = hit(i, P - geo * .0045, key ? .0045 : .02, jt, c); thru += w * v * min(-dg * 1.4, 1.); } }
  vec3 page = (uH - gl_FragCoord.y) < uEdge ? uPageA : uPageB; float up = .5 - .5 * g.z; sum += page * up * uKey.z + .05; vec3 col = alb * sum + alb * sqrt(alb) * thru * .30 + spec * .035; if (K > 2.5) col = alb * (.75 + .3 * sum) + uGlow * alb;
  col = mix(col, .78 + .22 * tanh((col - .78) / .22), step(.78, col)); o = vec4(srgb(col), 1.); }`;
const VS_CREASE = `#version 300 es
precision highp float; layout(location=0) in vec4 ab; layout(location=1) in vec4 sw; out vec2 q; flat out vec4 s; flat out vec2 d; flat out float L;
void main() { vec2 a = vec2((ab.x + ab.y) * .5 + .5, (ab.y - ab.x) * .5 + .5), b = vec2((ab.z + ab.w) * .5 + .5, (ab.w - ab.z) * .5 + .5); L = length(b - a); d = (b - a) / L; vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; float W = .12; q = vec2(mix(-.004, L + .004, c.x * .5 + .5), c.y * W); s = sw; gl_Position = vec4((a + d * q.x + vec2(-d.y, d.x) * q.y) * 2. - 1., 0., 1.); }`;
const FS_CREASE = `#version 300 es
precision highp float; in vec2 q; flat in vec4 s; flat in vec2 d; flat in float L; out vec4 o; float h(float x) { return fract(sin(x * 127.1 + s.z * 31.7) * 43758.5); } float n(float x) { float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h(i), h(i + 1.), f); }
void main() { float end = smoothstep(-.004, .02, q.x) * smoothstep(-.004, .02, L - q.x), y = q.y + (n(q.x * 60.) - .5) * .0016, a = abs(y), w = s.y; float t = (exp(-a / .010) * .34 + exp(-a / .045) * .085 * (.6 + .8 * n(q.x * 9.))) * sign(y) * s.x * w * smoothstep(.12, .08, a); float l = exp(-pow(a / .0013, 2.)) * w * (.45 + .75 * n(q.x * 110.) * n(q.x * 23. + 5.)); o = vec4(vec2(-d.y, d.x) * t * mix(.5, 1., end), l * end, exp(-a / .008) * w); }`;
const VS_FULL = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`;
const FS_COPY = `#version 300 es
precision highp float; uniform sampler2D t; uniform float a; out vec4 o; void main() { o = texelFetch(t, ivec2(gl_FragCoord.xy), 0) * a; }`;
export const lin = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255].map((v) =>
    (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
  );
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
      antialias: true,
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
    gl.texImage2D(gl.TEXTURE_2D, 0, wrap ? gl.RGBA8 : gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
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
    const gl = this.gl,
      n = list.length / 8;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fCrease);
    gl.viewport(0, 0, this.C, this.C);
    gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (n && this.float) {
      gl.useProgram(this.p.crease);
      gl.bindVertexArray(this.creases.v);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.creases.b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.DYNAMIC_DRAW);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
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
  base(p, s) {
    const gl = this.gl,
      L = (n) => this.loc(p, n);
    gl.uniformMatrix4fv(L('uM'), false, s.M);
    gl.uniform3fv(L('uFront'), s.front);
    gl.uniform3fv(L('uBack'), s.back);
    gl.uniform3fv(L('uIvory'), s.ivory);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tFront);
    gl.uniform1i(L('tFront'), 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.tBack);
    gl.uniform1i(L('tBack'), 1);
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
    const draw = (loc, first) => {
      gl.uniformMatrix4fv(loc, false, s.M);
      gl.bindVertexArray(this.mesh.v);
      if (this.mesh.n) gl.drawArrays(gl.TRIANGLES, 0, this.mesh.n);
      if (this.bits.n) {
        gl.uniformMatrix4fv(loc, false, ID);
        gl.bindVertexArray(this.bits.v);
        gl.drawArrays(gl.TRIANGLES, 0, this.bits.n);
      }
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
      draw(this.loc('shade', 'uM'));
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    const out = s.add ? (this.keep ||= this.store(W, H)) : null;
    gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.ms : null);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.p.main);
    this.base('main', s);
    const L = (n) => this.loc('main', n);
    gl.uniformMatrix4fv(L('uV'), false, s.V);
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
      [4, this.tCrease, 'tCrease'],
      [5, this.tFibre, 'tFibre'],
    ].forEach(([i, t, n]) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(L(n), i);
    });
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
    draw(L('uM'));
    gl.bindVertexArray(null);
    if (out) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, out.ms);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, out.one);
      gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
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
      ms = gl.createFramebuffer(),
      c = gl.createRenderbuffer(),
      d = gl.createRenderbuffer(),
      n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
    gl.bindRenderbuffer(gl.RENDERBUFFER, c);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c);
    gl.bindRenderbuffer(gl.RENDERBUFFER, d);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
    return {
      ms,
      one,
      sum,
      t1,
      t2,
      free: () => {
        [t1, t2].forEach((x) => gl.deleteTexture(x));
        [c, d].forEach((x) => gl.deleteRenderbuffer(x));
        [ms, one, sum].forEach((x) => gl.deleteFramebuffer(x));
      },
    };
  }
  restart() {
    this.seen = 0;
    this.lights(0);
  }
}
const ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
