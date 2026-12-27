/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the page is made. First every point of it gets a pigment, or gold, and a slope; then one light goes over the whole sheet.
// The projection is the ordinary one turned round: the lines of sight meet beyond the scene and under it, not in your eye.
// A thing at distance d from that far point is drawn f / d big, so what is far from you is near to it, and large. Straight lines stay straight.
export const V = `#version 300 es
precision highp float; precision highp int; uniform vec2 uRes; uniform vec4 uCam, uCen; uniform float uDpr;
// uCam: how far along, how far left or right, height, focal length. uCen: the vanishing point on the page, the reach, unused
vec4 lay(vec3 p, out float w) { w = uCen.z + uCam.x - p.z; vec2 q = uCen.xy + vec2(p.x - uCam.y, -(p.y + uCam.z)) * uCam.w / w; return vec4((q / uRes * 2. - 1.) * vec2(1., -1.) * w, .8 - w, w); }
vec4 flat_(vec2 q, float z) { return vec4((q / uRes * 2. - 1.) * vec2(1., -1.), z, 1.); }
`;
export const F = `#version 300 es
precision highp float; precision highp int; uniform vec2 uRes; uniform vec4 uCam, uCen, uBox; uniform float uDpr, uT; uniform vec3 uFar; uniform sampler2D tN;
layout(location=0) out vec4 A; layout(location=1) out vec4 B;
#define TAU 6.2831853
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec4 N(vec2 p) { return texture(tN, p); }
const vec3 GOLD = vec3(.86, .64, .27), BOLE = vec3(.50, .17, .11), INK = vec3(.13, .085, .06);
vec2 pageAt() { return vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr; }
bool outside(vec2 q) { return q.x < uBox.x || q.y < uBox.y || q.x > uBox.z || q.y > uBox.w; }
// leaf: laid in small squares that overlap by a hair, burnished in strokes, cracked with age so that the red ground shows. ti: how far each square leans its own way
void leafy(vec2 q, float wear, float ti, inout vec3 c, inout float g, inout vec2 n) { vec2 k = q * 1.15 + .10 * (N(q * .05).ba - .5), id = floor(k), e = fract(k); float a = h1(id), b = h1(id + 7.3); n += (vec2(a, b) - .5) * ti; vec2 lap = smoothstep(.030, .018, e); float lp = max(lap.x * step(.3, a), lap.y * step(.3, b)); vec4 t = N(q * .53), u = N(q * 1.9 + .3); n += (t.ba - .5) * .13 + (u.ba - .5) * .06 + vec2(lap.x * step(.3, a) * smoothstep(.0, .014, e.x), lap.y * step(.3, b) * smoothstep(.0, .014, e.y)) * .05; float cr = t.r * smoothstep(.50, .74, N(q * .13 + .5).g + wear) * .62; float bare = smoothstep(.74, .90, u.g * .55 + t.g * .3 + N(q * .07).g * .3 + wear * .25); cr = max(cr, bare * .9); cr = max(cr, .34 * smoothstep(.012, .0, min(1. - e.x, 1. - e.y)) * step(.62, h1(id + 3.1))); c = mix(GOLD * (.975 + .05 * a), BOLE, cr); c = mix(c, GOLD * 1.06, lp * .5 * (1. - cr)); g = 1. - cr * .95; }
void leaf(vec2 q, float wear, inout vec3 c, inout float g, inout vec2 n) { leafy(q, wear, .055, c, g, n); }
// far things are only pricked into the gold; paint reaches them as they come nearer
float painted(float w, vec2 q) { return smoothstep(-.12, .12, smoothstep(uFar.x, uFar.y, w) * 1.3 - .15 - N(q * .21).g); }
`;
export const QUAD = `#version 300 es
void main() { gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1., 0., 1.); }`;
// noise that repeats: r cracks, g soft, b a the slope of a polished stone's strokes
export const NOISE = `#version 300 es
precision highp float; out vec4 o; const float S = 512.;
float h(vec2 p, float m) { p = mod(p, m); vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p, float m) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h(i, m), h(i + vec2(1, 0), m), f.x), mix(h(i + vec2(0, 1), m), h(i + 1., m), f.x), f.y); }
float fb(vec2 u, float m) { float s = 0., a = .5; for (int i = 0; i < 6; i++) { s += a * vn(u * m, m); a *= .5; m *= 2.; } return s; }
float cell(vec2 u, float m) { vec2 p = u * m, i = floor(p), f = fract(p), b = vec2(0.); float d = 9.; vec2 r1; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), r = g + vec2(h(i + g, m), h(i + g + 71., m)) - f; float q = dot(r, r); if (q < d) { d = q; r1 = r; b = g; } } d = 9.; for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 g = b + vec2(x, y), r = g + vec2(h(i + g, m), h(i + g + 71., m)) - f; if (dot(r1 - r, r1 - r) > 1e-5) d = min(d, dot(.5 * (r1 + r), normalize(r - r1))); } return d; }
float br(vec2 u) { return vn(vec2(u.x * 6. + u.y * 6., u.y * 90.), 90.) * .5 + vn(u * 24., 24.) * .5 + fb(u, 4.) * .8; }
void main() { vec2 u = gl_FragCoord.xy / S, w = u + .012 * (vec2(fb(u, 8.), fb(u + .37, 8.)) - .5); float c = smoothstep(.022, .006, cell(w, 11.)) , c2 = smoothstep(.030, .010, cell(w + .13, 29.)) * smoothstep(.45, .6, fb(u + .6, 5.)); float e = 1. / S; o = vec4(max(c, c2 * .8), fb(u, 5.), .5 + (vec2(br(u + vec2(e, 0.)), br(u + vec2(0., e))) - vec2(br(u - vec2(e, 0.)), br(u - vec2(0., e)))) * 2.2); }`;
// the skin: warm, uneven, with the pores the hair grew from, veins, and the writing on the other side showing through
export const SKIN = `#version 300 es
precision highp float; uniform vec2 uRes; uniform float uDpr, uSide; uniform sampler2D tN; out vec4 o;
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() { vec2 p = gl_FragCoord.xy / uDpr, u = p / 900.; vec4 a = texture(tN, u * .5), b = texture(tN, u * 1.7 + .3), c = texture(tN, u * 5.); float m = a.g * .6 + b.g * .4; vec3 col = mix(vec3(.958, .922, .836), vec3(.918, .856, .730), smoothstep(.30, .66, m)); col = mix(col, vec3(.965, .935, .860), uSide * .75); vec2 g = p / 5.2 + (b.ba - .5) * 3., i = floor(g), f = fract(g) - .5; float r = h1(i), row = smoothstep(.40, .62, a.g * .6 + texture(tN, u * .9 + .6).g * .5), pore = smoothstep(.17, .05, length(f - (vec2(h1(i + 3.), h1(i + 9.)) - .5) * .6)) * step(.45, r) * row * (1. - uSide * .8); col *= 1. - pore * .20; float vein = smoothstep(.030, .0, abs(texture(tN, u * .33 + .11).g - .47)) * smoothstep(.45, .6, b.g); col *= 1. - vein * .05;
  { vec2 q = vec2(uRes.x - p.x, p.y) + 1.5 * (c.ba - .5); float l = 17., y = fract(q.y / l), k = floor(q.y / l), wd = floor(q.x / 9.5 + h1(vec2(k, 1.)) * 9.), z = h1(vec2(wd, k)); float s = smoothstep(.25, .5, texture(tN, vec2(q.x / 60. + k * .37, y * .10 + z)).g) * smoothstep(.20, .30, y) * smoothstep(.66, .55, y) * step(.14, z); float on = smoothstep(.09, .13, q.x / uRes.x) * smoothstep(.90, .87, q.x / uRes.x) * smoothstep(.06, .08, q.y / uRes.y) * smoothstep(.93, .91, q.y / uRes.y); col *= 1. - vec3(.030, .036, .042) * s * on; }
  vec2 e = min(p, uRes - p); float ed = min(e.x, e.y); col *= mix(vec3(.86, .79, .68), vec3(1.), smoothstep(-6., 15., ed + (b.g - .5) * 16.)); col *= mix(vec3(.965, .945, .91), vec3(1.), smoothstep(0., 120., ed + (a.g - .5) * 120.)); col *= .985 + .03 * c.g; o = vec4(col, .5 + .25 * (m - .5) + .10 * (c.g - .5) - pore * .10 + vein * .06); }`;
// one light over everything: a high window on the left, and a candle wherever you hold it
export const LIGHT = `#version 300 es
precision highp float; uniform vec2 uRes, uTilt; uniform float uDpr, uGlow; uniform vec3 uFlame; uniform sampler2D tA, tB, tV; out vec4 o;
void main() { ivec2 q = ivec2(gl_FragCoord.xy); vec4 a = texelFetch(tA, q, 0), b = texelFetch(tB, q, 0), v = texelFetch(tV, q, 0); vec2 p = vec2(q) / uDpr; float cov = a.a, m = max(uRes.x, uRes.y);
  vec2 vn = vec2(texelFetch(tV, q + ivec2(1, 0), 0).a - texelFetch(tV, q - ivec2(1, 0), 0).a, texelFetch(tV, q + ivec2(0, 1), 0).a - texelFetch(tV, q - ivec2(0, 1), 0).a) * 1.2; vec2 n2 = -(b.gb - .5 * b.a) * 3.4 - vn * (1. - .55 * cov); float g = clamp(b.r, 0., 1.);
  vec3 col = pow(clamp(a.rgb + v.rgb * (1. - cov), 0., 1.), vec3(2.2)); vec2 c = (p - uRes * .5) / m, bend = vec2(c.x * .10 + .05 * sin(c.x * 5. + 1.), c.y * .05); vec3 n = normalize(vec3(n2 * .55 + bend, 1.));
  vec3 day = normalize(vec3(-.62, .58, .66)); vec2 to = uFlame.xy - p; float ht = m * .20; vec3 fl = vec3(to, ht); float fd = length(fl); fl /= fd; float fa = uGlow / (1. + pow(fd / (m * .42), 2.) * 2.2);
  float d1 = max(dot(n, day), 0.) / .66, d2 = max(dot(n, fl), 0.); vec3 lit = vec3(.36, .37, .40) + vec3(.60, .60, .58) * d1 + vec3(1.0, .66, .34) * d2 * fa * .62; vec3 paint = col * lit; vec3 r0 = reflect(vec3(c.x * .42, c.y * .42, -1.), n); paint += pow(max(dot(normalize(r0), fl), 0.), 26.) * fa * .035 * vec3(1., .75, .45) * cov;
  // gold is only what it reflects: a dim brown room, a tall window, the flame
  vec3 N2 = normalize(vec3(n2 * .85 + bend + uTilt * .5, 1.)), r = reflect(normalize(vec3(c.x * .55, c.y * .55, -1.)), N2); vec2 e = r.xy; vec2 w = e - vec2(-.30, .26); float win = exp(-dot(w * vec2(1., .62), w * vec2(1., .62)) / .095), room = .27 + .30 * smoothstep(-.7, .6, e.y - e.x * .3) + .10 * smoothstep(.2, .6, e.x); vec2 z = e - fl.xy * .82; float cand = exp(-dot(z, z) / .030) * fa * 1.5 + exp(-dot(z, z) / .22) * fa * .42; vec3 f0 = pow(clamp(b.r > .01 ? a.rgb / max(a.a, .01) : vec3(0.), 0., 1.), vec3(2.2)) / vec3(.72, .375, .056) * vec3(1.06, .665, .185);
  vec3 au = f0 * (room * vec3(.80, .74, .70) + win * vec3(1.30, 1.28, 1.22) + cand * vec3(1.5, 1.05, .62)); au += vec3(1., .86, .58) * (pow(win, 3.) * .20 + cand * cand * .10); vec3 l = mix(paint, au, g);
  l *= 1. - .22 * smoothstep(.35, .80, length(c * vec2(1., 1.1))); l = l * (1. + l * .10) / (1. + l * .24); o = vec4(pow(l, vec3(1. / 2.2)) + (fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) - .5) / 255., 1.); }`;
import { linked } from './linking.js';
export function press(cv) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('no WebGL 2');
  const sh = (t, s, n) => {
    const o = gl.createShader(t);
    gl.shaderSource(o, s);
    gl.compileShader(o);
    return o;
  };
  const make = (vs, fs, name = '') => {
    const p = gl.createProgram(),
      a = sh(gl.VERTEX_SHADER, vs),
      b = sh(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(p, a);
    gl.attachShader(p, b);
    gl.linkProgram(p);
    const u = {};
    linked(gl, p, () => {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw new Error(
          name +
            ' ' +
            (gl.getShaderInfoLog(a) || '') +
            (gl.getShaderInfoLog(b) || '') +
            (gl.getProgramInfoLog(p) || ''),
        );
      for (const shader of [a, b]) {
        gl.detachShader(p, shader);
        gl.deleteShader(shader);
      }
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const q = gl.getActiveUniform(p, i);
        u[q.name.replace('[0]', '')] = [gl.getUniformLocation(p, q.name), q.type, q.size];
      }
    });
    return { p, u };
  };
  const set = (pr, o) => {
    gl.useProgram(pr.p);
    for (const k in o) {
      const q = pr.u[k],
        v = o[k];
      if (!q) continue;
      const [l, t] = q;
      if (t === gl.FLOAT) v.length ? gl.uniform1fv(l, v) : gl.uniform1f(l, v);
      else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v);
      else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v);
      else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v);
      else gl.uniform1i(l, v);
    }
  };
  const tex = (w, h, f = gl.RGBA8, { fil = gl.LINEAR, wrap = gl.CLAMP_TO_EDGE, mips = 1 } = {}) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, mips, f, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips > 1 ? gl.LINEAR_MIPMAP_LINEAR : fil);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, fil);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  };
  const fbo = (...ts) => {
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    ts.forEach((t, i) =>
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0),
    );
    gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    return f;
  };
  const bind = (i, t) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
    },
    tri = () => {
      gl.bindVertexArray(null);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  const vao = (list, idx) => {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    const bufs = [];
    for (const { data, attrs, stride, div = 0, usage = gl.STATIC_DRAW, bytes } of list) {
      const b = gl.createBuffer();
      bufs.push(b);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data || bytes, usage);
      let off = 0;
      for (const [loc, n] of attrs) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, n, gl.FLOAT, false, stride * 4, off * 4);
        if (div) gl.vertexAttribDivisor(loc, div);
        off += n;
      }
    }
    if (idx) {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    }
    gl.bindVertexArray(null);
    return { v, bufs };
  };
  const pN = make(QUAD, NOISE, 'noise'),
    tN = tex(512, 512, gl.RGBA8, { wrap: gl.REPEAT, mips: 8 });
  {
    const f = fbo(tN);
    gl.viewport(0, 0, 512, 512);
    set(pN, {});
    tri();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(f);
    gl.bindTexture(gl.TEXTURE_2D, tN);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  // the painter's two sheets become two textures; gold is raised on a cushion, so its height is blurred into a dome
  const pDome = make(
    QUAD,
    `#version 300 es
precision highp float; uniform sampler2D t; uniform vec2 d; uniform float fin; uniform sampler2D s; out vec4 o; void main() { ivec2 q = ivec2(gl_FragCoord.xy); vec2 u = gl_FragCoord.xy / vec2(textureSize(t, 0)); float h = 0., k = 0.; for (float i = -7.; i <= 7.; i++) { float w = exp(-i * i / 18.); h += texture(t, u + d * i * 1.4).r * w; k += w; } h /= k; if (fin < .5) o = vec4(h, 0., 0., 1.); else { vec4 c = texelFetch(s, q, 0); float f = smoothstep(.42, 1., h) * c.r; o = vec4(c.r, c.g * .42 + f * .50, 0., 1.); } }`,
    'dome',
  );
  const sheet = (S, old) => {
    const w = S.w,
      h = S.h,
      t = old || { a: tex(w, h, gl.RGBA8, { mips: 7 }), m: tex(w, h, gl.RG8, { mips: 7 }), w, h };
    const raw = tex(w, h, gl.RGBA8),
      one = tex(w, h, gl.R8),
      f = fbo(one),
      g = fbo(t.m);
    gl.bindTexture(gl.TEXTURE_2D, t.a);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, S.a.canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindTexture(gl.TEXTURE_2D, raw);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, S.b.canvas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    bind(0, raw);
    set(pDome, { t: 0, s: 1, d: [1 / w, 0], fin: 0 });
    tri();
    gl.bindFramebuffer(gl.FRAMEBUFFER, g);
    bind(0, one);
    bind(1, raw);
    set(pDome, { t: 0, s: 1, d: [0, 1 / h], fin: 1 });
    tri();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    for (const x of [raw, one]) gl.deleteTexture(x);
    for (const x of [f, g]) gl.deleteFramebuffer(x);
    gl.bindTexture(gl.TEXTURE_2D, t.m);
    gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  };
  return { gl, make, set, tex, fbo, bind, tri, vao, sheet, tN };
}
