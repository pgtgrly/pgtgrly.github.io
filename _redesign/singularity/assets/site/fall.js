// Falling into a black hole. Every pixel is a ray of light followed backwards past a Schwarzschild hole of mass 1 (the edge is at r = 2).
// The path obeys u'' = 3u^2 - u with u = 1/r. It is solved here once per camera position, for every angle at once; the shader looks up
// where each ray cuts the disc, passes an object, or leaves for the sky. The camera falls freely (or hovers), and that is in the maths too,
// so the same picture carries on through the edge. The big words are built crooked, so that the bent light makes them straight from one distance.
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { write, ink } from './kit/strokes.js';
import facts from './words.js';

const root = document.documentElement,
  canvas = document.querySelector('.space'),
  band = canvas.dataset.space === 'band',
  q = new URLSearchParams(location.search),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  pin = q.has('u') ? +q.get('u') : null,
  still = calm || q.has('still');
const PI = Math.PI,
  BC = 3 * Math.sqrt(3),
  NA = 512,
  NP = 192,
  PMAX = 3.4 * PI,
  RN = 58,
  ROUT = 17,
  D = PI / 180;
const V = {
  add: (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit: (a) => {
    const l = Math.hypot(...a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
};

/* ---------- the paths of light, for one distance r0 and one way of standing there. hover 0 = falling freely from far away, 1 = holding still ---------- */
function paths(r0, hover, out) {
  const A = out?.A || new Float32Array(NA * 4),
    U = out?.U || new Float32Array(NA * NP),
    u0 = 1 / r0,
    beta = Math.sqrt(2 / r0),
    w = r0 > 2 ? hover * beta : 0,
    dp = PMAX / (NP - 1);
  const k = r0 * r0 + BC * BC * beta * beta,
    root2 = Math.sqrt(Math.max(0, r0 * r0 * (r0 * r0 - BC * BC * (1 - beta * beta)))),
    c = clamp((BC * BC * beta + (r0 > 3 ? 1 : -1) * root2) / k, -1, 1),
    edge = Math.acos(clamp((c - w) / (1 - w * c), -1, 1)),
    f = (u) => 3 * u * u - u;
  for (let i = 0; i < NA; i++) {
    const x = (i / (NA - 1)) * 2 - 1,
      th = clamp(x < 0 ? edge * (1 + x * x * x) : edge + (PI - edge) * x * x * x, 1e-4, PI - 1e-4),
      ct = Math.cos(th),
      cr = (ct + w) / (1 + w * ct),
      sr = Math.sqrt(Math.max(1e-12, 1 - cr * cr));
    let u = u0,
      v = (u0 * (cr - beta)) / sr,
      end = 0,
      shell = 0,
      shell2 = 0;
    U[i] = u;
    for (let j = 1; j < NP; j++) {
      if (!end) {
        const h = dp,
          a1 = f(u),
          a2 = f(u + (v * h) / 2),
          v2 = v + (a1 * h) / 2,
          a3 = f(u + (v2 * h) / 2),
          v3 = v + (a2 * h) / 2,
          a4 = f(u + v3 * h),
          v4 = v + a3 * h,
          nu = u + (h / 6) * (v + 2 * v2 + 2 * v3 + v4),
          nv = v + (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
        if ((nv > 0 && nu > 0.3334) || !(nu < 1e6)) end = -1;
        else {
          const S = 1 / RN,
            S2 = 1 / (RN * 1.05);
          if (nu < S && u >= S) shell = (j - 1 + (u - S) / (u - nu)) * dp;
          if (nu < S2 && u >= S2) shell2 = (j - 1 + (u - S2) / (u - nu)) * dp;
          if (nu <= 0) end = (j - 1 + u / (u - nu)) * dp;
        }
        if (!end) {
          u = nu;
          v = nv;
        }
      }
      U[j * NA + i] = end < 0 ? 1 : end ? 0 : u;
    }
    A[i * 4] = end > 0 ? end : PMAX;
    A[i * 4 + 1] = shell || PMAX;
    A[i * 4 + 2] = shell2 || PMAX;
    A[i * 4 + 3] = end > 0 ? 1 : 0;
  }
  return { r0, hover, beta, w, edge, A, U, gamma: 1 / Math.sqrt(1 - w * w) };
}
const angleAt = (L, i) => {
  const x = (i / (NA - 1)) * 2 - 1;
  return x < 0 ? L.edge * (1 + x * x * x) : L.edge + (PI - L.edge) * x * x * x;
};

const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp samplerCube; precision highp sampler2DArray;
const float PI = 3.14159265, TAU = 6.2831853;
float h11(float p) { p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p) { vec3 a = fract(vec3(p.xyx) * .1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
vec3 h33(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
vec3 planck(float T) { return vec3(12.0, 20.0, 46.0) / (exp(14.388 / (vec3(.61, .55, .465) * T * .001)) - 1.); }
vec3 heat(float T) { vec3 c = planck(T) / planck(6300.); return c / max(dot(c, vec3(.3, .59, .11)), 1e-5); }
`;
const VERT =
  '#version 300 es\nin vec2 p; out vec2 uv; void main() { uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
// a tile of cloud, four different ones in one picture, that repeats without a seam
const NOISE =
  HEAD +
  `in vec2 uv; out vec4 o;
float vn(vec2 p, float n, float s) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); vec2 a = mod(i, n), b = mod(i + 1., n); return mix(mix(h21(a + s), h21(vec2(b.x, a.y) + s), f.x), mix(h21(vec2(a.x, b.y) + s), h21(b + s), f.x), f.y); }
float fb(vec2 p, float s) { float v = 0., a = .5, n = 8.; for (int i = 0; i < 6; i++) { v += a * vn(p * n, n, s + float(i) * 17.); a *= .55; n *= 2.; } return v / 1.08; }
float rd(vec2 p, float s) { float v = 0., a = .5, n = 6.; for (int i = 0; i < 6; i++) { v += a * (1. - abs(2. * vn(p * n, n, s + float(i) * 13.) - 1.)); a *= .55; n *= 2.; } return v / 1.08; }
void main() { o = vec4(fb(uv, 3.), rd(uv, 91.), fb(uv, 171.), rd(uv, 263.)); }`;
// the far sky without its stars: the Milky Way with its dust, drawn once on the six faces of a cube
const SKY =
  HEAD +
  `in vec2 uv; out vec4 o; uniform mat3 face;
float vn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
#define Q(a) h33(i + a).x
  return mix(mix(mix(Q(vec3(0)), Q(vec3(1, 0, 0)), f.x), mix(Q(vec3(0, 1, 0)), Q(vec3(1, 1, 0)), f.x), f.y), mix(mix(Q(vec3(0, 0, 1)), Q(vec3(1, 0, 1)), f.x), mix(Q(vec3(0, 1, 1)), Q(vec3(1)), f.x), f.y), f.z); }
float fb(vec3 p, int n) { float v = 0., a = .5; for (int i = 0; i < 7; i++) { if (i >= n) break; v += a * vn(p); p = p * 2.03 + 7.1; a *= .52; } return v; }
void main() { vec3 d = normalize(face * vec3(uv * 2. - 1., 1.)), ax = normalize(vec3(.42, .78, -.46)), cn = normalize(cross(ax, vec3(.2, .1, 1.)));
  float lat = dot(d, ax), lon = dot(d, cn), warp = fb(d * 2.3 + 4., 5) - .5, y = lat + warp * .16, core = exp(-pow(max(0., 1. - lon) * 1.25, 2.) * 2.6);
  float bandw = exp(-pow(y / (.10 + .13 * core), 2.)), cl = fb(d * 5. + warp * 2., 7), fine = fb(d * 21., 6);
  float lane = smoothstep(.44, .70, fb(d * vec3(4.2) + warp * 3. + 11., 7) + .34 * exp(-pow((y + .012) / .045, 2.)) - .06), wisps = smoothstep(.52, .78, fb(d * 8.5 + 31., 7));
  vec3 c = mix(vec3(.34, .40, .55), vec3(1., .74, .50), clamp(core * 1.15, 0., 1.)) * bandw * (.35 + 1.3 * cl * cl) * (.55 + fine * .9) * (.30 + 1.25 * core);
  c *= mix(vec3(1.), vec3(.10, .055, .035), lane * bandw * .96); c += vec3(.55, .13, .13) * pow(max(0., fb(d * 6.3 + 50., 6) - .50), 2.) * 4. * exp(-pow(y / .12, 2.)) * (1. - lane);
  c += vec3(.03, .05, .09) * wisps * .3 * (1. - bandw) + vec3(.0035, .0045, .0085); o = vec4(sqrt(max(c * .55, 0.)), 1.); }`;

const FRAG =
  HEAD +
  `in vec2 uv; out vec4 o; uniform vec2 uRes; uniform vec3 uE, uR, uU, uF; uniform float uFoc, uEdge, uBeta, uW, uGa, uT, uInside, uHeat, uJet, uRoute; uniform sampler2D uA, uP, uN, uTab; uniform samplerCube uSky; uniform sampler2DArray uWords;
uniform vec4 uCalm[2]; uniform float uShade; uniform vec4 uRect[2]; uniform vec4 uWord[2]; uniform mat3 uBase[2]; uniform int uObjN; uniform vec4 uObj[8]; uniform vec4 uObjB[8]; uniform sampler2D uMoon; uniform float uMoonOn; uniform vec2 uRub;
const float ROUT = ${ROUT.toFixed(1)}, PM = ${PMAX.toFixed(6)};
vec4 rayA(float x, bool far) { float f = x * ${NA - 1}., i = min(floor(f), ${NA - 2}.); if (far) { i = max(i, ${NA / 2}.); f = max(f, i); } else { i = min(i, ${NA / 2 - 2}.); } int k = int(i); return mix(texelFetch(uA, ivec2(k, 0), 0), texelFetch(uA, ivec2(k + 1, 0), 0), clamp(f - i, 0., 1.)); }
float uAt(float x, float p) { float f = x * ${NA - 1}., g = p / PM * ${NP - 1}.; if (g >= ${NP - 1}. || p < 0.) return 0.; ivec2 i = ivec2(min(floor(f), ${NA - 2}.), min(floor(g), ${NP - 2}.)); vec2 w = vec2(f, g) - vec2(i);
  float a = texelFetch(uP, i, 0).r, b = texelFetch(uP, i + ivec2(1, 0), 0).r, c = texelFetch(uP, i + ivec2(0, 1), 0).r, d = texelFetch(uP, i + 1, 0).r; if (a * b * c * d <= 0. || max(max(a, b), max(c, d)) > .7) return 0.; return mix(mix(a, b, w.x), mix(c, d, w.x), w.y); }
// light from a star field: one star at most in each cell, never smaller than a pixel, never brighter for being smaller
vec3 stars(vec3 s, float px, float g) { vec3 c = vec3(0.); for (int k = 0; k < 4; k++) { float S = k == 0 ? 9. : k == 1 ? 23. : k == 2 ? 58. : 120., keep = k == 0 ? .22 : k == 1 ? .16 : k == 2 ? .15 : .13; vec3 ce = floor(s * S), h = h33(ce + float(k) * 57.); if (h.x > keep) continue; vec3 r = h33(ce * 1.7 + 9.); vec3 t = normalize(ce + .25 + .5 * h33(ce + 31.)); float d = length(t - s), m = pow(r.x, 6.), rs = .0007, w = max(rs, px * .85), br = (k == 0 ? 1.7 : k == 1 ? .62 : k == 2 ? .30 : .16) * (.12 + 6. * m) * clamp(.0016 / w, .12, 1.);
    if (w * S > .11) continue; float T = mix(3200., 15000., r.y * r.y); float spark = exp(-d * d / (w * w)); c += heat(T * g) * br * spark; if (k == 0 && m > .25) c += heat(T * g) * br * .06 * exp(-d / (w * 4.)) * smoothstep(.24 / S, .12 / S, d); } return c; }
// the disc of hot gas. P is a place in it; returns light and how solid it is
vec4 gas(vec3 P, float lod, float H) { float r = length(P.xz), a = atan(P.z, P.x), z = P.y / H, lr = log(r); vec4 n = vec4(0.); float om = 7.2 * pow(r, -1.5), per = 9.; 
  for (int k = 0; k < 2; k++) { float ph = fract(uT / per + float(k) * .5), w = 1. - abs(2. * ph - 1.), an = a / TAU - om * (ph - .5) * per * .035 - uT * .012 + float(k) * .37; vec2 c = vec2(an * 2. + lr * .55, lr * 1.55 + float(k) * .31); vec4 A = textureLod(uN, c, lod), B = textureLod(uN, vec2(an * 7. + lr * 2.1, lr * 6.3 + .4) + A.xz * .06, lod + 2.), C = textureLod(uN, vec2(an * 22. + lr * 6., lr * 21.) + B.xy * .05, lod + 3.4), D4 = textureLod(uN, vec2(an * 40. + lr * 9., lr * 74.) + C.xy * .03, lod + 4.); C = mix(C, D4, .45 * smoothstep(7., 12., r)); n += w * vec4(A.x * .52 + B.x * .33 + C.x * .15, A.y * .4 + B.y * .38 + C.y * .22, A.z, B.w); }
  float fil = pow(clamp(n.y * 1.5 - .34, 0., 1.), 2.6), body = smoothstep(.36, .66, n.x + .10 * (n.z - .5)), edge = smoothstep(5.0, 6.5, r) * (1. - smoothstep(ROUT * .52, ROUT, r + (n.x - .5) * 13.)), up = exp(-z * z * (1.1 + 4. * n.w * n.w));
  float rho = edge * up * (.05 + .85 * body + 2.6 * fil); rho += .16 * smoothstep(3.2, 5.8, r) * (1. - smoothstep(5.8, 6.8, r)) * fil * up; return vec4(rho, .035 + 1.5 * fil * (.35 + .65 * body) + .22 * body * body, r, 1. - .72 * smoothstep(.52, .36, n.z)); }
float word(int j, vec2 p) { vec4 W = uRect[j]; vec2 t = (p - W.xy) / W.zw * .5 + .5; if (t.x < 0. || t.x > 1. || t.y < 0. || t.y > 1.) return -1.; return texture(uWords, vec3(t, uWord[j].x)).r * 2. - 1.; }
vec2 back(int j, vec3 s, out float ok) { vec3 c = uBase[j] * s; float ph = acos(clamp(c.z, -1., 1.)), f = ph / PI * 255., i = min(floor(f), 254.); int y = int(uWord[j].x); float th = mix(texelFetch(uTab, ivec2(int(i), y), 0).r, texelFetch(uTab, ivec2(int(i) + 1, y), 0).r, f - i); vec2 n = c.xy / max(length(c.xy), 1e-6); vec3 d = vec3(sin(th) * n, cos(th)); ok = 1.; vec2 k = uWord[j].zw; // the view of the hole's place on the screen
  float cY = cos(k.x), sY = sin(k.x), cP = cos(k.y), sP = sin(k.y), f2 = cY * d.z - sY * d.x, X = cY * d.x + sY * d.z, Z = cP * f2 + sP * d.y, Yy = cP * d.y - sP * f2; ok = step(.05, Z); return vec2(X, Yy) / max(Z, .05); }
float star6(vec2 p, float r) { float d = 9.; for (int i = 0; i < 3; i++) { float a = float(i) * PI / 3. + PI / 6.; vec2 v = vec2(cos(a), sin(a)); d = min(d, length(p - v * clamp(dot(p, v), -r, r)) - r * .34); } return d; }
float seg(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, v = b - a; return length(q - v * clamp(dot(q, v) / dot(v, v), 0., 1.)); }
// broken ice on its way in: one long arm of blocks winding from where the moon was down into the gas
vec4 rubble(vec3 P, float w) { float r = length(P.xz), a = mod(uRub.y - atan(P.z, P.x), TAU), d = log(r / (19.5 * exp(-.155 * a))) / (.045 + .012 * a), k = exp(-d * d) * smoothstep(uRub.x * 7.6, uRub.x * 7.6 - 1.4, a) * smoothstep(0., .12, a); vec4 c = vec4(0.); if (k < .02) return c;
  for (int j = 0; j < 3; j++) { float fj = float(j), S = 1.5 + 1.7 * fj; vec2 g = vec2((a + uT * .006) * 11. * S, log(r) * 11. * S + sin(a * 9. + fj * 2.) * .8 + sin(a * 23.) * .4) + fj * 7.3; g.x += 7. * h11(floor(g.y) + fj * 31.); vec2 id = floor(g); vec3 h = h33(vec3(id, fj + 1.)); if (h.x > k * (.42 + .5 * h11(floor(g.x * .21) + 3.))) continue; vec2 f = (g - id - .3 - .4 * h.yz) * r / (11. * S); float R = (.016 + .30 * pow(h.y, 6.)) * (1.3 - .3 * fj), an = h.z * 6.3 + uT * .1, ca = cos(an), sa = sin(an); vec2 q = mat2(ca, sa, -sa, ca) * f; float e = max(abs(q.x) + abs(q.y) * .55, abs(q.y) * 1.25) - R, al = smoothstep(w, -w, e) * min(1., R / w); float lit = smoothstep(-.3, .9, -f.y / R + q.x / R * .6) * (.35 + .65 * step(.3, fract(h.z * 7.))); c = mix(c, vec4(mix(vec3(.05, .09, .16), vec3(1.7, 1.15, .68), lit) * (.6 + .6 * h.z), 1.), al); } return c; }
void main() { vec4 mo = uMoonOn > .5 ? texelFetch(uMoon, ivec2(gl_FragCoord.xy), 0) : vec4(0.); if (mo.a > .996) { o = vec4(mo.rgb, 1.); return; }
  vec2 s0 = (gl_FragCoord.xy - .5 * uRes) / (.5 * uRes.y); vec3 h = -uE, d = normalize(uR * s0.x + uU * s0.y + uF * uFoc); float ct = dot(d, h); vec3 n = d - ct * h; float sn = length(n); n /= max(sn, 1e-6); float th = atan(sn, ct), px = 2. / (uRes.y * uFoc);
  bool far = th > uEdge; float x = far ? .5 + .5 * pow((th - uEdge) / (PI - uEdge), 1. / 3.) : .5 - .5 * pow((uEdge - th) / uEdge, 1. / 3.); vec4 A = rayA(x, far); float hole = smoothstep(uEdge - px, uEdge + px, th);
  float cr = (ct + uW) / (1. + uW * ct), nu = uGa * (1. + uW * ct), E = nu * (1. - uBeta * cr), Lz = -nu * length(cross(d, h)) / max(nu, 1e-4); float g = clamp(1. / max(E, .02), .05, 6.); // how much bluer the sky is than it would be far away
  float dark = 1.; for (int i = 0; i < 2; i++) { vec4 c = uCalm[i]; if (c.z <= 0.) continue; vec2 b = abs(s0 - c.xy) - c.zw; dark = min(dark, mix(mix(.10, .02, uShade), 1., smoothstep(0., 1., (length(max(b, 0.)) + min(max(b.x, b.y), 0.)) / (i == 0 ? .42 + .16 * uShade : .20 + .18 * uShade) + (i == 0 ? .22 - .20 * uShade : .1 - .1 * uShade)))); }
  vec3 col = vec3(0.); vec3 s = cos(A.x) * uE + sin(A.x) * n;
  if (hole > 0.) { float fw = clamp(max(length(dFdx(s)), length(dFdy(s))), px * .25, .06); vec3 mw = texture(uSky, s).rgb; mw *= mw; vec3 tint = heat(5200. * g) / heat(5200.); float gi = min(g * g * g, 2.6); col = (mw * .85 * tint + stars(s, fw, g) * .8 * smoothstep(.02, .006, fw)) * mix(gi, 1., .15); col = min(col, vec3(14.)) * mix(1., dark, .8); }
  /* the big words, on a shell round the hole, cut thirty layers deep */
  if (hole > .5) for (int j = 0; j < 2; j++) { if (uWord[j].y <= .001) continue; float vis = uWord[j].y, ok; vec3 a = cos(A.y) * uE + sin(A.y) * n; vec2 p0 = back(j, a, ok); vec4 W = uRect[j]; if (ok < .5 || any(greaterThan(abs(p0 - W.xy), W.zw * 1.12))) continue; vec3 b = cos(A.z) * uE + sin(A.z) * n; vec2 p1 = back(j, b, ok); vec2 e = p1 - p0; float unit = uObjB[7].w; float t = -1., dd = 0.; vec2 p = p0; float jit = h21(gl_FragCoord.xy + fract(uT) * 61.); float gone = (1. - vis) * 1.9, d00 = word(j, p0), aa = max(fwidth(d00), .001);
    for (int i = 0; i < 22; i++) { float k = (float(i) + (i > 0 ? jit * .5 : 0.)) / 21.; p = p0 + e * k; dd = word(j, p); if (gone > 0.) dd -= gone * (.3 + texture(uN, p * 1.4 + .3).x); if (dd > 0.) { t = k; break; } }
    vec2 sc = p / W.w; vec4 n1 = textureLod(uN, sc * .16, 0.), n2 = textureLod(uN, sc * .42 + n1.xy * .08, clamp(log2(px / uFoc * 0. + 768. * .42 / (W.w * uFoc * uRes.y)), 0., 5.)); vec2 to = -p; if (t >= 0.) { vec2 ex = vec2(1.5 / 2048., 0.), dS; dS = vec2(word(j, p + vec2(W.z * .004, 0.)) - word(j, p - vec2(W.z * .004, 0.)), word(j, p + vec2(0., W.z * .004)) - word(j, p - vec2(0., W.z * .004))); float side = step(.02, t); vec3 N; vec2 nn = -dS / max(length(dS), 1e-4); float bev = smoothstep(.26, .02, dd);
        vec2 br = (vec2(textureLod(uN, sc * .42 + vec2(.006, 0.) + n1.xy * .08, 1.).y, textureLod(uN, sc * .42 + vec2(0., .006) + n1.xy * .08, 1.).y) - n2.y) * 5.; N = side > .5 ? normalize(vec3(nn, .12) + vec3(br, 0.) * .3) : normalize(vec3(nn * bev * 1.7 + br, 1.)); vec2 lv = vec2(tan(uWord[j].z), -tan(uWord[j].w)) - p; float ld = length(lv); vec3 Li = normalize(vec3(lv, .16)); float fall = 1. / (.22 + ld * ld * 3.2), lit = max(dot(N, Li), 0.) * fall, thin = exp(-dd * 2.2), crack = smoothstep(.62, .80, n2.y);
        vec3 warm = vec3(1., .66, .34), cold = vec3(.36, .66, 1.); vec3 c = cold * (.05 + .16 * n1.x * n1.x + .07 * crack) * (1. - .75 * side); c += mix(cold, vec3(.75, .95, 1.), .5) * thin * (1. - side) * .16; c += (warm * .75 + cold * .20) * lit * (side > .5 ? .62 * (1. - t * .75) * (.35 + 1.1 * n2.y) : .72); c += warm * fall * .10 * thin * (1. - .7 * side); c += vec3(.16, .52, 1.) * thin * (1. - side) * (.10 + .25 * n1.y); c += mix(vec3(1., .85, .7), vec3(1.), .3) * pow(max(dot(reflect(vec3(0., 0., -1.), N), Li), 0.), 14.) * fall * .55; c += vec3(.8, .92, 1.) * bev * (1. - side) * max(0., .35 + dot(nn, vec2(-.4, .9))) * .42; c += vec3(.7, .88, 1.) * crack * crack * .20 * (1. - side) * (.4 + n1.y);
        vec2 gr = sc * vec2(30., 24.), id = floor(gr), f = fract(gr) - .5; float lamp = step(.91, h21(id)) * smoothstep(.13, .04, length(f)) * (1. - side) * smoothstep(.1, .25, dd); lamp *= .6 + .4 * sin(uT * (1. + 3. * h21(id + 5.)) + h21(id) * 40.); c += vec3(1., .70, .34) * lamp * 2.4; c += vec3(.8, .92, 1.) * gone * exp(-abs(dd) * 9.) * 1.2; c *= 1.3 * mix(1., dark, .35); if (side < .5) c = mix(col * .5 + cold * .04, c, smoothstep(0., min(aa, .5) * 1.4, dd)); col = c; }
    else { vec2 hv = vec2(tan(uWord[j].z), -tan(uWord[j].w)), lv = hv - p0; float dd0 = word(j, p0), L = length(lv); vec2 dir = lv / max(L, 1e-3), pr = vec2(dot(p0 - hv, dir), dot(p0 - hv, vec2(-dir.y, dir.x)) / max(L, .1) * .8); float dust = 0.; for (int k = 0; k < 2; k++) { float S = k == 0 ? 60. : 120.; vec2 gq = vec2(pr.y * S, (pr.x - uT * .012 * (1. + float(k))) * S * .32), id = floor(gq), f = fract(gq) - .5 - (h33(vec3(id, 3.)).xy - .5) * .7; dust += step(.72, h21(id + 7.)) * exp(-dot(f, f) * vec2(1., 1.).x * 26.) * (k == 0 ? 1. : .6); } col += vec3(.6, .8, 1.) * (dust * smoothstep(-1., -.0, dd0) * .16) * vis; } }
  /* things in orbit: the bomb, the letter tiles. Each is met where its ray passes closest */
  float op = 1e9; vec3 oc = vec3(0.); float oa = 0.; for (int i = 0; i < uObjN; i++) { vec4 O = uObj[i], B = uObjB[i]; vec3 od = O.xyz; float ro = length(od); od /= ro; float pb = atan(dot(n, od), dot(uE, od)); if (pb < 0.) pb += TAU; float off = ro * abs(dot(od, cross(uE, n))); if (off > O.w * 3.2 || pb > op) continue; float u = uAt(x, pb), u2 = uAt(x, pb + .02); if (u <= 0. || u2 <= 0.) continue; float r = 1. / u; if (abs(r - ro) > ro * .8) continue;
    vec3 rad = cos(pb) * uE + sin(pb) * n, tan_ = -sin(pb) * uE + cos(pb) * n, T = normalize((1. / u2 - r) / .02 * rad + r * tan_), M = rad * r - od * ro; M -= dot(M, T) * T; vec3 Y = normalize(uU - dot(uU, T) * T), X = cross(T, Y); vec2 l = vec2(dot(M, X), dot(M, Y)) / O.w; float gg = B.z, al = 0.; vec3 c = vec3(0.); vec2 L2 = vec2(dot(-od, X), dot(-od, Y)); float Lz2 = dot(od, T); float aw = px * length(O.xyz - uE * uObjB[7].x) / O.w * 1.2 + .004;
    if (B.x < .5) { float q2 = dot(l, l); vec2 lt = l; al = smoothstep(1. + aw, 1. - aw, sqrt(q2)); float cap = max(abs(dot(l, vec2(.55, .835)) - 1.05) - .13, abs(dot(l, vec2(.835, -.55))) - .30), fu = min(seg(l, vec2(.62, .95), vec2(.86, 1.34)), seg(l, vec2(.86, 1.34), vec2(1.18, 1.52))) - .075, st = star6(l - vec2(1.42, 1.72), .30); vec3 N3 = vec3(l, sqrt(max(0., 1. - q2))); vec3 L = normalize(vec3(L2, Lz2 * .6 + .25)); float df = max(dot(N3, L), 0.), sp = pow(max(dot(reflect(vec3(0., 0., -1.), N3), L), 0.), 38.); c = vec3(.012, .012, .016) + vec3(1., .55, .26) * (df * df * .10 + sp * 2.6) + vec3(.5, .7, 1.) * .22 * pow(1. - N3.z, 3.) + vec3(.6, .75, 1.) * .35 * smoothstep(.16, .06, length(l - vec2(-.42, .46))); vec2 z = l; float ck = min(min(seg(z, vec2(-.06, .36), vec2(.12, .24)), seg(z, vec2(.12, .24), vec2(.02, .10))), min(seg(z, vec2(.02, .10), vec2(.24, .02)), seg(z, vec2(.24, .02), vec2(.15, -.16)))) - .035; c = mix(c, vec3(.92, .87, .78) * (.35 + df), smoothstep(aw, -aw, ck)); 
      if (cap < aw) { float k = smoothstep(aw, -aw, cap); c = mix(c, vec3(.03) + vec3(1., .6, .3) * .12, k * (1. - al)); al = max(al, k); } if (fu < aw) { float k = smoothstep(aw, -aw, fu); c = mix(c, vec3(.34, .22, .12), k * (1. - al * .3)); al = max(al, k); } float blink = B.y; float k = smoothstep(aw, -aw, st); vec3 sc2 = vec3(1., .82, .55); c = mix(c, sc2 * (2.5 + 5. * blink), k); al = max(al, k); float gl = exp(-max(st, 0.) * 5.5) * blink; c += sc2 * gl * .9 * (1. - k); al = max(al, clamp(gl * .55, 0., 1.)); }
    else { vec2 bq = abs(l) - .70; float bd = length(max(bq, 0.)) + min(max(bq.x, bq.y), 0.) - .22; vec2 l3 = l + vec2(-L2.x, .0) * .0 + vec2(0., .16); vec2 b3 = abs(l3) - .70; float bd3 = length(max(b3, 0.)) + min(max(b3.x, b3.y), 0.) - .22; al = smoothstep(aw, -aw, min(bd, bd3)); bool gold = B.x < 1.5; vec3 base = gold ? vec3(1., .66, .12) : vec3(.93, .95, .98), sidec = gold ? vec3(.62, .28, .03) : vec3(.45, .56, .72); float bev = smoothstep(-.10, 0., bd); vec3 L = normalize(vec3(L2, Lz2 * .5 + .55)); vec3 N3 = normalize(vec3(bev * normalize(l + 1e-4), 1.)); c = bd < 0. ? base * (.42 + .75 * max(dot(N3, L), 0.)) + bev * vec3(.25) * max(0., l.y) : sidec * .5; vec4 gr = uRect[1]; float cell = B.y; vec2 t2 = vec2((l.x * .80 * .5 + .5 + cell) / 5., l.y * .80 * .5 + .5); float gd = texture(uWords, vec3(t2, 8.)).r * 2. - 1.; if (abs(l.x) < .98 && abs(l.y) < .98) c = mix(c, vec3(.004, .010, .05), smoothstep(-max(.05, aw * 2.), max(.05, aw * 2.), gd) * step(bd, 0.)); }
    c *= vec3(pow(gg, 2.), pow(gg, 3.2), pow(gg, 4.6)) * B.w; if (al > .003) { op = pb; oc = c; oa = al; } }
  /* the disc, near crossings first */
  float a0 = uE.y, b0 = n.y, tilt = sqrt(a0 * a0 + b0 * b0), p0 = mod(atan(-a0, b0), PI), T = 1.; vec3 L = vec3(0.); float jit = h21(gl_FragCoord.xy * 1.37 + fract(uT * 1.7) * 91.); bool did = false; vec3 crx = cross(uE, n);
  float lz = nu * uObjB[7].x * sqrt(max(0., 1. - cr * cr)); // the light's own angular momentum, from where the camera stands
  for (int k = 0; k < 3 && T > .02; k++) { float p = p0 + float(k) * PI, u = uAt(x, p); if (u <= 0.) continue; float r = 1. / u; if (uRub.x > 0. && r > 5. && r < 23.) { vec3 P = r * (cos(p) * uE + sin(p) * n); vec4 I = rubble(P, px * length(P - uE * uObjB[7].x) / max(tilt, .25)); L += T * I.a * I.rgb; T *= 1. - I.a; } if (r > ROUT * 1.3 || r < 2.4) { if (r > ROUT * 1.3 && tilt > .2) continue; if (r < 2.4) continue; }
    float thick = .042, half_ = asin(clamp(2.3 * thick / max(tilt, .02), 0., .92)); int NS = k == 0 ? 14 : k == 1 ? 7 : 2; if (!did && oa > 0. && op < p) { L += T * oc * oa; T *= 1. - oa; did = true; }
    for (int i = 0; i < 14; i++) { if (i >= NS || T < .02) break; float f = (float(i) + (k == 2 ? .5 : jit)) / float(NS) * 2. - 1., pp = p + half_ * f, uu = uAt(x, pp); if (uu <= 0.) continue; float rr = 1. / uu; if (rr > ROUT * 1.05 || rr < 3.1) continue; vec3 P = rr * (cos(pp) * uE + sin(pp) * n); float H = thick * rr, lod = clamp(log2(px * length(P - uE * uObjB[7].x) / (rr * .0013)) - .8 + float(k) * 1.5, 0., 7.); if (abs(P.y) > H * 2.3) continue; vec4 G = gas(P, lod, H); if (G.x < .004) continue;
      float om = pow(rr, -1.5), ut = rr > 3.4 ? 1. / sqrt(1. - 3. / rr) : 2.9, gd = min(1. / (ut * max(E - om * lz * crx.y, .08)), 1.9); float Tk = 4300. * pow(6. / rr, .7) * uHeat, ds = rr * half_ * 2. / float(NS) / max(H, .001) * .5; vec3 c = heat(Tk * gd) * G.y * pow(gd, 2.4) * pow(6.4 / rr, 1.5) * 1.5 * G.w; float ab = 1. - exp(-G.x * ds * 1.15); if (k == 2) c *= clamp(.0022 / px, 0., 1.) * clamp(.0022 / px, 0., 1.); L += T * ab * c; T *= 1. - ab; } }
  if (!did && oa > 0.) { L += T * oc * oa; T *= 1. - oa; }
  col = col * hole * T + L * mix(1., dark, .85 + .15 * uShade);
  /* two thin jets along the axis */
  if (uJet > 0.) for (int k = 0; k < 2; k++) { float sg = k == 0 ? 1. : -1., pj = atan(n.y * sg, uE.y * sg); if (pj < 0.) pj += TAU; float u = uAt(x, pj); if (u <= 0.) continue; float r = 1. / u, off = r * sqrt(max(0., 1. - tilt * tilt)), w = .12 + .045 * r; vec4 nz = texture(uN, vec2(r * .035 - uT * .11, off / w * .10 + sg * .3)); float j = exp(-off * off / (w * w)) * smoothstep(2.2, 6., r) * exp(-r * .10) * (.35 + 1.5 * nz.y * nz.x); col += vec3(.30, .55, 1.) * j * uJet * .75 * dark; }
  /* inside: everything that fell in is still here */
  if (uInside > 0.) { vec2 b = s0 - vec2(0., 0.); for (int k = 0; k < 3; k++) { float fk = float(k), tt = uObjB[6].x - fk * .55; if (tt < 0. || uObjB[6].w < .5) continue; vec2 c = vec2(sin(fk * 2.4) * .62, .26 + .20 * cos(fk * 1.9)), v = s0 - c; float l = length(v), an = atan(v.y, v.x), R = 1.05 * (1. - exp(-tt * 1.5)), fall = exp(-tt * .55); for (int m = 0; m < 3; m++) { float fm = float(m), N = 46. + 18. * fm, id = floor((an / TAU + .5) * N), h0 = h11(id + fm * 91. + fk * 17.), aa = ((id + .5) / N - .5) * TAU + (h0 - .5) * .06, rr = R * (.35 + .65 * h11(id * 3.1 + fm)) * (1. - fm * .18); vec2 pt = c + vec2(cos(aa), sin(aa)) * rr - vec2(0., tt * tt * .035); float dd = seg(s0, pt, mix(pt, c, .16 * fall)); vec3 hc = fk < .5 ? vec3(1., .32, .06) : fk < 1.5 ? vec3(1., .86, .62) : vec3(.55, 1., .42); col += hc * exp(-dd * dd * 26000. * uFoc) * 7. * fall * (.4 + h0) * uInside; } col += vec3(1., .7, .4) * exp(-l * l * 18.) * exp(-tt * 3.) * 6. * uInside; } }
  o = vec4(min(max(col, 0.), vec3(60.)) * (1. - mo.a) + mo.rgb, 1.);
}`;
const DOWN =
  HEAD +
  `in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform float first; vec3 S(vec2 d) { vec3 c = texture(t, uv + d * px).rgb; return first > .5 ? c / (1. + max(c.r, max(c.g, c.b)) * .12) : c; }
void main() { vec3 c = S(vec2(0)) * .125 + (S(vec2(-1, -1)) + S(vec2(1, -1)) + S(vec2(-1, 1)) + S(vec2(1, 1))) * .125 + (S(vec2(-2, 0)) + S(vec2(2, 0)) + S(vec2(0, -2)) + S(vec2(0, 2))) * .0625 + (S(vec2(-2, -2)) + S(vec2(2, -2)) + S(vec2(-2, 2)) + S(vec2(2, 2))) * .03125; o = vec4(c, 1.); }`;
const UP =
  HEAD +
  `in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 px; void main() { vec3 c = vec3(0.); for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) c += texture(t, uv + vec2(i, j) * px).rgb * float((2 - abs(i)) * (2 - abs(j))); o = vec4(c / 16., 1.); }`;
const POST =
  HEAD +
  `in vec2 uv; out vec4 o; uniform sampler2D t, b; uniform vec2 px; uniform float uT, uWhite, uNeg, uAsp; 
vec3 film(vec3 x) { return clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main() { vec2 c = (uv - .5), ca = c * dot(c, c) * .004; vec3 m = vec3(texture(t, uv - ca).r, texture(t, uv).g, texture(t, uv + ca).b); vec3 near = texture(t, uv + px * vec2(.8, .3)).rgb + texture(t, uv - px * vec2(.8, .3)).rgb + texture(t, uv + px * vec2(-.3, .8)).rgb + texture(t, uv + px * vec2(.3, -.8)).rgb; m = max(m + (m - near * .25) * .22, 0.); vec3 g = texture(b, uv).rgb; m = m * .92 + g * .085; m *= 1. - .30 * dot(c * vec2(uAsp, 1.), c * vec2(uAsp, 1.)) / (.25 * (1. + uAsp * uAsp)); m = film(m * .78); m = pow(m, vec3(1. / 2.2));
  if (uNeg > 0.) { float l = dot(m, vec3(.3, .59, .11)); vec3 ng = vec3(1.) - l * vec3(.93, .97, 1.) ; ng = mix(ng, vec3(.87, .09, .07), clamp((m.r - m.b) * 1.5, 0., 1.) * clamp(l * 1.6, 0., 1.)); m = mix(m, ng, uNeg); } m = mix(m, vec3(.80, .795, .785), clamp(uWhite * (1. + .7 * uWhite * max(m.r, m.b)), 0., 1.)); m += (h21(gl_FragCoord.xy + fract(uT) * 91.) - .5) * mix(.026, .012, uNeg); o = vec4(m, 1.); }`;

/* ---------- where you are at each stop: [r, degrees above the disc, degrees round, hole right, hole up (screen halves), field of view, roll, hover, look away from the hole in degrees] ---------- */
const WIDE = [
  [46, 7.5, 0, 0, -0.4, 40, -4, 0, 0],
  [29, 11, 24, 0.62, -0.06, 44, -9, 0, 0],
  [20, 7, 60, 0.3, 0.4, 62, 4, 1, 0],
  [14, 9, 84, 0.42, 0.2, 66, 6, 1, 0],
  [2.05, 40, 150, 0, 0, 92, 0, 0.985, 168],
  [0.16, 40, 158, 0, 0, 84, 0, 0, 90],
  [40, -13, 200, 0.52, 0.0, 42, 8, 0, 0],
];
const TALL = [
  [52, 8, 0, 0, -0.16, 58, -8, 0, 0],
  [46, 11, 24, 0.04, 0.34, 58, -14, 0, 0],
  [21, 8, 60, 0.08, 0.6, 74, 8, 1, 0],
  [15, 10, 84, 0.06, 0.52, 74, 10, 1, 0],
  [2.05, 40, 150, 0, 0, 84, 0, 0.985, 163],
  [0.16, 40, 158, 0, 0, 90, 0, 0, 90],
  [48, -13, 200, 0, 0.2, 58, 12, 0, 0],
];
// the words: lines, centre and width in screen halves (width as a share of the screen)
const line1 = (facts.studio?.name || 'Studio')
  .replace(/([a-z])([A-Z])/, '$1 $2')
  .toUpperCase()
  .replace(/[^\p{L}\p{N} ]/gu, '')
  .split(' ')
  .slice(0, 3);
const WORDS = [
  { w: ['PRANAV GARG'], t: ['PRANAV', 'GARG'], at: [0, 0.6, 0.93], tall: [0, 0.54, 0.9] },
  { w: line1, at: [-0.54, 0.56, 0.33], tall: null, low: 0.2 },
  null,
  null,
  null,
  null,
  { w: ['HELLO'], at: [-0.44, 0.54, 0.38], tall: [0, 0.72, 0.62] },
];

function begin() {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: pin != null,
  });
  if (!gl || (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')))
    throw 'no 3D here';
  const par = gl.getExtension('KHR_parallel_shader_compile');
  const make = (f) => {
    const p = gl.createProgram();
    for (const [t, s] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const x = gl.createShader(t);
      gl.shaderSource(x, s);
      gl.compileShader(x);
      gl.attachShader(p, x);
      p.s = x;
    }
    gl.bindAttribLocation(p, 0, 'p');
    gl.linkProgram(p);
    return p;
  };
  const look = (p) => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw gl.getShaderInfoLog(p.s) || gl.getProgramInfoLog(p);
    p.u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const n = gl.getActiveUniform(p, i).name.replace('[0]', '');
      p.u[n] = gl.getUniformLocation(p, n);
    }
    return p;
  };
  const main = make(FRAG),
    noise = make(NOISE),
    sky = make(SKY),
    down = make(DOWN),
    up = make(UP),
    post = make(POST);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
  const set = (t, k, v) => gl.texParameteri(t, gl['TEXTURE_' + k], v),
    flat = (t) => {
      set(t, 'MIN_FILTER', gl.NEAREST);
      set(t, 'MAG_FILTER', gl.NEAREST);
      set(t, 'WRAP_S', gl.CLAMP_TO_EDGE);
      set(t, 'WRAP_T', gl.CLAMP_TO_EDGE);
    },
    soft2 = (t) => {
      set(t, 'MIN_FILTER', gl.LINEAR);
      set(t, 'MAG_FILTER', gl.LINEAR);
      set(t, 'WRAP_S', gl.CLAMP_TO_EDGE);
      set(t, 'WRAP_T', gl.CLAMP_TO_EDGE);
    };
  const bind = (unit, kind, t) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(kind, t);
      return t;
    },
    T2 = gl.TEXTURE_2D,
    data = (unit, w, h, fmt) => {
      const t = bind(unit, T2, gl.createTexture());
      gl.texImage2D(T2, 0, fmt, w, h, 0, fmt === gl.R32F ? gl.RED : gl.RGBA, gl.FLOAT, null);
      flat(T2);
      return t;
    };
  const tA = data(0, NA, 1, gl.RGBA32F),
    tP = data(1, NA, NP, gl.R32F),
    tTab = data(2, 256, 8, gl.R32F),
    fb = gl.createFramebuffer(),
    WW = 1536,
    WH = 384;
  let words;
  const rest = () => {
    // the parts drawn once
    for (const p of [main, noise, sky, down, up, post]) look(p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    const n = bind(3, T2, gl.createTexture());
    gl.texImage2D(T2, 0, gl.RGBA8, 512, 512, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, T2, n, 0);
    gl.viewport(0, 0, 512, 512);
    gl.useProgram(noise);
    tri();
    gl.generateMipmap(T2);
    set(T2, 'MIN_FILTER', gl.LINEAR_MIPMAP_LINEAR);
    const S = band ? 384 : 1024,
      C = gl.TEXTURE_CUBE_MAP,
      c = bind(4, C, gl.createTexture());
    for (let i = 0; i < 6; i++)
      gl.texImage2D(
        C + 0 * i + (gl.TEXTURE_CUBE_MAP_POSITIVE_X - C) + i,
        0,
        gl.RGBA8,
        S,
        S,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
    gl.viewport(0, 0, S, S);
    gl.useProgram(sky);
    const F = [
      [0, 0, -1, 0, -1, 0, 1, 0, 0],
      [0, 0, 1, 0, -1, 0, -1, 0, 0],
      [1, 0, 0, 0, 0, 1, 0, 1, 0],
      [1, 0, 0, 0, 0, -1, 0, -1, 0],
      [1, 0, 0, 0, -1, 0, 0, 0, 1],
      [-1, 0, 0, 0, -1, 0, 0, 0, -1],
    ];
    F.forEach((m, i) => {
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, c, 0);
      gl.uniformMatrix3fv(sky.u.face, false, m);
      tri();
    });
    gl.generateMipmap(C);
    set(C, 'MIN_FILTER', gl.LINEAR_MIPMAP_LINEAR);
    set(C, 'MAG_FILTER', gl.LINEAR);
    words = bind(5, gl.TEXTURE_2D_ARRAY, gl.createTexture());
    gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.R16F, WW, WH, 9, 0, gl.RED, gl.FLOAT, null);
    soft2(gl.TEXTURE_2D_ARRAY);
  };
  // a word as distances: ink it, then measure how far every point is from the edge of the ink (exactly, in two passes)
  const pad = document.createElement('canvas'),
    measure = (mask, W, H) => {
      const run = (inside) => {
        const g = new Float32Array(W * H),
          INF = 1e9,
          f = new Float32Array(Math.max(W, H)),
          d = new Float32Array(Math.max(W, H)),
          v = new Int32Array(Math.max(W, H)),
          z = new Float32Array(Math.max(W, H) + 1);
        for (let i = 0; i < W * H; i++) g[i] = mask[i * 4] > 127 === inside ? 0 : INF;
        const line = (n) => {
          let k = 0;
          v[0] = 0;
          z[0] = -INF;
          z[1] = INF;
          for (let q = 1; q < n; q++) {
            let s;
            do {
              const r = v[k];
              s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r);
            } while (s <= z[k] && --k > -1);
            k++;
            v[k] = q;
            z[k] = s;
            z[k + 1] = INF;
          }
          k = 0;
          for (let q = 0; q < n; q++) {
            while (z[k + 1] < q) k++;
            const r = q - v[k];
            d[q] = r * r + f[v[k]];
          }
        };
        for (let x = 0; x < W; x++) {
          for (let y = 0; y < H; y++) f[y] = g[y * W + x];
          line(H);
          for (let y = 0; y < H; y++) g[y * W + x] = d[y];
        }
        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) f[x] = g[y * W + x];
          line(W);
          for (let x = 0; x < W; x++) g[y * W + x] = Math.sqrt(d[x]);
        }
        return g;
      };
      return [run(true), run(false)];
    };
  const draw = (layer, lines, even) => {
    // returns width / height of the whole tile
    const n = lines.length,
      H = Math.round((WH * (n > 1 ? 1 : 0.8)) / (n + (n - 1) * 0.22 + 0.5)),
      t = lines.map((s) => write(s, { height: 1, gap: 0.42 })),
      wide = Math.max(...t.map((a) => a.box.w)) * 0.7 + 0.7,
      scale = even ? 1 : Math.min(1, WW / (wide * H)),
      h = H * scale,
      x = pad.getContext('2d', { willReadFrequently: true });
    pad.width = WW;
    pad.height = WH;
    x.fillStyle = '#000';
    x.fillRect(0, 0, WW, WH);
    x.strokeStyle = '#fff';
    const used = even ? WW : wide * h,
      tall = (n + (n - 1) * 0.22 + 0.5) * h;
    if (even)
      [...lines[0]].forEach((c, i) =>
        ink(x, write(c, { height: 1 }), (WW / 5) * (i + 0.5), WH / 2, WH * 0.56, WH * 0.56, WH * 0.15),
      );
    else
      lines.forEach((s, i) =>
        ink(x, t[i], WW / 2, WH / 2 + (i - (n - 1) / 2) * h * 1.22, h * 0.68, h * 0.97, h * 0.19),
      );
    const [a, b] = measure(x.getImageData(0, 0, WW, WH).data, WW, WH),
      out = new Float32Array(WW * WH),
      k = even ? WH * 0.1 : h * 0.22;
    for (let y = 0; y < WH; y++)
      for (let i = 0; i < WW; i++)
        out[(WH - 1 - y) * WW + i] = clamp(((b[y * WW + i] - a[y * WW + i]) / k) * 0.5 + 0.5);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    bind(5, gl.TEXTURE_2D_ARRAY, words);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, WW, WH, 1, gl.RED, gl.FLOAT, out);
    return { used, tall, cap: (n + (n - 1) * 0.22) * h };
  };

  /* the camera */
  const acts = [...document.querySelectorAll('.act')],
    say = document.querySelector('.log'),
    talks = document.querySelector('.talks .copy'),
    studio = document.querySelector('.studio .copy'),
    notes = document.querySelector('.fuse');
  let sink = 0,
    moon = null,
    tall = false,
    W = 0,
    H = 0,
    w = 0,
    h = 0,
    asp = 1,
    scale = 1,
    tops = [],
    chain = [],
    scene,
    L,
    layers = {},
    low = -0.08;
  const card = gl.getExtension('WEBGL_debug_renderer_info'),
    cpu = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
  if (still || pin != null) scale = 1;
  else if (cpu) scale = 0.3;
  else scale = 0.85;
  const turn = { a: 0, i: 0, va: 0, vi: 0 },
    lean = { x: 0, y: 0, tx: 0, ty: 0 };
  const stance = (u, own = true) => {
    const S = tall ? TALL : WIDE,
      i = clamp(Math.floor(u), 0, S.length - 1),
      a = S[i],
      b = S[Math.min(S.length - 1, i + 1)],
      k = u - i,
      e = smooth(0, 1, k),
      P = a.map((v, j) =>
        j === 0 ? Math.exp(mix(Math.log(v), Math.log(b[0]), i === 5 ? 0 : e)) : mix(v, b[j], e),
      );
    if (i === 4) {
      P[7] = k > 0.12 ? 0 : a[7] * (1 - smooth(0, 0.12, k));
      P[0] = Math.exp(mix(Math.log(2.05), Math.log(0.16), smooth(0.02, 1, k)));
    }
    if (i === 3) {
      const e0 = smooth(0.12, 1, k),
        e1 = smooth(0.42, 1, k);
      P[0] = Math.exp(mix(Math.log(a[0]), Math.log(b[0]), e0));
      for (const j of [3, 4, 6, 8]) P[j] = mix(a[j], b[j], j === 8 ? smooth(0.5, 1, k) : e1);
    }
    if (i === 5) {
      const c = k < 0.5 ? a : b;
      for (let j = 1; j < 9; j++) P[j] = c[j];
      P[0] = k < 0.5 ? mix(0.16, 0.06, k * 2) : mix(90, 40, smooth(0.5, 1, k));
    }
    if (band) {
      P[3] = asp > 1.5 ? asp * 0.62 : asp * 0.4;
      P[4] = asp > 1.5 ? 0.12 : 0.3;
    }
    const on = band ? 0 : smooth(1.45, 1.8, u) * (1 - smooth(3.3, 3.7, u));
    if (u > 1 && u < 2 && !band)
      P[4] = mix(
        mix(mix(a[4], 0.12, smooth(0, 0.45, k)), -0.85, smooth(0.45, 0.74, k)),
        b[4],
        smooth(0.76, 1, k),
      );
    if (own) {
      P[2] += (turn.a / D + lean.x * 0.9) * (1 - on);
      P[1] = clamp(P[1] + (turn.i / D + lean.y * 0.6) * (1 - on), -86, 86);
    }
    if (Math.abs(P[1]) < 2.5) P[1] = P[1] < 0 ? -2.5 : 2.5;
    const el = P[1] * D,
      az = P[2] * D,
      E = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)],
      hh = V.mul(E, -1),
      R0 = V.unit(V.cross(hh, [0, 1, 0])),
      U0 = V.cross(R0, hh),
      foc = 1 / Math.tan((P[5] * D) / 2),
      yaw = Math.atan(P[3] / foc),
      pit = -Math.atan(P[4] / foc) + P[8] * D,
      ro = P[6] * D,
      R1 = V.add(V.mul(R0, Math.cos(ro)), U0, Math.sin(ro)),
      U1 = V.add(V.mul(U0, Math.cos(ro)), R0, -Math.sin(ro)); // hole at (P3, P4) on the screen
    let F = V.add(V.mul(hh, Math.cos(yaw)), R1, -Math.sin(yaw)),
      R = V.add(V.mul(R1, Math.cos(yaw)), hh, Math.sin(yaw));
    const F2 = V.add(V.mul(F, Math.cos(pit)), U1, Math.sin(pit)),
      U2 = V.add(V.mul(U1, Math.cos(pit)), F, -Math.sin(pit));
    let Fo = F2,
      Uo = U2;
    if (own && on) {
      const a = clamp(turn.a * 0.7, -0.8, 0.8) * on + lean.x * 0.045 * on,
        b = (turn.i * 0.5 - lean.y * 0.03) * on,
        f = V.add(V.mul(F2, Math.cos(a)), R, Math.sin(a));
      R = V.add(V.mul(R, Math.cos(a)), F2, -Math.sin(a));
      Fo = V.add(V.mul(f, Math.cos(b)), U2, Math.sin(b));
      Uo = V.add(V.mul(U2, Math.cos(b)), f, -Math.sin(b));
    }
    return { r: P[0], hover: P[7], E, side: R0, R, U: Uo, F: Fo, R1, U1, h: hh, foc, yaw, pit };
  };
  // build a word crooked: for every direction on the shell, where its light arrives when you stand at that word's stop
  const crook = (i) => {
    const at = WORDS[i];
    if (!at || layers[i] || (tall && !at.tall)) return;
    const tl = (tall && at.t) || (tall && at.one) || at.w,
      box = draw(i, tl),
      C = stance(i, false),
      P = paths(C.r, C.hover),
      pts = [];
    for (let j = NA / 2; j < NA; j++) pts.push([P.A[j * 4 + 1], angleAt(P, j)]);
    pts.sort((a, b) => a[0] - b[0]);
    const row = new Float32Array(256);
    let k = 0;
    for (let j = 0; j < 256; j++) {
      const ph = (j / 255) * PI;
      while (k < pts.length - 2 && pts[k + 1][0] < ph) k++;
      const [a, ta] = pts[k],
        [b, tb] = pts[k + 1];
      row[j] = mix(ta, tb, clamp((ph - a) / (b - a || 1)));
    }
    bind(2, T2, tTab);
    gl.texSubImage2D(T2, 0, 0, i, 256, 1, gl.RED, gl.FLOAT, row);
    const [cx, cy0, wd] = tall ? at.tall : at.at,
      room = i === 1 ? Math.max(0.12, (0.93 - at.low) / 2) : 9,
      half = Math.min(asp * wd, (room * box.used) / box.cap),
      tw = (half * box.cap) / box.used,
      cy = i === 1 ? 0.93 - tw : i ? cy0 : Math.min(cy0, 0.77 - tw),
      hw = (half * WW) / box.used,
      hh = (hw * WH) / WW,
      m = C;
    layers[i] = {
      rect: [(i === 1 ? half + 0.1 - asp : cx * asp) / C.foc, cy / C.foc, hw / C.foc, hh / C.foc],
      base: [m.R1[0], m.U1[0], m.E[0], m.R1[1], m.U1[1], m.E[1], m.R1[2], m.U1[2], m.E[2]],
      yaw: C.yaw,
      pit: C.pit,
    };
  };
  const fit = () => {
    const cw = canvas.clientWidth,
      ch = canvas.clientHeight;
    if (!cw || !ch) return false;
    const d = Math.min(devicePixelRatio, 1.6);
    W = Math.round(cw * d);
    H = Math.round(ch * d);
    canvas.width = W;
    canvas.height = H;
    w = Math.max(8, Math.round(W * scale));
    h = Math.max(8, Math.round(H * scale));
    const na = W / H,
      nt = !band && na < 0.8;
    if (nt !== tall || Math.abs(na - asp) > 0.004) layers = {};
    asp = na;
    tall = nt;
    const top = (s, d) => 1 - (2 * (ch - (document.querySelector(s)?.offsetHeight || d) - 58)) / ch;
    if (!band) {
      const y = clamp(top('.studio .copy', 380) + 0.09, -0.4, 0.7),
        S = tall ? TALL : WIDE;
      if (!tall && Math.abs(y - WORDS[1].low) > 0.01) {
        WORDS[1].low = y;
        layers = {};
      }
      sink = clamp(top('.talks .copy', 160) + (tall ? 0.06 : 0.04) - (tall ? -0.077 : -0.535), 0, 0.5);
      S[2][4] = (tall ? 0.6 : 0.4) + sink;
      moon?.dip(sink * Math.tan((S[2][5] * D) / 2));
    }
    if (tall) {
      const e = document.querySelector('.studio .copy'),
        y = clamp(1 - (2 * (ch - (e?.offsetHeight || 380) - 70)) / ch, -0.3, 0.44),
        k = clamp(0.95 - y, 0.5, 1.05);
      if (Math.abs(low - y) > 0.01) {
        low = y;
        layers = {};
      }
      TALL[1][4] = y + 0.1 + 0.325 * k;
      TALL[1][0] = clamp(47 / k, 44, 60);
    }
    for (const c of chain) {
      gl.deleteTexture(c.t);
      gl.deleteFramebuffer(c.f);
    }
    chain = [];
    let x = w,
      y = h;
    for (let i = 0; i < 7 && x > 3 && y > 3; i++) {
      const t = bind(7, T2, gl.createTexture()),
        f = gl.createFramebuffer();
      gl.texImage2D(T2, 0, gl.RGBA16F, x, y, 0, gl.RGBA, gl.HALF_FLOAT, null);
      soft2(T2);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, T2, t, 0);
      chain.push({ t, f, x, y });
      x = x >> 1;
      y = y >> 1;
    }
    tops = acts.map((a) => a.getBoundingClientRect().top + scrollY);
    return true;
  };
  const went = document.querySelector('.act[aria-label="Inside"] .copy');
  let pinned = pin;
  const place = () => {
    if (band) return 0;
    if (pin != null) return pinned;
    let i = 0;
    const y = scrollY;
    while (i < acts.length - 1 && y >= tops[i + 1]) i++;
    const a = tops[i],
      b = i < acts.length - 1 ? tops[i + 1] : a + 1,
      k = clamp((y - a) / (b - a));
    return i + (calm ? (k > 0.6 ? 1 : 0) : smooth(HOLD[i] || 0.3, 1, k));
  };
  const HOLD = [0, 0, 0.3, 0.34];

  /* the bomb, the tiles, the clocks */
  let t = 0,
    u = -9,
    home = 0,
    here = 0,
    inside = 0;
  const probe = { on: 0, r: 0, own: 0, dir: [0, 0, 1], since: 0, first: 0, drops: 0 },
    FUSE = 10;
  const fuse0 = 13.5;
  const drop = (sx = null, sy = null) => {
    const C = stance(u);
    probe.on = 1;
    probe.r = fuse0;
    probe.own = 0;
    probe.t = 0;
    probe.drops++;
    const s = sx == null ? (tall ? [-0.24, TALL[1][4] + 0.1] : [-0.05, 0.4]) : [sx, sy];
    const d = V.unit(V.add(V.add(V.mul(C.F, C.foc), C.R, s[0]), C.U, s[1]));
    let k = Math.max(1, C.r - 6);
    const c = V.dot(V.mul(C.E, C.r), d),
      disc = c * c - C.r * C.r + fuse0 * fuse0;
    k = disc > 0 ? (-c - Math.sqrt(disc) > 1 ? -c - Math.sqrt(disc) : -c + Math.sqrt(disc)) : -c;
    probe.dir = V.unit(V.add(V.mul(C.E, C.r), d, k));
  };
  // its own clock runs from 10 to 0 over the whole fall to the centre, and the edge comes a moment before 0
  const OWN = (r) => ((2 / 3) * Math.pow(r, 1.5)) / Math.SQRT2,
    total = OWN(fuse0);
  const objects = (u0) => {
    const O = new Float32Array(32),
      B = new Float32Array(32);
    let n = 0;
    const put = (p, size, kind, glyph, g, light) => {
      O.set([...p, size], n * 4);
      B.set([kind, glyph, g, light], n * 4);
      n++;
    };
    if (probe.on && u0 < 4.2 && !(u0 > 1.7 && probe.r > 7)) {
      const g = Math.max(0, Math.sqrt(1 - 2 / probe.r)),
        ph = (probe.own / total) * FUSE;
      const red = clamp(((g * g) / (g * g + 0.02)) * Math.pow(g, 0.55) * 1.12),
        tick = Math.pow(0.5 + 0.5 * Math.cos(ph * TAU * 1.0), 3);
      put(V.mul(probe.dir, probe.r), tall ? 2.5 : 1.6, 0, 0.25 + 0.75 * tick, clamp(red), 1.05);
    }
    // the letters: CAT is there, E and R come round the back of the hole, and in the end it swallows the lot, last letter first, until the next bomb
    const cw = clamp(1 - Math.abs(u0 - 1) * 2.2);
    if (cw > 0.01 && !band) {
      const C = stance(1, false),
        S = (tall ? TALL : WIDE)[1],
        hx = S[3] * asp,
        hy = S[4],
        tt = still ? 9 : probe.on ? probe.t : 0,
        eye = V.mul(C.E, C.r),
        gap = tall ? 0.15 : 0.205;
      for (let i = 0; i < 5; i++) {
        const come = i > 2 ? 3 + (i - 3) * 0.55 : probe.drops < 2 ? -9 : 0.2 + i * 0.35,
          a = 1 - smooth(come, come + 2.6, tt),
          z = smooth(0, 1, clamp((tt - 19 - (4 - i) * 1.15) / 2.6)),
          x0 = (tall ? 0 : hx * 0.97) + (i - 2) * gap,
          y0 = (tall ? low + 0.095 : -0.7) + Math.sin(t * 1.2 + i) * 0.012;
        if (a > 0.995 || z > 0.97) continue;
        const an = a * 4.4 - 0.9,
          ring = [
            hx + Math.cos(an) * (tall ? 0.4 : 0.66),
            hy + Math.sin(an) * (tall ? 0.3 : 0.52),
            mix(14, C.r + 8, smooth(0, 0.8, a)),
          ],
          e = smooth(0, 0.34, a),
          k = z * z,
          sx = mix(mix(x0, ring[0], e), hx, k),
          sy = mix(mix(y0, ring[1], e), hy, k),
          dp = mix(mix(14, ring[2], e), C.r - 2.7, smooth(0, 0.6, z)),
          d = V.unit(V.add(V.add(V.mul(C.F, C.foc), C.R, sx), C.U, sy));
        put(
          V.add(eye, d, dp / V.dot(d, C.F)),
          ((gap * 0.47 * 14) / C.foc) * cw * (1 - 0.5 * z),
          i > 2 ? 2 : 1,
          i,
          clamp(1 - 0.93 * z * z),
          0.95,
        );
      }
    }
    B[28] = L.r0;
    B[29] = Math.max(1, L.r0 * 0.8);
    B[24] = inside;
    B[27] = 1;
    return { O, B, n };
  };
  const fmt = (v, d = 1) => v.toLocaleString('en', { minimumFractionDigits: d, maximumFractionDigits: d });
  let told = 0;
  const tell = () => {
    if (!say || band) return;
    const r = L.r0,
      st = r > 2 ? Math.sqrt(1 - 2 / r) : 0,
      v = r > 2 ? (L.beta - L.w) / (1 - L.beta * L.w) : 1,
      rate = r > 2 ? st * Math.sqrt(Math.max(0, 1 - v * v)) : 0;
    let s;
    if (u > 5.5) s = 'Somewhere else. Everything dark is light here.';
    else if (r <= 2) s = 'You are inside. Every direction leads down.';
    else
      s = `${fmt(r / 2)} times the size of the hole from its centre. A second for you is ${fmt(1 / rate, rate > 0.5 ? 2 : 1)} seconds back home.`;
    if (say.firstChild?.data !== s) say.textContent = s;
    if (notes) {
      const left = FUSE * (1 - probe.own / total);
      const m = !probe.on
        ? ''
        : probe.r < 2.02
          ? `Fuse: ${fmt(left, 2)} seconds, for ever.`
          : `Fuse: ${fmt(left, 1)} seconds.`;
      if (notes.firstChild?.data !== m) notes.textContent = m;
    }
  };

  function advance(dt) {
    t += dt;
    const go = place();
    if (u < -1 || still || pin != null) u = go;
    else {
      let d = (go - u) * Math.min(1, dt * 4.5);
      const e = u + d;
      if (Math.max(u, e) > 5 && Math.min(u, e) < 5.95) {
        /* the way through is a slow change of light, however fast the page is scrolled */ const s =
          dt * (Math.abs(go - u) > 1.2 ? 0.6 : 0.42);
        d = clamp(d, -s, s);
      }
      u += d;
    }
    if (!turn.held) {
      turn.a *= Math.exp(-dt * 0.55);
      turn.i *= Math.exp(-dt * 0.55);
    }
    lean.x += (lean.tx - lean.x) * Math.min(1, dt * 2.5);
    lean.y += (lean.ty - lean.y) * Math.min(1, dt * 2.5);
    if (!still && !band) {
      turn.a += Math.sin(t * 0.11) * 0.0;
    }
    if (u > 0.75 && u < 1.6 && (!probe.on || probe.t > 34)) drop();
    if (u < 0.4) {
      probe.on = 0;
    }
    if (probe.on) {
      probe.t += dt;
      const k = dt * 2;
      for (let j = 0; j < 4; j++) {
        const r = probe.r,
          v = (1 - 2 / r) * Math.sqrt(2 / r);
        probe.r = Math.max(2 + 1e-7, r - (v * k) / 4);
      }
      probe.own = total - OWN(probe.r);
    }
    inside = u > 4.35 && u < 5.9 ? inside + dt : 0;
  }
  // the parts of the picture that keep quiet behind the words
  const quiet = () => {
    const calmR = new Float32Array(8);
    if (!band) {
      let k = 0;
      const live = acts[Math.round(clamp(u, 0, acts.length - 1))];
      for (const e of live?.querySelectorAll('.copy:not(.free)') || []) {
        if (k > 0) break;
        const b = e.getBoundingClientRect();
        if (b.bottom < 0 || b.top > innerHeight || !b.width) continue;
        const s = 2 / innerHeight;
        calmR.set(
          [
            (b.left + b.width / 2 - innerWidth / 2) * s,
            (innerHeight / 2 - b.top - b.height / 2) * s,
            (b.width / 2) * s,
            (b.height / 2) * s,
          ],
          k++ * 4,
        );
      }
      const lb = say?.getBoundingClientRect(),
        s = 2 / innerHeight;
      if (lb?.width)
        calmR.set(
          [
            (lb.left + lb.width / 2 - innerWidth / 2) * s,
            (innerHeight / 2 - lb.top - lb.height / 2) * s,
            (lb.width / 2) * s,
            0.01,
          ],
          4,
        );
    }
    return calmR;
  };
  function render() {
    if (!w) return;
    const C = stance(band ? 0 : u),
      rr = C.r;
    if (!L || L.r0 !== rr || L.hover !== C.hover) {
      L = paths(rr, C.hover, L);
      bind(0, T2, tA);
      gl.texSubImage2D(T2, 0, 0, 0, NA, 1, gl.RGBA, gl.FLOAT, L.A);
      bind(1, T2, tP);
      gl.texSubImage2D(T2, 0, 0, 0, NA, NP, gl.RED, gl.FLOAT, L.U);
    }
    const calmR = quiet(),
      C0 = moon && u > moon.from && u < moon.to && moon.ready() ? stance(u, false) : null,
      mt = C0 && moon.render(C, C0, L, u, t, tall, asp, w, h, calmR);
    if (moon) moon.words(C, u, canvas.clientHeight, canvas.clientWidth, !!C0);
    const near = band
      ? []
      : WORDS.map((_, i) => i)
          .filter(
            (i) =>
              WORDS[i] &&
              (!tall || WORDS[i].tall) &&
              Math.abs(u - i) < 0.8 &&
              (i !== 6 || u > 5.5) &&
              (i < 5 || u > 5.5),
          )
          .sort((a, b) => Math.abs(u - a) - Math.abs(u - b))
          .slice(0, 2);
    near.forEach(crook);
    const O = objects(u),
      m = main.u;
    gl.useProgram(main);
    gl.bindFramebuffer(gl.FRAMEBUFFER, chain[0].f);
    gl.viewport(0, 0, w, h);
    if (mt) bind(10, T2, mt);
    gl.uniform1i(m.uMoon, 10);
    gl.uniform1f(m.uMoonOn, mt ? 1 : 0);
    {
      const s = band || !moon ? 0 : smooth(2.25, 3.1, u) * (1 - smooth(3.5, 3.9, u)),
        E1 = stance(3, false).E;
      gl.uniform2f(m.uRub, s, Math.atan2(E1[2], E1[0]));
    }
    bind(0, T2, tA);
    bind(1, T2, tP);
    bind(2, T2, tTab);
    gl.uniform1i(m.uA, 0);
    gl.uniform1i(m.uP, 1);
    gl.uniform1i(m.uTab, 2);
    gl.uniform1i(m.uN, 3);
    gl.uniform1i(m.uSky, 4);
    gl.uniform1i(m.uWords, 5);
    gl.uniform2f(m.uRes, w, h);
    gl.uniform3f(m.uE, ...C.E);
    gl.uniform3f(m.uR, ...C.R);
    gl.uniform3f(m.uU, ...C.U);
    gl.uniform3f(m.uF, ...C.F);
    for (const [k, v] of Object.entries({
      uFoc: C.foc,
      uEdge: L.edge,
      uBeta: L.beta,
      uW: L.w,
      uGa: L.gamma,
      uT: t,
      uInside: inside > 0 ? smooth(4.4, 4.8, u) : 0,
      uHeat: 1,
      uJet: band ? 0.5 : 1 - smooth(2.4, 3.6, u) * (u > 5.5 ? 0 : 1),
    }))
      if (m[k]) gl.uniform1f(m[k], v);
    const rect = new Float32Array(8),
      wd = new Float32Array(8),
      base = new Float32Array(18);
    near.forEach((i, k) => {
      const l = layers[i],
        v = 1 - smooth(0.42, 0.78, Math.abs(u - i));
      rect.set(l.rect, k * 4);
      wd.set([i, v, l.yaw, l.pit], k * 4);
      base.set(l.base, k * 9);
    });
    gl.uniform4fv(m.uRect, rect);
    gl.uniform4fv(m.uWord, wd);
    gl.uniformMatrix3fv(m.uBase, false, base);
    gl.uniform1i(m.uObjN, O.n);
    gl.uniform4fv(m.uObj, O.O);
    gl.uniform4fv(m.uObjB, O.B);
    gl.uniform4fv(m.uCalm, calmR);
    gl.uniform1f(m.uShade, 0);
    tri();
    gl.useProgram(down);
    gl.uniform1i(down.u.t, 6);
    for (let i = 1; i < chain.length; i++) {
      const a = chain[i - 1],
        b = chain[i];
      bind(6, T2, a.t);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.f);
      gl.viewport(0, 0, b.x, b.y);
      gl.uniform2f(down.u.px, 1 / a.x, 1 / a.y);
      gl.uniform1f(down.u.first, i === 1 ? 1 : 0);
      tri();
    }
    gl.useProgram(up);
    gl.uniform1i(up.u.t, 6);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = chain.length - 1; i > 1; i--) {
      const a = chain[i],
        b = chain[i - 1];
      bind(6, T2, a.t);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.f);
      gl.viewport(0, 0, b.x, b.y);
      gl.uniform2f(up.u.px, 1 / a.x, 1 / a.y);
      tri();
    }
    gl.disable(gl.BLEND);
    const p = post.u;
    gl.useProgram(post);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    bind(6, T2, chain[0].t);
    bind(7, T2, (chain[1] || chain[0]).t);
    gl.uniform1i(p.t, 6);
    gl.uniform1i(p.b, 7);
    gl.uniform2f(p.px, 1 / w, 1 / h);
    gl.uniform1f(p.uT, t);
    gl.uniform1f(p.uAsp, asp);
    const white = band ? 0 : smooth(5.04, 5.47, u) * (1 - smooth(5.53, 5.9, u)),
      neg = u > 5.5 && !band ? 1 : 0;
    gl.uniform1f(p.uWhite, white);
    gl.uniform1f(p.uNeg, neg);
    tri();
    if (!band) {
      root.classList.toggle('out', u > 5.3);
      if (went) went.style.opacity = (1 - smooth(5.05, 5.18, u)).toFixed(3);
      if (moon) {
        for (const [e, a, b] of [
          [studio, 1.2, 1.34],
          [talks, 2.16, 2.3],
        ])
          if (e) {
            const o = 1 - smooth(a, b, u);
            e.style.opacity = o.toFixed(3);
            e.classList.toggle('gone', o < 0.4);
          }
        if (say)
          say.style.opacity = Math.max(
            1 - smooth(2.14, 2.2, u),
            smooth(2.94, 2.99, u) * (1 - smooth(3.02, 3.06, u)),
            smooth(3.5, 3.6, u),
          ).toFixed(3);
      }
      tell();
    }
  }
  addEventListener(
    'pointermove',
    (e) => {
      if (!e.movementX && !e.movementY) return;
      lean.tx = (e.clientX / innerWidth) * 2 - 1;
      lean.ty = (e.clientY / innerHeight) * 2 - 1;
      if (turn.held) {
        const dx = e.clientX - turn.x,
          dy = e.clientY - turn.y;
        turn.moved += Math.abs(dx) + Math.abs(dy);
        turn.a -= dx * 0.0045;
        turn.i = clamp(turn.i + dy * 0.003, -0.7, 0.7);
        turn.x = e.clientX;
        turn.y = e.clientY;
        root.classList.toggle('held', turn.moved > 6);
      }
    },
    { passive: true },
  );
  addEventListener('pointerdown', (e) => {
    if (band || e.button || e.target.closest?.('a,button,p,ul,h1,h2')) return;
    turn.held = true;
    turn.x = e.clientX;
    turn.y = e.clientY;
    turn.moved = 0;
  });
  const off = (e) => {
    if (!turn.held) return;
    turn.held = false;
    root.classList.remove('held');
    if (e.type === 'pointerup' && turn.moved < 7 && u > 0.6 && u < 1.6) {
      drop(((e.clientX / innerWidth) * 2 - 1) * asp, 1 - (e.clientY / innerHeight) * 2);
      if (still) requestAnimationFrame(render);
    }
  };
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, off);
  document.querySelector('[data-drop]')?.addEventListener('click', () => {
    drop();
    if (still) render();
  });
  // a link reached with the keyboard brings its own stop into view
  addEventListener('focusin', (e) => {
    const i = acts.indexOf(e.target.closest?.('.act'));
    if (band || pin != null || i < 0 || !e.target.matches(':focus-visible')) return;
    const at = place();
    if (at < i || at > i + 0.02) scrollTo({ top: tops[i] + (i ? 2 : 0), behavior: 'instant' });
  });
  // the moon costs more to draw than the open sky, so each keeps its own sharpness
  const sharp = [scale, scale];
  let part = 0,
    last = 0,
    slow = 0;
  const frame = (now) => {
    const on = moon && u > moon.from && u < moon.to ? 1 : 0;
    if (on !== part) {
      part = on;
      slow = -0.4;
      if (sharp[on] !== scale) {
        scale = sharp[on];
        fit();
      }
    }
    const raw = Math.max(0, now - last) / 1000;
    last = now;
    if (!(band && scrollY > canvas.clientHeight)) {
      advance(Math.min(0.1, raw));
      render();
      if (!document.hidden && raw < 1.5) {
        slow = raw > 1 / 36 ? slow + raw : Math.max(0, slow - raw * 0.5);
        if (slow > 1.3 && scale > 0.3) {
          scale = sharp[part] = Math.max(0.3, scale * 0.78);
          slow = -0.8;
          fit();
          render();
        }
      }
    }
    requestAnimationFrame(frame);
  };
  /* the moon comes after the first picture */
  const fetchMoon = async () => {
      if (band) return;
      try {
        const { land } = await import('./moon.js'),
          it = land({
            gl,
            make,
            look,
            tri,
            HEAD,
            draw,
            WW,
            WH,
            cpu,
            posts: [...document.querySelectorAll('.slabs li')],
          });
        while (!it.ready()) await new Promise((r) => setTimeout(r, 40));
        moon = it;
        root.classList.add('landed');
        it.carve(tall);
        dispatchEvent(new Event('resize'));
      } catch (e) {
        console.info('The moon could not be made.', String(e).slice(0, 1500));
      }
    },
    size = () => {
      if (moon) {
        tops = acts.map((a) => a.getBoundingClientRect().top + scrollY);
        moon.measure(tall, asp, canvas.clientHeight, canvas.clientWidth);
      }
    };
  const ready = () => {
    if (
      par &&
      pin == null &&
      ![main, post, sky].every((p) => gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR))
    )
      return setTimeout(ready, 40);
    try {
      rest();
    } catch (e) {
      return fail(e);
    }
    if (!fit()) return;
    if (!band) draw(8, ['CATER'], true);
    advance(0.02);
    if (still) t = 21;
    render();
    root.classList.add('lit');
    addEventListener('resize', () => {
      if (fit()) {
        size();
        render();
      }
    });
    document.fonts?.ready.then(() => {
      fit();
      size();
      render();
    });
    window.world = {
      get at() {
        return u;
      },
      get sharp() {
        return scale;
      },
    };
    const more = fetchMoon();
    if (still) more.then(render);
    if (pin != null)
      more.then(() => {
        t = 21;
        window.world = {
          run: (n) => {
            for (let i = 0; i < n; i++) advance(0.05);
            render();
          },
          drop,
          turn,
        };
        window.photograph = (v, n = 20) => {
          pinned = v;
          const i = Math.min(acts.length - 1, Math.floor(v));
          scrollTo({ top: tops[i] + (v - i) * (acts[i].offsetHeight || 0) * 0.3, behavior: 'instant' });
          world.run(n);
          return [0, 0];
        };
        photograph(pin, +(q.get('warm') || 20));
        document.title += ' ready';
      });
    if (pin != null) return;
    if (still) {
      let z = 0;
      addEventListener(
        'scroll',
        () => {
          cancelAnimationFrame(z);
          z = requestAnimationFrame(() => {
            advance(0.001);
            render();
          });
        },
        { passive: true },
      );
      return;
    }
    last = performance.now();
    requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', () => (last = performance.now()));
  };
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    root.classList.remove('lit', 'js');
  });
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  setTimeout(ready, 0);
}
const fail = (e) => {
  console.info('The hole could not start, so the page is showing its words alone.', String(e).slice(0, 1200));
  root.classList.remove('js', 'lit');
};
const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  try {
    begin();
  } catch (e) {
    fail(e);
  }
};
go();
// how tall each block of text is, so it can rest near the foot of the screen
const rest = () => {
  for (const c of document.querySelectorAll('.copy')) c.style.setProperty('--h', c.offsetHeight + 'px');
};
if (!band) {
  rest();
  document.fonts?.ready.then(rest);
  addEventListener('resize', rest);
}
