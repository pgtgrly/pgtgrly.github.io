/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light in the room and the surfaces in it, the picture they are painted on, and the cut edges.
import { gl, Program, WHOLE, clamp } from './gl.js';
const MOVES = `mat3 rx(float a){ float c = cos(a), s = sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); } mat3 ry(float a){ float c = cos(a), s = sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); } mat3 rz(float a){ float c = cos(a), s = sin(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }
uniform int uMove; uniform vec4 uDo; void act(inout vec3 p, inout vec3 n, float t){ if (uMove == 1) { mat3 m = rz(.42 * sin(t * 3.1416)); p = m * p; n = m * n; } else if (uMove == 2) { p.x += 1.5 * sin(t * 1.5708); mat3 m = rz(.05 * sin(t * 1.5708 + 1.)); p = m * p; n = m * n; } else if (uMove == 3) { float k = smoothstep(26., 0., p.y); p.x += k * (1.1 + sin(t * .9 + p.z * .35) + .4 * sin(t * 1.7 + p.z * .8 + p.y * .1)) * .55; p.z += k * .25 * sin(t * .7 + p.y * .2); } else if (uMove == 4) { mat3 m = rz(.07 * sin(t * 3.1416)) * rx(uDo.y); p.y += uDo.x + .05 * abs(sin(t * 3.1416)); p = m * p; n = m * n; } else if (uMove == 5) { float s = uDo.x; mat3 m = rz(.035 * sin(t * 1.3) + uDo.y * .05 * sin(t * 47.)); p = m * p * s; n = m * n; } else if (uMove == 6) { mat3 m = rz(uDo.y); p = m * p * uDo.z; n = m * n; p.y += uDo.x; } else if (uMove == 7) { mat3 m = ry(.05 * sin(t * .5)); p = m * p; n = m * n; } }`;
const VS = (
  shade,
) => `in vec3 aP; in vec4 aN, aC, aQ; uniform mat4 uM, uVP; uniform float uWhen; ${shade ? '' : 'out vec3 vN, vW, vO; out vec4 vC; flat out vec3 vK; out vec2 vU;'} ${MOVES}
void main(){ vec3 p = aP, n = normalize(aN.xyz + 1e-5); act(p, n, uWhen); vec4 w = uM * vec4(p, 1.); ${shade ? '' : 'vO = aP; vW = w.xyz; vN = normalize(mat3(uM) * n); vC = aC; vK = aQ.xyz * 255.; vU = aQ.zw;'} gl_Position = uVP * w; }`;
export const HOURS = 6;
const FS =
  `uniform vec3 uEye; uniform float uHour, uShell; in vec3 vN, vW, vO; in vec4 vC; flat in vec3 vK; in vec2 vU; out vec4 oC;
uniform sampler2D uGrain; uniform sampler2DShadow uShade; uniform mat4 uSunVP; uniform vec3 uSun; uniform vec4 uSunC[${HOURS}], uSkyC[${HOURS}], uGlow[${HOURS}]; uniform vec4 uLamp[${HOURS + 1}]; uniform vec4 uWin; uniform float uBang;
vec4 at(vec4 a[${HOURS}], float h){ int i = int(clamp(floor(h), 0., 4.)); return mix(a[i], a[i + 1], clamp(h - float(i), 0., 1.)); }
float seen(vec3 p){ vec4 q = uSunVP * vec4(p, 1.); vec3 s = q.xyz * .5 + .5; if (any(greaterThan(abs(s.xy - .5), vec2(.498)))) return 0.; float a = 0.; for (int i = 0; i < 9; i++) a += texture(uShade, vec3(s.xy + (vec2(i % 3, i / 3) - 1.) * .0011, s.z - .0012)); return a / 9.; }
vec4 tri(vec3 p, vec3 n){ vec3 b = abs(n); return b.y > max(b.x, b.z) ? texture(uGrain, p.xz) : b.x > b.z ? texture(uGrain, p.zy) : texture(uGrain, p.xy); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5); }
float window_(vec3 p, vec3 d, float soft){ if (d.x > -.02) return 0.; float t = (-30. - p.x) / d.x; vec2 q = p.zy + d.zy * t; vec2 c = vec2(uWin.x + uWin.y, uWin.z + uWin.w) * .5, h = vec2(uWin.y - uWin.x, uWin.w - uWin.z) * .5, e = abs(q - c) - h; float s = .15 + soft * t; float a = smoothstep(s, -s, e.x) * smoothstep(s, -s, e.y); vec2 g = vec2(abs(mod(q.x - uWin.x, h.x * .6667) - h.x * .3333), abs(q.y - c.y + h.y * .05)); a *= mix(1., smoothstep(h.x * .3333 - .1, h.x * .3333 - .45, g.x) * smoothstep(.1, .45, g.y), smoothstep(1.6, .3, s)); return a; }
void main(){ vec3 E = uEye - vW, V = normalize(E), N = normalize(vN); if (uShell > .5 && dot(N, V) < 0.) discard; int m = int(vK.x + .5), ax = int(vK.y + .5); if (m == 13 || m == 6 || m == 5 || m == 15) { if (dot(N, V) < 0.) N = -N; } vec3 C = vC.rgb * vC.rgb; float ao = vC.a * vC.a, rough = .5, spec = .04, wet = 0.; vec3 metal = vec3(0.);
  vec3 o = ax == 0 ? vO.yxz : ax == 2 ? vO.xzy : vO; vec4 g = tri(vO * .11, N), f = tri(vO * .53, N);
  if (m == 1 || m == 2 || m == 11) { vec3 q = m == 11 ? vW.zxy : o; float plank = 0.; if (m == 11) { float row = floor(q.y / 2.4); float shift = hash(vec2(row, 3.)) * 17.; plank = hash(vec2(row, floor((q.x + shift) / 17.))); vec2 e = vec2(abs(fract(q.y / 2.4) - .5) * 2.4, abs(fract((q.x + shift) / 17.) - .5) * 17.); float gap = max(smoothstep(1.16, 1.2, e.x), smoothstep(8.42, 8.5, e.y)); C = vec3(.24, .115, .045) * (.7 + .7 * plank); C *= 1. - .75 * gap; q.xz += plank * 9.; q = vec3(q.y * 1., q.x, q.z); } vec2 w = vec2(q.x + q.z * .7, q.y * .07); float warp = texture(uGrain, w * vec2(.12, .6)).r, line = texture(uGrain, vec2(w.x * .55 + warp * .16, w.y * .6)).g, fine = texture(uGrain, vec2(w.x * 1.9 + warp * .1, w.y * 1.5)).b; C *= mix(.52, 1.35, line) * mix(.82, 1.12, fine); if (m == 2) { C *= .92 + .2 * g.r; wet = 1.; rough = .05 + .04 * fine; } else { rough = m == 11 ? .16 + .2 * f.g : .5; spec = m == 11 ? .045 : .03; wet = m == 11 ? .55 : .0; } }
  else if (m == 0 || m == 10) { float br = texture(uGrain, vec2(dot(vO, vec3(.9, .13, .7)) * .5, vO.y * .06)).b; C *= .88 + .2 * br + .10 * (g.r - .5); if (m == 10) { vec2 u = abs(N.x) > .5 ? vW.zy : vW.xy; float s = u.x / 3.2; vec2 c = vec2(fract(s) - .5, fract(u.y / 3.2 + .5 * floor(mod(s, 2.))) - .5); float leaf = 0.; for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472; vec2 r = mat2(cos(a), sin(a), -sin(a), cos(a)) * c; leaf = max(leaf, smoothstep(.02, -.01, length(vec2(r.x * 2.7, r.y - .21)) - .15)); } leaf = max(leaf, smoothstep(.055, .035, length(c))); C = mix(C * vec3(.62, .60, .55), C * vec3(.86, .74, .55), leaf * .8) * (.86 + .26 * g.g); if (vW.y < 7.6) { float pn = abs(fract(u.x / 5.) - .5) * 5.; C = vec3(.030, .068, .050) * (.85 + .3 * br); C *= mix(1., .55, smoothstep(2.32, 2.42, pn)) * mix(1.25, 1., smoothstep(.0, .25, abs(vW.y - 7.4))); wet = .3; } } rough = .35; spec = .035; wet = max(wet, .22); }
  else if (m == 16) { float worn = vU.x * .34 + g.r * .75 + (f.g - .5) * .55; float chip = smoothstep(.80, .83, worn), rim = smoothstep(.765, .80, worn) * (1. - chip); float br = texture(uGrain, vec2(dot(vO, vec3(.9, .13, .7)) * .4, dot(vO, vec3(.1, .05, .1)))).g; vec3 bare = vec3(.42, .24, .10) * mix(.55, 1.3, texture(uGrain, vec2(vO.x * .7 + vO.z, vO.y * .05)).g); C = mix(C * (.90 + .16 * br), bare, chip); C *= 1. - .35 * rim; rough = .30; spec = .04; wet = .5 * (1. - chip); } else if (m == 17) { float e = fwidth(vU.x) + .004; C = mix(vec3(.012), C * (.94 + .1 * f.g), smoothstep(.235 - e, .235 + e, vU.x)); wet = .8; rough = .12; } else if (m == 18) { vec2 u = abs(N.y) > .5 ? vO.xz : vec2(atan(vO.z, vO.x) * 5.7, vO.y); vec2 s = step(.5, fract(u * .72)); float w = .5 * (s.x + s.y); C = mix(C, vec3(.045, .115, .20), w * .88) * (.9 + .10 * sin(u.x * 40.) * sin(u.y * 40.) + .2 * (g.g - .5)); }
  else if (m == 3) { metal = C * 1.1; C *= .12; rough = .10 + .22 * f.r; } else if (m == 4) { wet = 1.; rough = .03; C *= .86 + .28 * g.r; } else if (m == 9) { wet = 1.; rough = .022; } else if (m == 5) { vec2 u = abs(N.y) > .6 ? vO.xz : vec2(vO.x + vO.z, vO.y); float weave = sin(u.x * 34.) * sin(u.y * 34.); C *= .88 + .10 * weave + .24 * (g.g - .5); if (abs(vO.x) < 13.2 && abs(vO.z) < 9.2 && abs(vO.y) < .4 && uM_rug(vO)) { vec2 r = vec2(13., 9.) - abs(vO.xz); float e = min(r.x, r.y), z = abs(fract(vO.x * .25 + abs(fract(vO.z * .25) - .5)) - .5); C = e < .5 ? vec3(.5, .4, .24) : e < 1.6 ? vec3(.02, .055, .04) : e < 1.9 ? vec3(.55, .43, .25) : mix(vec3(.30, .030, .018), z < .11 ? vec3(.55, .42, .22) : vec3(.36, .13, .03), step(z, .18)); C *= .8 + .4 * f.g; } }
  else if (m == 6) { C *= .92 + .12 * g.g; } else if (m == 13) { vec2 u = vU; float r = fract(u.y * 6. + .08), row = floor(u.y * 6. + .08), in_ = step(.07, u.x) * step(u.x, .93), li = 0.; for (int i = 0; i < 5; i++) li = max(li, smoothstep(.022, .008, abs(r - .30 - float(i) * .085))); float bar = smoothstep(.004, .001, abs(fract(u.x * 4. + .28) - .5) / 4.); vec2 k = vec2(u.x * 22., 0.); float id = floor(k.x), pitch = .28 + .40 * hash(vec2(id, row)); vec2 d = vec2((fract(k.x) - .5) * .62, r - pitch); float nt = smoothstep(.055, .035, length(vec2(d.x + d.y * .3, d.y) * vec2(.32, 1.))) * step(.22, hash(vec2(id + 7., row))); float stem = step(abs(d.x - .10), .022) * step(0., d.y) * step(d.y, .28) * step(.22, hash(vec2(id + 7., row))); float ink = in_ * max(max(li * .7, nt), max(stem, bar * step(.30, r) * step(r, .64))); C = mix(C * (.93 + .1 * g.r), vec3(.03, .025, .03), ink * step(u.y, .97)); }
  else if (m == 8) { C *= .75 + .5 * f.g; } else if (m == 15) { vec4 sk = at(uSkyC, uHour), sc = at(uSunC, uHour); float y = vW.y; vec3 sky = mix(sk.rgb * vec3(1.05, .92, .74) + sc.rgb * .10, sk.rgb * vec3(.30, .56, .98), smoothstep(4., 34., y)) * .42; sky += sk.rgb * .34 * smoothstep(.50, .74, texture(uGrain, vec2(vW.z, y * 2.6) * .007).r) * smoothstep(6., 26., y); vec2 r = vec2(vW.z, y); float roof = 0., lit = 0.; for (int i = 0; i < 3; i++) { float s = 13. + float(i) * 6., id = floor(r.x / s + float(i) * .37), x = fract(r.x / s + float(i) * .37) - .5, h = 5. - float(i) * 4. + 8. * hash(vec2(id, float(i))); float top = h - abs(x) * 7. * step(.5, hash(vec2(id, 5.))); float in_ = smoothstep(top + .12, top - .12, y); roof = max(roof, 0.); vec3 wall_ = mix(vec3(.30, .13, .07), vec3(.36, .27, .16), hash(vec2(id, 9.))) * (.8 + .4 * hash(vec2(id, float(i) + 2.))); sky = mix(sky, wall_ * (sk.rgb * .42 + sc.rgb * .12) + sk.rgb * .03 * float(2 - i), in_); vec2 w = vec2(abs(fract(r.x * .42) - .5), abs(fract(y * .30) - .5)); float pane = in_ * step(w.x, .17) * step(w.y, .26) * step(y, top - 1.); sky *= 1. - .55 * pane; lit = max(lit * (1. - in_), in_ * step(w.x, .2) * step(w.y, .28) * step(.62, hash(floor(vec2(r.x * .42, y * .30)) + float(i))) * step(y, top - 1.2)); } oC = vec4(sky + lit * at(uGlow, uHour).rgb * at(uGlow, uHour).a * .55, 1.); return; }
  else if (m == 7 || m == 14) { vec4 lg = at(uGlow, uHour); vec3 e = m == 14 ? C * (vec3(.9, .95, .85) + .0) * (.8 + .5 * step(.5, fract(vO.y * 2.2)) * step(.2, hash(floor(vO.xy * vec2(3.1, 2.2))))) : C * (.7 + lg.a * 2.6); oC = vec4(e, 1.); return; }
  vec4 sc = at(uSunC, uHour), sk = at(uSkyC, uHour), gw = at(uGlow, uHour); vec3 c = vec3(0.); float nl = max(0., dot(N, uSun)); float sun = nl > 0. && sc.r > .02 ? seen(vW + N * .10) : 0.; c += C * sc.rgb * nl * sun;
  vec3 wc = vec3(-29.5, (uWin.z + uWin.w) * .5, (uWin.x + uWin.y) * .5), wd = wc - vW; float wr = dot(wd, wd); wd /= sqrt(wr); float wl = clamp(dot(N, wd) * .85 + .15, 0., 1.) * clamp(-wd.x * -1. * -1., 0., 1.) * 210. / (wr + 90.); c += C * sk.rgb * wl * mix(ao, 1., .25) * sk.a; c += C * mix(gw.rgb * .22, sk.rgb * .46, .5 + .5 * N.y) * ao * (.55 + .45 * sk.a); c += C * vec3(1., .66, .38) * ao * (.13 * sc.r + .06 * gw.a) * (.6 - .4 * N.y);
  vec3 R = reflect(-V, N); float fr = spec + (1. - spec) * pow(1. - max(0., dot(N, V)), 5.); vec3 hi = vec3(0.); hi += sk.rgb * 2.6 * sk.a * window_(vW, R, rough); float sg = mix(900., 14., sqrt(rough)); hi += sc.rgb * sun * pow(max(0., dot(R, uSun)), sg) * mix(3., .4, rough);
  for (int i = 0; i < ${HOURS + 1}; i++) { vec3 d = uLamp[i].xyz - vW; float r = dot(d, d); d /= sqrt(r); float k = uLamp[i].w * gw.a * 95. / (r + 16.); if (k < .01) continue; c += C * gw.rgb * k * clamp(dot(N, d) * .8 + .2, 0., 1.) * mix(ao, 1., .3); hi += gw.rgb * k * pow(max(0., dot(R, d)), sg * .35) * mix(2.4, .3, sqrt(rough)); }
  vec3 room = mix(vec3(.10, .055, .03), sk.rgb * .10 + vec3(.10, .07, .04), smoothstep(-.4, .6, R.y)) * (.5 + .7 * sk.a + gw.a * .5); c = c * (1. - fr * wet) + (hi + room * ao) * fr * wet + metal * (hi * 1.2 + room * 3.4 * ao + sk.rgb * wl * .3); c += C * vec3(1., .55, .2) * uBang * 2.5; oC = vec4(c, 1.); }`
    .replace('&& uM_rug(vO)', '&& uRug > .5')
    .replace('uniform float uBang;', 'uniform float uBang, uRug;');
export const STUFF = ['aP', 'aN', 'aC', 'aQ'];
export const room = () => new Program(VS(false), FS, STUFF),
  dark = () => new Program(VS(true), 'void main(){}', STUFF);
export class Mesh {
  // one thing: its triangles lie in small bundles, so a card draws only the bundles it can see
  constructor(o) {
    Object.assign(this, {
      name: o.name,
      stop: o.stop,
      move: o.move,
      M: o.M,
      mid: o.mid,
      rad: o.rad,
      parts: o.parts,
      n: o.idx.length,
      do: [0, 0, 1, 0],
    });
    if (o.move === 5) this.do[0] = 1;
    this.buffers = [];
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    [
      [o.pos, 3, gl.FLOAT, false],
      [o.nor, 4, gl.BYTE, true],
      [o.col, 4, gl.UNSIGNED_BYTE, true],
      [o.prt, 4, gl.UNSIGNED_BYTE, true],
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
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, o.idx, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
  }
  free() {
    gl.deleteVertexArray(this.vao);
    for (const buffer of this.buffers) gl.deleteBuffer(buffer);
    this.buffers.length = 0;
  }
  draw(P, F, seen) {
    if (this.away) return 0;
    if (this.loose) seen = null;
    let from = -1,
      n = 0,
      on = false,
      T = 0;
    const flush = () => {
      if (n) {
        if (!on) {
          on = true;
          P.set({
            uM: this.M,
            uMove: this.move,
            uDo: this.do,
            uShell: this.name === 'shell' ? 1 : 0,
            uRug: this.name === 'rug' ? 1 : 0,
          });
          gl.bindVertexArray(this.vao);
        }
        gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, from * 4);
        T += n / 3;
        n = 0;
      }
    };
    for (const p of this.parts) {
      if (!seen || seen(F, p.box)) {
        if (!n) from = p.from;
        n = p.from + p.n - from;
      } else flush();
    }
    flush();
    return T;
  }
}
// can any of a box be seen? F holds a card's five planes
export const planes = (m) => {
  const F = [];
  for (const [i, s] of [
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [2, 1],
  ])
    F.push(m[3] + s * m[i], m[7] + s * m[4 + i], m[11] + s * m[8 + i], m[15] + s * m[12 + i]);
  return F;
};
export const inside = (F, b) => {
  for (let i = 0; i < 20; i += 4)
    if (
      F[i] * (F[i] > 0 ? b[3] : b[0]) +
        F[i + 1] * (F[i + 1] > 0 ? b[4] : b[1]) +
        F[i + 2] * (F[i + 2] > 0 ? b[5] : b[2]) +
        F[i + 3] <
      0
    )
      return false;
  return true;
};
/* ---- the grain of everything ---- */
export function grit(n = 512) {
  const d = new Uint8Array(n * n * 4),
    S = [
      [4, 5],
      [9, 5],
      [32, 3],
      [128, 2],
    ];
  for (let c = 0; c < 4; c++) {
    const [f0, oct] = S[c],
      A = new Float32Array(n * n);
    let amp = 1,
      all = 0,
      f = f0;
    for (let o = 0; o < oct; o++, f *= 2, amp *= 0.55) {
      all += amp;
      const L = new Float32Array(f * f);
      let s = 77 + c * 31 + o * 7;
      for (let i = 0; i < f * f; i++) {
        s = (Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5) | 0;
        L[i] = ((s ^ (s >>> 14)) >>> 0) / 4294967296;
      }
      for (let y = 0; y < n; y++) {
        const v = (y / n) * f,
          j = v | 0,
          b = v - j,
          q = b * b * (3 - 2 * b),
          r0 = j * f,
          r1 = ((j + 1) % f) * f;
        for (let x = 0; x < n; x++) {
          const u = (x / n) * f,
            i = u | 0,
            a = u - i,
            p = a * a * (3 - 2 * a),
            i1 = (i + 1) % f,
            m = L[r0 + i] * (1 - p) + L[r0 + i1] * p,
            w = L[r1 + i] * (1 - p) + L[r1 + i1] * p;
          A[y * n + x] += amp * (m + (w - m) * q);
        }
      }
    }
    for (let i = 0; i < n * n; i++) d[i * 4 + c] = 255 * clamp((A[i] / all - 0.5) * 1.7 + 0.5);
  }
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  return t;
}
/* ---- the cards ---- */
const CARD = (
  shade,
) => `in vec2 aP, aT; in vec4 aI; uniform sampler2D uS; uniform vec2 uWin2; uniform vec3 uL; ${shade ? '' : 'out vec3 vP, vNn; centroid out vec2 vT; out vec2 vQ; flat out vec4 vS; flat out float vPart; out float vEdge;'}
mat3 about(vec3 k, float a){ float c = cos(a), s = sin(a), d = 1. - c; return mat3(c + k.x * k.x * d, k.y * k.x * d + k.z * s, k.z * k.x * d - k.y * s, k.x * k.y * d - k.z * s, c + k.y * k.y * d, k.z * k.y * d + k.x * s, k.x * k.z * d + k.y * s, k.y * k.z * d - k.x * s, c + k.z * k.z * d); }
void main(){ int i = int(aI.x + .5); float part = aI.y; vec3 p, n; if (part > 4.5) { p = vec3(aP.x - uWin2.x * .5, uWin2.y * .5 - aP.y, -26.); n = vec3(0., 0., 1.); ${shade ? '' : 'vS = vec4(0.); vQ = aP;'} } else { vec4 a = texelFetch(uS, ivec2(0, i), 0), b = texelFetch(uS, ivec2(1, i), 0), c = texelFetch(uS, ivec2(2, i), 0), d = texelFetch(uS, ivec2(3, i), 0); float th = d.x; p = vec3(vec2(aP.x, -aP.y), 0.) + vec3(0., 0., part > 2.5 ? -th : part > .5 && part < 1.5 ? -.9 * c.x : part > 1.5 && part < 2.5 ? -1.1 : 0.); n = part > 3.5 ? vec3(0., 0., -1.) : part > 1.5 ? vec3(aI.z, -aI.w, 0.) : part > .5 ? normalize(vec3(vec2(aI.z, -aI.w) * 1.1 * c.x, 1.)) : vec3(0., 0., 1.); mat3 R = about(vec3(0., 0., 1.), a.w) * about(normalize(vec3(1., .3, .2)), d.y) * about(normalize(vec3(-.2, 1., .1)), d.z) * about(vec3(cos(b.x), -sin(b.x), 0.), b.y) * about(vec3(1., 0., 0.), b.z) * about(vec3(0., 1., 0.), b.w); p = R * p; n = R * n; ${shade ? '' : 'vS = c; vQ = aP + a.xy * .0 + vec2(float(i) * 37., float(i) * 91.);'} p += vec3(a.x - uWin2.x * .5, uWin2.y * .5 - a.y, a.z); }
  ${shade ? 'gl_Position = vec4((p.xy - uL.xy / uL.z * p.z) / (uWin2 * .56), -p.z / 1600., 1.);' : 'vP = p; vNn = n; vT = aT; vPart = part; float w = 1. - p.z / (1.5 * max(uWin2.x, uWin2.y)); gl_Position = vec4(p.xy / (uWin2 * .5), -p.z / 4000. * w, w); if (part > 1.5 && part < 4.5 && texelFetch(uS, ivec2(3, i), 0).w < .01) gl_Position = vec4(3., 3., 3., 1.);'} }`;
const CFS = `in vec3 vP, vNn; centroid in vec2 vT; in vec2 vQ; flat in vec4 vS; flat in float vPart; out vec4 oC; uniform sampler2D uA, uGrain; uniform sampler2DShadow uShade; uniform vec2 uWin2; uniform vec3 uL; uniform vec4 uPaint[8]; uniform float uSoft, uGain;
vec3 film(vec3 c){ c = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777) * c; c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .4329510) + .238081); return clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * c, 0., 1.); }
void main(){ vec3 N = normalize(vNn), L = normalize(uL); if (vPart < 4.5 && !gl_FrontFacing && N.z < 0. && vPart < 1.5) discard; vec3 q = vec3((vP.xy - uL.xy / uL.z * (vP.z + .7)) / (uWin2 * .56) * .5 + .5, -(vP.z + .7) / 1600. * .5 + .5); float sh = 0.; for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996, r = sqrt(float(i) + .5) * .30 * uSoft; sh += texture(uShade, vec3(q.xy + vec2(cos(a), sin(a)) * r / uWin2, q.z)); } sh /= 12.;
  float tooth = texture(uGrain, vQ / 210.).b * .6 + texture(uGrain, vQ / 83.).a * .4 - .5, lay = (dot(N, L) - L.z) * 1.25; vec3 c; float open_ = vS.x;
  if (vPart > 4.5) { c = vec3(.012, .026, .020) * (1. + tooth * .7); if (vPart > 5.5) c = mix(c, vec3(.42, .38, .28), .55 + tooth); c *= mix(.35, 1., sh); }
  else if (vPart < 1.5 && vS.z < .5) { vec3 h = texture(uA, vT).rgb * uGain; c = film(h * (1. + vS.y * open_)) + max(h - 2.2, 0.) * .06; c *= (1. + lay) * mix(mix(.38, .78, dot(c, vec3(.2))), 1., sh); c *= 1. + tooth * .09; c += max(lay, 0.) * .05 * open_; }
  else { vec3 k = uPaint[int(vS.w + .5)].rgb; if (vPart > 1.5 && vPart < 3.5) k = mix(vec3(.62, .52, .36), k, .35); float brush = texture(uGrain, vec2(dot(vQ, vec2(.95, .3)) / 900., dot(vQ, vec2(-.3, .95)) / 130.)).g - .5; c = k * (1. + tooth * .10 + brush * .16 + vS.y * .30) * (1. + lay * .8) * mix(vPart < 1.5 ? .66 : .4, 1., sh); }
  oC = vec4(max(c, 0.), 1.); }`;
export const cards = () => new Program(CARD(false), CFS, ['aP', 'aT', 'aI']),
  cardsDark = () => new Program(CARD(true), 'void main(){}', ['aP', 'aT', 'aI']);
export const mask = () =>
  new Program(
    'in vec2 aP; uniform vec4 uTo; void main(){ gl_Position = vec4(aP * uTo.xy + uTo.zw, 1., 1.); }',
    'out vec4 oC; uniform vec4 uFill; void main(){ oC = uFill; }',
    ['aP'],
  );
export const blur = () =>
  new Program(
    WHOLE,
    'in vec2 vU; out vec4 oC; uniform sampler2D uSee; uniform vec2 uStep; uniform float uCut; void main(){ vec3 c = vec3(0.); float w = 0.; for (int i = -5; i <= 5; i++) { float f = float(i), k = exp(-f * f * .11); c += max(texture(uSee, vU + uStep * f).rgb - uCut, 0.) * k; w += k; } oC = vec4(c / w, 1.); }',
  );
export const finish = () =>
  new Program(
    WHOLE,
    'in vec2 vU; out vec4 oC; uniform sampler2D uSee, uGlow; uniform float uT; void main(){ vec3 c = texture(uSee, vU).rgb + texture(uGlow, vU).rgb * vec3(.55, .42, .30); vec2 v = vU - .5; c *= 1. - dot(v, v) * .42; c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); oC = vec4(c + (fract(sin(dot(gl_FragCoord.xy + uT, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .012, dot(c, vec3(.299, .587, .114))); }',
  );
// takes the steps out of slanted edges
export const smoothEdges = () =>
  new Program(
    WHOLE,
    `in vec2 vU; out vec4 oC; uniform sampler2D uSee; uniform vec2 uPx; void main(){ vec4 m = texture(uSee, vU); float n = texture(uSee, vU + vec2(0., uPx.y)).a, s = texture(uSee, vU - vec2(0., uPx.y)).a, e = texture(uSee, vU + vec2(uPx.x, 0.)).a, w = texture(uSee, vU - vec2(uPx.x, 0.)).a, hi = max(m.a, max(max(n, s), max(e, w))), lo = min(m.a, min(min(n, s), min(e, w))), R = hi - lo; if (R < max(.035, hi * .10)) { oC = vec4(m.rgb, 1.); return; } float nw = texture(uSee, vU + vec2(-uPx.x, uPx.y)).a, ne = texture(uSee, vU + uPx).a, sw = texture(uSee, vU - uPx).a, se = texture(uSee, vU + vec2(uPx.x, -uPx.y)).a; vec2 d = vec2(-((nw + ne) - (sw + se)), (nw + sw) - (ne + se)); d = vec2(d.x, -d.y); d = vec2((sw + se) - (nw + ne), (ne + se) - (nw + sw)); d = vec2(d.x, d.y); vec2 g = vec2(d.x, d.y); float k = 1. / (min(abs(g.x), abs(g.y)) + max((nw + ne + sw + se) * .03125, .0078)); g = clamp(g * k, -8., 8.) * uPx; vec3 a = .5 * (texture(uSee, vU + g * (1. / 3. - .5)).rgb + texture(uSee, vU + g * (2. / 3. - .5)).rgb), b = a * .5 + .25 * (texture(uSee, vU - g * .5).rgb + texture(uSee, vU + g * .5).rgb); float l = dot(b, vec3(.299, .587, .114)); oC = vec4(l < lo || l > hi ? a : b, 1.); }`,
  );
