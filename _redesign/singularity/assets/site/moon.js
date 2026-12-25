// A small moon of ice that you land on, and that the hole then pulls apart. Loaded after the first picture.
// Everything here is met by the same bent light as the rest: x'' = -3 h^2 x / r^5 is the path the tables in fall.js follow, stepped out near you.
// The moon is a ball cut by flat planes into fifteen plates and a core. Rocks and slabs are planes too, so the thickness of the ice is known for every ray.
import { clamp, mix, smooth, rng } from './kit/shape.js';
const ROWS = 64,
  COLS = 18,
  D = Math.PI / 180,
  ALT = 0.088,
  SPAN = 0.9;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
  mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit = (a) => mul(a, 1 / (Math.hypot(...a) || 1));
// turns are kept as three columns: where x, y and z point
const by = (M, v) => add(add(mul(M[0], v[0]), M[1], v[1]), M[2], v[2]),
  times = (A, B) => B.map((c) => by(A, c)),
  back = (M, v) => M.map((c) => dot(c, v)),
  about = (ax, a) => {
    const c = Math.cos(a),
      s = Math.sin(a),
      [x, y, z] = ax,
      t = 1 - c;
    return [
      [t * x * x + c, t * x * y + s * z, t * x * z - s * y],
      [t * x * y - s * z, t * y * y + c, t * y * z + s * x],
      [t * x * z + s * y, t * y * z - s * x, t * z * z + c],
    ];
  };
const RX = (a) => about([1, 0, 0], a),
  RY = (a) => about([0, 1, 0], a),
  RZ = (a) => about([0, 0, 1], a);
// the map of the ground: a flat sheet that keeps every shape (x to the right, y ahead), touching the ball where you land
const onBall = (x, y) => {
  const s = (x * x + y * y) / 4;
  return [x / (1 + s), (1 - s) / (1 + s), -y / (1 + s)];
};

const BAKE = `in vec2 uv; out vec4 o; uniform vec4 uCut;
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + 1.), f.x), f.y); }
float fb(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 6; i++) { v += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; a *= .5; } return v; }
float rd(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 6; i++) { float n = 1. - abs(2. * vn(p) - 1.); v += a * n * n; p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; a *= .5; } return v; }
float pits(vec2 q, float S, float k, float keep) { vec2 g = q * S, i = floor(g), f = g - i; float h = 0.; for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) { vec2 c = vec2(a, b); vec3 r = h33(vec3(i + c, k)); if (r.z > keep) continue; float R = .16 + .26 * r.x * r.y, d = length(f - c - .2 - .6 * r.xy) / R; if (d < 1.9) { float bowl = d < 1. ? (d * d - 1.) * .5 : 0., rim = .24 * exp(-pow((d - 1.02) / .22, 2.)); h += (bowl + rim) * R * (.55 + .45 * smoothstep(1.9, 1.2, d)); } } return h / S; }
vec2 stones(vec2 q, float S, float k, float keep) { vec2 g = q * S, i = floor(g), f = g - i; vec2 h = vec2(0.); for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) { vec2 c = vec2(a, b); vec3 r = h33(vec3(i + c, k)); if (r.z > keep) continue; float R = .10 + .24 * r.x * r.x; vec2 v = f - c - .3 - .4 * r.yx; float an = atan(v.y, v.x), d = length(v) / R * (1. + .14 * sin(an * 2. + r.x * 9.) + .08 * sin(an * 3. + r.y * 40.)); if (d < 1.) { float up = R * (.35 + .55 * r.y) * sqrt(1. - d * d) * (.8 + .4 * vn(g * 9.)); if (up > h.x) h = vec2(up, .5 + .5 * r.y); } } return vec2(h.x / S, h.y); }
vec2 cells(vec2 q) { vec2 i = floor(q), f = q - i; float a = 9., b = 9.; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) { vec2 c = vec2(x, y); vec3 r = h33(vec3(i + c, 5.)); float d = length(f - c - .5 - (r.xy - .5) * .9); if (d < a) { b = a; a = d; } else b = min(b, d); } return vec2(a, b); }
void main() { vec2 q = (uv * 2. - 1.) * ${SPAN}, w = q + (vec2(fb(q * 5.), fb(q * 5. + 9.)) - .5) * .09; float l = length(q), here = smoothstep(.08, .34, l), word = smoothstep(.9, 2.3, length((q - uCut.xy) / uCut.zw)), calm = min(mix(.07, 1., here), mix(.07, 1., word));
  float h = (rd(w * 5.5) - .42) * .034 * mix(.3, 1., calm) + (fb(w * 17.) - .5) * .011 * calm + (rd(w * 46.) - .4) * .0021 * mix(.35, 1., calm); h += pits(w, 3.1, 2., .55) * .55 * calm + pits(q, 8., 7., .5) * .8 * calm + pits(q, 25., 11., .45) * .9 * mix(.2, 1., word); 
  vec2 c = cells(w * 3.4), c2 = cells(w * 11. + 4.); float e = c.y - c.x, cr = smoothstep(.055, .0, e), ridge = smoothstep(.22, .05, e) * (1. - cr); float fine = smoothstep(.05, .0, c2.y - c2.x) * step(.45, fb(q * 6. + 20.)); h += ridge * .0045 * calm - cr * .008 * mix(.35, 1., calm) - fine * .0020 * mix(.3, 1., word);
  float mirror = smoothstep(.56, .66, fb(q * 4.2 + 31.)) * calm; h = mix(h, floor(h * 90.) / 90., mirror * .8);
  float clear = (1. - smoothstep(-.012, .004, uCut.y - uCut.w * .5 - q.y) * smoothstep(.30, .22, abs(q.x)) * smoothstep(-.2, -.15, q.y)) * min(smoothstep(.03, .09, l), smoothstep(.85, 1.25, length((q - uCut.xy) / uCut.zw))); vec2 a = stones(q, 11., 3., .16) * clear, b = stones(q + 3., 31., 4., .20) * clear, d = stones(q + 7., 80., 5., .30) * smoothstep(.62, 1.1, length((q - uCut.xy) / uCut.zw)) * step(.01, clear); vec2 s = a; if (b.x > s.x) s = b; if (d.x > s.x) s = d; h += s.x * .8; bool slim = uCut.z < .07; float led = uCut.y - uCut.w * (slim ? .85 : .5) - q.y + (fb(q * 26. + 2.) - .5) * .018 + .012 * sin(q.x * 9. + 1.); h -= (slim ? .125 : .036) * (1. - exp(-max(led, 0.) * (slim ? 5. : 22.))) * smoothstep(.62, .30, abs(q.x)) * smoothstep(-.42, -.10, q.y); o = vec4(h, max(cr, fine * .7), s.y, mirror * (1. - step(.01, s.y))); }`;

const MOON = `in vec2 uv; out vec4 o; uniform vec2 uRes; uniform vec3 uE, uR, uU, uF, uSide, uMc; uniform mat3 uMm; uniform float uFoc, uBeta, uW, uR0, uT, uLift, uChips, uGlow, uFire, uOld, uGrid, uDeep; uniform sampler2D uBits, uRel, uN; uniform sampler2DArray uWords; uniform int uCount; uniform vec4 uCut, uCalm[2]; uniform vec4 uLand; uniform mat3 uLm; uniform vec2 uPath;
const float DS = .75, HH = .036, HL = .024; const int NS = 13; vec3 X_[14], V_[14]; float px;
vec4 cell(int i, int k) { return texelFetch(uBits, ivec2(k, i), 0); }
void at(float t, out vec3 x, out vec3 v) { float f = clamp(t / DS, 0., float(NS) - .001); int i = int(f); f -= float(i); x = mix(X_[i], X_[i + 1], f); v = normalize(mix(V_[i], V_[i + 1], f)); }
vec2 sheet(vec3 d) { return vec2(d.x, -d.z) * 2. / (1.02 + d.y); }
float cutd(vec2 q) { vec2 t = (q - uCut.xy) / uCut.zw * .5 + .5; if (min(t.x, t.y) < 0. || max(t.x, t.y) > 1.) return -1.; return textureLod(uWords, vec3(t, 2.), 0.).r * 2. - 1.; }
// two rows of boot prints from the lander to where you stand
float boots(vec2 q) { vec2 a = vec2(uPath.x * .70, .020), v = uPath - a; float L = length(v); v /= L; vec2 p = vec2(dot(q - a, v), dot(q - a, vec2(-v.y, v.x))); if (p.x < 0. || p.x > L || abs(p.y) > .006) return 0.; p.y += .0016 * sin(p.x * 60.); float S = .0062, k = floor(p.x / S), sd = mod(k, 2.) * 2. - 1.; vec2 c = vec2((k + .5) * S, sd * .0019), e = (p - c) / vec2(.0021, .00092); float d = max(length(e * vec2(1., 1.)), 0.); return smoothstep(1.15, .8, d); }
float land(vec2 q, float w) { return textureLod(uRel, q / ${SPAN * 2} + .5, max(0., log2(w * uGrid))).r; }
float cuts(vec2 q) { float c = cutd(q); return uDeep * (.0021 * smoothstep(-.55, -.10, c) * smoothstep(.02, -.08, c) - .0085 * smoothstep(-.03, .20, c)); }
float relief(vec2 q, float w) { float h = land(q, w) + cuts(q); if (w < .002) h -= .0010 * boots(q); return h; }
float fine(vec2 q, float w) { return textureLod(uN, q * 5., max(0., log2(w * 5. * 512.))).y * .0042 + textureLod(uN, q * 23., max(0., log2(w * 23. * 512.))).x * .0011 + textureLod(uN, q * 71. + .3, max(0., log2(w * 71. * 512.))).y * .00042; }
float up(vec3 x, float w) { float r = length(x); return r - 1. - relief(sheet(x / r), w); }
const vec3 WARM = vec3(1., .60, .29), DAY = vec3(1., .74, .47);
// what the ice sees of the ring: where a straight look from X along d meets the gas, and the bright line round the shadow
vec3 ring(vec3 X, vec3 d, float soft) { vec3 Y = uE * uR0 + X, c = vec3(0.); if (d.y * Y.y < 0.) { float s = -Y.y / d.y, r = length((Y + d * s).xz); c += vec3(1., .66, .36) * smoothstep(3.5 - soft, 6.8, r) * (1. - smoothstep(8., 17., r)) * 2.2 * (1. - .6 * soft); } float b = length(cross(Y, d)), to = step(0., -dot(Y, d)); c = mix(c, c * smoothstep(4.2, 5.6, b), to * (1. - soft)); c += WARM * to * exp(-pow((b - 6.4) / (1.1 + 3. * soft), 2.)) * (1.5 - soft); return c; }
float cap(vec3 p, vec3 a, vec3 b, float r) { vec3 q = p - a, v = b - a; return length(q - v * clamp(dot(q, v) / dot(v, v), 0., 1.)) - r; }
float oct(vec2 p, float r) { p = abs(p); return max(max(p.x, p.y), (p.x + p.y) * .7071) - r; }
vec2 craft(vec3 p) { vec2 d = vec2(max(oct(p.xz, .60), abs(p.y - .46) - .15), 1.), e; e = vec2(max(oct(p.xz, .44 - .30 * max(0., p.y - .82)), abs(p.y - .84) - .24), 2.); if (e.x < d.x) d = e; e = vec2(length(vec3(p.x + .05, p.y - .86, p.z - .42) * vec3(1., 1., 1.4)) - .13, 3.); if (e.x < d.x) d = e; vec3 q = vec3(abs(p.x), p.y, abs(p.z)); e = vec2(min(cap(q, vec3(.40, .56, .40), vec3(.74, .05, .74), .032), cap(q, vec3(.42, .33, .42), vec3(.66, .18, .66), .022)), 4.); if (e.x < d.x) d = e; e = vec2(length((q - vec3(.75, .03, .75)) * vec3(1., 2.4, 1.)) - .13, 1.); if (e.x < d.x) d = e;
  e = vec2(cap(p, vec3(.2, 1., 0.), vec3(.2, 1.66, 0.), .016), 4.); if (e.x < d.x) d = e; vec3 c = p - vec3(-.22, 1.30, .1); vec3 ax = normalize(vec3(-.4, .75, -.5)); e = vec2(max(abs(length(c - ax * .26) - .30) - .012, dot(c, ax) - .08), 2.); if (e.x < d.x) d = e; e = vec2(length(p - vec3(.2, 1.72, 0.)) - .06, 5.); if (e.x < d.x) d = e; e = vec2(max(abs(length(p.xz) - .16 - .3 * max(0., .33 - p.y)) - .015, abs(p.y - .22) - .10), 4.); if (e.x < d.x) d = e; return d * vec2(.8, 1.); }
struct Hit { float t, cov, thick; int id; vec3 p, n; float kind; };
// how much of the hole's light gets to a place: past the hills, then past the rocks and the craft
float sun(vec3 x, vec3 X, vec3 Ll, vec3 L, float w) { float s = 1.; if (uLift < .4) { float d = (.0010 + w * 1.5) * (.75 + .6 * h21(gl_FragCoord.xy)); for (int i = 0; i < 15; i++) { vec3 p = x + Ll * d; float r = length(p); if (r > 1. + HH) break; s = min(s, .5 + 9. * (r - 1. - relief(sheet(p / r), max(w, d * .05))) / d); if (s <= 0.) return 0.; d *= 1.36; } s = clamp(s, 0., 1.); }
  for (int i = 0; i < uCount; i++) { vec4 c = cell(i, 0); if (c.w > .11) continue; vec3 v = c.xyz - X; float l = dot(v, L); if (l < c.w * .5) continue; float d = length(v - L * l); s *= smoothstep(c.w * .42, c.w * .74 + l * .10, d); }
  if (uLand.w > 0.) { vec3 v = uLand.xyz + uLm[1] * uLand.w * .75 - X; float l = dot(v, L); if (l > 0.) { vec3 k = transpose(uLm) * (X + L * l - uLand.xyz) / uLand.w; float b = l * .10 / uLand.w; s *= smoothstep(-.02 - b * .3, .12 + b, max(max(abs(k.x), abs(k.z)) - .5, abs(k.y - .72) - .36)); s *= smoothstep(-.02, .10 + b, max(abs(k.y - .05) - .06, max(abs(k.x), abs(k.z)) - .8)); } } return s; }
vec3 lampOn(vec3 X, vec3 N) { if (uLand.w <= 0.) return vec3(0.); vec3 v = uLand.xyz + uLm * vec3(.2, 1.72, 0.) * uLand.w - X; float d = dot(v, v); return vec3(1., .70, .36) * max(dot(N, v / sqrt(d)), 0.) * .0013 / (d + .0003); }
vec3 tri(vec3 p, vec3 n, float S, float w) { vec3 b = abs(n); b /= b.x + b.y + b.z; float l = max(0., log2(w * S * 512.)); return b.x * textureLod(uN, p.yz * S, l).xyz + b.y * textureLod(uN, p.zx * S + .3, l).xyz + b.z * textureLod(uN, p.xy * S + .6, l).xyz; }
vec3 rough(vec3 p, vec3 n, float S, float w, float k) { float e = max(w, .002 / S); vec3 a = tri(p, n, S, w); float h = a.y; vec3 g = vec3(tri(p + vec3(e, 0., 0.), n, S, w).y, tri(p + vec3(0., e, 0.), n, S, w).y, tri(p + vec3(0., 0., e), n, S, w).y) - h; g -= n * dot(g, n); return normalize(n - g / e * k / S); }
vec3 shade(Hit H, vec3 V) { vec4 c0 = cell(H.id, 0), a1 = cell(H.id, 1), a2 = cell(H.id, 2), a3 = cell(H.id, 3), a4 = cell(H.id, 4), a5 = cell(H.id, 5); mat3 M = mat3(a1.xyz, a2.xyz, a3.xyz); vec3 X = c0.xyz + M * (H.p - a4.xyz), L = normalize(uSide - uE * uR0 - X), Ll = transpose(M) * L, Vl = transpose(M) * V, c; float w = px * H.t, power = 2.5 * uGlow; vec3 cold = vec3(.040, .092, .20) * .50;
  if (H.kind < .5) { vec3 u = normalize(H.p); vec2 q = sheet(u); float e = max(w * 1.2, .00035); float g = max(w, .75 / uGrid); vec2 sl = vec2(land(q + vec2(g, 0.), w) - land(q - vec2(g, 0.), w), land(q + vec2(0., g), w) - land(q - vec2(0., g), w)) / (2. * g); float k = max(w, uCut.z * .0040), h0 = fine(q, w) - .0010 * boots(q); if (cutd(q) > -.95) sl += vec2(cuts(q + vec2(k, 0.)) - cuts(q - vec2(k, 0.)), cuts(q + vec2(0., k)) - cuts(q - vec2(0., k))) / (2. * k); sl += (vec2(fine(q + vec2(e, 0.), w) - .0010 * boots(q + vec2(e, 0.)), fine(q + vec2(0., e), w) - .0010 * boots(q + vec2(0., e))) - h0) / e; vec3 tx = normalize(vec3(1., 0., 0.) - u * u.x), ty = normalize(vec3(0., 0., -1.) + u * u.z); vec3 n = normalize(u - tx * sl.x - ty * sl.y), N = M * n; vec4 rl = textureLod(uRel, q / ${SPAN * 2} + .5, max(0., log2(w / .00176))); vec4 nz = textureLod(uN, q * 1.7, max(0., log2(w * 870.))); float cd = cutd(q), in_ = smoothstep(-.02, .2, cd);
    float s = dot(u, Ll) > -.12 ? sun(H.p + n * w, X, Ll, L, w) : 0.; float dl = max(0., (dot(n, Ll) + .05) / 1.05); float bt = w < .002 ? boots(q) : 0.; vec3 alb = mix(vec3(.56, .70, .84), vec3(.90, .95, 1.), smoothstep(.3, .7, nz.x)); alb = mix(alb, vec3(.30, .42, .54), rl.y * .65); alb = mix(alb, vec3(.42, .43, .46) * (.6 + rl.z), step(.05, rl.z) * .28); alb = mix(alb, vec3(.24, .36, .50), rl.w * .7); alb *= (.8 + .4 * nz.z) * (1. - .5 * bt);
    c = alb * (DAY * power * dl * s * (1. - .55 * in_) + cold * (.55 + .45 * n.y) * (1. - .80 * in_) + lampOn(X, N) * (1. + in_)); float gr = 1. - max(dot(n, -Vl), 0.), fr = .03 + .97 * pow(gr, 5.); vec3 R = reflect(V, normalize(mix(N, M * u, rl.w * .75))); c += ring(X, R, .25) * uGlow * fr * (.35 + .9 * rl.w) * mix(.35, 1., s) * step(0., dot(R, M * u)) * .55; float sp = pow(max(dot(reflect(V, N), L), 0.), 22.); c += WARM * power * sp * s * .55;
    c += vec3(.05, .20, .34) * rl.y * .10 + in_ * vec3(.02, .10, .17) * .22 * smoothstep(.22, .02, cd); vec3 gl = h33(floor(H.p * 2600.)); c += WARM * 3. * step(.9965, gl.x) * s * smoothstep(.0009, .0002, w) * gl.y; return c; }
  float np = a2.w, glass = a4.w, edge = 9.; vec3 pf = H.p + Vl * H.thick; float eb = 9.; for (int i = 0; i < 12; i++) { if (float(i) >= np) break; vec4 P = cell(H.id, 6 + i); float k = P.w - dot(P.xyz, H.p); if (k > 1e-5 + .0008 * c0.w) edge = min(edge, k); k = P.w - dot(P.xyz, pf); if (k > .002 * c0.w) eb = min(eb, k); }
  float S = H.kind > 1.5 ? .9 : .30 / c0.w; vec3 q = H.p + a1.w * .37, nz = tri(q, H.n, S, w), n = rough(q, H.n, S * 2.3, w, H.kind > 1.5 ? .05 : .16); float text = 0., cd = -1.; if (a5.x > 0. && H.n.z > .8) { vec2 b = abs(H.p.xy) - a5.xy; text = 1. - smoothstep(-.004, .034, max(b.x, b.y) + (nz.y - .5) * .02); if (a5.z > 0.) { vec2 t = H.p.xy / (a5.xy * vec2(1., 1.)) * .5 + .5; if (min(t.x, t.y) > 0. && max(t.x, t.y) < 1.) cd = textureLod(uWords, vec3(t, a5.z), 0.).r * 2. - 1.; text = 0.; } }
  float bev = smoothstep(.055 * c0.w, 0., edge); n = normalize(mix(n, H.n, text * .7)); vec3 N = M * n; float dl = max(0., (dot(N, L) + .10) / 1.10); bool inner = H.kind > 1.5; float dep = inner ? 1. - length(H.p) : 0.; vec3 alb = mix(vec3(.22, .36, .52), vec3(.60, .76, .90), smoothstep(.25, .75, nz.x)); if (glass > .9) alb *= .55; if (inner) { float st = textureLod(uN, vec2(dep * 5. + nz.z * .05, .37), 1.).x; alb = mix(alb, vec3(.90, .94, 1.), smoothstep(.05, .0, dep)) * (.55 + .8 * st); } if (glass < .1) alb = vec3(.38, .39, .42) * (.5 + nz.x);
  float self = 1.; if (!inner && glass < .1 && uLift < .4) self = sun(H.p * 0. + transpose(uMm) * (X - uMc) * 1.004, X + L * c0.w * 1.2, transpose(uMm) * L, L, w * 3.);
  if (glass > .9) alb = mix(alb, vec3(.88, .94, 1.), smoothstep(.25, .6, H.n.y)); c = alb * (DAY * power * dl * self + cold * (.7 + .4 * N.y) + lampOn(X, N) * (1. - text)); c += alb * vec3(.45, .62, .9) * bev * (.10 + .5 * dl * uGlow) * (1. - .6 * text);
  if (glass > .1) { float th = H.thick / c0.w * (glass > .9 ? 3.6 + 5. * (nz.z - .4) : 1.); if (cd > 0.) th *= mix(1., .05, smoothstep(0., .12, cd)); vec3 bent = normalize(V - N * .22); vec3 behind = ring(X, bent, .55) * uGlow; vec3 thru = exp(-th * vec3(3.4, 2.0, 1.55) * 1.6) * (.7 + .6 * nz.y); c = c * (1. - .35 * glass) + behind * thru * glass * .85 * (1. - .9 * text); c += WARM * uGlow * exp(-th * 5.) * max(0., dot(V, L)) * glass * .5 * (1. - text); c += (behind * .35 + vec3(.05, .12, .22)) * smoothstep(.03 * c0.w, 0., eb) * exp(-th * 1.2) * glass * (1. - text); if (cd > -.5 && a5.z > 0.) { vec2 g = vec2(textureLod(uWords, vec3((H.p.xy + vec2(.004, 0.)) / a5.xy * .5 + .5, a5.z), 0.).r, textureLod(uWords, vec3((H.p.xy + vec2(0., .004)) / a5.xy * .5 + .5, a5.z), 0.).r) * 2. - 1. - cd; float wall = smoothstep(.24, .0, cd) * smoothstep(-.02, .03, cd); c *= mix(1., .35, smoothstep(0., .1, cd)); c += uGlow * smoothstep(0., .16, cd) * (behind * .55 + vec3(1., .66, .34) * (.20 + .42 * nz.y * nz.x * 2.)); c += wall * vec3(1., .85, .62) * max(0., dot(normalize(g + 1e-5), vec2(.3, -.95))) * .8 * uGlow; c += vec3(.3, .6, .75) * smoothstep(-.14, 0., cd) * step(cd, 0.) * .22; } c = mix(c, c * .22 + vec3(.004, .012, .024), text * .92); }
  else if (inner) { float th = H.thick; c += vec3(.04, .16, .30) * exp(-dep * 2.) * .35 + ring(X, V, .8) * uGlow * exp(-th * vec3(16., 8., 5.5)) * vec3(.8, .95, 1.1) * .8; }
  float fr = .04 + .96 * pow(1. - max(dot(n, -Vl), 0.), 5.); c += ring(X, reflect(V, N), .45) * uGlow * fr * .6 * (1. - .85 * text) * self; vec3 red = vec3(1.); red = vec3(pow(a5.w, .8), pow(a5.w, 1.6), pow(a5.w, 2.6)); return c * red; }
void main() { vec2 s0 = (gl_FragCoord.xy - .5 * uRes) / (.5 * uRes.y); px = 2. / (uRes.y * uFoc); vec3 h = -uE, d = normalize(uR * s0.x + uU * s0.y + uF * uFoc); float ct = dot(d, h); vec3 n = d - ct * h; float sn = length(n); n /= max(sn, 1e-6); float cr = (ct + uW) / (1. + uW * ct); vec3 v = normalize((cr - uBeta) * h + sqrt(max(0., 1. - cr * cr)) * n), x = vec3(0.), y0 = uE * uR0, cx = cross(y0, v); float h2 = dot(cx, cx);
  X_[0] = x; V_[0] = v; for (int i = 1; i <= NS; i++) { vec3 y = x + y0; float r2 = dot(y, y); if (r2 > 6.) { v += -1.5 * h2 * y / (r2 * r2 * sqrt(r2)) * DS; x += v * DS; y = x + y0; r2 = max(dot(y, y), 5.); v += -1.5 * h2 * y / (r2 * r2 * sqrt(r2)) * DS; } X_[i] = x; V_[i] = v; }
  Hit A, B; A.t = B.t = 1e9; A.cov = B.cov = 0.; vec3 v0 = V_[0];
  for (int i = 0; i < uCount; i++) { vec4 c0 = cell(i, 0); float tc = dot(c0.xyz, v0); if (tc < -c0.w) continue; vec3 O, V; tc = max(tc, 0.); at(tc, O, V); O -= c0.xyz; float b = dot(O, V), w = px * max(tc, .02); if (dot(O, O) - b * b > (c0.w + w) * (c0.w + w)) continue; vec4 a1 = cell(i, 1), a2 = cell(i, 2), a3 = cell(i, 3), a4 = cell(i, 4); mat3 M = mat3(a1.xyz, a2.xyz, a3.xyz); O = O * M + a4.xyz; V = V * M; float tn = -tc, tf = 1e3; vec3 nn = -V; int np = int(a2.w); Hit H; H.id = i; H.kind = 1.; H.cov = 1.; bool in_ = false;
    for (int k = 0; k < 12; k++) { if (k >= np) break; vec4 P = cell(i, 6 + k); float dn = dot(P.xyz, V), q = P.w - dot(P.xyz, O); if (abs(dn) < 1e-6) { if (q < 0.) tf = -1e3; continue; } float t = q / dn; if (dn < 0.) { if (t > tn) { tn = t; nn = P.xyz; in_ = true; } } else tf = min(tf, t); }
    float ragged = a4.w > .9 ? 1. : 0.; if (ragged > 0. && tf > tn - .02) { vec3 p = O + V * tn; tn = -tc; tf = 1e3; for (int k = 0; k < 12; k++) { if (k >= np) break; vec4 P = cell(i, 6 + k); float side_ = 1. - smoothstep(.75, .95, abs(P.z)); vec2 e = abs(P.x) > abs(P.y) ? p.yz : p.xz; P.w -= side_ * c0.w * (.060 * textureLod(uN, e * .9 + a1.w * .31 + float(k) * .17, 2.5).y + .035 * textureLod(uN, e * 3.7 + float(k) * .3, 1.5).w - .045); float dn = dot(P.xyz, V), q = P.w - dot(P.xyz, O); if (abs(dn) < 1e-6) { if (q < 0.) tf = -1e3; continue; } float t = q / dn; if (dn < 0.) { if (t > tn) { tn = t; nn = P.xyz; in_ = true; } } else tf = min(tf, t); } }
    if (a3.w > .5) { // a plate of the moon: planes at its sides, hills on top
      if (tf < tn) continue; float bb = dot(O, V), cc = dot(O, O), ro = 1. + HH, di = bb * bb - cc + ro * ro; if (di < 0.) continue; float ta = -bb - sqrt(di), tb = -bb + sqrt(di); float s = max(tn, ta); if (s > min(tf, tb)) continue; vec3 p = O + V * s; float g = up(p, w); if (in_ && tn >= ta && g < 0.) { H.t = tn + tc; H.p = O + V * tn; H.n = nn; H.kind = 2.; float ri = bb * bb - cc + 1.; H.thick = max(0., min(tf, ri > 0. ? -bb + sqrt(ri) : tn) - tn); }
      else { float lo = 1. - HL, dl = bb * bb - cc + lo * lo, end = min(tf, dl > 0. && -bb - sqrt(dl) > s ? -bb - sqrt(dl) + .002 : tb), near = 1e9, pg = g, ps = s; bool got = false; for (int k = 0; k < 80; k++) { float wt = px * max(s + tc, .01); if (g < wt * .3) { got = true; break; } near = min(near, g / wt); ps = s; pg = g; s += max(g * (cutd(sheet(normalize(p))) > -.9 ? .36 : .62), wt * .6); if (s > end) break; p = O + V * s; g = up(p, wt); }
        if (!got && end < tf - 1e-4 && dl > 0. && end < tb - 1e-4) { got = true; s = min(s, end); } if (!got) { if (near > 1. || tf < tb) continue; H.cov = 1. - near; s = ps; } else if (g < 0.) for (int k = 0; k < 4; k++) { float m = mix(ps, s, .5); if (up(O + V * m, px * max(m + tc, .01)) < 0.) s = m; else ps = m; } H.t = s + tc; H.p = O + V * s; H.kind = 0.; H.n = normalize(H.p); H.thick = 1.; } }
    else { float tm = .5 * (tn + tf), dm = -1e3; vec3 p = O + V * tm; for (int k = 0; k < 12; k++) { if (k >= np) break; vec4 P = cell(i, 6 + k); dm = max(dm, dot(P.xyz, p) - P.w); } if (ragged > 0.) dm = max(dm, (tn - tf) * .5); w = px * max(tm + tc, .02); if (dm > w * .5 || tf < -tc) continue; H.cov = clamp(.5 - dm / w, 0., 1.); if (tn > tf) tn = tf = tm; H.t = tn + tc; H.p = O + V * tn; H.n = nn; H.thick = max(0., tf - tn); if (tn <= -tc) continue; }
    if (H.t < A.t) { B = A; A = H; } else if (H.t < B.t) B = H; }
  vec3 col = vec3(0.); float T = 1.; float lt = 1e9; vec3 lc = vec3(0.); float la = 0.;
  if (uLand.w > 0.) { vec3 cc = uLand.xyz + uLm[1] * uLand.w * .85, O, V; float tc = dot(cc, v0); if (tc > 0.) { at(tc, O, V); O -= cc; float b = dot(O, V), R = uLand.w * 1.35; if (dot(O, O) - b * b < R * R) { vec3 p = O * uLm / uLand.w + vec3(0., .85, 0.), q = V * uLm; float s = -1.4, e = px * tc / uLand.w, near = 1e9; vec2 k; bool got = false; for (int i = 0; i < 46; i++) { k = craft(p + q * s); if (k.x < e * .5) { got = true; break; } near = min(near, k.x / e); s += k.x; if (s > 1.4) break; } if (got || near < 1.) { la = got ? 1. : 1. - near; vec3 P = p + q * s; vec2 f = vec2(max(e, .004), 0.); vec3 m = normalize(vec3(craft(P + f.xyy).x, craft(P + f.yxy).x, craft(P + f.yyx).x) - craft(P).x + 1e-6); if (k.y < 1.5) m = normalize(m + (tri(P, m, 1.3, .001) - .5) * .9); lt = tc + s * uLand.w; vec3 X = cc + O + V * s * uLand.w; vec3 N = uLm * m, L = normalize(uSide - uE * uR0 - X); float dl = max(dot(N, L), 0.); vec3 alb = k.y < 1.5 ? vec3(.95, .62, .22) : k.y < 2.5 ? vec3(.70, .70, .72) : k.y < 3.5 ? vec3(.03) : vec3(.30); lc = alb * (WARM * 2.6 * uGlow * dl + vec3(.05, .09, .18) * .5 + vec3(1., .6, .3) * .05 * uGlow * max(0., -N.y)); vec3 R = reflect(V, N); lc += ring(X, R, .5) * uGlow * (k.y < 1.5 ? vec3(1., .7, .34) * .55 : vec3(.12)); if (k.y > 2.5 && k.y < 3.5) lc += vec3(1., .74, .42) * .9; if (k.y > 4.5) lc = vec3(1., .74, .42) * 7.; else lc += alb * vec3(1., .70, .36) * .30 * max(0., N.y) * step(.9, P.y); lc = mix(lc, vec3(1.5, .34, .10) * dot(lc, vec3(.4, .4, .2)), uOld * .88); } } } }
  for (int k = 0; k < 2; k++) { Hit H; if (k == 0) H = A; else H = B; if (la > 0. && lt < H.t) { col += T * la * lc; T *= 1. - la; la = 0.; } if (H.t > 1e8 || T < .01) break; vec3 O, V; at(H.t, O, V); float a = H.cov; col += T * a * shade(H, V); T *= 1. - a; if (T < .02) break; }
  if (la > 0.) { col += T * la * lc; T *= 1. - la; }
  float dark = 1.; for (int i = 0; i < 2; i++) { vec4 cm = uCalm[i]; if (cm.z <= 0.) continue; vec2 b = abs(s0 - cm.xy) - cm.zw; dark *= mix(i == 0 ? .34 : .22, 1., smoothstep(-.02, i == 0 ? .30 : .12, length(max(b, 0.)) + min(max(b.x, b.y), 0.))); } col *= dark;
  if (uLand.w > 0.) { vec3 lp = uLand.xyz + uLm * vec3(.2, 1.72, 0.) * uLand.w; float tc = dot(lp, v0); if (tc > 0. && tc < A.t + uLand.w * .5) { vec3 O, V; at(tc, O, V); float dd = length(O - lp) / uLand.w; col += mix(vec3(1., .66, .32), vec3(1., .16, .04), uOld) * (.020 / (dd * dd + .012) * exp(-dd * 1.1)) * .55; } if (uFire > 0.) { vec3 a = uLand.xyz + uLm[1] * uLand.w * .15, O, V; float tf = dot(a, v0); at(max(tf, 0.), O, V); vec3 e = (O - a) * uLm / uLand.w; float l = -e.y, wd = .10 + .10 * max(l, 0.); if (l > -.3) col += vec3(.45, .66, 1.) * uFire * exp(-dot(e.xz, e.xz) / (wd * wd)) * smoothstep(-.2, .1, l) * exp(-l * 1.1) * 2.2; } }
  /* chips of ice coming off, each a small lit splinter */
  if (uChips > 0.) for (int k = 0; k < 4; k++) { float fk = float(k), t = 1.55 + fk * .9 + fk * fk * .3; if (t > A.t) break; vec3 O, V; at(t, O, V); vec2 g = vec2(dot(O, uR), dot(O, uU)) / t * (5. + fk * 3.5) + vec2(fk * 3.7 + uT * .010 * (1. + fk * .3), fk * 1.9 - uT * .014) - vec2(uLift * 1.2, uLift * 1.5); vec2 id = floor(g); vec3 r = h33(vec3(id, fk + 2.)); if (r.z > uChips * .55) continue; vec2 f = fract(g) - .3 - .4 * r.xy; float an = r.x * 6.28 + uT * (.2 + .3 * r.y) * (r.y > .5 ? 1. : -1.), ca = cos(an), sa = sin(an); f = mat2(ca, sa, -sa, ca) * f; float R = .018 + .06 * r.y * r.y, e = max(abs(f.x) * (1.2 + r.x) + abs(f.y) * .7, abs(f.y) * 1.1) - R, aa = px * (5. + fk * 3.5) * 1.2, al = smoothstep(aa, -aa, e); vec3 c = mix(vec3(.05, .09, .16), WARM * 1.6 * uGlow, smoothstep(-.2, 1., dot(normalize(vec2(f.x, f.y)), vec2(ca, -sa)) * .5 + .5 * r.x)) * (.5 + .8 * r.z); col = col * (1. - al) + c * al * dark; T *= 1. - al; }
  o = vec4(min(max(col, 0.), vec3(40.)), 1. - T); }`;

export function land(k) {
  // k: { gl, make, look, tri, HEAD, draw, cpu, still, posts, head }
  const { gl, tri } = k,
    T2 = gl.TEXTURE_2D,
    par = gl.getExtension('KHR_parallel_shader_compile'),
    bake = k.make(k.HEAD + BAKE),
    moon = k.make(k.HEAD + MOON),
    rows = new Float32Array(ROWS * COLS * 4),
    bind = (u, t) => {
      gl.activeTexture(gl.TEXTURE0 + u);
      gl.bindTexture(T2, t);
      return t;
    };
  let grid = 512;
  let ok = false,
    rel,
    bits,
    cut,
    words3,
    tgt = { w: 0, h: 0 },
    box = [];
  const cutAt = (tall) =>
    tall ? { y: 0.176, half: 0.054, stretch: 2.0 } : { y: 0.136, half: 0.108, stretch: 1.05 };
  const ready = () => {
    if (ok) return true;
    if (par && ![bake, moon].every((p) => gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR))) return false;
    k.look(bake);
    k.look(moon);
    bits = bind(8, gl.createTexture());
    gl.texImage2D(T2, 0, gl.RGBA32F, COLS, ROWS, 0, gl.RGBA, gl.FLOAT, null);
    for (const [a, b] of [
      ['MIN_FILTER', gl.NEAREST],
      ['MAG_FILTER', gl.NEAREST],
      ['WRAP_S', gl.CLAMP_TO_EDGE],
      ['WRAP_T', gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(T2, gl['TEXTURE_' + a], b);
    return (ok = true);
  };
  let shape = null;
  const carve = (tall) => {
    if (shape === tall) return;
    shape = tall;
    const b = k.draw(2, ['TALKS']),
      c = cutAt(tall),
      hw = (c.half * k.WW) / b.used,
      hh = ((hw * k.WH) / k.WW) * c.stretch;
    cut = [0, c.y, hw, hh];
    words3 = k.draw(3, ['WRITING']);
    const S = k.cpu ? 1024 : tall ? 1280 : 1536;
    grid = S / (SPAN * 2);
    rel ||= gl.createTexture();
    bind(9, rel);
    gl.texImage2D(T2, 0, gl.RGBA16F, S, S, 0, gl.RGBA, gl.HALF_FLOAT, null);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, T2, rel, 0);
    gl.viewport(0, 0, S, S);
    gl.useProgram(bake);
    gl.uniform4f(bake.u.uCut, 0, c.y, c.half * 1.1, ((c.half * b.cap) / b.used) * c.stretch * 1.35);
    tri();
    gl.generateMipmap(T2);
    gl.texParameteri(T2, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(T2, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(T2, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    gl.deleteFramebuffer(f);
  };

  /* the plates: places on the ball, and the planes half way between neighbours */
  const R = rng(41),
    sites = [
      [2, 200],
      [23, 8],
      [21, 74],
      [26, 140],
      [24, 214],
      [22, 292],
      [52, 30],
      [55, 88],
      [54, 150],
      [56, 214],
      [50, 268],
      [54, 326],
      [100, 60],
      [104, 180],
      [102, 300],
      [168, 20],
    ].map(([a, b]) => {
      a = (a + (R() - 0.5) * 7) * D;
      b = (b + (R() - 0.5) * 16) * D;
      return [Math.sin(a) * Math.sin(b), Math.cos(a), -Math.sin(a) * Math.cos(b)];
    }),
    near = sites.map(() => new Set());
  for (let i = 0; i < 9000; i++) {
    const z = R() * 2 - 1,
      a = R() * 6.2832,
      r = Math.sqrt(1 - z * z),
      d = [r * Math.cos(a), z, r * Math.sin(a)];
    let p = 0,
      q = 1;
    const v = sites.map((s) => dot(s, d));
    v.forEach((x, j) => {
      if (x > v[p]) {
        q = p;
        p = j;
      } else if (j !== p && (x > v[q] || q === p)) q = j;
    });
    near[p].add(q);
    near[q].add(p);
  }
  const plates = sites.map((s, i) => ({
      s,
      axis: unit([R() - 0.5, R() - 0.5, R() - 0.5]),
      turn: 1 + R() * 1.4,
      planes: [...near[i]]
        .slice(0, 11)
        .map((j) => [...unit(add(sites[j], s, -1)), 0])
        .concat([[...mul(s, -1), -(0.5 + R() * 0.1)]]),
    })),
    core = sites
      .slice(0, 16)
      .filter((_, i) => i < 12)
      .map((s) => [...s, 0.47])
      .concat([]);
  core.splice(12);
  // a rock or a broken slab: a box with its corners knocked off
  const lump = (seed, a, b, c, chips = 5, bite = 0.8) => {
    const q = rng(seed),
      P = [
        [1, 0, 0, a],
        [-1, 0, 0, a],
        [0, 1, 0, b],
        [0, -1, 0, b],
        [0, 0, 1, c],
        [0, 0, -1, c],
      ].map(([x, y, z, w], i) => {
        const flat = i === 4 && chips < 0;
        const n = unit([
          x + (flat ? 0 : (q() - 0.5) * 0.34),
          y + (flat ? 0 : (q() - 0.5) * 0.34),
          z + (flat ? 0 : (q() - 0.5) * 0.3),
        ]);
        return [...n, w];
      });
    for (let i = 0; i < Math.abs(chips); i++) {
      const n = unit([
        (q() < 0.5 ? -1 : 1) * (0.4 + q()),
        (q() < 0.5 ? -1 : 1) * (0.4 + q()),
        (q() - 0.5) * 1.6,
      ]);
      P.push([...n, (Math.abs(n[0]) * a + Math.abs(n[1]) * b + Math.abs(n[2]) * c) * (bite + q() * 0.12)]);
    }
    return P;
  };
  const boulder = (seed, a, b, c) => {
    const q = rng(seed);
    return Array.from({ length: 12 }, (_, i) => {
      const z = 1 - (i + 0.5) / 6,
        r = Math.sqrt(1 - z * z),
        n = unit([
          r * Math.cos(i * 2.4) + (q() - 0.5) * 0.5,
          z + (q() - 0.5) * 0.4,
          r * Math.sin(i * 2.4) + (q() - 0.5) * 0.5,
        ]);
      return [...n, Math.hypot(n[0] * a, n[1] * b, n[2] * c) * (0.8 + 0.16 * q())];
    });
  };
  const plank = (seed, a, b, c) => {
    const q = rng(seed),
      P = [
        [1, 0.1 * (q() - 0.5), 0.25 * (q() - 0.5), a],
        [-1, 0.1 * (q() - 0.5), 0.25 * (q() - 0.5), a],
        [0.05 * (q() - 0.5), 1, 0.3 * (q() - 0.5), b],
        [0.05 * (q() - 0.5), -1, 0.3 * (q() - 0.5), b],
        [0, 0, 1, c],
        [0.1 * (q() - 0.5), 0.4 * (q() - 0.5), -1, c],
      ].map((v) => [...unit(v.slice(0, 3)), v[3]]);
    for (const [sx, sy] of [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ]) {
      const n = unit([sx * (b + 0.15 * q() * b), sy * (a * (0.35 + 0.5 * q())), 0.15 * c]);
      P.push([
        ...n,
        Math.abs(n[0]) * a +
          Math.abs(n[1]) * b -
          b * (0.1 + 0.3 * q()) * Math.abs(n[0]) * 1.2 +
          Math.abs(n[2]) * c,
      ]);
    }
    P.push(
      [...unit([0.015, 0.8, 0.7]), (0.8 / 1.063) * b + (0.7 / 1.063) * c - c * 0.26],
      [...unit([-0.012, -0.8, 0.7]), (0.8 / 1.063) * b + (0.7 / 1.063) * c - c * 0.22],
    );
    return P;
  };
  const stones = [
    [0.215, 0.205, 0.024],
    [-0.235, 0.235, 0.034],
    [-0.255, 0.16, 0.01],
    [0.33, 0.29, 0.05],
    [-0.075, 0.262, 0.011],
    [0.12, 0.245, 0.008],
    [-0.17, 0.125, 0.0065],
    [0.175, 0.118, 0.0045],
  ].map(([x, y, s], i) => {
    const u = onBall(x, y);
    return {
      u,
      s,
      planes: boulder(70 + i, s * 1.15, s * (0.7 + 0.3 * R()), s),
      M: about(unit([R() - 0.5, R() - 0.5, R() - 0.5]), R() * 6),
      on: sites.reduce((b, v, j) => (dot(v, u) > dot(sites[b], u) ? j : b), 0),
    };
  });
  const loose = Array.from({ length: 16 }, (_, i) => {
    const s = 0.018 + 0.07 * R() * R();
    return {
      d: unit([(R() - 0.5) * 1.5, 0.9, -R() * 0.9 - 0.1]),
      s,
      planes: boulder(200 + i, s * 1.2, s * 0.8, s * 0.75),
      axis: unit([R() - 0.5, R() - 0.5, R() - 0.5]),
      v: 0.5 + R() * 1.1,
      w: 0.3 + R(),
      at: R() * 0.3,
    };
  });

  // where the slabs come to rest [across, up, how far, turned, tipped, leaning (degrees)], stacked by their own heights so that long titles never meet
  const WIDTH = (tall) =>
    tall ? [0.6, 0.84, 0.84, 0.84, 0.84, 0.84, 0.42] : [0.35, 0.315, 0.315, 0.315, 0.315, 0.3, 0.12];
  const layout = (tall, asp) => {
    const z = shot.sizes,
      foot = -1 + 152 / shot.ch,
      pad = (i) => (tall ? 0.046 : i ? 0.078 : 0.08),
      H = (i) => (z[i]?.h || 0) + pad(i),
      fall = (list, top, low) => {
        const gap = clamp(
          (top - low - list.reduce((a, i) => a + 2 * H(i), 0)) / Math.max(1, list.length - 1),
          -0.02,
          tall ? 0.06 : 0.09,
        );
        let y = top;
        return list.map((i) => {
          const c = y - H(i);
          y = c - H(i) - gap;
          return c;
        });
      };
    if (tall) {
      const y = fall([0, 1, 2, 3, 4, 5, 6], 0.92, foot);
      return [
        [-0.02, 0, 1, 0, 8, 1.5],
        [0, 0, 1, 6, 13, -1.2],
        [0, 0, 0.95, -5, 10, 1.2],
        [0, 0, 0.92, 5, 14, -1],
        [0, 0, 0.9, -5, 11, 1],
        [0, 0, 0.88, 4, 13, -0.8],
        [-0.18, 0, 0.9, 4, 10, 2],
      ].map((r, i) => ((r[1] = y[i]), r));
    }
    const a = asp / 1.6,
      L = fall([0, 1, 2, 3], 0.92, foot + 0.06),
      Rr = fall([6, 5, 4], 0.04, foot);
    const W = (i) => (z[i]?.w || 0) * (1 + 0.16 * asp) + 0.07 - asp;
    return [
      [W(0) + 0.02, L[0], 1.15, 12, 9, 2],
      [W(1) + 0.02, L[1], 1.0, 13, 14, -3],
      [W(2) + 0.13 * a, L[2], 0.96, 9, 11, 1.8],
      [W(3) + 0.34 * a, L[3], 0.92, 6, 15, -2.2],
      [Math.max(0.4 * a, W(3) + 0.34 * a + (z[3]?.w || 0) + (z[4]?.w || 0) + 0.16), Rr[2], 1.02, -5, 12, 2],
      [1.0 * a, Rr[1], 1.16, -13, 15, -3],
      [1.27 * a, Rr[0], 1.35, -16, 11, 4],
    ];
  };
  let shot = null,
    tip2 = 0;
  const dip = (v) => (tip2 = v / D);
  const frame = (u, C, C0, tall, asp, t, press) => {
    // where everything is, for one moment. Lengths are in units where the hole's edge is at 2 and the moon's radius is 1
    const n = { n: 0 },
      B0 = [C0.R, C0.U, mul(C0.F, -1)],
      put = (p, r, M, w1, np, plate, pivot, glass, extra, planes) => {
        if (n.n >= ROWS) return;
        const o = n.n++ * COLS * 4;
        rows.set([...p, r, ...M[0], w1, ...M[1], np, ...M[2], plate, ...pivot, glass, ...extra], o);
        planes.forEach((P, i) => rows.set(P, o + 24 + i * 4));
      };
    const kLand = smooth(1.34, 1.88, u),
      up = smooth(2.28, 3, u),
      alt = u < 2 ? Math.exp(mix(Math.log(8.5), Math.log(ALT), kLand)) : mix(ALT, 1.55, up * up),
      th = (u < 2 ? 64 * (1 - kLand) ** 1.4 : 26 * up) * D,
      tip = (u < 2 ? mix(17, (tall ? 33 : 26.5) + tip2, kLand) : mix((tall ? 33 : 26.5) + tip2, 30, up)) * D,
      M0 = times(RZ((u < 2 ? (1 - kLand) * 24 : up * -6) * D), RX(tip)),
      eye = [
        Math.sin((1 - kLand) * 1.3) * (1 + alt) * 0.25 * (u < 2 ? 1 : 0),
        (1 + alt) * Math.cos(th),
        (1 + alt) * Math.sin(th),
      ],
      Mm = times(B0, M0),
      Mc = mul(by(Mm, eye), -1),
      hole = back(Mm, C0.h),
      side = back(Mm, C0.side),
      go = (i, u) => clamp((u - 2.12 - plates[i].late) / 0.98);
    for (const p of plates)
      p.late =
        0.07 + 0.22 * (1 - dot(p.s, unit([hole[0], 0.15, hole[2]]))) * 0.5 + (p.s[1] > 0.97 ? 0.05 : 0);
    const breaking = u > 2.12,
      world = (p) => add(Mc, by(Mm, p)),
      hf = (p) => p;
    const move = (i, u) => {
      const p = plates[i],
        b = go(i, u),
        e = b * b * (3 - 2 * b);
      return {
        off: add(mul(p.s, 0.14 * b + 1.3 * b * b), hole, 1.6 * b * b),
        q: smooth(0.25, 1.05, b) ** 1.6,
        a: (0.9 + (1.5 * (i % 5)) / 5) * (tall ? 0.5 : 1),
        r: (7 + 1.4 * (i % 4)) * (tall ? 0.6 : 1),
        M: about(p.axis, p.turn * b * b),
        b,
        red: 1 - 0.85 * smooth(0.72, 1, b),
        e,
      };
    };
    const flat = unit([C0.E[0], 0, C0.E[2]]),
      along = unit(cross([0, 1, 0], flat)),
      gas = (a, r) => add(add(mul(C0.E, -C0.r), flat, r * Math.cos(a)), along, -r * Math.sin(a)),
      sweep = (P, a, r, q) => add(mul(P, 1 - q), gas(a * q, r), q);
    if (u < 3.6) {
      if (!breaking) put(Mc, 1.04, Mm, 0, 0, 1, [0, 0, 0], 0, [0, 0, 0, 1], []);
      else {
        plates.forEach((p, i) => {
          const m = move(i, u),
            piv = mul(p.s, 0.8),
            M = times(Mm, m.M),
            r = i === 0 ? 0.52 : 1.04 * Math.min(1, 0.98);
          if (m.b < 1)
            put(
              sweep(world(add(piv, m.off)), m.a, m.r, m.q),
              0.8,
              M,
              i,
              p.planes.length,
              1,
              piv,
              0,
              [0, 0, 0, m.red],
              p.planes,
            );
        });
        const b = clamp((u - 2.45) / 1.02),
          off = mul(hole, 1.5 * b * b);
        if (b < 1)
          put(
            sweep(world(off), 1.1, 8, smooth(0.2, 1.05, b) ** 1.6),
            0.62,
            times(Mm, about(unit([0.3, 1, 0.2]), b * 1.2)),
            3.3,
            core.length,
            0,
            [0, 0, 0],
            0.5,
            [0, 0, 0, 1 - 0.85 * smooth(0.72, 1, b)],
            core,
          );
      }
    }
    if (u > 1.45 && u < 3.6)
      for (const s of stones) {
        let p = mul(s.u, 1 + s.s * 0.28 - 0.004),
          M = s.M;
        if (breaking) {
          const m = move(s.on, u),
            piv = mul(plates[s.on].s, 0.8);
          p = add(add(piv, m.off), by(m.M, add(p, piv, -1)));
          M = times(m.M, s.M);
          if (m.b >= 1) continue;
        }
        const mv = breaking ? move(s.on, u) : null;
        put(
          mv ? sweep(world(p), mv.a, mv.r, mv.q) : world(p),
          s.s * 1.45,
          times(Mm, M),
          s.s * 40,
          s.planes.length,
          0,
          [0, 0, 0],
          0,
          [0, 0, 0, 1],
          s.planes,
        );
      }
    if (u > 2.2 && u < 3.7)
      for (const c of loose) {
        const b = clamp((u - 2.2 - c.at) / 0.9),
          p = add(
            add(add(mul(c.d, 0.93 + b * 1.1 * c.v), hole, 4 * b * b * c.v), side, 2.2 * b * b * b * c.v),
            [0, 0.06 * Math.sin(t * 0.3 * c.w + c.v * 9), 0],
          );
        if (b <= 0 || b >= 1) continue;
        put(
          world(p),
          c.s * 1.45,
          times(Mm, about(c.axis, b * 4 * c.w + t * 0.05 * c.w)),
          c.v * 3,
          c.planes.length,
          0,
          [0, 0, 0],
          0.8,
          [0, 0, 0, 1 - 0.6 * b * b],
          c.planes,
        );
      }
    box = [];
    const L = shot ? layout(tall, asp) : [],
      out = Math.max(0, u - 3.02) / 0.6;
    if (u > 2.2 && out < 1)
      L.forEach(([sx, sy, far, ty, tx, rz], i) => {
        const e = smooth(2.3 + i * 0.035, 2.86 + i * 0.02, u),
          g = shot?.sizes[i];
        if (!g || e <= 0) return;
        const F = C0.foc,
          hold = [(sx * far) / F, (sy * far) / F, -far],
          from = back(
            B0,
            world([Math.sin(i * 2.1) * 0.3, 0.35 - i * 0.04, -0.25 + Math.cos(i * 1.7) * 0.25]),
          );
        let p = add(mul(from, 1 - e), hold, e);
        p[1] += 0.28 * Math.sin(e * Math.PI) - (1 - e) * 0.1;
        p = add(p, [Math.sin(t * 0.23 + i) * 0.004, Math.sin(t * 0.31 + i * 1.7) * 0.005, 0]);
        const a = 1 - e,
          M = times(
            times(
              RZ((rz + a * 40 * (i % 2 ? 1 : -1)) * D + Math.sin(t * 0.19 + i) * 0.008),
              RY((ty + a * 70 * (i % 2 ? -1 : 1)) * D + Math.sin(t * 0.17 + i * 2) * 0.012),
            ),
            RX((tx + a * 60) * D),
          );
        let P = by(B0, p),
          W = times(B0, M),
          red = 1;
        if (out > 0) {
          const gone = clamp(out * 1.7 - [0, 0.06, 0.16, 0.3, 0.42, 0.54, 0.66][i]),
            q = gone * gone * (2.2 - 1.2 * gone);
          P = sweep(P, tall ? 1.0 : 2.0, tall ? 4.2 : 8.5, q);
          W = times(W, about(unit([0.25, 1, 0.3 * ((i % 3) - 1)]), -q * 1.3));
          red = 1 - 0.9 * smooth(0.66, 1, gone);
          if (gone >= 1) return;
        }
        const hw = (g.w * far) / F,
          hh = (g.h * far) / F,
          hd = (0.046 + 0.014 * (i % 3)) * (tall ? 0.7 : 1),
          px2 = (((i ? 0.058 : 0.07) * far) / F) * 1.4,
          py2 = ((tall ? 0.05 : i ? 0.078 : 0.08) * far) / F,
          pl = plank(500 + i, hw + px2, hh + py2, hd);
        put(
          P,
          Math.hypot(hw + px2, hh + py2, hd) * 1.02,
          W,
          i * 1.7,
          pl.length,
          0,
          [0, 0, 0],
          1,
          [i ? hw : hw * g.tw, i ? hh : hh * g.th, i ? 0 : 3, red],
          pl,
        );
        if (i) box[i - 1] = { P, W, hw, hh, hd, e, out };
      });
    const cr = u > 1.4 && u < 2.75 ? { k: smooth(2.16, 2.75, u) } : null;
    let lander = [0, 0, 0, 0],
      Lm = Mm;
    if (cr) {
      const q = tall ? [-0.055, 0.215] : [0.152, 0.182],
        g = onBall(...q),
        s = tall ? 0.0135 : 0.0165,
        y = unit(g),
        x = unit(cross(y, [-0.45, 0, 1])),
        z = cross(x, y);
      let p = mul(g, 0.9985);
      p = add(add(p, y, cr.k * cr.k * 1.6), [1, 0, 0.5], cr.k ** 3 * 0.9);
      lander = [...world(p), s];
      Lm = times(Mm, times([x, y, z], RX(-cr.k * 0.5)));
      cr.q = q;
    }
    let old = 0;
    if (u > 3.3 && u < 3.95) {
      const v = (u - 3.3) / 0.62;
      old = 1;
      lander = [
        ...by(B0, [
          (tall ? 0.42 : 1.05) - v * (tall ? 0.85 : 1.9) + Math.sin(t * 0.1) * 0.02,
          0.3 - v * 0.55 + (tall ? 0.1 : 0),
          -1.75,
        ]),
        tall ? 0.1 : 0.165,
      ];
      Lm = times(B0, times(RZ(0.5 + v * 1.1 + t * 0.03), times(RY(1.1 + t * 0.045 + v), RX(0.35))));
    }
    return {
      old,
      count: n.n,
      Mm,
      Mc,
      lander,
      Lm,
      path: cr?.q || [1, 1],
      fire: cr ? smooth(2.15, 2.22, u) * (1 - smooth(2.6, 2.75, u)) : 0,
      lift: u > 2.12 ? up + 0.001 : 0,
      chips: smooth(2.2, 2.6, u) * (1 - smooth(3.05, 3.5, u)),
    };
  };
  // where on the screen a place is seen, by following the light: shoot, see how far it misses, aim again
  const see = (C, X) => {
    const y0 = mul(C.E, C.r),
      far = Math.hypot(...X);
    let aim = unit(X);
    for (let k = 0; k < 2; k++) {
      let v = aim,
        x = [0, 0, 0];
      const c = cross(y0, v),
        h2 = dot(c, c),
        n = 6,
        ds = far / n,
        pull = (x) => {
          const y = add(x, y0),
            r2 = Math.max(5, dot(y, y));
          return mul(y, (-3 * h2) / (r2 * r2 * Math.sqrt(r2)));
        };
      for (let i = 0; i < n; i++) {
        v = add(v, pull(x), ds / 2);
        x = add(x, v, ds);
        v = add(v, pull(x), ds / 2);
      }
      aim = unit(add(aim, add(X, x, -1), 1 / far));
    }
    const beta = Math.sqrt(2 / C.r),
      w = C.hover * beta,
      a0 = dot(aim, C.h),
      nv = add(aim, C.h, -a0),
      nl = Math.hypot(...nv) || 1e-6,
      a = a0 / nl,
      cr = (beta + a * Math.sqrt(Math.max(0, 1 + a * a - beta * beta))) / (1 + a * a),
      ct = (cr - w) / (1 - w * cr),
      st = Math.sqrt(Math.max(0, 1 - ct * ct)),
      d = add(mul(C.h, ct), nv, st / nl),
      f = dot(d, C.F);
    return f < 0.05 ? null : [(dot(d, C.R) / f) * C.foc, (dot(d, C.U) / f) * C.foc];
  };
  // the words on the slabs are the page's own links, laid onto the ice with a perspective turn worked out from the four corners
  const lay = (el, w, h, q) => {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q,
      dx1 = x1 - x2,
      dx2 = x3 - x2,
      sx = x0 - x1 + x2 - x3,
      dy1 = y1 - y2,
      dy2 = y3 - y2,
      sy = y0 - y1 + y2 - y3,
      den = dx1 * dy2 - dx2 * dy1,
      g = (sx * dy2 - dx2 * sy) / den,
      i = (dx1 * sy - sx * dy1) / den;
    el.style.transform = `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + i * x3) / h, (y3 - y0 + i * y3) / h, 0, i / h, 0, 0, 1, 0, x0, y0, 0, 1].map((v) => v.toFixed(7)).join()})`;
  };
  const measure = (tall, asp, ch, cw) => {
    const S = ch / 2;
    shot = {
      ch,
      sizes: WIDTH(tall).map((wide, i) => {
        const px = wide * cw;
        if (!i) {
          const w = px / 2 / S;
          return { w, h: w * (words3.cap / words3.used), tw: k.WW / words3.used, th: k.WH / words3.cap, px };
        }
        const el = k.posts[i - 1];
        if (!el) return null;
        el.style.width = px + 'px';
        const h = el.offsetHeight;
        return { w: px / 2 / S, h: h / 2 / S, px, hp: h };
      }),
    };
  };
  const words = (C, u, ch, cw, on) => {
    const S = ch / 2;
    if (!on) box = [];
    k.posts.forEach((el, i) => {
      const b = box[i],
        g = shot?.sizes[i + 1];
      let a = 0;
      if (b && g) {
        const c = [
          [-1, 1],
          [1, 1],
          [1, -1],
          [-1, -1],
        ].map(([x, y]) => {
          const p = see(C, add(b.P, by(b.W, [x * b.hw, y * b.hh, b.hd])));
          return p && [cw / 2 + p[0] * S, S - p[1] * S];
        });
        if (c.every(Boolean)) {
          a = smooth(0.72, 0.98, b.e) * (1 - smooth(0.42, 0.62, b.out));
          if (a > 0) lay(el, g.px, g.hp, c);
        }
      }
      el.style.opacity = a.toFixed(3);
      el.style.pointerEvents = a > 0.6 ? 'auto' : 'none';
    });
  };
  const render = (C, C0, L, u, t, tall, asp, w, h, calmR) => {
    carve(tall);
    const S = frame(u, C, C0, tall, asp, t),
      m = moon.u;
    if (tgt.w !== w || tgt.h !== h) {
      if (tgt.t) {
        gl.deleteTexture(tgt.t);
        gl.deleteFramebuffer(tgt.f);
      }
      tgt = { w, h, t: bind(10, gl.createTexture()), f: gl.createFramebuffer() };
      gl.texImage2D(T2, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.texParameteri(T2, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(T2, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, tgt.f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, T2, tgt.t, 0);
    }
    if (!S.count && !S.lander[3]) return null;
    gl.useProgram(moon);
    bind(8, bits);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(T2, 0, 0, 0, COLS, S.count, gl.RGBA, gl.FLOAT, rows.subarray(0, S.count * COLS * 4));
    bind(9, rel);
    gl.bindFramebuffer(gl.FRAMEBUFFER, tgt.f);
    gl.viewport(0, 0, w, h);
    const I = (n, v) => m[n] && gl.uniform1i(m[n], v),
      F = (n, v) => m[n] && gl.uniform1f(m[n], v),
      V3 = (n, v) => m[n] && gl.uniform3fv(m[n], v);
    I('uBits', 8);
    I('uRel', 9);
    I('uN', 3);
    I('uWords', 5);
    I('uCount', S.count);
    gl.uniform2f(m.uRes, w, h);
    V3('uE', C.E);
    V3('uR', C.R);
    V3('uU', C.U);
    V3('uF', C.F);
    V3('uSide', add(mul(C0.side, 4), C0.U, 9.5));
    F('uOld', S.old);
    F('uGrid', grid);
    F('uDeep', tall ? 0.5 : 1);
    V3('uMc', S.Mc);
    if (m.uMm) gl.uniformMatrix3fv(m.uMm, false, S.Mm.flat());
    gl.uniformMatrix3fv(m.uLm, false, S.Lm.flat());
    gl.uniform4fv(m.uLand, S.lander);
    gl.uniform4fv(m.uCut, cut);
    gl.uniform4fv(m.uCalm, calmR);
    gl.uniform2fv(m.uPath, S.path);
    F('uFoc', C.foc);
    F('uBeta', L.beta);
    F('uW', L.w);
    F('uR0', L.r0);
    F('uT', t);
    F('uLift', S.lift);
    F('uChips', S.chips);
    F('uGlow', 1);
    F('uFire', S.fire);
    tri();
    return tgt.t;
  };
  return {
    ready,
    dip,
    carve,
    render,
    measure,
    words,
    get cut() {
      return cut;
    },
    from: 1.3,
    to: 3.95,
  };
}
