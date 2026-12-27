/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One sheet of paper that is never swapped for a clean one. Four things are kept for every point of it:
// r the charcoal lying loose, g what was rubbed out and stayed in the paper, b blue pastel, a how much a hand has rubbed here since.
import { gl, soft, Program, Sheet, WHOLE, cover, rng, TAU } from './gl.js';
const NOISE = `uniform sampler2D uTooth; float tooth(vec2 px){ return textureLod(uTooth, px / 512., 0.).x; } float grain(vec2 px){ return textureLod(uTooth, px / 512., 0.).y; } float slow(vec2 px){ return textureLod(uTooth, px / 512., 0.).z; }
float streak(vec2 px, vec2 d){ float s = 0.; for (int i = -6; i <= 6; i++) s += grain(px * .82 + d * float(i) * 3.1); return clamp((s / 13. - .5) * 3.4 + .5, 0., 1.); }`;
const MAX = 60; // bones in one picture: three lists of this many still fit in what every phone allows (224)
// the model: bones joined softly, looked at straight on, and turned into how dark, which way the stick goes, and how far
const FORM = `in vec2 vU; layout(location = 0) out vec4 oA; layout(location = 1) out vec4 oB; uniform vec2 uRes, uAt, uLamp; uniform float uSize, uTurn, uNight, uFloor, uSeed, uBuild, uHold, uFoot; uniform vec4 uBB; uniform int uN, uScene; uniform vec4 uP[${MAX}], uQ[${MAX}], uM[${MAX}], uBox, uBoxS;
float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float dark; float bone(vec3 p, int i){ vec3 a = uP[i].xyz, b = uQ[i].xyz - a; float h = clamp(dot(p - a, b) / max(dot(b, b), 1e-6), 0., 1.); return (length((p - a - b * h) * vec3(1., 1., uM[i].z)) - mix(uP[i].w, uQ[i].w, h)) / max(uM[i].z, 1.); }
float map(vec3 p){ float d = 9.; dark = 0.; for (int i = 0; i < uN; i++) { float e = bone(p, i), k = uM[i].y, h = clamp(.5 + .5 * (d - e) / k, 0., 1.); d = mix(d, e, h) - k * h * (1. - h); dark = mix(dark, uM[i].x, h); } if (uBoxS.x > 0.) { vec3 q = abs(p - uBox.xyz) - uBoxS.xyz; float e = length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - .02; if (e < d) { d = e; dark = uBox.w; } } return d; }
vec3 nor(vec3 p){ vec2 e = vec2(.006, 0.); return normalize(vec3(map(p + e.xyy) - map(p - e.xyy), map(p + e.yxy) - map(p - e.yxy), map(p + e.yyx) - map(p - e.yyx))); }
const vec3 L = vec3(-.52, .60, -.61);
void main(){ vec2 px = vec2(vU.x, 1. - vU.y) * uRes, p = vec2(px.x - uAt.x, uAt.y - px.y) / uSize; float tone = 0., ang = .30, mask = 0., wipe = 0., depth = 0., blue = 0., hold = uHold; float cs = cos(uTurn), sn = sin(uTurn); mat3 R = mat3(cs, 0., sn, 0., 1., 0., -sn, 0., cs);
  float t = -2.2; bool hit = false; vec3 q; if (uN > 0 && p.x > uBB.x && p.y > uBB.y && p.x < uBB.z && p.y < uBB.w) for (int i = 0; i < 44; i++) { q = R * vec3(p, t); float d = map(q); if (d < .004) { hit = true; break; } t += d * .86; if (t > 2.2) break; }
  vec2 lamp = uLamp - p; float ll = length(lamp);
  if (hit) { vec3 n = nor(q); float alb = (map(q), dark); vec3 v = n * R; vec3 l = uNight > .5 ? normalize(vec3(lamp, -.55)) : L; float lam = dot(v, l), li = clamp(lam * .62 + .38, 0., 1.); if (uNight > .5) li *= 1.25 / (1. + ll * ll * 1.5); float sh = 1.; vec3 o = R * vec3(p, t) + n * .03, ld = R * l; for (int i = 1; i < 7; i++) { float s = .07 * float(i) * float(i) * .5 + .04; sh = min(sh, clamp(map(o + ld * s) / s * 3. + .15, 0., 1.)); } li *= .45 + .55 * sh; float ao = clamp(map(o + n * .10) / .12, 0., 1.); li *= .55 + .45 * ao; tone = 1. - li; tone = mix(tone, 1. - (1. - alb) * li * 1.1, .8); vec3 hv = normalize(l + vec3(0., 0., -1.)); float sp = pow(max(dot(v, hv), 0.), 38.) * step(.8, alb); tone = clamp(tone - sp * 1.3, 0., 1.); if (alb < 0.) tone = 0.; vec3 dir = cross(v, vec3(.35, 1., .2)); dir = length(dir.xy) < .2 ? vec3(.7, .7, 0.) : dir; ang = atan(dir.y, dir.x) + .35; mask = 1.; depth = .5 - t * .22; wipe = .94; hold = 1.; }
  else { // what stands behind, by scene
    float g = p.y - uFloor; if (uScene == 1) { vec2 e = (p - vec2(uFoot + .62, uFloor - .03)) / vec2(1.15, .11); float s = smoothstep(1., .1, dot(e, e)); tone = s * .92; ang = .05; hold = max(hold, s); blue = smoothstep(.10, .16, ll) * smoothstep(.42, .20, ll) * .5; hold = max(hold, step(.01, blue)); wipe = .5 * step(.01, blue); }
    if (uScene == 2) { float sky = .52 + .22 * vU.x - .20 * smoothstep(1.2, 3.2, p.y); tone = sky; ang = .62; bool any = false;
      for (int k = 0; k < 3; k++) { float K = float(k), sc = .72 + .42 * K, X = p.x * sc + 40. + K * 7.3, bl = floor(X), r = h1(bl + K * 31.), f = fract(X), top = uFloor + (2.15 - .52 * K) + (.95 - .1 * K) * r + (f < .46 + .2 * r ? .16 * h1(bl + 9.) : 0.) - (f > .86 ? .22 : 0.); if (p.y < top && g > 0.) { any = true; tone = .62 + .15 * K + (f > .72 ? .10 : 0.) - (1. - r) * .12; ang = 1.42 + .1 * K; if (f < .03 || top - p.y < .025) tone -= .25; vec2 c = vec2(X * 5.2, p.y * 4.4), id = floor(c), w = fract(c); float on = h1(id.x * 3.7 + id.y * 11.3 + K * 5.); if (on > .87 && abs(w.x - .5) < .20 && abs(w.y - .5) < .27 && p.y < top - .14 && p.y > uFloor + .25) tone = on > .93 ? .04 : .36; } }
      if (g < 0.) { tone = .60 + .25 * smoothstep(0., -1.4, g); ang = .04; } if (g < 0. && g > -.03) tone = .95; float lit = 1. / (1. + ll * ll * 2.1); lit = max(lit, g < 0. ? .85 / (1. + 7. * abs(p.x - uLamp.x + .25 * sin(g * 26.)) + .5 * abs(g)) : 0.); tone = clamp(tone * (1.16 - 1.32 * lit), 0., 1.); if (ll < 1.4) ang = atan(lamp.y, lamp.x); blue = smoothstep(.20, .34, ll) * smoothstep(.62, .40, ll) * .35; wipe = .55 + .4 * lit; hold = max(uHold, .02 + .55 * smoothstep(2.9, 1.2, ll)); }
    if (uScene == 3) { float a = smoothstep(1.7, .2, length((p - vec2(.15, .7)) / vec2(1.25, 1.2))); tone = .52 * a * smoothstep(-.9, .7, p.x + .3); ang = .72; }
    if (uScene == 4) { vec2 e = (p - vec2(1.55, -.52)) / vec2(1.9, .30); tone = .80 * smoothstep(1., .0, dot(e, e)); ang = .12; }
    if (uScene == 5) { float hz = uFloor + .62, y = hz - p.y; if (y > 0.) { float z = 1. / (y + .04), rd = abs(p.x - uLamp.x * smoothstep(1.6, 0., y) + .10 * sin(z * .7)) - .035 - .52 * y; tone = rd < 0. ? .10 : .38 + .22 * sin(p.x * 3. + z) * .5 + .20 * smoothstep(1., 0., y); if (abs(rd) < .010 + .02 * y) tone = .75; ang = rd < 0. ? 1.2 : .10; } else { float hill = .22 * h1(3.) + .16 * sin(p.x * 1.7 + 1.) + .07 * sin(p.x * 4.1); tone = -y < hill * .8 + .05 ? .62 : .30 * smoothstep(1.6, .1, -y); ang = -y < hill * .8 + .05 ? .55 : .12 + .3 * sin(p.x * .8); if (-y >= hill * .8 + .05) { float sl = length((p - vec2(uLamp.x, hz)) * vec2(.62, 1.)); float ray = .75 + .25 * sin(atan(p.y - hz, p.x - uLamp.x) * 34.); blue = (1. - smoothstep(.10, 1.25, sl)) * .95 * ray; tone *= smoothstep(.2, 1.3, sl); } } wipe = .5; }
    if (uScene == 6) { float a = atan(p.y, p.x), rr = uLamp.x * (1. + .16 * sin(a * 9. + uSeed * 20.) + .10 * sin(a * 23.)); tone = smoothstep(rr, rr * .82, length(p)) * .985; ang = a; wipe = smoothstep(rr, rr * .8, length(p)); } }
  oA = vec4(tone * uBuild, fract(ang / 3.14159265), mask, hold); oB = vec4(wipe, blue, depth, 1.); }`;
// what happens to the paper in one beat
const WORK = `in vec2 vU; out vec4 oC; uniform sampler2D uS, uA, uB, uA0, uMk; uniform vec2 uRes; uniform vec4 uRag, uPal; uniform vec3 uRagK, uPalK, uMode; uniform float uForm, uGone, uStay, uFade, uMarks, uSeed, uLine, uPx; uniform vec2 uMove;
${NOISE}
float seg(vec2 p, vec4 s){ vec2 a = s.xy, b = s.zw - a; float h = clamp(dot(p - a, b) / max(dot(b, b), 1e-4), 0., 1.); return length(p - a - b * h); }
vec4 at(vec2 px){ return textureLod(uS, vec2(px.x, uRes.y - px.y) / uRes, 0.); } vec4 fm(sampler2D s, vec2 px){ return textureLod(s, vec2(px.x, uRes.y - px.y) / uRes, 0.); }
void main(){ vec2 px = vec2(vU.x, 1. - vU.y) * uRes, q = px / uPx; float h = tooth(q), lo = slow(q * .23 + uSeed * 7.); vec4 s = at(px); vec2 wob = (vec2(slow(q * .31 + uSeed * 90.), slow(q * .31 + 200. + uSeed * 70.)) - .5) * 9. * uPx;
  // the rag: long pushes that take most of it away and drag the rest along
  // A change at the studio is one clean pass, saving a trace under the paper for the last stop.
  if(uRagK.z > .5){
    s.y=min(.32, .8*s.y+.10*s.x+.065*s.z);
    s.x*=.012+.028*lo;
    s.z*=.027;
    s.w*=.4;
  } else if (uRagK.x > 0.) { float d = seg(px, uRag) / uRagK.x + (lo - .5) * .5, k = smoothstep(1., .55, d) * uRagK.y; if (k > 0.) { vec2 dir = normalize(uRag.zw - uRag.xy + 1e-4); vec4 b = (at(px - dir * uRagK.x * .22) + at(px - dir * uRagK.x * .50) + at(px - dir * uRagK.x * .85)) / 3.; float lines = .75 + .5 * streak(q, dir); float was = s.x; s.x = mix(s.x, b.x * .42, clamp(k * lines, 0., .96)); s.y = min(.62, s.y + max(was - s.x, 0.) * .20 + b.x * .05 * k); s.z = max(s.z * (1. - .55 * k), b.z * .55 * k); s.w *= 1. - k * .5; } }
  // a figure: rub out where it was, leave some; clear the ground under it; draw it again
  if (uGone > 0.) { float m = fm(uA0, px + wob * .5).z; if (m > .5) { vec4 b = at(px - uMove * (.6 + .8 * lo)); float e = uGone * (.80 + .30 * h); float was = s.x; s.x = mix(s.x, b.x, .35) * (1. - clamp(e, 0., .97)); s.y = min(.62, s.y + was * .085 * uStay); } }
  if (uForm > 0.) { vec4 f = fm(uA, px + wob * .35), g = fm(uB, px + wob * .35); float an = f.y * 3.14159265; vec2 d = vec2(cos(an), -sin(an)); float st = streak(q, d), gr = .50 * h + .50 * st, d2 = smoothstep(gr - .16, gr + .24, f.x * 1.08) * (.30 + .72 * f.x) * step(.03, f.x); float ed = 0.; if (uLine > 0.) { float r = 1.5 * uPx; vec2 a = px + wob; float m0 = fm(uA, a + vec2(r, 0.)).z - fm(uA, a - vec2(r, 0.)).z, m1 = fm(uA, a + vec2(0., r)).z - fm(uA, a - vec2(0., r)).z, z0 = fm(uB, a + vec2(r, 0.)).z - fm(uB, a - vec2(r, 0.)).z, z1 = fm(uB, a + vec2(0., r)).z - fm(uB, a - vec2(0., r)).z; float pr = smoothstep(.30, .75, slow(q * .5 + uSeed * 40.)); ed = smoothstep(.35, .9, abs(m0) + abs(m1)) * (.45 + .75 * pr) + smoothstep(.05, .16, abs(z0) + abs(z1)) * (.35 + .6 * pr) * step(.5, f.z); ed *= smoothstep(h * .7 - .1, h * .7 + .2, .72) * uLine; }
    float was = s.x, A = uForm * f.w, w = g.x; float keep = s.x * (1. - w * (.86 + .14 * h)); s.y = min(.62, s.y + (was - keep) * .035 * step(.5, f.z)); s.x = mix(s.x, max(keep, d2), A); s.x = max(s.x, clamp(ed, 0., 1.)); float bl = smoothstep(h - .2, h + .3, g.y * 1.6) * g.y; s.z = mix(s.z, max(s.z * (1. - .35 * w), bl), A); }
  // marks made by hand: charcoal, rubber, blue
  if (uMarks > 0.) { vec4 m = textureLod(uMk, vec2(px.x, px.y) / uRes, 0.); if (uForm > 0.) m.xz *= 1. - .95 * smoothstep(.4, .7, fm(uA, px).z); if (m.y > .01) { float e = clamp(m.y * (1.05 + .25 * h), 0., .985), was = s.x; s.x *= 1. - e; s.y = min(.62, s.y + was * e * .05) * (1. - e * .72); s.z *= 1. - e * .55; } if (m.x > .01) { float d = smoothstep(h * .86 - .16, h * .86 + .26, m.x) * (.38 + .68 * m.x); s.x = max(s.x, min(d, 1.)); } if (m.z > .01) { float d = smoothstep(h * .86 - .16, h * .86 + .26, m.z) * (.35 + .65 * m.z); s.z = max(s.z, d); } }
  // your hand
  if (uPalK.x > 0.) { float d = seg(px, uPal) / uPalK.x, k = smoothstep(1., .25, d) * uPalK.y; if (k > 0.) { vec2 dir = uPal.zw - uPal.xy; float l = length(dir); dir /= max(l, .01); if (uMode.x > .5) { float g = .55 * h + .45 * streak(q, dir); float c = smoothstep(g - .14, g + .25, k * uMode.z) * (.4 + .6 * k); if (uMode.x < 1.5) s.x = 1. - (1. - s.x) * (1. - c); else s.z = 1. - (1. - s.z) * (1. - c); } else { vec4 b = at(px - dir * min(l * 1.4, uPalK.x * .7)); float was = s.x, e = k * uMode.y; s.x = mix(s.x, b.x, k * .75) * (1. - e * (.7 + .5 * h)); s.y = min(.62, s.y + max(was - s.x, 0.) * .10); s.z = mix(s.z, b.z, k * .5) * (1. - e * .25); s.w = min(1., s.w + e * 1.6); } } }
  s.y -= max(s.y - .10, 0.) * uFade; s.w *= .9994; oC = clamp(s, 0., 1.); }`;
// how it looks on the wall
const SEE = `in vec2 vU; out vec4 oC; uniform sampler2D uS; uniform vec2 uRes; uniform float uPx, uDust, uAll; uniform vec4 uCalm[3]; uniform float uCalmK[3];
${NOISE}
void main(){ vec2 px = vec2(vU.x, 1. - vU.y) * uRes, q = px / uPx; vec4 s = textureLod(uS, vU, 0.); float h = tooth(q), hx = tooth(q + vec2(1.3, 0.)), hy = tooth(q + vec2(0., 1.3)); float lo = slow(q * .13), mid = slow(q * .5 + 91.);
  float d = s.x + s.y * mix(.42, 1.05, s.w), calm = 0.; d = mix(d, .16 * s.x + 1.15 * smoothstep(.10, .60, s.y + (h - .5) * .10), uAll); for (int i = 0; i < 3; i++) if (uCalmK[i] > 0.) { vec2 a = max(uCalm[i].xy - px, px - uCalm[i].zw); float e = max(a.x, a.y) / uPx; calm = max(calm, uCalmK[i] * smoothstep(26., -4., e + (mid - .5) * 44.)); }
  d *= mix(1., .025, calm); float b = s.z * mix(1., .045, calm); float du = uDust * smoothstep(64., 0., (uRes.y - px.y) / uPx) * smoothstep(.55, .95, grain(q * .9) + .35 * uDust); d = max(d, du * .8);
  vec3 paper = vec3(.925, .902, .850) * (.965 + .05 * lo) + ((h - hx) * .6 + (h - hy) * .8) * .085 * (1. - .6 * min(d, 1.)); vec2 v = vU - vec2(.36, .70); paper *= 1.03 - .15 * dot(v, v); float fib = smoothstep(.80, .97, grain(q * vec2(.12, .9) + 40.)) * .018; paper -= fib;
  vec3 c = paper * exp(-d * vec3(2.75, 2.85, 2.95)); c += .030 * smoothstep(.5, 1., d) * (grain(q * 1.3) - .35); vec3 bl = vec3(.10, .27, .72); c = mix(c, c * bl * 1.5 + bl * .10, clamp(b * 1.05, 0., 1.)); oC = vec4(pow(clamp(c, 0., 1.), vec3(1.)) + (grain(q * 1.7) - .5) * .008, 1.); }`;

function tooth() {
  // rough paper: a woven bed, lumps of pulp, and dust-fine noise
  const n = 512,
    d = new Uint8Array(n * n * 4),
    r = rng(11),
    g = (c) => {
      const v = Float32Array.from({ length: c * c }, () => r());
      return (x, y) => {
        x = (x / n) * c;
        y = (y / n) * c;
        const i = Math.floor(x),
          j = Math.floor(y),
          f = x - i,
          h = y - j,
          u = f * f * (3 - 2 * f),
          w = h * h * (3 - 2 * h),
          a = (p, q) => v[(p % c) + (q % c) * c];
        return (
          (a(i, j) * (1 - u) + a(i + 1, j) * u) * (1 - w) + (a(i, j + 1) * (1 - u) + a(i + 1, j + 1) * u) * w
        );
      };
    },
    A = g(256),
    B = g(128),
    C = g(64),
    D = g(16),
    E = g(6),
    F = g(32);
  const H = new Float32Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      H[y * n + x] =
        A(x, y) * 0.44 +
        B(x, y) * 0.4 +
        C(x, y) * 0.1 +
        (0.5 + 0.25 * Math.sin((x * TAU) / 4) + 0.25 * Math.sin((y * TAU) / 4)) * 0.06;
  const S = Float32Array.from(H).sort(); // spread evenly, so that pressure means what it says
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = y * n + x,
        v = H[i];
      let a = 0,
        b = S.length;
      while (a < b) {
        const m = (a + b) >> 1;
        if (S[m] < v) a = m + 1;
        else b = m;
      }
      d[i * 4] = (a / S.length) * 255;
      d[i * 4 + 1] = r() * 255;
      d[i * 4 + 2] = Math.min(
        255,
        Math.max(0, ((D(x, y) * 0.55 + E(x, y) * 0.25 + F(x, y) * 0.2 - 0.5) * 1.7 + 0.5) * 255),
      );
      d[i * 4 + 3] = 255;
    }
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.REPEAT],
    [gl.TEXTURE_WRAP_T, gl.REPEAT],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  return t;
}

const around = (B) => {
  const o = [9, 9, -9, -9];
  for (const b of B || [])
    for (const [p, r] of [
      [b.a, b.r],
      [b.b, b.s ?? b.r],
    ]) {
      o[0] = Math.min(o[0], p[0] - r - 0.1);
      o[1] = Math.min(o[1], p[1] - r - 0.1);
      o[2] = Math.max(o[2], p[0] + r + 0.1);
      o[3] = Math.max(o[3], p[1] + r + 0.1);
    }
  return o;
};
export class Paper {
  constructor() {
    this.form = new Program(WHOLE, FORM);
    this.work = new Program(WHOLE, WORK);
    this.see = new Program(WHOLE, SEE);
    this.tooth = tooth();
    this.s = [new Sheet('four'), new Sheet('four')];
    this.f = [new Sheet('col', 'col'), new Sheet('col', 'col')];
    this.mk = gl.createTexture();
    this.n = 0;
    this.k = 0;
  }
  size(W, H, K) {
    this.W = W;
    this.H = H;
    this.K = K;
    const w = Math.round(W * K),
      h = Math.round(H * K);
    if (this.s[0].w === w && this.s[0].h === h) return;
    const old = this.s[this.n],
      fresh = [new Sheet('four'), new Sheet('four')];
    fresh.forEach((s) => s.size(w, h).begin([0, 0, 0, 0]));
    if (old.f) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, old.f);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fresh[0].f);
      gl.blitFramebuffer(0, 0, old.w, old.h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.LINEAR);
      this.s.forEach((s) => s.free());
    }
    this.s = fresh;
    this.n = 0;
    const r = soft ? 0.5 : Math.min(1, 0.62 * K);
    this.f.forEach((f) => f.size(W * r, H * r).begin([0, 0, 0, 0], [0, 0, 0, 0]));
  }
  // draw the model into the "form" picture
  model(m) {
    this.k ^= 1;
    const f = this.f[this.k];
    f.begin([0, 0, 0, 0], [0, 0, 0, 0]);
    const P = new Float32Array(MAX * 4),
      Q = new Float32Array(MAX * 4),
      M = new Float32Array(MAX * 4);
    (m.bones || []).slice(0, MAX).forEach((b, i) => {
      P.set([...b.a, b.r], i * 4);
      Q.set([...b.b, b.s ?? b.r], i * 4);
      M.set([b.d ?? 0.3, b.k ?? 0.05, b.z ?? 1, 0], i * 4);
    });
    gl.disable(gl.BLEND);
    this.form.use({
      uRes: [this.W, this.H],
      uAt: m.at,
      uSize: m.size,
      uTurn: m.turn || 0,
      uLamp: m.lamp || [0, 9],
      uNight: m.night ? 1 : 0,
      uFloor: m.floor || 0,
      uHold: m.hold ?? 1,
      uFoot: m.foot || 0,
      uSeed: m.seed || 0,
      uBB: around(m.bones),
      uN: Math.min(MAX, (m.bones || []).length),
      uScene: m.scene || 0,
      uP: P,
      uQ: Q,
      uM: M,
      uBox: m.box || [0, 0, 0, 0],
      uBoxS: m.boxSize ? [...m.boxSize, 0] : [0, 0, 0, 0],
      uBuild: m.build ?? 1,
    });
    cover();
  }
  beat({
    form = 0,
    gone = 0,
    stay = 1,
    fade = 0, // how much of an old trace goes at every beat: where somebody keeps walking the paper would fill up
    move = [0, 0],
    line = 0,
    marks = null,
    rag = null,
    lift = false,
    palm = null,
    seed = 0,
  }) {
    const a = this.s[this.n],
      b = this.s[(this.n ^= 1)],
      k = this.K;
    if (marks) {
      gl.bindTexture(gl.TEXTURE_2D, this.mk);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, marks);
      for (const [p, v] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, p, v);
    }
    b.begin();
    gl.disable(gl.BLEND);
    const F = this.f[this.k],
      F0 = this.f[this.k ^ 1];
    this.work.use({
      uS: a,
      uA: F.t[0],
      uB: F.t[1],
      uA0: F0.t[0],
      uMk: marks ? this.mk : this.tooth,
      uTooth: this.tooth,
      uRes: [b.w, b.h],
      uPx: k,
      uForm: form,
      uGone: gone,
      uStay: stay,
      uFade: fade,
      uMove: move.map((v) => v * k),
      uLine: line,
      uMarks: marks ? 1 : 0,
      uSeed: seed,
      uRag: rag ? rag.s.map((v) => v * k) : [0, 0, 0, 0],
      uRagK: rag ? [rag.r * k, rag.k, 0] : [0, 0, lift ? 1 : 0],
      uPal: palm ? palm.s.map((v) => v * k) : [0, 0, 0, 0],
      uPalK: palm ? [palm.r * k, palm.k, 0] : [0, 0, 0],
      uMode: palm ? palm.mode : [0, 0, 0],
    });
    cover();
  }
  show(calm, dust, all = 0, target = null) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.viewport(0, 0, this.s[0].w, this.s[0].h);
    const R = new Float32Array(12),
      k = new Float32Array(3);
    calm.slice(0, 3).forEach((c, i) => {
      R.set(
        c.r.map((v) => v * this.K),
        i * 4,
      );
      k[i] = c.k;
    });
    this.see.use({
      uS: this.s[this.n],
      uTooth: this.tooth,
      uRes: [this.s[0].w, this.s[0].h],
      uPx: this.K,
      uDust: dust,
      uAll: all,
      uCalm: R,
      uCalmK: k,
    });
    cover();
  }
}
