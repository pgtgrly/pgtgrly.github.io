// Flour on a floor. A sheet is a picture seen from above: red, green and blue are the powder's colour, alpha is how high it lies.
// Everything is poured as grains, thousands at a time, and the heights add up, so lines cross with a bump and spill at the edges.
import * as T from './kit/three.min.js';

const VS = 'attribute vec3 position;attribute vec4 grain;uniform vec2 uHalf;varying vec4 vC;void main(){vC=grain;gl_Position=vec4(position.x/uHalf.x,-position.y/uHalf.y,0.,1.);gl_PointSize=position.z;}';
const FS = 'precision highp float;varying vec4 vC;void main(){float r=length(gl_PointCoord-.5)*2.;float a=vC.a*(1.-smoothstep(.35,1.,r));if(a<.004)discard;gl_FragColor=vec4(vC.rgb,a);}';
const BY_HEIGHT = 213; // three's number for "constant alpha", which this small build of it does not name
export class Flour {
  constructor(look, max = 60000) {
    this.look = look; this.max = max; this.half = { value: new T.Vector2(1, 1) }; const g = this.g = new T.BufferGeometry(); this.P = new Float32Array(max * 3); this.C = new Float32Array(max * 4); g.setAttribute('position', new T.BufferAttribute(this.P, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('grain', new T.BufferAttribute(this.C, 4).setUsage(T.DynamicDrawUsage)); this.n = 0;
    const base = { uniforms: { uHalf: this.half }, depthTest: false, depthWrite: false, transparent: true, blending: T.CustomBlending, blendEquation: T.AddEquation }, land = { ...base, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: BY_HEIGHT, blendDstAlpha: T.OneFactor, blendAlpha: .2 };
    this.pour = new T.RawShaderMaterial({ ...land, vertexShader: VS, fragmentShader: FS });
    this.take = new T.RawShaderMaterial({ ...base, vertexShader: VS, fragmentShader: FS, blendSrc: T.ZeroFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor });
    this.pts = new T.Points(g, this.pour); this.pts.frustumCulled = false; this.s = new T.Scene(); this.s.add(this.pts); this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    // powder shaken through a stencil: the picture says what colour goes where, chance says which grains have landed so far
    this.mask = new T.ShaderMaterial({ ...land, uniforms: { t: { value: null }, uN: { value: new T.Vector4() }, uS: { value: new T.Vector2(1, 1) }, uQ: { value: new T.Vector4(0, 0, 1, 1) } }, vertexShader: 'varying vec2 vUv;uniform vec4 uQ;void main(){vUv=uv;gl_Position=vec4(position.xy*uQ.zw+uQ.xy,0.,1.);}', fragmentShader: `varying vec2 vUv;uniform sampler2D t;uniform vec4 uN;uniform vec2 uS;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 c=floor(gl_FragCoord.xy/uN.w),o=vec2(h(c+uN.x),h(c+uN.x+7.7))-.5;vec4 m=texture2D(t,vUv+o*abs(o)*uN.z*9./uS);if(h(c*1.7+uN.x*3.1)>uN.y*m.a*(.35+.65*h(floor(c/3.)+uN.x)))discard;gl_FragColor=vec4(m.rgb/max(m.a,.01)*(.88+.24*h(c+3.)),.55+.45*h(c+9.));}` });
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.mask); this.quad.frustumCulled = false; this.qs = new T.Scene(); this.qs.add(this.quad);
  }
  size(tpm) { this.tpm = tpm; this.fine = Math.max(1, tpm / 620); }
  sheet(w, h) { const W = Math.max(4, Math.round(w * this.tpm)), H = Math.max(4, Math.round(h * this.tpm)), t = new T.WebGLRenderTarget(W, H, { depthBuffer: false, type: T.UnsignedByteType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.ClampToEdgeWrapping, wrapT: T.ClampToEdgeWrapping }), s = { rt: t, w: W, h: H, hw: w / 2, hh: h / 2, free: () => t.dispose() }; this.clear(s); return s; }
  clear(s) { const r = this.look.r; r.setRenderTarget(s.rt); r.setClearColor(0xffffff, 0); r.clear(); r.setClearColor(0, 1); r.setRenderTarget(null); }
  // everything between two lines across the floor, gone
  wipe(s, z0, z1, x0 = -s.hw, x1 = s.hw) { const t = s.rt, l = Math.max(0, Math.floor((.5 + x0 / s.hw / 2) * s.w)), m = Math.min(s.w, Math.ceil((.5 + x1 / s.hw / 2) * s.w)), a = Math.max(0, Math.floor((.5 - z1 / s.hh / 2) * s.h)), b = Math.min(s.h, Math.ceil((.5 - z0 / s.hh / 2) * s.h)); if (b <= a) return; this.send(); t.scissor.set(l, a, m - l, b - a); t.scissorTest = true; this.clear(s); t.scissorTest = false; t.scissor.set(0, 0, s.w, s.h); }
  // one grain: place, width in millimetres, how solid, colour
  add(x, z, size, a, r, g, b) { if (this.n >= this.max) this.send(); const i = this.n++, p = i * 3, c = i * 4; this.P[p] = x; this.P[p + 1] = z; this.P[p + 2] = Math.max(1.1, size * .001 * this.tpm); this.C[c] = r; this.C[c + 1] = g; this.C[c + 2] = b; this.C[c + 3] = a; }
  to(s, take = false) { this.send(); this.t = s; this.pts.material = take ? this.take : this.pour; return this; }
  send() { const s = this.t; if (!this.n || !s) { this.n = 0; return; } const g = this.g, r = this.look.r; this.half.value.set(s.hw, s.hh); for (const a of [g.attributes.position, g.attributes.grain]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * a.itemSize); a.needsUpdate = true; } g.setDrawRange(0, this.n); r.setRenderTarget(s.rt); r.render(this.s, this.cam); r.setRenderTarget(null); this.n = 0; }
  // through a stencil. pic: { tex, x, z, w, h } in metres. amount: the chance that a grain lands this time
  shake(s, pic, amount, seed, loose = 1.2) { this.send(); const u = this.mask.uniforms, r = this.look.r; u.t.value = pic.tex; u.uQ.value.set(pic.x / s.hw, -pic.z / s.hh, pic.w / 2 / s.hw, pic.h / 2 / s.hh); u.uS.value.set(pic.w * this.tpm, pic.h * this.tpm); u.uN.value.set(seed * 13.7 % 97, amount, loose * this.fine, Math.max(1, Math.round(this.fine))); r.setRenderTarget(s.rt); r.render(this.qs, this.cam); r.setRenderTarget(null); }
}

const WHITE = [1, .985, .95];
const soft = s => { const f = Math.floor(s), t = s - f, k = t * t * (3 - 2 * t), h = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }; return h(f) * (1 - k) + h(f + 1) * k; };
// a line somebody draws by letting flour run out between finger and thumb. pts: [x, z, ...] in metres
export class Line {
  constructor(pts, { closed = true, w = .010, c = WHITE, seed = 1, wob = .0009 } = {}) { this.p = pts; this.closed = closed; this.w = w; this.c = c; this.seed = seed; this.wob = wob; const n = pts.length / 2, m = closed ? n : n - 1, L = this.L = new Float32Array(m + 1); for (let i = 0; i < m; i++) { const j = (i + 1) % n; L[i + 1] = L[i] + Math.hypot(pts[j * 2] - pts[i * 2], pts[j * 2 + 1] - pts[i * 2 + 1]); } this.m = m; this.len = L[m]; this.k = 0; }
  at(s, o = [0, 0, 0, 0]) { const L = this.L, n = this.p.length / 2; let i = this.k; if (s < L[i]) i = 0; while (i < this.m - 1 && L[i + 1] < s) i++; this.k = i; const j = (i + 1) % n, t = Math.min(1, Math.max(0, (s - L[i]) / (L[i + 1] - L[i] || 1))), x = this.p[i * 2], z = this.p[i * 2 + 1], dx = this.p[j * 2] - x, dz = this.p[j * 2 + 1] - z, l = Math.hypot(dx, dz) || 1; o[0] = x + dx * t; o[1] = z + dz * t; o[2] = dx / l; o[3] = dz / l; return o; }
  // pour the part from a to b, lengths along the line
  pour(f, a, b, much = 1, rand = Math.random) {
    const [r, g, bl] = this.c, o = [0, 0, 0, 0], w0 = this.w, per = 6200 * (w0 / .010) * f.fine * f.fine * much, n = Math.round((b - a) * per); for (let i = 0; i < n; i++) {
      const s = a + (b - a) * (i + rand()) / n; this.at(s, o); const q = soft(s * 23 + this.seed), wide = w0 * (.78 + .5 * q), u = rand(), g1 = Math.sqrt(-2 * Math.log(u + 1e-6)) * Math.cos(6.2832 * rand()), spill = rand() < .04, e = (soft(s * 14 + this.seed * 3 + 50) - .5) * this.wob * 4 + g1 * wide * (spill ? .62 : .2), t = .88 + .12 * rand();
      f.add(o[0] - o[3] * e, o[1] + o[2] * e, (spill ? 2 : 3) + rand() * 1.4, spill ? .4 : .7, r * t, g * t, bl * t); } }
}
// a pinch dropped in one place
export function pinch(f, x, z, size = .008, c = WHITE, n = 70, rand = Math.random) { n = Math.round(n * f.fine * f.fine); for (let i = 0; i < n; i++) { const a = rand() * 6.2832, d = size * Math.sqrt(-2 * Math.log(rand() + 1e-6)) * .33, t = .86 + .14 * rand(); f.add(x + Math.cos(a) * d, z + Math.sin(a) * d, 2.6 + rand() * 1.6, .6, c[0] * t, c[1] * t, c[2] * t); } }
