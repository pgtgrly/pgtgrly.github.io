/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How everything is lit and coloured: low sun behind, the lamp of the case in front, a cool sky at the side, a warm floor below.
import { gl, rng } from './gl.js';
import { clamp } from './clay.js';

export const LIGHT = `
uniform vec3 uE, uSun, uSunC, uLamp, uLampC, uSkyD, uSkyC, uUp, uDown; uniform mat4 uSV, uSF; uniform sampler2DShadow tS, tH; uniform sampler3D tN; uniform sampler2DArray tW; uniform float uT, uPx, uShade; uniform sampler2D tL; uniform float uGold; uniform vec4 uText, uPt[4]; uniform vec3 uPtC[4];
vec3 sq(vec3 c){ return c * c; }
float far_(vec3 p){ vec4 q = uSF * vec4(p, 1.); vec3 s = q.xyz * .5 + .5; if(s.x < 0. || s.y < 0. || s.x > 1. || s.y > 1.) return 0.; return texture(tH, vec3(s.xy, s.z - .0012)); }
float sunlit(vec3 p, vec3 n){ vec4 q = uSV * vec4(p + n * .018, 1.); vec3 s = q.xyz * .5 + .5; if(s.x < 0. || s.y < 0. || s.x > 1. || s.y > 1. || s.z > 1.) return 1.; s.z -= .0009; vec2 t = 1. / vec2(textureSize(tS, 0)); float a = 0.; for(int i = 0; i < 9; i++) a += texture(tS, vec3(s.xy + (vec2(i % 3, i / 3) - 1.) * t * 1.3, s.z)); a = a / 9. * mix(1., far_(p), uShade); if(p.z > .01){ a *= .30; vec3 X = p - uSun * (p.z / uSun.z); vec2 q = (X.xy - uText.xy) / uText.zw; if(q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) a *= 1. - .92 * textureLod(tL, q, clamp(p.z * 5., 0., 4.)).g; } return a; }
float inked(vec3 p){ if(p.z > -.02 || p.z < -1.6) return 1.; vec3 o = vec3(p.x * .55, uLamp.yz); vec3 X = mix(p, o, -p.z / (o.z - p.z)); vec2 q = (X.xy - uText.xy) / uText.zw; if(q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return 1.; return 1. - .72 * uGold * textureLod(tL, q, clamp(1.5 - p.z * 4.5, 0., 5.)).g; }
struct Stuff { vec3 col; float gloss, fuzz, thin, ao, soft; vec3 under; };
vec3 lit(vec3 P, vec3 N, vec3 G, vec3 V, Stuff m){
  float sh = sunlit(P, G), nv = clamp(dot(N, V), 0., 1.), edge = pow(1. - nv, 2.4), a = mix(.62, .2, m.gloss), a2 = a * a; vec3 o = vec3(0.), F0 = vec3(.04);
  // the sun, from behind: it finds edges, fuzz and thin ears
  float nl = dot(N, uSun), w = m.soft; vec3 d = vec3(clamp((nl + w) / (1. + w), 0., 1.)); d = mix(d, vec3(max(nl, 0.)), .35); o += m.col * uSunC * sh * mix(d, d * (1. + 1.2 * (m.under - .5)), smoothstep(.5, 0., d.x));
  o += uSunC * sh * (m.fuzz * edge * .55 * clamp(nl + .75, 0., 1.)) * mix(m.col, vec3(dot(m.col, vec3(.34))), .25) * 2.2; o += uSunC * m.under * m.thin * (.35 + .65 * sh) * clamp(-dot(N, uSun) + .25, 0., 1.) * .85;
  vec3 h = normalize(uSun + V); float nh = max(dot(N, h), 0.), D = a2 / (3.14 * pow(nh * nh * (a2 - 1.) + 1., 2.)); o += uSunC * sh * max(nl, 0.) * min(D, 40.) * .04 * m.gloss * 1.6;
  // the lamp of the case: a long tube above the glass, seen from outside. Nearest point of the tube to this point
  vec3 lp = vec3(clamp(P.x, -uLamp.x, uLamp.x), uLamp.yz) - P; float r2 = dot(lp, lp); vec3 L = lp / sqrt(r2); float ll = dot(N, L), wl = clamp((ll + w * .8) / (1. + w * .8), 0., 1.); vec3 lc = uLampC / (r2 + .35) * inked(P); float shy = mix(1., m.ao, .55);
  o += m.col * lc * shy * mix(vec3(wl), wl * (1. + .9 * (m.under - .4)), smoothstep(.55, 0., wl) * w * 2.); o += lc * shy * m.fuzz * edge * .22 * clamp(ll + .5, 0., 1.) * (m.col + .03);
  h = normalize(L + V); nh = max(dot(N, h), 0.); D = a2 / (3.14 * pow(nh * nh * (a2 - 1.) + 1., 2.)); o += lc * shy * max(ll, 0.) * min(D, 30.) * (.04 + .96 * pow(1. - max(dot(V, h), 0.), 5.)) * m.gloss * 1.5;
  for(int i = 0; i < 4; i++){ vec3 q = uPt[i].xyz - P; float d2 = max(dot(q, q),1e-6), nq = dot(N, q / sqrt(d2)); vec3 pc = uPtC[i] / (d2 + uPt[i].w); o += m.col * pc * clamp((nq + w) / (1. + w), 0., 1.) * mix(1., m.ao, .6) + pc * m.fuzz * edge * .3 * clamp(nq + .6, 0., 1.) * (m.col + .03); }
  // sky at the side, painted vault above, warm floor below
  float up = N.y * .5 + .5, sky = clamp(dot(N, uSkyD) * .6 + .4, 0., 1.); vec3 amb = mix(uDown, uUp, up * up * (3. - 2. * up)) + uSkyC * sky * sky; vec3 ab = vec3(m.ao); ab = mix(ab, ab / (ab + (1. - ab) * m.under * .0 + .0001) , 0.); ab = pow(ab, 1.15 - .45 * sqrt(clamp(m.col, 0., 1.))); o += m.col * amb * ab; o += uSkyC * sky * edge * m.fuzz * .35 * m.ao * (m.col + .05); vec3 R = reflect(-V, N); o += (mix(uDown, uUp, R.y * .5 + .5) + uSkyC * clamp(dot(R, uSkyD), 0., 1.)) * m.gloss * m.ao * (.03 + .35 * pow(1. - nv, 5.)); return o;
}`;

export const BONES = `uniform vec4 uB[60];
vec3 bend(vec3 p, vec4 w, uvec4 b){ vec3 o = vec3(0.); vec4 q = vec4(p, 1.); for(int i = 0; i < 4; i++){ if(w[i] <= 0.) continue; int k = int(b[i]) * 3; o += w[i] * vec3(dot(uB[k], q), dot(uB[k + 1], q), dot(uB[k + 2], q)); } return o; }
vec3 turn(vec3 n, vec4 w, uvec4 b){ vec3 o = vec3(0.); for(int i = 0; i < 4; i++){ if(w[i] <= 0.) continue; int k = int(b[i]) * 3; o += w[i] * vec3(dot(uB[k].xyz, n), dot(uB[k + 1].xyz, n), dot(uB[k + 2].xyz, n)); } return o; }`;
// a modelled body: place, normal and shade, colour and gloss, how firmly held, by which bones, thin / fuzz / cloth / spare
export const BODY_V = `in vec3 aA; in vec4 aB; in vec4 aC; in vec4 aD; in uvec4 aE; in vec4 aF; uniform mat4 uVP; ${BONES}
out vec3 vP, vN, vR, vM; out vec4 vC; out vec4 vX; flat out int vK;
void main(){ vR = aA; vM = aB.xyz; vP = bend(aA, aD, aE); vN = turn(aB.xyz, aD, aE); vN = mix(vN, vec3(0., 0., 1.), smoothstep(-.014, .004, vP.z)); vP.z = min(vP.z, -.002 - .004 * smoothstep(.05, .0, vP.z)); vC = aC; vX = vec4(aF.xy, aB.w, aF.w); vK = int(aF.z * 255. + .5); gl_Position = uVP * vec4(vP, 1.); }`;
export const BODY_F = `in vec3 vP, vN, vR, vM; in vec4 vC, vX; flat in int vK; out vec4 oC; ${LIGHT}
vec4 weave(vec3 p, vec3 n, int k, float s){ vec3 w = pow(abs(n), vec3(5.)); w /= w.x + w.y + w.z; float l = float(k); vec4 a = texture(tW, vec3(p.zy * s, l)), b = texture(tW, vec3(p.xz * s, l)), c = texture(tW, vec3(p.xy * s, l)); return a * w.x + b * w.y + c * w.z; }
void main(){ vec3 G = normalize(vN), V = normalize(uE - vP), M = normalize(vM); int k = vK; float s = k == 0 ? 5. : k == 4 ? 7. : k == 2 ? 6.5 : k == 5 ? 6. : 7.5; vec4 t = weave(vR, M, k, s); float deep = k == 0 ? .30 : k == 4 ? 1.1 : k == 3 ? .3 : .75; vec2 b = (t.xy - .5) * 2. * deep;
  vec3 X = normalize(cross(vec3(0., 1., .02), G)), Y = cross(G, X); 
  // broad strokes: the light breaks over the form the way a loaded brush leaves it
  vec4 br = texture(tN, vR * vec3(3.1, 1.3, 3.1) + .2), b2 = texture(tN, vR * vec3(9., 4.5, 9.)); vec3 N = normalize(G + X * (b.x + (br.x - .5) * .34 + (b2.x - .5) * .16) + Y * (b.y + (br.y - .5) * .30 + (b2.y - .5) * .16));
  vec3 c = sq(vC.rgb); c *= .80 + .40 * t.z; c = mix(c, c * mix(vec3(.72, .80, 1.12), vec3(1.22, 1.03, .78), t.w), k == 0 ? .35 : .55); c *= .90 + .20 * b2.z;
  Stuff m; m.col = c; m.gloss = vC.a * (k == 0 ? .8 + .5 * t.z : 1.); m.fuzz = vX.y; m.thin = vX.x; m.ao = clamp(vX.z, 0., 1.) * mix(1., .55 + .45 * t.z, k == 0 ? .3 : .75); m.soft = k == 0 ? .42 : .22; m.under = k == 0 ? pow(c, vec3(.55)) * vec3(1.25, .78, .60) : pow(c, vec3(.7));
  oC = vec4(lit(vP, N, G, V, m), 1.); }`;
export const SHADE_V = `in vec3 aA; in vec4 aD; in uvec4 aE; uniform mat4 uVP; ${BONES} void main(){ gl_Position = uVP * vec4(bend(aA, aD, aE), 1.); }`,
  SHADE_F = 'out vec4 oC; void main(){ oC = vec4(1.); }';

// hairs: a ribbon each, five points, bent by weight and a little air
export const HAIR_V = `in vec4 aA; in vec4 aB; in vec4 aC; in vec4 aD; in vec4 aE; in uvec4 aF; uniform mat4 uVP; uniform vec3 uE; uniform float uT, uPx, uWide; uniform sampler3D tN; ${BONES}
in float aW; out float vL; out vec3 vP, vT, vN; out vec4 vC; out float vS, vA;
void main(){ int i = gl_VertexID; float s = float(i / 2) / 3., side = i == 6 ? 0. : float(i % 2) * 2. - 1.; vec3 n = normalize(turn(aC.xyz, aE, aF)), d = normalize(turn(aB.xyz, aE, aF)), p = bend(aA.xyz, aE, aF); float L = aA.w, r = aD.w, big = smoothstep(.03, .10, L); vec4 lk = texture(tN, aA.xyz * vec3(3.4, 1.7, 3.4) + .1); d = normalize(d + (lk.xyz - .5) * vec3(1.5, .5, 1.) * big); vec3 dir = normalize(d + n * (.35 + .5 * r) + vec3(sin(r * 91.), 0., cos(r * 57.)) * mix(.28, .13, big)); vec3 t = normalize(dir + (d * .7 + vec3(0., -1., 0.) * aB.w * 2.4) * s); vec3 q = p + (dir * s + (d * .35 + vec3(0., -1., 0.) * aB.w * 1.2) * s * s) * L; q.x += sin(uT * 1.3 + r * 9. + q.y * 5.) * .02 * L * s * s;
  float far = distance(uE, q); vec3 V = (uE - q) / far, sd = normalize(cross(t, V)); float w = max(aW * uWide, uPx * far * .55) * (1. - s * s * .86); q += sd * side * w * .5; q += (vec3(sin(s * 5.5 + lk.w * 14. + aA.x * 20.), 0., cos(s * 4.7 + lk.x * 14.)) * .055 * s) * L * big * 1.6; vP = q; vT = t; vL = big; vN = normalize(n + dir * .4 + sd * side * .5); vC = vec4(aD.rgb, r); vS = s; vA = aC.w; gl_Position = uVP * vec4(q, 1.); }`;
export const HAIR_F = `in vec3 vP, vT, vN; in vec4 vC; in float vS, vA, vL; out vec4 oC; ${LIGHT}
void main(){ vec3 V = normalize(uE - vP), N = normalize(vN), T = normalize(vT); Stuff m; vec3 c = sq(vC.rgb) * mix(mix(.9, .5, vL), 1.15, vS) * (.75 + .5 * vC.a); m.col = c; m.gloss = .12; m.fuzz = .8; m.thin = .25 * vS; m.ao = clamp(vA, 0., 1.) * mix(mix(.85, .4, vL), 1., vS); m.soft = .5; m.under = pow(c, vec3(.6)) * vec3(1.2, .9, .7); vec3 o = lit(vP, N, N, V, m); vec3 lp = normalize(vec3(clamp(vP.x, -uLamp.x, uLamp.x), uLamp.yz) - vP), h = normalize(lp + V); float th = dot(T, h); o += uLampC * .05 * pow(sqrt(max(0., 1. - th * th)), 60.) * (c + .06) * m.ao; oC = vec4(o, 1.); }`;

// eyes, and the lids over them. A ball; the front looks along +z of its own place
export const BALL_V = `uniform mat4 uVP, uM; uniform vec4 uA; out vec3 vP, vN, vL; const float PI = 3.14159265; void main(){ int n = gl_VertexID, q = n / 6, k = n % 6; float a = float(q % 28), b = float(q / 28); vec2 c = vec2(k == 1 || k == 2 || k == 4 ? 1. : 0., k == 2 || k == 4 || k == 5 ? 1. : 0.); float th = (a + c.x) / 28. * 2. * PI, ph = (b + c.y) / 18. * PI * uA.x; vec3 p = vec3(sin(ph) * cos(th), sin(ph) * sin(th), cos(ph)); if(uA.y > 0.) p = vec3(sin(ph) * cos(th), cos(ph), sin(ph) * sin(th)); vL = p; vec4 w = uM * vec4(p, 1.); vP = w.xyz; vN = normalize(mat3(uM) * p); gl_Position = uVP * w; }`;
export const EYE_F = `in vec3 vP, vN, vL; out vec4 oC; ${LIGHT} uniform mat4 uM; uniform vec3 uIris, uWhite; uniform vec4 uEye, uCase; 
void main(){ vec3 N = normalize(vN), V = normalize(uE - vP), v = normalize(transpose(mat3(uM)) * V), p = normalize(vL); float r = uEye.y; // iris size, pupil size
  vec3 rf = refract(-v, p, .75); float iz = sqrt(1. - r * r) * .97; float t = (iz - p.z) / min(rf.z, -.15); vec2 q = (p + rf * max(t, 0.)).xy / r; float d = length(q), an = atan(q.y, q.x), rim = length(p.xy) / r; vec4 f = texture(tN, vec3(an * 1.6, d * .5, uEye.w)), f2 = texture(tN, vec3(an * 5., d * .9, uEye.w + .4)); float fib = f.x * .6 + f2.y * .4;
  vec3 iris = sq(uIris) * (.35 + 1.5 * fib) * mix(vec3(1.25, 1.05, .8), vec3(.7, .8, 1.), smoothstep(.3, 1., d)); iris *= 1. - .82 * smoothstep(.74, 1.02, d); iris *= .55 + .9 * smoothstep(.6, -.9, q.y); float pu = uEye.z; iris = mix(vec3(.004), iris, smoothstep(pu - .04, pu + .06, d));
  vec3 white = sq(uWhite) * (.72 + .3 * f.z) * mix(1., .55, smoothstep(.2, .95, 1. - p.z)); float k = smoothstep(1.0, 1.10, rim) * step(0., p.z) + step(p.z, 0.); vec3 c = mix(iris, white, clamp(k, 0., 1.));
  Stuff m; m.col = c; m.gloss = 0.; m.fuzz = 0.; m.thin = 0.; m.ao = uEye.x * smoothstep(1.35, .35, abs(p.y + .1) + .2 * abs(p.x)); m.soft = .5; m.under = c; vec3 o = lit(vP, N, N, V, m);
  // the wet surface gives back what it looks at: the lit case, its lamp, and a little of what is in it
  vec3 R = reflect(-V, N); float fr = .035 + .9 * pow(1. - max(dot(N, V), 0.), 5.); float tz = (.06 - vP.z) / max(R.z, 1e-3); vec2 g = (vP + R * tz).xy; vec2 e = abs(g - uCase.xy) - uCase.zw; float in_ = smoothstep(.10, -.04, max(e.x, e.y)) * step(0., R.z); vec2 z = (g - uCase.xy) / uCase.zw; float me = smoothstep(.36, .20, length((z - vec2(0., -.35)) * vec2(1.5, .75))); vec3 back = mix(vec3(.42, .36, .27), vec3(.04, .03, .02), me * .85) * (.7 + .8 * smoothstep(-.8, 1., z.y)); back += vec3(16., 14.5, 12.) * smoothstep(.10, .0, abs(z.y - .86)) * smoothstep(.95, .85, abs(z.x));
  o += back * uLampC * .85 * in_ * fr * 2.1; o += mix(uDown, uUp, R.y * .5 + .5) * fr * .7; oC = vec4(o, 1.); }`;
export const LID_F = `in vec3 vP, vN, vL; out vec4 oC; ${LIGHT} uniform vec3 uIris; uniform vec4 uEye; void main(){ vec3 N = normalize(vN), V = normalize(uE - vP), p = normalize(vL); float edge = uEye.x > 0. ? p.y - uEye.z : 0.; vec4 b = texture(tN, p * 1.7 + uEye.w); N = normalize(N + (b.xyz - .5) * .30); float rim = smoothstep(.0, .16, edge); vec3 c = sq(uIris) * (.8 + .3 * b.w) * mix(vec3(.30, .22, .20), vec3(1.), rim); c *= mix(1., .75, smoothstep(.25, .32, edge) * smoothstep(.44, .34, edge)); Stuff m; m.col = c; m.gloss = .3 + .35 * (1. - rim); m.fuzz = .3; m.thin = 0.; m.ao = .82; m.soft = .45; m.under = pow(c, vec3(.55)) * vec3(1.25, .78, .6); oC = vec4(lit(vP, N, N, V, m), 1.); }`;

// eight small patterns that repeat: slope across, slope up, height, tint
export function cloths() {
  const n = 256,
    t = gl.createTexture(),
    H = [
      (u, v, r) => 0.5 + 0.5 * (per(u, v, 24, 1) - 0.5) + 0.35 * (per(u, v, 60, 2) - 0.5), // skin
      (u, v) =>
        0.3 +
        0.35 * Math.abs(Math.sin((u + v) * Math.PI * 26)) +
        0.55 * (per(u, v, 40, 3) - 0.4) +
        0.25 * per(u, v, 11, 4), // wool
      (u, v) => {
        const a = Math.abs(((u * 8) % 1) - 0.5) * 2,
          k = Math.sin((v * 34 + a * 4.2) * Math.PI * 2);
        return (
          0.5 + 0.32 * k + 0.3 * (per(u, v, 70, 5) - 0.5) - 0.25 * Math.max(0, 1 - Math.min(a, 1 - a) * 16)
        );
      }, // herringbone
      (u, v) => 0.5 + 0.9 * (per(u, v, 52, 6) - 0.5) * 0.7 + 0.3 * (per(u, v, 9, 7) - 0.5), // nap
      (u, v) => {
        const c = u * 12,
          r = v * 16,
          x = (c % 1) - 0.5,
          q = ((r + Math.abs(x) * 1.25) % 1) - 0.5;
        return (
          0.15 +
          0.95 * Math.max(0, 1 - (Math.pow((Math.abs(x) - 0.24) / 0.27, 2) + Math.pow(q / 0.56, 2))) +
          0.16 * (per(u, v, 60, 8) - 0.5)
        );
      }, // knit
      (u, v) => {
        const a = per(u, v, 22, 9);
        return 0.35 + 0.6 * Math.pow(Math.abs(a - 0.5) * 2, 0.5) + 0.15 * per(u, v, 50, 10);
      }, // hide
      (u, v) => 0.5 + 0.42 * Math.sin(u * Math.PI * 2 * 22) + 0.2 * (per(u, v, 60, 11) - 0.5), // cord
      (u, v) => 0.5 + 0.2 * (per(u, v, 40, 12) - 0.5),
    ];
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 9, gl.RGBA8, n, n, H.length);
  const h = new Float32Array(n * n),
    o = new Uint8Array(n * n * 4);
  H.forEach((f, l) => {
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) h[y * n + x] = f(x / n, y / n);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const i = y * n + x,
          dx = h[y * n + ((x + 1) % n)] - h[y * n + ((x + n - 1) % n)],
          dy = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x];
        o[i * 4] = clamp(0.5 - dx * 0.7) * 255;
        o[i * 4 + 1] = clamp(0.5 - dy * 0.7) * 255;
        o[i * 4 + 2] = clamp(h[i]) * 255;
        o[i * 4 + 3] =
          clamp(
            0.5 + 1.6 * (per(x / n, y / n, 30, 20 + l) - 0.5) + 0.8 * (per(x / n, y / n, 6, 30 + l) - 0.5),
          ) * 255;
      }
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, l, n, n, 1, gl.RGBA, gl.UNSIGNED_BYTE, o);
  });
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const x = gl.getExtension('EXT_texture_filter_anisotropic');
  if (x) gl.texParameterf(gl.TEXTURE_2D_ARRAY, x.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  return t;
}
const tables = {};
function per(u, v, n, seed) {
  // noise that repeats every whole number
  const T = (tables[n + '.' + seed] ||= (() => {
    const r = rng(seed * 977 + n),
      a = new Float32Array(n * n);
    for (let i = 0; i < a.length; i++) a[i] = r();
    return a;
  })());
  let x = u * n,
    y = v * n;
  const i = Math.floor(x),
    j = Math.floor(y);
  x -= i;
  y -= j;
  x = x * x * (3 - 2 * x);
  y = y * y * (3 - 2 * y);
  const g = (a, b) => T[(b % n) * n + (a % n)],
    p = g(i, j) + (g(i + 1, j) - g(i, j)) * x,
    q = g(i, j + 1) + (g(i + 1, j + 1) - g(i, j + 1)) * x;
  return p + (q - p) * y;
}

// after the picture: the paint itself. Each spot takes the calmest of eight wedges round it, stretched along the form
export const FLOW = `in vec2 vU; out vec4 oC; uniform sampler2D tC; uniform vec2 uR; float l(vec2 o){ vec3 c = texture(tC, vU + o / uR).rgb; return dot(c / (1. + c), vec3(.35, .5, .15)); } void main(){ float a = l(vec2(-1., 1.)), b = l(vec2(0., 1.)), c = l(vec2(1., 1.)), d = l(vec2(-1., 0.)), e = l(vec2(1., 0.)), f = l(vec2(-1., -1.)), g = l(vec2(0., -1.)), h = l(vec2(1., -1.)); vec2 s = vec2(c + 2. * e + h - a - 2. * d - f, a + 2. * b + c - f - 2. * g - h); oC = vec4(s.x * s.x, s.y * s.y, s.x * s.y, 1.); }`;
export const BLUR = `in vec2 vU; out vec4 oC; uniform sampler2D tC; uniform vec2 uR, uD; void main(){ vec4 a = vec4(0.); float w = 0.; for(int i = -5; i <= 5; i++){ float g = exp(-float(i * i) / 12.); a += texture(tC, vU + uD * float(i) / uR) * g; w += g; } oC = a / w; }`;
export const BRUSH = `in vec2 vU; out vec4 oC; uniform sampler2D tC, tF, tD; uniform vec2 uR, uNF; uniform float uRad, uKeep; uniform float uFar; 
void main(){ vec4 f = texture(tF, vU); float tr = f.x + f.y, dt = sqrt(max(0., (f.x - f.y) * (f.x - f.y) + 4. * f.z * f.z)), l1 = .5 * (tr + dt), l2 = .5 * (tr - dt); vec2 v = vec2(l1 - f.x, -f.z); v = length(v) > 1e-6 ? normalize(v) : vec2(0., 1.); float A = l1 + l2 > 1e-7 ? (l1 - l2) / (l1 + l2) : 0.; vec4 mid = texture(tC, vU); float R = uRad * mix(uFar, 1., mid.a), a = R * (1. + A * .9), b = R / (1. + A * .9); mat2 S = mat2(v.x, v.y, -v.y, v.x) ; vec3 m[8]; vec3 s[8]; float w[8]; vec3 c0 = clamp(texture(tC, vU).rgb, 0., 16.); for(int k = 0; k < 8; k++){ m[k] = c0 * .1; s[k] = c0 * c0 * .1; w[k] = .1; }
  for(int j = 0; j < TAPS; j++){ float fj = float(j) + .5, r = sqrt(fj / float(TAPS)), th = fj * 2.39996323; vec2 u = r * vec2(cos(th), sin(th)); vec3 c = min(texture(tC, vU + S * (u * vec2(a, b)) / uR).rgb, vec3(12.)); float an = atan(u.y, u.x) / .78539816 + 8., g = exp(-2.2 * r * r); int k = int(floor(an)) % 8; float q = fract(an); int k2 = (k + 1) % 8; float e = g * (1. - q), e2 = g * q; m[k] += c * e; s[k] += c * c * e; w[k] += e; m[k2] += c * e2; s[k2] += c * c * e2; w[k2] += e2; }
  vec3 o = vec3(0.); float t = 0.; for(int k = 0; k < 8; k++){ vec3 M = m[k] / w[k], D = abs(s[k] / w[k] - M * M); float sd = sqrt(D.x + D.y + D.z) / (.06 + dot(M, vec3(.33))); float q = 1. / (1. + pow(sd * 11., 6.)); o += M * q; t += q; } o /= max(t, 1e-6); oC = vec4(mix(o, c0, uKeep), 1.); }`;
export const SPILL = `in vec2 vU; out vec4 oC; uniform sampler2D tC; uniform vec2 uR; void main(){ vec2 e = 1. / uR; vec3 c = vec3(0.); for(int i = 0; i < 9; i++) c += min(textureLod(tC, vU + (vec2(i % 3, i / 3) - 1.) * e, 1.).rgb, 20.); c /= 9.; float l = dot(c, vec3(.3, .5, .2)); oC = vec4(c * smoothstep(.55, 2.4, l), 1.); }`;
export const FILM = `in vec2 vU; out vec4 oC; uniform sampler2D tC, tB; uniform vec2 uR; uniform float uSeed; float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// The film saturates at a white patch. Clamp before squaring a hot
// reflection, including half-float overflow from coarser bloom levels.
vec3 tone(vec3 x){ if(any(isnan(x))) return vec3(1.,.97,.9); x = clamp(x,0.,16.) * .92; vec3 a = x * (2.51 * x + .03), b = x * (2.43 * x + .59) + .14; return clamp(a / b, 0., 1.); }
void main(){ vec3 c = texture(tC, vU).rgb, g = vec3(0.); g += textureLod(tB, vU, 1.).rgb * .30; g += textureLod(tB, vU, 2.5).rgb * .28; g += textureLod(tB, vU, 4.).rgb * .24; g += textureLod(tB, vU, 5.5).rgb * .18; c += g * vec3(.55, .42, .28); vec2 q = vU - .5; c *= 1. - .55 * dot(q, q); c = tone(c); float l = dot(c, vec3(.3, .55, .15)); c = mix(c, c * vec3(.90, .97, 1.10) + vec3(.004, .008, .016), smoothstep(.45, .0, l) * .8); c = pow(c, vec3(1. / 2.2)); c += (h(gl_FragCoord.xy + uSeed) - .5) * .018; oC = vec4(c, 1.); }`;
