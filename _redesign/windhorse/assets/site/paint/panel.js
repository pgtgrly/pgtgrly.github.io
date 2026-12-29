/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cloth and what is on it. Shows the marks of brush.js through six stages of a painting: bare primed cloth and its grid, charcoal,
// flat colour, dry dots, ink, gold. Also holds the light that finds the gold, and the wind that lifts one piece off another.
import { prepared } from '../linking.js';

const lowPower = globalThis.document?.documentElement.hasAttribute('data-low-power');
const VERTEX = `#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec4 aPos;    // the point, and what it curls round
layout(location=1) in vec2 aSide;   // across the line, halved
layout(location=2) in vec4 aInk;    // colour, kind
layout(location=3) in float aAlong;
layout(location=4) in float aAcross;
layout(location=5) in vec2 aSize;   // half width, strength
layout(location=6) in uvec2 aPiece; // piece, and how many marks came before this one
layout(location=7) in vec2 aWay;    // curl, sway
uniform vec4 uCam;    // middle x, y, half width, half height, in painting units
uniform vec2 uPix;    // units in a pixel, time
uniform vec2 uLean;   // which way the visitor looks past the front pieces
uniform highp sampler2D uPieces; // awake, depth, stage, phase
uniform vec4 uFrame;  // for things that carry their own place: x, y, size, turn
uniform float uFlip;  // -1 looks the other way
uniform float uBefore; // how many marks lie under this sheet
out vec3 vInk;
flat out int vKind;
out vec2 vAt;       // where on the cloth
out vec2 vOwn;      // where in the piece, for grain that travels with it
out vec4 vStroke;   // along, across, half width, strength
flat out vec3 vPiece;   // awake, stage, alpha of a line too thin to see
void main() {
  vec4 pc = texelFetch(uPieces, ivec2(int(aPiece.x) & 255, int(aPiece.x) >> 8), 0);
  float awake = pc.r, t = uPix.y, ph = pc.a * 6.283;
  vec2 p = aPos.xy, n = aSide * 2.;
  float curl = aWay.x * 32.767, sway = aWay.y * 32.767;
  float w = aSize.x, thin = 1.;
  vKind = int(aInk.a * 255. + .5);
  if (vKind == 2 || vKind == 3) { float least = uPix.x * .62 / uFrame.z; thin = w > 1e-5 ? min(1., w / least) : 0.; w = max(w, least * step(1e-5, w)); }
  p += n * w * aAcross;
  vOwn = p;
  if (curl != 0.) {
    vec2 d = p - aPos.zw; float a = curl * awake * (.55 * sin(t * .8 + ph + length(d) * 1.5) + .35 * sin(t * .37 + ph * 2.));
    float c = cos(a), s = sin(a); p = aPos.zw + mat2(c, s, -s, c) * d;
  }
  p += sway * awake * vec2(sin(p.y * 1.7 + t * 1.3 + ph) + .5 * sin(p.y * 4.1 + t * 2.1), .6 * sin(p.x * 1.3 + t * 1.1 + ph * 1.7));
  p = p * uFrame.z; p.x *= uFlip; { float c = cos(uFrame.w), s = sin(uFrame.w); p = mat2(c, s, -s, c) * p + uFrame.xy; }
  float z = pc.g * awake;
  p += uLean * z;
  p = uCam.xy + (p - uCam.xy) * (1. + z * .035);
  vAt = p; vInk = aInk.rgb; vStroke = vec4(aAlong, aAcross, w * uFrame.z, aSize.y);
  vPiece = vec3(awake, pc.b, thin);
  gl_Position = vec4((p - uCam.xy) / uCam.zw * vec2(1., -1.), 1. - (uBefore + float(aPiece.y)) / 2097152., 1.);
}`;

// painted flat (FLAT), or a line or a band of dots
const fragment = (what) => `#version 300 es
#define ${what}
precision highp float;
precision highp int;
in vec3 vInk;
flat in int vKind;
in vec2 vAt;
in vec2 vOwn;
in vec4 vStroke;
flat in vec3 vPiece;
uniform vec4 uCam;
uniform vec2 uPix;
uniform vec3 uLight;  // where the lamp is, and how strong
uniform vec2 uSize;
uniform sampler2D uGrain;   // four kinds of noise
uniform sampler2D uTooled;  // the pattern burnished into flat gold
uniform sampler2D uBare; // how far it is to the nearest words: the paint stops before them
out vec4 oInk;
const vec3 CHAR = vec3(.17, .15, .16);
float grain(vec2 p) { return texture(uGrain, p).r; }
float bare() {
  float d = texture(uBare, gl_FragCoord.xy / uSize).r * 2. - 1.;
  if (d >= .99) return 9.;
  float n = texture(uGrain, vAt * .045).g * 1.2 + texture(uGrain, vAt * .16).g * .8 - 1.;
  return d * (d > 0. ? 15. * (1. + .75 * n) : 6.);
}
// cotton, primed with chalk and rubbed smooth; the grid is ruled on it before anything else
vec3 ground(float s, float rest) {
  vec2 p = vAt;
  float big = texture(uGrain, p * .037).g, fine = texture(uGrain, p * .61).r;
  vec3 c = mix(vec3(.915, .868, .772), vec3(.968, .940, .872), smoothstep(.25, .75, big));
  c *= .972 + .05 * fine;
  float th = .021, near = smoothstep(1.4, 4., th / uPix.x);
  if (near > 0.) {
    vec2 g = p / th; vec2 f = fract(g) - .5; ivec2 id = ivec2(floor(g)); bool over = ((id.x + id.y) & 1) == 0;
    float w = over ? cos(f.x * 3.14) * (.75 + .25 * cos(f.y * 6.28)) : cos(f.y * 3.14) * (.75 + .25 * cos(f.x * 6.28));
    c *= mix(1., .86 + .17 * w, near * (.55 + .45 * big));
  }
  float px = uPix.x, on = smoothstep(.35, .9, s + (big - .5) * .8) * rest;
  if (on > 0.) {
    vec2 a = abs(fract(p * .5 + .5) - .5) * 2.;
    float l = min(a.x, a.y), d1 = abs(fract((p.x + p.y) * .125 + .5) - .5) * 8. * .7071, d2 = abs(fract((p.x - p.y) * .125 + .5) - .5) * 8. * .7071;
    float tooth = .55 + .9 * texture(uGrain, p * 1.7).r;
    float line = max(smoothstep(px * 1.5, px * .3, l), .55 * smoothstep(px * 1.4, px * .3, min(d1, d2)));
    c = mix(c, vec3(.60, .27, .20), line * on * .34 * tooth);
  }
  return c;
}
// broken stone: every grain is a flat splinter with its own brightness
float crystals(vec2 p) {
  vec2 i = floor(p), f = p - i; float best = 9., v = .5;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec4 r = texelFetch(uGrain, (ivec2(i) + ivec2(x, y)) & 255, 0); vec2 d = vec2(x, y) + r.rb - f; float q = dot(d, d);
    if (q < best) { best = q; v = r.a; } }
  return v;
}
float stipple(vec2 p, float d) {
  float cell = .024, size = cell / uPix.x, m = 0.;
  for (int k = 0; k < 2; k++) {
    vec2 g = (k == 0 ? p : mat2(.8, .6, -.6, .8) * p + 7.3) / cell; ivec2 id = ivec2(floor(g));
    vec4 r = texelFetch(uGrain, (id + k * 31) & 255, 0); // each cell has one dot, somewhere, or none
    vec2 f = fract(g) - .5 - (r.gb - .5) * .5;
    float q = length(f * vec2(1., .8 + .5 * r.a)), R = .22 + .20 * r.a;
    float e = .55 / size;
    m = max(m, step(r.r, d * .92) * smoothstep(R + e, R - e, q));
  }
  float solid = smoothstep(.72, 1.05, d);
  return mix(max(d * .72, solid), max(m * (.74 + .26 * d), solid), smoothstep(1.3, 3.2, size));
}
vec3 metal(vec3 n, float smoothness, float worn) {
  vec3 l = normalize(vec3(uLight.xy - vAt, 3.4)), v = vec3(0., 0., 1.), h = normalize(l + v);
  float d = max(dot(n, l), 0.), s = max(dot(n, h), 0.);
  float sharp = mix(9., 90., smoothness), lit = .30 + .42 * d * d + pow(s, sharp) * mix(.55, 1.5, smoothness);
  lit = lit * worn * mix(1., .80, smoothness * (1. - pow(s, 24.)));
  vec3 c = mix(vec3(.28, .13, .03), vec3(.80, .52, .13), smoothstep(.05, .55, lit));
  c = mix(c, vec3(.98, .80, .36), smoothstep(.5, .95, lit));
  return mix(c, vec3(1., .965, .80), smoothstep(.95, 1.7, lit));
}
// the silk the painting is sewn into: a pattern woven in the colour of the cloth, with one gold thread in it
vec4 silk() {
  float m = texture(uTooled, vOwn * .62).r, warp = texture(uGrain, vOwn * vec2(.3, 5.)).g, weft = texture(uGrain, vOwn * vec2(5., .3)).g;
  float sheen = .5 + .5 * sin(vOwn.x * .7 + uLight.x * .25 + m * 1.6);
  vec3 c = vInk * (.84 + .16 * warp + .12 * weft);
  c = mix(c, c * 1.28 + vec3(.012, .016, .022), m * (.45 + .4 * sheen));
  return vec4(c, 1.);
}
void main() {
#ifdef FLAT
  if (vKind == 6) { oInk = silk(); return; }
#endif
  float s = vPiece.y;
  float room = bare();
  float edge = min(s, max(room, 0.));
  float n1 = texture(uGrain, vOwn * .23).g, n2 = texture(uGrain, vOwn * .9 + .37).r;
  s = edge + (n1 - .5) * .9 * step(edge, 6.4) * smoothstep(.6, 1.6, edge);
  float rest = smoothstep(-2.5, 1.5, room); // the grid fades under the words themselves
#ifdef FLAT
    vec3 g = ground(min(edge, 6.), rest), c = vInk;
    // stone does not grind evenly: coarse crystals, and the way the brush went
    float close = smoothstep(1.5, 3., .013 / uPix.x), streak = texture(uGrain, vOwn * vec2(.05, .9)).g, crystal = close > 0. ? crystals(vOwn / .013) : .5;
    float dark = 1. - dot(c, vec3(.3, .59, .11));
    c *= 1. + (streak - .5) * .13 * (.4 + dark) + (n2 - .5) * .09 + (crystal - .5) * (.07 + .17 * dark) * close;
    c += close * smoothstep(.955, 1., crystal) * dark * .16 * uLight.z;
    c *= mix(1., .985 + .03 * (texture(uGrain, vAt * 1.3).r), 1.);
    float laid = smoothstep(2., 2.4, s + (streak - .5) * .5);
    if (vKind == 4) {
      float m = texture(uTooled, vOwn * .9).r, worn = .82 + .36 * n2;
      vec2 b = vec2(grain(vOwn * 2.1), grain(vOwn.yx * 2.1 + .5)) - .5;
      float done = smoothstep(5.6, 6., s);
      vec3 under = mix(vec3(.86, .55, .18), vec3(.93, .72, .34), streak);
      c = mix(under * (.9 + .2 * n2), metal(normalize(vec3(b * mix(.75, .10, m), 1.)), m, worn), done);
    }
    if (vKind == 5) { // running water: threads that part and join, white where it breaks
      float x = vStroke.x * vStroke.w, y = vStroke.y * vStroke.z, t = uPix.y * vPiece.x;
      float wob = (texture(uGrain, vec2(x * .06 - t * .05, y * .25)).g - .5) * .34;
      float k = (y + wob) / .085, f = abs(fract(k) - .5) * 2., id = floor(k), e = clamp(uPix.x / .085 * 2., 0., .8);
      float cut = texture(uGrain, vec2(x * .11 - t * .16 + id * .37, id * .13)).g;
      float line = smoothstep(.42 + e, .42 - e, f) * smoothstep(.36, .5, cut), lay = smoothstep(2.9, 3.6, s);
      float rim = smoothstep(.55, 1., abs(vStroke.y) + (cut - .5) * .5);
      c = mix(c, vec3(.13, .30, .60), line * .75 * smoothstep(4.4, 4.9, s));
      c = mix(c, vec3(.985, .975, .95), max(rim * lay, smoothstep(.5, .2, abs(f - .75)) * smoothstep(.55, .7, cut) * lay * .85));
    }
    oInk = vec4(mix(g, c, laid), 1.);
#else
  float a = 0.; vec3 c = vInk;
  if (vKind == 1) {
    float d = pow(clamp(1. - abs(vStroke.y), 0., 1.), 1.25) * vStroke.w * smoothstep(3., 3.9, s);
    if (d < .004) discard;
    a = stipple(vOwn, d);
  } else {
    float across = abs(vStroke.y), w = vStroke.z / uPix.x; // half width in pixels
    float rough = (texture(uGrain, vOwn * 1.9).r - .5) * .35;
    float cover = clamp((1. - across) * w + .5 + rough * min(w, 2.), 0., 1.) * vPiece.z;
    if (vKind == 2) {
      float t = 5., inked = smoothstep(t - .55 + vStroke.x * .5, t - .45 + vStroke.x * .5, s);
      float tooth = smoothstep(.28, .72, texture(uGrain, vAt * 1.35).r + .18 * (n2 - .5) + .1);
      float drawn = smoothstep(1. + vStroke.x * .6, 1.15 + vStroke.x * .6, s) * (1. - .55 * smoothstep(2.4, 3., s));
      float coal = clamp((1. - across) * max(w, .8) * 1.1 + .4, 0., 1.) * tooth * .74 * drawn * vPiece.z;
      a = mix(coal, cover * vStroke.w, inked); c = mix(CHAR, vInk, inked);
    } else {
      float on = smoothstep(5.35 + vStroke.x * .55, 5.42 + vStroke.x * .55, s);
      vec3 n = normalize(vec3((texture(uGrain, vOwn * 2.3).rg - .5) * .5 + vec2(0., -vStroke.y * .55), 1.));
      a = cover * on * vStroke.w; c = metal(n, .35, .9 + .3 * n2);
    }
  }
  if (a < .004) discard;
  oInk = vec4(c * a, a);
#endif
}`;

const compile = (gl, type, text) => {
  const s = gl.createShader(type);
  gl.shaderSource(s, text);
  gl.compileShader(s);
  return s;
};
const FIELD = [192, 128]; // how finely the distance to the words is known
const PIECES = [256, 8]; // room for 2048 pieces
export const MOST = PIECES[0] * PIECES[1];

export class Panel {
  constructor(canvas) {
    const gl = (this.gl = canvas.getContext('webgl2', {
      antialias: devicePixelRatio < 1.5, // finer screens do not need it
      alpha: false,
      powerPreference: lowPower ? 'low-power' : 'high-performance',
    }));
    if (!gl) throw new Error('no WebGL2');
    this.canvas = canvas;
    this.ways = ['FLAT', 'LINE'].map((what) => {
      const program = gl.createProgram();
      const shaders = [
        compile(gl, gl.VERTEX_SHADER, VERTEX),
        compile(gl, gl.FRAGMENT_SHADER, fragment(what)),
      ];
      for (const shader of shaders) gl.attachShader(program, shader);
      gl.linkProgram(program);
      return {
        program,
        shaders,
        at: new Proxy({}, { get: (kept, k) => (kept[k] ??= gl.getUniformLocation(program, k)) }),
      };
    });
    this.pieces = new Float32Array(PIECES[0] * PIECES[1] * 4);
    this.sheets = [];
    this.#textures();
    this.cam = { x: 0, y: 0, w: 8, h: 5 };
    this.light = [0, 0, 1];
    this.lean = [0, 0];
    this.time = 0;
  }
  async ready() {
    const gl = this.gl;
    await prepared(
      gl,
      this.ways.map(({ program }) => program),
    );
    for (const { program, shaders } of this.ways) {
      if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        throw new Error(gl.getProgramInfoLog(program) || 'The cloth could not be painted');
      for (const shader of shaders) {
        gl.detachShader(program, shader);
        gl.deleteShader(shader);
      }
      shaders.length = 0;
    }
  }
  #texture(unit, w, h, format, inner, type, data, { filter, wrap, mips }) {
    const gl = this.gl;
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, format, type, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  #textures() {
    const gl = this.gl;
    let seed = 7;
    const r = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const N = 256;
    const raw = Uint8Array.from({ length: N * N * 4 }, () => r() * 256);
    // the second channel is smooth: cloud-like noise that joins up at its edges
    const soft = new Float32Array(N * N);
    for (const [cells, much] of [
      [8, 0.5],
      [16, 0.27],
      [32, 0.15],
      [64, 0.08],
    ]) {
      const g = Float32Array.from({ length: cells * cells }, r);
      const e = (v) => v * v * (3 - 2 * v);
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const [u, v] = [(x / N) * cells, (y / N) * cells];
          const [i, j] = [Math.floor(u), Math.floor(v)];
          const [a, b] = [e(u - i), e(v - j)];
          const at = (p, q) => g[(q % cells) * cells + (p % cells)];
          soft[y * N + x] +=
            much *
            ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) +
              (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b);
        }
    }
    for (let i = 0; i < N * N; i++)
      raw[i * 4 + 1] = Math.max(0, Math.min(255, (soft[i] - 0.5) * 1.5 * 255 + 127.5));
    this.#texture(0, N, N, gl.RGBA, gl.RGBA8, gl.UNSIGNED_BYTE, raw, {
      filter: gl.LINEAR,
      wrap: gl.REPEAT,
      mips: true,
    });
    const c = Object.assign(document.createElement('canvas'), { width: 512, height: 512 });
    tooled(c.getContext('2d'));
    const t = this.#texture(1, 1, 1, gl.RGBA, gl.RGBA8, gl.UNSIGNED_BYTE, null, {
      filter: gl.LINEAR,
      wrap: gl.REPEAT,
    });
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    this.words = this.#texture(
      3,
      ...FIELD,
      gl.RED,
      gl.R8,
      gl.UNSIGNED_BYTE,
      new Uint8Array(FIELD[0] * FIELD[1]).fill(255),
      { filter: gl.LINEAR, wrap: gl.CLAMP_TO_EDGE },
    );
    this.known = this.#texture(2, ...PIECES, gl.RGBA, gl.RGBA32F, gl.FLOAT, this.pieces, {
      filter: gl.NEAREST,
      wrap: gl.CLAMP_TO_EDGE,
    });
  }
  empty() {
    const gl = this.gl;
    for (const s of this.sheets) {
      gl.deleteVertexArray(s.vao);
      gl.deleteBuffer(s.v);
      gl.deleteBuffer(s.i);
    }
    this.sheets = [];
  }
  // a set of marks. still ones are sent once; the others every time they have changed
  sheet(brush, { frame = [0, 0, 1, 0], live = false, order = 0, span = null } = {}) {
    const gl = this.gl;
    const s = {
      brush,
      frame,
      live,
      order,
      span,
      flip: 1,
      vao: gl.createVertexArray(),
      v: gl.createBuffer(),
      i: gl.createBuffer(),
      solid: 0,
      lines: 0,
      marks: 0,
      show: true,
    };
    gl.bindVertexArray(s.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, s.v);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.i);
    const use = (at, size, type, norm, off) => {
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, type, norm, 44, off);
    };
    use(0, 4, gl.FLOAT, false, 0);
    use(1, 2, gl.SHORT, true, 16);
    use(2, 4, gl.UNSIGNED_BYTE, true, 20);
    use(3, 1, gl.UNSIGNED_SHORT, true, 24);
    use(4, 1, gl.SHORT, true, 26);
    use(5, 2, gl.FLOAT, false, 28);
    gl.enableVertexAttribArray(6);
    gl.vertexAttribIPointer(6, 2, gl.UNSIGNED_SHORT, 44, 36);
    use(7, 2, gl.SHORT, true, 40);
    gl.bindVertexArray(null);
    this.sheets.push(s);
    this.sheets.sort((a, b) => a.order - b.order);
    this.send(s);
    return s;
  }
  send(s) {
    const gl = this.gl;
    const b = s.brush;
    const how = s.live ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW;
    gl.bindVertexArray(s.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, s.v);
    gl.bufferData(gl.ARRAY_BUFFER, b.bytes.subarray(0, b.nv * 44), how);
    // what is flat goes first and the wrong way round: the uppermost is drawn before what it hides
    // Most sheets, including every moving one, fit in sixteen bits. Keep
    // one staging array for all the creatures we draw again each frame.
    const count = b.ns + b.ni;
    const short = b.nv < 65536;
    const Index = short ? Uint16Array : Uint32Array;
    const scratch = short ? 'smallIndices' : 'largeIndices';
    if (s.live && (this[scratch]?.length ?? -1) < count) this[scratch] = new Index(Math.ceil(count * 1.25));
    const all = s.live ? this[scratch].subarray(0, count) : new Index(count);
    s.type = short ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT;
    s.step = Index.BYTES_PER_ELEMENT;
    for (let i = 0; i < b.ns; i++) all[i] = b.solid[b.ns - 1 - i];
    all.set(b.index.subarray(0, b.ni), b.ns);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, all, how);
    gl.bindVertexArray(null);
    Object.assign(s, { solid: b.ns, lines: b.ni, marks: b.mark + 1 });
    if (s.live) return;
    s.reach = reaches(all, b.f);
    b.release();
    s.brush = null; // the card has it now
  }
  // words: boxes [x0, y0, x1, y1] in the window, 0..1 from its top left, w and h its size in pixels; soft: how far from them the paint is whole again
  keep(words, w, h, soft) {
    const [W, H] = FIELD;
    const f = (this.field ??= new Float32Array(W * H));
    f.fill(1);
    const [cw, ch] = [w / W, h / H];
    for (const [x0, y0, x1, y1] of words) {
      const [i0, i1] = [
        Math.max(0, Math.floor((x0 - soft) / cw)),
        Math.min(W - 1, Math.ceil((x1 + soft) / cw)),
      ];
      const [j0, j1] = [
        Math.max(0, Math.floor((y0 - soft) / ch)),
        Math.min(H - 1, Math.ceil((y1 + soft) / ch)),
      ];
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const [x, y] = [(i + 0.5) * cw, (j + 0.5) * ch];
          const [dx, dy] = [Math.max(x0 - x, x - x1), Math.max(y0 - y, y - y1)];
          const d = (Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(0, Math.max(dx, dy))) / soft;
          const o = (H - 1 - j) * W + i;
          if (d < f[o]) f[o] = d;
        }
    }
    const b = (this.fieldBytes ??= new Uint8Array(W * H));
    for (let i = 0; i < b.length; i++) b[i] = Math.max(0, Math.min(255, (f[i] * 0.5 + 0.5) * 255));
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, this.words);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RED, gl.UNSIGNED_BYTE, b);
  }
  // awake: how much the wind moves it. depth: -1 far, 1 near. stage: 0 bare cloth to 6.5 finished
  set(piece, awake, depth, stage, phase) {
    const o = piece * 4;
    this.pieces[o] = awake;
    this.pieces[o + 1] = depth;
    this.pieces[o + 2] = stage;
    this.pieces[o + 3] = phase;
  }
  size(w, h) {
    this.canvas.width = w;
    this.canvas.height = h;
  }
  draw() {
    const gl = this.gl;
    const { width: W, height: H } = this.canvas;
    const { cam } = this;
    gl.viewport(0, 0, W, H);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.known);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ...PIECES, gl.RGBA, gl.FLOAT, this.pieces);
    for (const { program, at } of this.ways) {
      gl.useProgram(program);
      gl.uniform1i(at.uGrain, 0);
      gl.uniform1i(at.uTooled, 1);
      gl.uniform1i(at.uPieces, 2);
      gl.uniform1i(at.uBare, 3);
      gl.uniform4f(at.uCam, cam.x, cam.y, cam.w, cam.h);
      gl.uniform2f(at.uPix, (2 * cam.w) / W, this.time);
      gl.uniform2f(at.uSize, W, H);
      gl.uniform2f(at.uLean, ...this.lean);
      gl.uniform3f(at.uLight, ...this.light);
    }
    const [low, high] = [cam.y - cam.h * 1.12, cam.y + cam.h * 1.12];
    let before = 0;
    const seen = [];
    for (const s of this.sheets) {
      if (!s.show || !(s.solid + s.lines)) continue;
      if (s.span && (s.span[0] > high || s.span[1] < low)) continue;
      seen.push([s, before]);
      before += s.marks;
    }
    const pass = ({ program, at }, list, lines) => {
      gl.useProgram(program);
      for (const [s, under] of list) {
        gl.uniform4f(at.uFrame, ...s.frame);
        gl.uniform1f(at.uFlip, s.flip);
        gl.uniform1f(at.uBefore, under);
        gl.bindVertexArray(s.vao);
        const [from, to] = lines ? [s.solid, s.solid + s.lines] : [0, s.solid];
        if (!s.reach) gl.drawElements(gl.TRIANGLES, to - from, s.type, from * s.step);
        else
          for (const [a, b] of runs(s.reach, from, to, low - s.frame[1], high - s.frame[1]))
            gl.drawElements(gl.TRIANGLES, b - a, s.type, a * s.step);
      }
    };
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    pass(this.ways[0], seen.slice().reverse(), false);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    pass(this.ways[1], seen, true);
    gl.bindVertexArray(null);
  }
}
const LOT = 600; // corners of triangles that are looked at together
const SWAY = 0.9; // how far the wind may carry a mark, in units
// how high up and how low down each lot reaches
function reaches(index, f) {
  const out = new Float32Array(Math.ceil(index.length / LOT) * 2);
  for (let i = 0; i < out.length / 2; i++) {
    let [a, b] = [1e9, -1e9];
    for (let k = i * LOT; k < Math.min(index.length, (i + 1) * LOT); k++) {
      const y = f[index[k] * 11 + 1];
      if (y < a) a = y;
      if (y > b) b = y;
    }
    out[i * 2] = a - SWAY;
    out[i * 2 + 1] = b + SWAY;
  }
  return out;
}
// the stretches between `from` and `to` that can be seen between low and high
function* runs(reach, from, to, low, high) {
  let start = -1;
  for (let i = Math.floor(from / LOT); i * LOT < to; i++) {
    const on = reach[i * 2] < high && reach[i * 2 + 1] > low;
    if (on && start < 0) start = Math.max(from, i * LOT);
    if (!on && start >= 0) {
      yield [start, i * LOT];
      start = -1;
    }
  }
  if (start >= 0) yield [start, to];
}

// scrolling stems, the pattern that is rubbed into flat gold. It joins up on all sides
function tooled(x) {
  x.fillStyle = '#000';
  x.fillRect(0, 0, 512, 512);
  x.strokeStyle = '#fff';
  x.fillStyle = '#fff';
  x.lineCap = 'round';
  const curl = (cx, cy, r, turn, way) => {
    x.beginPath();
    for (let i = 0; i <= 60; i++) {
      const k = i / 60;
      const a = turn + way * k * 8.2;
      const q = r * (1 - k) ** 0.85 + 3;
      x.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a));
    }
    x.lineWidth = 9;
    x.stroke();
    for (let i = 0; i < 5; i++) {
      const a = turn + way * (0.5 + i * 0.85);
      const q = r * (1 - (0.5 + i * 0.85) / 8.2) ** 0.85 + 13;
      x.beginPath();
      x.ellipse(cx + q * Math.cos(a), cy + q * Math.sin(a), 15, 7, a + way * 0.9, 0, 7);
      x.fill();
    }
  };
  for (const [i, j] of [-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => [a * 512, b * 512]))) {
    curl(128 + i, 128 + j, 104, 0, 1);
    curl(384 + i, 384 + j, 104, Math.PI, 1);
    curl(384 + i, 128 + j, 104, Math.PI, -1);
    curl(128 + i, 384 + j, 104, 0, -1);
  }
}
