/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Skin and fur on the card. Every card of fur is four or five hairs wide; it knows its root, which way it lies and how it is combed, and is bent, lit and shaded from there.
import { gl, Program } from './gl.js';
// how the animal moves: breath down the side, a twitching tail, ears that turn, a paw that kneads, and the shiver of a purr
export const MOVE = `uniform float uT, uBreath, uPurr, uShift; uniform vec4 uTail, uEarN, uEarF, uPaw, uLidN, uLidF; uniform vec3 uLidNA, uLidFA; uniform mat4 uVP;
mat3 turn(vec3 a, float r){ float c = cos(r), s = sin(r), o = 1. - c; return mat3(a.x*a.x*o+c, a.x*a.y*o+a.z*s, a.x*a.z*o-a.y*s, a.x*a.y*o-a.z*s, a.y*a.y*o+c, a.y*a.z*o+a.x*s, a.x*a.z*o+a.y*s, a.y*a.z*o-a.x*s, a.z*a.z*o+c); }
void pose(inout vec3 p, inout vec3 n, inout vec3 t, float part, float w){ int k = int(part + .5); mat3 m = mat3(1.); vec3 o = vec3(0.);
  if (k == 1) { float a = smoothstep(.45, 1., w); o = vec3(11., 1., 10.); m = turn(vec3(0., 1., 0.), uTail.x * a) * turn(vec3(-.1, 0., 1.), uTail.y * a * a); }
  else if (k == 2) { o = uEarN.xyz; m = turn(normalize(vec3(-.15, 1., .1)), uEarN.w * w); } else if (k == 3) { o = uEarF.xyz; m = turn(normalize(vec3(-.15, 1., -.1)), uEarF.w * w); }
  else if (k == 4) { float a = smoothstep(.5, 1., w); o = vec3(30.4, 1.6, 12.); m = turn(vec3(1., 0., 0.), -uPaw.x * a); }
  else if (k == 5 || k == 6) { o = uLidN.xyz; m = turn(uLidNA, (k == 5 ? 1. : -.30) * uLidN.w * w); } else if (k == 7 || k == 8) { o = uLidF.xyz; m = turn(uLidFA, (k == 7 ? 1. : -.30) * uLidF.w * w); }
  if (k > 0) { p = o + m * (p - o); n = m * n; t = m * t; }
  float side = smoothstep(4., 14., p.x) * smoothstep(41., 30., p.x), ribs = .62 + .38 * sin(p.x * 2.3 + p.y * .25), h = smoothstep(1., 6., p.y); if (k == 0) { p += n * uBreath * (.16 + .20 * smoothstep(12., 24., p.x)) * side * h * (.85 + .15 * ribs); p.y += uBreath * .10 * side * h; }
  p += n * uPurr * .020 * sin(uT * 74. + p.x * 2.6 + p.y * 1.7) * smoothstep(0., 3., p.y); p.y += uShift * side * .22 * sin(p.x * .35 + uT * 2.); }`;
export const LIGHT = `uniform vec3 uEye, uSun, uSunC, uSkyC, uLowC, uFogC, uLampC; uniform vec4 uLamp; uniform mat4 uSunVP; uniform sampler2DShadow uShade; uniform vec4 uFog; uniform float uShadeN;
float seen(vec3 p, float push){ vec4 q = uSunVP * vec4(p + uSun * push, 1.); vec3 s = q.xyz * .5 + .5; if (any(greaterThan(abs(s.xy - .5), vec2(.498)))) return 1.; float e = 1.3 / uShadeN, a = 0.; for (int i = 0; i < 4; i++) a += texture(uShade, vec3(s.xy + vec2(i & 1, i >> 1) * e * 2. - e, s.z)); return a * .25; }
vec3 lamp(vec3 p, vec3 n){ vec3 d = uLamp.xyz - p; float r = dot(d, d); return uLampC * clamp(dot(n, d) / sqrt(r) * .65 + .35, 0., 1.) / (1.3 + r * .2); }
vec3 air(vec3 c, vec3 p){ float d = length(p - uEye); vec3 v = (p - uEye) / d; float k = 1. - exp(-pow(d * uFog.x, 1.4)); k *= mix(1., .35, smoothstep(0., 30., p.y)); float g = pow(max(dot(v, uSun), 0.), 5.); return mix(c, uFogC + uSunC * g * .16, k); }`;
export const DREAM = `uniform sampler2D uDreams; uniform vec4 uDream[6]; uniform vec4 uDreamC[6];
vec3 dream(vec3 p){ vec3 c = vec3(0.); for (int i = 0; i < 6; i++) { vec4 d = uDream[i], k = uDreamC[i]; if (k.w < .004) continue; vec2 q = (p.xy - d.xy) / d.z; q.y += .10 * sin(q.x * 3.2 - uT * 2.1 + d.w) * (.5 - q.x); if (abs(q.x) > 1. || abs(q.y) > 1.) continue; float f = float(i), a = dot(texture(uDreams, (vec2(mod(f, 3.), floor(f / 3.)) + vec2(q.x, -q.y) * .5 + .5) / vec2(3., 2.)).rg, vec2(1., .38)); c += k.rgb * k.w * a; } return c; }`;
const VS = (
  seg,
) => `in vec4 aA, aN, aT, aC, aP; out vec3 vW, vT, vN; out vec2 vQ; flat out vec3 vC; flat out vec4 vI; out vec3 vG; uniform float uWide, uThick, uUp, uNap, uPart; uniform vec4 uWave, uWind; uniform sampler2D uComb; uniform vec4 uCombAt; ${MOVE}${LIGHT}${DREAM}
void main(){ float row = float(gl_VertexID >> 1), side = float(gl_VertexID & 1) * 2. - 1., v = row / ${seg}.; vec3 p = aA.xyz, n = normalize(aN.xyz), t = normalize(aT.xyz + 1e-4); pose(p, n, t, aP.x * 255., aP.y); float L = aA.w, seed = aN.w * .5 + .5;
  vec4 comb = texture(uComb, (aA.xy - uCombAt.xy) / uCombAt.zw); comb *= step(-1., aA.z); vec3 cd = comb.xyz - n * dot(comb.xyz, n); float press = clamp(length(cd) * .9 + comb.w, 0., 1.), rise = uUp + uWave.x * exp(-pow((p.x - uWave.y) / uWave.z, 2.)); rise = clamp(rise * (.75 + .5 * seed), 0., 1.3);
  float gust = sin(p.x * .55 + uT * uWind.y + p.y * .3) * .5 + sin(p.x * 1.7 - uT * uWind.y * 1.7 + p.z + seed) * .3; t = normalize(t + cd * 1.9 + vec3(uWind.x * gust, .03 * gust, 0.)); t = normalize(t - n * dot(t, n)); L *= (1. + .22 * rise) * mix(1., .92, press); 
  float a0 = mix(mix(.42, 1.12, aP.z), 1.42, min(1., rise)), a1 = mix(mix(.02, .30, aP.z), 1.25, min(1., rise)); a0 = mix(a0, .22, press * (1. - min(1., rise))); a1 = mix(a1, .03, press * (1. - min(1., rise))); float da = a1 - a0; if (abs(da) < .01) da = .01; float a = a0 + da * v; float s = (cos(a0) - cos(a)) / da, c = (sin(a) - sin(a0)) / da; vec3 q = p + (n * s + t * c) * L, T = n * sin(a) + t * cos(a);
  vec3 eye = uEye - q; float far = length(eye); vec3 V = eye / far, S = normalize(cross(T, V)); float w = aT.w * (aP.w > .35 ? uThick * 1.1 : uWide) * mix(1., .55, v) * (1. + .5 * step(.5, aP.w)); if (L > 1.9) w = .036 * (1. - .7 * v); w = max(w, far * uNap * (L > 1.9 ? 1.3 : 1.)); q += S * side * w * .5; vW = q; vT = T; vN = n; vQ = vec2(side * .5 + .5, v); vC = aC.rgb * aC.rgb; vI = vec4(seed, aC.a, aP.w, L); float sun = seen(p + n * (.35 * L + .22), .3); vG = vec3(sun, max(s * L / max(.03, L * (.10 + .42 * aP.z + .5 * min(1., rise))), press * mix(.62, 1., v)), 0.); gl_Position = uVP * vec4(q, 1.); }`;
const FS = `in vec3 vW, vT, vN; in vec2 vQ; flat in vec3 vC; flat in vec4 vI; in vec3 vG; out vec4 oC; uniform float uT, uCut, uUp; uniform vec3 uDeep; ${LIGHT}${DREAM}
float h1(float n){ return fract(sin(n * 91.345) * 47453.5453); }
void main(){ float seed = vI.x * 977.; bool lone = vI.w > 1.9; float x = lone ? vQ.x : vQ.x * 5., id = floor(min(x, 4.99)), f = fract(x) - .5, h = h1(id + seed), h2 = h1(id * 3.1 + seed + 7.), v = vQ.y; float tip = lone ? 1. : .62 + .38 * h, hw = .62 - .42 * smoothstep(.15, tip, v) , fw = fwidth(x) * .7; float a = smoothstep(hw + fw, hw - fw, abs(f)) * smoothstep(tip + .02, tip - .06, v); if (fw > .5) a = max(a, .75 * step(v, .85)); if (a < uCut) discard;
  vec3 V = normalize(uEye - vW), T = normalize(vT), side = normalize(cross(T, V)), N = normalize(vN); if (!lone) T = normalize(T + side * (h - .5) * .34 + N * (h2 - .5) * .22); vec3 L = uSun; float tl = dot(T, L), tv = dot(T, V), sl = sqrt(max(0., 1. - tl * tl)), sv = sqrt(max(0., 1. - tv * tv));
  float deep = clamp(vG.y, 0., 1.), nl = dot(N, L), wrap = clamp((nl + .35) / 1.35, 0., 1.), own = exp(-(1. - deep) * mix(3.6, 1.7, wrap)) * smoothstep(-.30, .25, nl); own *= vG.x; float open_ = mix(.10, 1., deep * deep) * mix(1., .72, 1. - vI.y) * vI.y;
  bool down = vI.z > .4 && !lone; vec3 C = vC * (down ? mix(.86, 1.34, smoothstep(0., .5, v)) : mix(mix(.72, .42, smoothstep(.15, .6, vI.w)), 1.18, smoothstep(0., .8, v))) * (.80 + .40 * h2); C = mix(C, C * vec3(1.10, .86, .66), .35 * (1. - smoothstep(0., .5, v)));
  float dif = mix(sl, wrap, .45); float s1 = pow(max(0., cos(asin(clamp(tl, -1., 1.)) + asin(clamp(tv, -1., 1.)) - .10)), 34.), s2 = pow(max(0., cos(asin(clamp(tl, -1., 1.)) + asin(clamp(tv, -1., 1.)) + .16)), 12.); float back = pow(max(dot(-V, L), 0.), 4.) * smoothstep(.35, 1., v);
  vec3 c = uSunC * own * (C * dif * .95 + vec3(.9, .82, .7) * s1 * .16 * (.4 + h) + C * s2 * .62) + uSunC * vG.x * C * back * 1.9; vec3 sky = mix(uLowC, uSkyC, N.y * .5 + .5 + T.y * .15); c += C * sky * open_ * 1.25 + sky * pow(1. - abs(dot(N, V)), 3.) * .10 * open_;
  c += C * lamp(vW, N) * open_;
  if (lone) c = vec3(.95, .90, .82) * (uSunC * (.22 + s1 * .9 + back * 1.2) * mix(.7, 1., vG.x) + sky * 1.1);
  vec3 d = dream(vW); c += d * (mix(1.9, .85, smoothstep(0., .8, deep)) * (.55 + .7 * C)); oC = vec4(air(c, vW), a); }`;
// the skin under it, and everything else that is solid
export const MESH_VS = `in vec3 aP; in vec4 aN, aC, aQ; out vec3 vW, vN; out vec4 vC; flat out float vM; uniform mat4 uM; uniform float uPuff, uOwn, uFlap; ${MOVE}
void main(){ vec3 p = (uM * vec4(aP, 1.)).xyz, n = normalize(mat3(uM) * aN.xyz + 1e-5), t = vec3(1., 0., 0.); if (uOwn > .5) { pose(p, n, t, aQ.x * 255., aQ.y); p += n * uPuff; } else p.y += aQ.y * uFlap; vW = p; vN = n; vC = aC; vM = aQ.z * 255.; gl_Position = uVP * vec4(p, 1.); }`;
export class Coat {
  constructor({ seg = 4 } = {}) {
    this.seg = seg;
    const names = ['aA', 'aN', 'aT', 'aC', 'aP'];
    this.p = new Program(VS(seg), FS, names);
    this.slabs = new Map();
    this.skins = new Map();
  }
  add(k, { buf, n, keep = 0 }) {
    this.drop(k);
    const vao = gl.createVertexArray(),
      b = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
    [
      [4, gl.FLOAT, false, 0],
      [4, gl.BYTE, true, 16],
      [4, gl.BYTE, true, 20],
      [4, gl.UNSIGNED_BYTE, true, 24],
      [4, gl.UNSIGNED_BYTE, true, 28],
    ].forEach(([s, t, z, o], i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, s, t, z, 32, o);
      gl.vertexAttribDivisor(i, 1);
    });
    gl.bindVertexArray(null);
    this.slabs.set(k, { vao, b, n, keep });
  }
  drop(k) {
    const s = this.slabs.get(k);
    if (s) {
      gl.deleteVertexArray(s.vao);
      gl.deleteBuffer(s.b);
      this.slabs.delete(k);
    }
  }
  draw(u, show, share = 1) {
    this.p.use(u);
    let n = 0;
    for (const [k, s] of this.slabs) {
      const part = +show(k);
      if (!part) continue;
      const m = Math.floor((s.n - s.keep) * share * part);
      this.p.set({ uWide: u.uWide / (share * part) ** 0.6, uThick: u.uWide });
      gl.bindVertexArray(s.vao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (this.seg + 1), s.keep + m);
      n += s.keep + m;
    }
    return n;
  }
}
export class Solid {
  // a mesh: positions, normals, colour + sky, part + weight + stuff
  constructor({ pos, ex, col, prt, idx }) {
    this.n = idx.length;
    this.buffers = [];
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    [
      [pos, 3, gl.FLOAT, false],
      [ex, 4, gl.BYTE, true],
      [col, 4, gl.UNSIGNED_BYTE, true],
      [prt, 4, gl.UNSIGNED_BYTE, true],
    ].forEach(([d, s, t, z], i) => {
      const b = gl.createBuffer();
      this.buffers.push(b);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, s, t, z, 0, 0);
    });
    const i = gl.createBuffer();
    this.buffers.push(i);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
  }
  free() {
    gl.deleteVertexArray(this.vao);
    for (const b of this.buffers) gl.deleteBuffer(b);
    this.buffers.length = 0;
  }
  draw() {
    gl.bindVertexArray(this.vao);
    gl.drawElements(gl.TRIANGLES, this.n, gl.UNSIGNED_INT, 0);
  }
}
export const STUFF = ['aP', 'aN', 'aC', 'aQ'];
