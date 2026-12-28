/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The places behind the paper. Each one is a whole scene with real distance in it; nothing here knows what shape it will be seen through.
// uE is where your eye is, so when you lean, near things slide and far things stay.
const LIB = `
in vec2 vU; out vec4 oC; uniform vec2 uRes, uMid, uE, uHot; uniform float uS, uT, uSeed, uWide; uniform sampler2D uN;
#define T uT
float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); } float h2(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float n2(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return textureLod(uN, (i + f + .5) / 256., 0.).x; }
float n1(float x){ return n2(vec2(x, 7.3)); }
float n3(vec3 p){ float k = floor(p.z), f = p.z - k; f = f * f * (3. - 2. * f); vec2 o = p.xy + k * vec2(37., 17.); vec2 i = floor(o), g = o - i; g = g * g * (3. - 2. * g); vec2 a = textureLod(uN, (i + g + .5) / 256., 0.).yw; return mix(a.y, a.x, f); }
float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * n2(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }
float fb3(vec2 p){ return .55 * n2(p) + .28 * n2(p * 2.1 + 9.) + .17 * n2(p * 4.3 + 3.); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec3 film(vec3 c){ c = max(c * EX, 0.); float l = dot(c, vec3(.25, .65, .10)); c = max(mix(vec3(l), c, SAT), 0.); return pow(clamp((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0., 1.), vec3(1. / 2.2)); }
vec4 over(vec4 a, vec4 b){ return a + b * (1. - a.a); } // a in front of b, both already multiplied
`;
const END = `void main(){ vec2 px = vec2(vU.x, 1. - vU.y) * uRes; vec2 p = vec2(px.x - uMid.x, uMid.y - px.y) / uS; vec3 c = film(world(p)); c += (h2(px + fract(T) * 91.) - .5) / 90.; oC = vec4(c, 1.); }`;

// a landscape walked by rays: H is its height
const LAND = `
float march(vec3 ro, vec3 rd, float far, int n){ float t = .4, d = 0., was = 0.; for (int i = 0; i < n; i++) { vec3 q = ro + rd * t; d = q.y - H(q.xz); if (d < .002 * t) { for (int j = 0; j < 6; j++) { float m = .5 * (was + t); vec3 w = ro + rd * m; if (w.y < H(w.xz)) t = m; else was = m; } return t; } if (t > far) break; was = t; t += max(d * .42, .012 * t); } return -1.; }
vec3 slope(vec2 p, float e){ return normalize(vec3(HH(p - vec2(e, 0.)) - HH(p + vec2(e, 0.)), 2. * e, HH(p - vec2(0., e)) - HH(p + vec2(0., e)))); }
`;
export const WORLDS = {
  // a valley at first light, a lake in it, pines at your feet
  valley: `
const vec3 SUN = normalize(vec3(.55, .20, 1.));
float H(vec2 p){ float r = length(p - vec2(0., 13.)); float v = smoothstep(2., 15., abs(p.x - 1.4 * sin(p.y * .16))); float a = 0., k = 1.; vec2 q = p * .115; for (int i = 0; i < 4; i++) { float n = 1. - abs(n2(q) * 2. - 1.); a += k * n * n; k *= .46; q = mat2(1.6, 1.2, -1.2, 1.6) * q; } return -1.55 + (a * 8.2 - 1.5) * v * smoothstep(3., 24., p.y) + .5 * n2(p * .5) * v; }
float HH(vec2 p){ return H(p) + .30 * (fb(p * 1.6) - .5) * smoothstep(-1.4, .4, H(p)); }
${LAND}
vec3 sky(vec3 d){ float s = max(dot(d, SUN), 0.), y = max(d.y, 0.); vec3 c = mix(vec3(1.20, .46, .24), vec3(.10, .26, .66), 1. - exp(-y * 5.2)); c += vec3(1.7, .75, .28) * pow(s, 10.) * .5 + vec3(3., 2., 1.) * pow(s, 260.) * 1.6; if (d.y > .01) { vec2 q = d.xz / (d.y + .10); float f = smoothstep(.46, .84, fb(q * .62 + vec2(T * .012, 0.))); c = mix(c, mix(vec3(1.7, .62, .36), vec3(.66, .58, .86), smoothstep(.1, .7, y)), f * .80 * smoothstep(.01, .16, d.y)); } return c; }
vec4 pine(vec2 q, float z, float s){ float c = floor(q.x / s), o = 0.; for (float i = -1.; i <= 1.; i++) { float k = c + i, r = h1(k + z * 7.), H0 = s * (1.5 + 2.2 * r), x = q.x - (k + .5 + .5 * (h1(k * 3.1 + z) - .5)) * s, y = q.y / H0; if (y > 0. && y < 1.) { float t = fract(y * 9. + r), w = (1. - y) * s * .50 * (.55 + .45 * (1. - t)) * (.82 + .5 * n2(vec2(q.x * 26. / s, y * 60.))); o = max(o, smoothstep(.02 * s, -.02 * s, abs(x + .05 * s * sin(T * .7 + k) * y * y) - w)); } } return vec4(o); }
vec3 world(vec2 p){ vec3 ro = vec3(uE.x * 1.5, uE.y * .8, 0.), rd = normalize(vec3(p.x, p.y + .02, 1.55)); vec3 c; float t = march(ro, rd, 90., 110); vec3 air = mix(vec3(.62, .58, .74), vec3(1.5, .80, .48), pow(max(dot(rd, SUN), 0.), 5.));
  float lake = rd.y < 0. ? (-1.32 - ro.y) / rd.y : 1e9; bool wet = lake < (t > 0. ? t : 1e8) && lake < 90.; if (wet) { vec3 q = ro + rd * lake; vec3 n = normalize(vec3((n2(q.xz * vec2(3., 9.) + T * .3) - .5) * .05, 1., (n2(q.xz * vec2(3., 9.) - T * .3) - .5) * .05)); vec3 r = reflect(rd, n); float u = march(q + vec3(0., .02, 0.), r, 60., 46); vec3 m = u > 0. ? mix(vec3(.10, .13, .13), air, 1. - exp(-u * .045)) : sky(r); c = mix(vec3(.04, .10, .12), m, .35 + .6 * pow(1. - max(-rd.y, 0.), 4.)); t = lake; }
  else if (t > 0.) { vec3 q = ro + rd * t, n = slope(q.xz, .004 * t + .01); float l = max(dot(n, SUN), 0.), snow = smoothstep(1.9, 3.0, q.y + 1.6 * n2(q.xz * .7)) * smoothstep(.50, .78, n.y); vec3 g = mix(vec3(.20, .17, .15), vec3(.12, .20, .06), smoothstep(.70, .90, n.y) * smoothstep(3., .5, q.y)); g *= .65 + .7 * fb(q.xz * 3.); g = mix(g, vec3(.92, .94, 1.), snow); c = g * (l * vec3(3.3, 1.9, 1.05) + vec3(.22, .30, .50) * (.5 + .5 * n.y) + .12 * vec3(1., .5, .3)); }
  else c = sky(rd); if (t > 0.) { float f = 1. - exp(-pow(t * .020, 1.35)); c = mix(c, air, f); float mist = exp(-max(ro.y + rd.y * t + 1.2, 0.) * 3.2) * smoothstep(6., 26., t); c = mix(c, vec3(1.35, .92, .78), mist * .60 * (.4 + .7 * n2(vec2((ro.x + rd.x * t) * .22 + T * .05, t * .1)))); }
  for (int i = 0; i < 3; i++) { float z = 5.2 - float(i) * 1.5; vec2 q = p / 1.55 * z + vec2(uE.x * 1.5, uE.y * .8); q.y += 2.05 + .34 * sin(q.x * .55 + float(i) * 2.) + .30 * smoothstep(1.6, .0, abs(q.x)) - .20 * float(i); float a = max(pine(q, z, .55).a, smoothstep(.02, -.02, q.y)); vec3 g = mix(vec3(.012, .030, .030), air * .38, .22 - .09 * float(i)); g += vec3(.9, .42, .16) * .16 * smoothstep(.0, 1.2, q.y) * pow(max(dot(rd, SUN), 0.), 6.); c = mix(c, g, a); } return c * 1.05; }`,
  // poppies with the sun behind them
  poppies: `
vec3 world(vec2 p){
  if(uHot.y > 0. && p.y < -.5 * uHot.y) p.y += uHot.y;
  vec3 sky = mix(vec3(.62, .80, .95), vec3(.06, .26, .78), smoothstep(-.10, .95, p.y)); vec2 s = p - vec2(.55, .62); sky += vec3(1., .8, .45) * exp(-dot(s, s) * 7.) * .7; float cl = smoothstep(.5, .8, fb(vec2(p.x * 1.3 + uE.x * .02 + T * .01, p.y * 2.6))); sky = mix(sky, vec3(1.25, 1.18, 1.1), cl * .55); vec4 o = vec4(0.);
  for (int i = 0; i < 26; i++) { if (o.a > .985) break; float f = float(i) / 25., z = .85 + 11. * f * f, k = float(i) * 13.7; vec2 q = p * z + uE * 1.6; q.y += .90 + .10 * sin(q.x * .45 + k) - .030 * z; q.x += k * 3.1; float wind = (n2(vec2(q.x * .35 - T * .75, k * .1)) - .5) * .55 + .05 * sin(T * 2.1 + q.x * 2. + k); float b = .004 + .0022 * z; vec3 haze = vec3(.86, .88, .62);
    // flowers
    float C = .52; for (float j = -1.; j <= 1.; j++) { float c = floor(q.x / C) + j, r = h1(c + k), r2 = h1(c * 1.7 + k + 4.); if (r2 > .80) continue; float hgt = .30 + .62 * r, x0 = (c + .5 + .7 * (r2 / .8 - .5)) * C, R = .105 + .075 * h1(c * 2.3 + k); vec2 top = vec2(x0 + wind * hgt * hgt * 1.4, hgt), d = q - top; float y = clamp(q.y / hgt, 0., 1.); float stem = abs(q.x - x0 - wind * hgt * hgt * 1.4 * y * y) - .0075; if (q.y < hgt && stem < b) { float a = smoothstep(b, -b, stem) * .9; o = over(o, vec4(mix(vec3(.10, .20, .04), haze, f * .5) * a, a)); }
      d = rot(wind * 1.2 + (r - .5) * .9) * d; d.y /= .80; float l = length(d), an = atan(d.y, d.x), e = R * (.90 + .13 * sin(an * 4. + r * 6.) + .05 * sin(an * 11. + r2 * 9.)); if (l < e + b) { float a = smoothstep(b, -b, l - e), v = l / e, fold = .70 + .30 * sin(an * 4. + r * 6. + 1.2) + .16 * sin(an * 23. + r * 40.) * v; vec3 red = mix(vec3(1.35, .10, .03), vec3(2.3, .42, .10), smoothstep(-.4, 1., d.y / R + .3 * d.x / R)) * (.52 + .62 * v) * fold; red = mix(red, vec3(.05, .02, .05), smoothstep(.34, .20, v)); red = mix(red, vec3(.9, .8, .3), smoothstep(.02, .0, abs(v - .30) - .015) * .5 * step(.4, sin(an * 18.))); o = over(o, vec4(mix(red, haze, f * f * .75) * a, a)); } }
    // grass, two weights of blade
    for (int m = 0; m < 2; m++) { float G = m == 0 ? .055 : .032, c = floor(q.x / G), g = 0.; for (float j = -1.; j <= 1.; j++) { float r = h1(c + j + k * 2. + float(m) * 50.), hh = (.24 + .42 * r) * (m == 0 ? 1. : .72), y = q.y / hh; if (y > 1.) continue; float x = (c + j + .5 + (r - .5)) * G + (wind * 1.5 + (h1(c + j + k) - .5) * .5) * hh * y * abs(y); g = max(g, smoothstep(b, -b, abs(q.x - x) - G * .30 * (1. - max(y, 0.)))); } if (g > 0.) { float y = clamp(q.y * 1.6, 0., 1.); vec3 gr = mix(vec3(.05, .10, .02), vec3(.55, .72, .16), y * (.55 + .5 * h1(c + k))); gr = mix(gr, haze, f * .72); o = over(o, vec4(gr * g, g)); } }
    float u = smoothstep(b, -b, q.y - .04); o = over(o, vec4(mix(vec3(.05, .09, .02), haze * .8, f * .8) * u, u)); }
  return (o.rgb + sky * (1. - o.a)) * 1.02; }`,
  // the edge of a sun
  sun: `
float heat(vec2 q, float t){ vec2 w = vec2(fb(q * 1.1 + t * .05), fb(q * 1.1 + 5.2 - t * .04)); return fb(q * 2.2 + 2.6 * w + vec2(0., t * .03)); }
vec3 fire(float v){ return vec3(3.4, 1.05, .16) * v + vec3(2.6, 1.9, .7) * pow(max(v - .45, 0.), 1.4) * 5. ; }
vec3 world(vec2 p){ vec2 e = uE; vec2 C = vec2(-.30, -3.05) - e * .10; float R = 2.75; vec2 d = p - C; float r = length(d), an = atan(d.x, d.y); vec3 c = vec3(.012, .004, .010); vec2 st = (p + e * .02) * 60.; float sp = h2(floor(st)); c += vec3(1., .85, .7) * smoothstep(.986, 1., sp) * smoothstep(.45, .0, length(fract(st) - .5));
  float o = r - R; // the glow standing over the edge
  c += vec3(2.2, .55, .10) * exp(-max(o, 0.) * 5.5) * .8 * (.65 + .7 * fb(vec2(an * 9., o * 2. - T * .10))); c += vec3(1.8, .30, .05) * exp(-max(o, 0.) * 2.2) * .16; c += vec3(2.6, .50, .07) * exp(-max(o, 0.) * .75) * .60 * (.75 + .5 * fb(vec2(an * 6., o * 1.3 - T * .05)));
  // arches of fire, near ones slide more
  for (int i = 0; i < 6; i++) { float k = float(i), z = .55 + .16 * k, a0 = (k < 1. ? -.10 : k < 2. ? .19 : k < 3. ? -.33 : k < 4. ? .03 : k < 5. ? .36 : -.20) - e.x * .09 / z, w = k < 1. ? .125 : k < 2. ? .070 : .026 + .03 * h1(k), hh = k < 1. ? .92 : k < 2. ? .50 : .12 + .16 * h1(k * 3.); vec2 q = vec2((an - a0) * R / (w * R), o / hh); q.x += .22 * (n2(vec2(q.y * 3. + k, T * .10)) - .5); float ring = length(vec2(q.x, max(q.y, 0.))) - 1.; float fl = fb(vec2(atan(q.x, max(q.y, .001)) * 5. + k * 9. - T * .22, ring * 5.)); float g = exp(-abs(ring + (fl - .5) * .34) * 15.) + .35 * exp(-abs(ring + .22 + (fl - .5) * .5) * 13.); c += fire(.55 + .5 * fl) * g * .95 * smoothstep(-.12, .05, o); }
  if (o < .03) { float mu = sqrt(max(1. - r * r / (R * R), 0.)); vec2 q = d / (.35 + mu) * 1.5 + e * .3; float v = heat(q, T), cell = fb(q * 7. + T * .10); float spot = smoothstep(.36, .22, fb(q * .55 + 3.)); vec3 s = fire(.02 + 1.25 * pow(v, 1.5) * (.35 + 1.1 * cell)); s = mix(s, vec3(.35, .05, .01), spot * .7); float fil = smoothstep(.030, .0, abs(fb(q * .9 + 8.) - .5)); s += vec3(3., 1.4, .3) * fil * .55; s *= .42 + .75 * mu; s += vec3(3.2, 1.5, .4) * smoothstep(.12, .0, -o) * .8; c = mix(c, s, smoothstep(.012, -.012, o)); }
  return c; }`,
  // a high clear day with balloons in it
  balloons: `
vec4 balloon(vec2 q, float k, float b){ vec2 d = q; d.y -= .10; float y = d.y; float w = y > 0. ? 1. : 1. - .34 * y * y * 1.6; float sq = length(vec2(d.x / .92, y > 0. ? y : y * .82)); float e = sq - .60 * (y > 0. ? 1. : 1. - .10 * smoothstep(0., -.6, y)); vec4 o = vec4(0.); if (e < b) { float a = smoothstep(b, -b, e), cap = sqrt(max(1. - sq * sq / .36, 0.)); float lon = asin(clamp(d.x / .92 / max(sqrt(max(.36 - y * y * (y > 0. ? 1. : .67), .001)), .02), -1., 1.)); float g = fract(lon * 2.55 + .5 + k * .3), id = mod(floor(lon * 2.55 + .5 + k * .3), 2.); vec3 A = k < 1. ? vec3(1., .13, .10) : k < 2. ? vec3(1., .55, .02) : k < 3. ? vec3(.05, .30, .75) : vec3(.02, .52, .40), B = k < 1. ? vec3(1., .82, .55) : k < 2. ? vec3(.95, .12, .30) : k < 3. ? vec3(1., .90, .75) : vec3(1., .78, .12); vec3 c = id > .5 ? A : B; if (abs(y - .02) < .09) c = mix(c, id > .5 ? B : A, .9); vec3 n = normalize(vec3(d.x / .6, y / .6, cap + .1)); float l = max(dot(n, normalize(vec3(.6, .55, .55))), 0.); c *= .34 + 1.05 * l + .25 * max(-n.y, 0.); c *= .86 + .14 * smoothstep(0., .10, g) * smoothstep(1., .90, g); o = vec4(c * a, a); }
  float bs = max(abs(q.x) - .085, abs(q.y + .80) - .065); float rope = max(abs(abs(q.x) - mix(.08, .20, smoothstep(-.74, -.50, q.y))) - .006, abs(q.y + .62) - .13); float a = max(smoothstep(b, -b, bs), smoothstep(b, -b, rope)); return over(o, vec4(vec3(.24, .12, .05) * a, a)); }
vec3 world(vec2 p){ vec2 e = uE; vec3 c = mix(vec3(.80, .93, 1.08), vec3(.10, .38, .88), smoothstep(-.8, 1.3, p.y)); vec4 o = vec4(0.);
  for (int i = 0; i < 7; i++) { float k = float(i), z = 1.7 + .95 * k; vec2 q = p * z + e * 1.5; q.x += T * .035 * (1. + .3 * sin(k)) + k * 2.17; float C = 3.4, id = floor(q.x / C), r = h1(id * 7. + k); q.x = q.x - (id + .5) * C; q.y -= (r - .45) * z * .95 + .08 * sin(T * .35 + k + id); q.x -= (h1(id + k * 5.) - .5) * 1.2; if (abs(q.x) < .7 && abs(q.y) < 1.) { vec4 b = balloon(rot(.04 * sin(T * .5 + k)) * q, floor(h1(id * 3. + k) * 4.), .006 * z); b.rgb = mix(b.rgb, c * b.a, .07 * k); o = over(o, b); } }
  for (int i = 0; i < 4; i++) { float k = float(i), z = 3. + 3. * k; vec2 q = (p * z + e * 1.5) * vec2(.16, .40) + vec2(T * .012 + k * 5., k * 3.); float f = fb(q + .3 * fb(q * 2.)), m = smoothstep(.50, .74, f); float up = fb(q + vec2(.05, .10)); vec3 w = mix(vec3(.72, .80, .95), vec3(1.5, 1.42, 1.30), clamp((f - up) * 4.5 + .55, 0., 1.)); o = over(o, vec4(w * m, m) * .85); }
  return o.rgb + c * (1. - o.a); }`,
  // a forest at night, snow, and one lantern
  forest: `
vec3 world(vec2 p){ vec2 e = uE; vec3 lamp = vec3(uHot, 3.1); vec3 far = mix(vec3(.055, .11, .20), vec3(.018, .045, .11), smoothstep(-.2, 1.1, p.y)); vec4 o = vec4(0.); float flick = .92 + .08 * n1(T * 3.);
  for (int i = 0; i < 13; i++) { if (o.a > .99) break; float k = float(i), z = 1.15 + .52 * k + .035 * k * k; vec2 q = p * z + e * 1.5; vec2 L = lamp.xy * lamp.z; float dz = z - lamp.z, b = .006 * z; float d2 = dot(q - L, q - L) + dz * dz; float glow = flick * 1.5 / (.22 + d2); vec3 warm = vec3(1.9, .86, .26) * glow, cold = vec3(.05, .10, .19); float fog = 1. - exp(-z * .115);
    // falling snow at this distance
    for (float s = 0.; s < 2.; s++) { vec2 g = (q + vec2(T * .10 + .18 * sin(T * .4 + q.y * 1.2 + k), T * (.42 + .10 * s))) * (3.1 + s) + k * 7.3 + s * 3.; vec2 id = floor(g); float r = h2(id + k); vec2 c = fract(g) - .5 - (vec2(r, h2(id + 9.1)) - .5) * .7; float fl = smoothstep(.055 + .05 * r + b * 2., .0, length(c)) * step(.62, r); o = over(o, vec4((vec3(.40, .55, .80) * .9 + warm * 1.1) * fl, fl) * .85); }
    // the ground
    float gy = -.98 + .26 * n1(q.x * .55 + k * 3.7) + .07 * n1(q.x * 1.9 + k) - .035 * z; float up = q.y - gy; if (up < b) { float a = smoothstep(b, -b, up); float sh = smoothstep(-.7, .0, up); vec3 s = vec3(.62, .72, .92); vec3 c = s * (cold * (1.1 + 1.6 * sh) + warm * (.35 + .65 * sh) * .55); c *= .85 + .3 * n2(q * 9.); c = mix(c, far, fog); o = over(o, vec4(c * a, a)); }
    // trunks
    float C = 1.15; for (float j = -1.; j <= 1.; j++) { float id = floor(q.x / C) + j, r = h1(id * 1.9 + k * 11.), r2 = h1(id + k * 5.); if (r > .78) continue; float x = q.x - (id + .5 + (r2 - .5) * .8) * C, w = .055 + .10 * r2; x += .05 * sin(q.y * .9 + r * 9.) + .012 * n1(q.y * 7. + id); w *= 1. + .55 * exp(-(q.y - gy) * 3.5); float a = smoothstep(b, -b, abs(x) - w) * step(gy - .1, q.y);
      // branches
      float by = q.y * 1.25 + r * 4., bi = floor(by), bf = fract(by), sd = h1(bi + id * 3. + k) > .5 ? 1. : -1.; float bx = x * sd - w * .5, ln = .28 + .55 * h1(bi * 2. + id), lift = bf - .16 - .62 * bx - .05 * sin(bx * 14.); if (bx > 0. && bx < ln && q.y > gy + .5) { float th = .042 * (1. - bx / ln) + .004, ba = smoothstep(b * 1.4, -b, abs(lift) - th); a = max(a, ba); float sn = smoothstep(b * 2., -b, abs(lift - th - .014) - .016) * .8; vec3 sc = mix(vec3(.62, .75, .98) * (cold * 3.2 + warm * .55), far, fog); o = over(o, vec4(sc * sn, sn)); }
      if (a > 0.) { float side = x / w, bark = .55 + .75 * n2(vec2(x * 26. + id * 9., q.y * 3.2)); float to = clamp((L.x - q.x) * 1.8, -1., 1.); float lit = dz > 0. ? (.55 + .45 * side * to) : .10 * smoothstep(.5, 1., side * sign(to)) * 5. * smoothstep(1.6, .0, abs(L.x - q.x)); vec3 c = vec3(.20, .16, .14) * bark * (cold * 3.4 * (.6 + .5 * side * -.6) + warm * lit); float sn = smoothstep(.30, .85, side * -.8 + .35 * n2(q * 6.)) * .55; c = mix(c, vec3(.55, .68, .9) * (cold * 2.6 + warm * .4), sn); c = mix(c, far, fog); o = over(o, vec4(c * a, a)); } }
    if (abs(dz) < .30) { vec2 v = q - L; float l = length(v); o = over(o, vec4(vec3(6., 3.6, 1.4) * smoothstep(.075, .02, l), smoothstep(.075, .02, l))); }
    o = over(o, vec4(warm * .030, .0) + vec4(far * .035, .035)); }
  vec2 v = p - lamp.xy; vec3 c = o.rgb + far * (1. - o.a); c += vec3(1.6, .72, .22) * (.030 / (dot(v, v) + .035)) * flick * 1.5; return c * 1.45; }`,
  // under a warm sea, looking up a little
  reef: `
vec3 world(vec2 p){ vec2 e = uE; float up = p.y * .5 + .5; vec3 deep = vec3(.004, .055, .12), c = mix(vec3(.01, .16, .26), vec3(.10, .66, .70), smoothstep(-.6, 1.4, p.y)); vec2 s = p - vec2(.25, 1.9); float an = atan(s.x, -s.y); float ray = 0.; for (float k = 0.; k < 3.; k++) ray += (.5 - .12 * k) * smoothstep(.45, .9, n2(vec2(an * (9. + 7. * k) + T * (.10 + .05 * k) - e.x * .1, T * .12 + k * 7.))); c += vec3(.35, .85, .72) * ray * .75 * smoothstep(3.4, .7, length(s)); c += vec3(.8, 1.2, 1.) * exp(-dot(s, s) * 1.1) * 1.4; vec4 o = vec4(0.);
  for (int i = 0; i < 11; i++) { float k = float(i), z = 1. + .62 * k + .05 * k * k, b = .005 * z, f = 1. - exp(-z * .17); vec2 q = p * z + e * 1.5; vec3 mist = c;
    // bubbles close by
    if (i < 5) { vec2 g = vec2(q.x * 1.3 + .07 * sin(q.y * 5. + T * 2.), q.y * 1.3 - T * .55) + k * 5.7; vec2 id = floor(g); float r = h2(id + k); if (r > .84) { float R = .05 + .10 * h2(id + 3.), l = length(fract(g) - .5); float a = smoothstep(R + b, R - b, l), rim = smoothstep(R * .55, R, l); vec2 hl = fract(g) - .5 - vec2(R * .35, R * .4); o = over(o, vec4(vec3(.55, 1., .95) * rim * .8 * a + 2. * smoothstep(R * .3, 0., length(hl)) * a, a * rim * .35)); } }
    // a shoal
    if (i > 1 && i < 9) { float C = .46; vec2 g = q; g.x += T * (.30 + .05 * k) + k * 3.; g.y += .16 * sin(g.x * .8 + k) + .05 * k; vec2 id = floor(g / vec2(C, C * .62)); float r = h2(id + k * 3.); float cl = smoothstep(.60, .74, n2(id * .20 + k * 4.)); if (r < cl * .85) { vec2 d = g - (id + .5 + (vec2(r, h2(id + 5.)) - .5) * .5) * vec2(C, C * .62); d.x = -d.x; d.y += .012 * sin(d.x * 24. + T * 9. + r * 9.); float R = .10 + .05 * h2(id + 8.); vec2 u = d / R; float body = length(vec2(u.x, u.y * (2.1 + .7 * u.x))) - 1.; float tail = max(abs(u.x + 1.22) - .28, abs(u.y) - .10 - .9 * max(-u.x - 1., 0.)); float a = smoothstep(b / R * 1.5, -b / R * 1.5, min(body, tail)); if (a > 0.) { vec3 w = mix(vec3(1.4, .55, .08), vec3(1.5, 1.15, .35), h2(id + 2.)); w = mix(w, vec3(.95, 1.1, 1.05), step(.5, fract(k * .37))); w *= .40 + .85 * smoothstep(-.5, .5, u.y); w *= 1. - .75 * smoothstep(.07, .03, abs(u.x - .25)); w = mix(w, vec3(.01), smoothstep(.12, .07, length(u - vec2(.68, .12)))); w = mix(w, mist * .75, f); o = over(o, vec4(w * a, a)); } } }
    // weed and coral on the floor
    float gy = -1.02 + .34 * n1(q.x * .8 + k * 5.) - .06 * z; float C = .34; for (float j = -1.; j <= 1.; j++) { float id = floor(q.x / C) + j, r = h1(id + k * 9.), hh = r > .5 ? .45 + 1.3 * h1(id * 2. + k) : 0., y = (q.y - gy) / max(hh, .01); if (hh > 0. && y > -.1 && y < 1.) { float x = q.x - (id + .5) * C + .16 * sin(y * 3.4 - T * .9 + id + k) * y; float w = .040 * (1. - y) + .010, a = smoothstep(b, -b, abs(x) - w - .020 * sin(y * 40.) * (1. - y)); vec3 w3 = mix(vec3(.03, .20, .07), vec3(.45, .62, .12), y) * (.6 + .9 * ray); w3 = mix(w3, mist * .8, f); o = over(o, vec4(w3 * a, a)); } }
    float bc = .62, bi = floor(q.x / bc), top = gy - .10, who = 0., rx = 0.; for (float j = -1.; j <= 1.; j++) { float id = bi + j, r = h1(id * 1.3 + k * 4.), R = .20 + .24 * r, x = q.x - (id + .3 + .4 * r) * bc, hh = gy - .12 + sqrt(max(R * R - x * x, 0.)) * (1. + .6 * h1(id + k)); if (abs(x) < R && hh > top) { top = hh; who = id; rx = x / R; } }
    float knob = .030 * abs(sin(q.x * 22. + who)) * step(gy - .09, top); float a = smoothstep(b, -b, q.y - top - knob); if (a > 0.) { float kd = h1(who * 2.1 + k * 3.), dp = clamp((top - q.y) * 1.7, 0., 1.); vec2 u = vec2(asin(clamp(rx, -.99, .99)), dp * 2.6) * 6.; float tx = kd < .35 ? .5 + .5 * sin(u.x * 3. + 2.5 * sin(u.y * 2. + who)) : kd < .7 ? smoothstep(.45, .2, length(fract(u * 1.2) - .5)) : .5 + .5 * sin(u.x * 5.); vec3 w = kd < .22 ? vec3(1., .20, .26) : kd < .42 ? vec3(1., .46, .10) : kd < .62 ? vec3(.62, .18, .62) : kd < .82 ? vec3(.95, .72, .22) : vec3(.16, .52, .50); float lit = (1. - dp * .85) * (.55 + .45 * sqrt(max(1. - rx * rx, 0.))); w *= (.35 + .85 * tx) * lit; float ca = pow(abs(sin(q.x * 5. + T + 3. * n2(q * 3. + T * .3)) * sin(q.y * 5. - T * .7 + q.x * 2.)), 5.); w += vec3(.35, .8, .65) * ca * .55 * (1. - dp); w = mix(w, mist * .62, f); o = over(o, vec4(w * a, a)); }
    if (o.a > .99) break; }
  return (o.rgb + c * (1. - o.a)) * 1.35; }`,
  // dunes at dusk, a big moon
  dunes: `
const vec3 SUN = normalize(vec3(-.80, .27, .55));
float dune(vec2 q){ q.x += .55 * n2(q * vec2(.7, .9)) * 2.; float f = fract(q.x), i = floor(q.x); float k = .68; float v = f < k ? f / k : (1. - f) / (1. - k); v = f < k ? v * v * (2. - v) : v; return v * (.45 + .75 * n2(vec2(i * 7.3, q.y * .8))); }
float H(vec2 p){ vec2 q = rot(.55) * p; float d = dune(q * vec2(.20, .16) + vec2(.33, 2.)); return -1.62 + 1.95 * d * smoothstep(.6, 6., p.y) + 3.4 * dune(q.yx * vec2(.052, .045) + 3.1) * smoothstep(12., 34., p.y); }
float HH(vec2 p){ float r = n2(p * .6); return H(p) + .013 * sin((p.x * .55 + p.y) * 13. + 5. * n2(p * 1.1)) * exp(-max(p.y - 2., 0.) * .055); }
${LAND}
vec3 sky(vec3 d){ float y = max(d.y, 0.); vec3 c = mix(vec3(1.35, .50, .26), vec3(.34, .15, .42), smoothstep(.0, .26, y)); c = mix(c, vec3(.045, .045, .20), smoothstep(.18, .80, y)); vec2 g = d.xy / d.z * 46.; float r = h2(floor(g)); c += vec3(1., .95, .9) * smoothstep(.975, 1., r) * smoothstep(.34, .0, length(fract(g) - .5)) * smoothstep(.15, .5, y) * 1.6 * (.7 + .3 * sin(T * 2. + r * 900.)); vec2 m = d.xy / d.z - vec2(.20, .37); float l = length(m) - .115; vec3 mo = vec3(1.7, 1.35, 1.05) * (.72 + .42 * fb(m * 26. + 4.)) * (.55 + .6 * smoothstep(-.12, .10, -m.x + m.y * .3)); c = mix(c, mo, smoothstep(.003, -.003, l)); c += vec3(.9, .55, .45) * exp(-max(l, 0.) * 9.) * .28; return c; }
vec3 world(vec2 p){ vec3 ro = vec3(uE.x * 1.5, uE.y * .7 + .12, 0.), rd = normalize(vec3(p.x, p.y + .10, 1.5)); float t = march(ro, rd, 70., 110); if (t < 0.) return sky(rd); vec3 q = ro + rd * t, n = slope(q.xz, .002 * t + .006); float l = max(dot(n, SUN), 0.), sh = 1.; for (int i = 1; i < 11; i++) { vec3 s = q + SUN * (.10 * float(i) * float(i)); sh = min(sh, clamp((s.y - H(s.xz)) * 5. / float(i) + .25, 0., 1.)); } vec3 g = vec3(.92, .50, .26) * (.86 + .22 * n2(q.xz * 30.)); vec3 c = g * (l * sh * vec3(4.4, 2.0, .95) + vec3(.30, .22, .55) * (.55 + .45 * n.y)); c += vec3(1., .5, .25) * pow(max(dot(reflect(rd, n), SUN), 0.), 9.) * .35 * sh; return mix(c, vec3(1.15, .48, .34), 1. - exp(-pow(t * .026, 1.4))); }`,
  // a storm at sea, a small boat with its lamp lit
  storm: `
float sea(vec2 p, int n){ float a = .60, f = .30, s = 0., t = T * .8, w = 0.; vec2 d = vec2(.25, .97); for (int i = 0; i < n; i++) { float ph = dot(p, d) * f * 2.6 - t * (1.4 + .35 * float(i)) + 2.6 * n2(p * f * .8 + float(i) * 5. + t * .08); float v = .5 + .5 * sin(ph); s += a * v * v * (1.35 - .35 * v); w += a; a *= .52; f *= 1.72; d = rot(1.25 + .3 * float(i)) * d; } return s / w * 1.25; }
float H(vec2 p){ return -1.75 + 1.75 * sea(p, 3); }
float HH(vec2 p){ return -1.75 + 1.75 * sea(p, 4) + .16 * (fb(p * vec2(2.2, 3.) + vec2(T * .5, -T * .7)) - .5); }
${LAND}
vec3 sky(vec3 d, float fl){ float y = max(d.y, 0.); vec2 q = d.xz / (d.y + .16) * .42 + vec2(T * .035, 0.); float f = fb(q + .8 * fb(q * 1.7 + T * .02)); vec3 c = mix(vec3(.035, .050, .080), vec3(.30, .36, .42), smoothstep(.30, .78, f)); c = mix(vec3(.52, .60, .60), c, smoothstep(.0, .20, y)); c += vec3(.55, .60, .85) * fl * smoothstep(.40, .8, f) * 1.3; return c * .9; }
vec3 world(vec2 p){ vec3 ro = vec3(uE.x * 1.5, uE.y * .5 + .75, 0.), rd = normalize(vec3(p.x, p.y - .16, 1.45)); rd.xy = rot(.05 * sin(T * .45)) * rd.xy; float cy = T / 7., fl = pow(max(sin(fract(cy) * 3.14159), 0.), 5.) * step(.35, h1(floor(cy))); float t = march(ro, rd, 60., 84); vec3 c = sky(rd, fl); float bz = 7.2; vec2 bp = vec2(.75 + .4 * sin(T * .11), bz); float by = H(bp), tl = (H(bp + vec2(.5, 0.)) - H(bp - vec2(.5, 0.))) * .5; vec2 b = ro.xy + rd.xy / rd.z * bz - vec2(bp.x, by + .06); b /= 1.25; b = rot(-tl * .9) * b; bool front = t < 0. || (ro.z + rd.z * t) > bz;
  if (t > 0.) { vec3 q = ro + rd * t, n = slope(q.xz, .003 * t + .012); float fr = .03 + .97 * pow(1. - max(dot(-rd, n), 0.), 5.), hi = q.y + 1.75; vec3 body = mix(vec3(.006, .035, .050), vec3(.05, .26, .26), smoothstep(.6, 2.1, hi) * .9); vec3 r = reflect(rd, n); r.y = abs(r.y); vec3 w = mix(body, sky(r, fl) * .95, fr); float web = 1. - abs(fb(q.xz * 3.2 + vec2(0., T * .12)) * 2. - 1.); float foam = smoothstep(1.75, 2.35, hi + .5 * web) * smoothstep(.62, 1.02, web + .25 * fb(q.xz * 14.)) * 1.0 + smoothstep(.93, .995, web) * .14 * smoothstep(.8, 1.8, hi); w = mix(w, vec3(.78, .86, .88), foam * .85); float L = 1. / (.4 + dot(q.xz - bp, q.xz - bp)); w += vec3(1.6, .75, .25) * L * (.25 + fr) * .6; c = mix(w, vec3(.42, .50, .52), 1. - exp(-pow(t * .036, 1.6))); }
  if (front) { float a = .012; float hull = max(max(b.y - .10 - .22 * b.x * b.x, -b.y - .10 + .28 * b.x * b.x), abs(b.x) - .46); float cab = max(abs(b.x + .10) - .11, abs(b.y - .20) - .12), mast = max(abs(b.x - .08) - .010, abs(b.y - .46) - .40), sail = max(max(b.x - .07, -(b.x + .26) + (b.y - .34) * .42 ), max(b.y - .82, .34 - b.y)); float s = min(min(hull, cab), mast); c = mix(c, vec3(.48, .11, .06) * .55, smoothstep(a, -a, hull)); c = mix(c, vec3(.55, .52, .44) * .5, smoothstep(a, -a, cab)); c = mix(c, vec3(.03), smoothstep(a, -a, mast)); float win = max(abs(b.x + .10) - .045, abs(b.y - .22) - .040); c = mix(c, vec3(3.4, 2., .7), smoothstep(a, -a, win)); vec2 lp = b - vec2(.08, .88); c += vec3(2.4, 1.2, .4) * .0035 / (dot(lp, lp) + .0012); }
  for (float k = 0.; k < 3.; k++) { vec2 g = (rot(.20) * p) * vec2(26. - 6. * k, 1.5) * (1. + .5 * k) + vec2(uE.x * (3. - k), T * (5.5 - k)) ; float r = h2(floor(g) + k * 7.); float s = smoothstep(.10, .0, abs(fract(g.x) - .5)) * smoothstep(.93, 1., r) ; c += vec3(.35, .42, .46) * s * .33 * (.5 + .5 * sin(fract(g.y) * 3.14)); } return c * 1.35; }`,
  // above the clouds, the sun going down
  clouds: `
const vec3 SUN = normalize(vec3(-.35, .13, 1.));
float D(vec3 q, int hi){ q.x += T * .10; float b = n3(q * .34 + vec3(0., 0., T * .01)); float d = b * 1.25 + .55 * n3(q * .82 + 4.); if (hi > 0) d += .30 * n3(q * 1.9 + 8.) + .16 * n3(q * 4.3 + 1.); else d += .23; float top = -.95 + 1.9 * smoothstep(.45, .85, n2(q.xz * .10 + 5.)); return clamp((d - 1.02) * 2.3 + (top - q.y) * .62, 0., 1.); }
vec3 sky(vec3 d){ float s = max(dot(d, SUN), 0.), y = d.y; vec3 c = mix(vec3(1.75, .60, .26), vec3(.62, .26, .46), smoothstep(-.02, .25, y)); c = mix(c, vec3(.08, .12, .40), smoothstep(.16, .85, y)); c += vec3(1.6, .60, .20) * pow(s, 9.) * .55 + vec3(6., 3.4, 1.6) * smoothstep(.99885, .9993, s); if (y > .02) c += vec3(1.3, .42, .30) * smoothstep(.5, .85, fb(d.xz / (y + .12) * vec2(.35, 1.1) + 3.)) * .55 * smoothstep(.02, .25, y); return c; }
vec3 world(vec2 p){ vec3 ro = vec3(uE.x * 1.6, 1.05 + uE.y * .8, T * .12), rd = normalize(vec3(p.x, p.y - .02, 1.45)); vec3 s = sky(rd); vec4 o = vec4(0.); float t = rd.y < 0. ? max((1.35 - ro.y) / rd.y, .0) : .0; t = max(t, .15); t += h2(vU * uRes + fract(T) * 37.) * .12; float g = max(dot(rd, SUN), 0.);
  for (int i = 0; i < 58; i++) { vec3 q = ro + rd * t; if (o.a > .985 || t > 44. || (rd.y > 0. && q.y > 1.8)) break; float d = q.y > 1.7 ? 0. : D(q, t < 14. ? 1 : 0); if (d > .01) { float l = clamp((d - D(q + SUN * .42 + vec3(0., .10, 0.), 0)) * 2.6 + .18, 0., 1.); vec3 c = mix(vec3(.10, .07, .24), vec3(2.9, 1.12, .50), l * l); c += vec3(2.6, 1.05, .35) * pow(g, 14.) * (1. - d) * .9; c *= mix(1.15, .42, d) * 1.25; c = mix(c, vec3(1.35, .46, .30), 1. - exp(-t * .024)); float a = d * (1. - exp(-.16 * max(t, 1.) )) * 1.6; a = min(a, 1.); o += vec4(c * a, a) * (1. - o.a); } t += max(.11, .052 * t); }
  return o.rgb + s * (1. - o.a); }`,
};
const GRADE = {
  valley: [0.4, 1.3],
  poppies: [0.5, 1.22],
  sun: [0.34, 1.1],
  balloons: [0.58, 1.2],
  forest: [0.2, 1.12],
  reef: [0.4, 1.2],
  dunes: [0.46, 1.12],
  storm: [0.5, 1.2],
  clouds: [0.42, 1.15],
}; // how bright, how strong the colour
export const source = (n) =>
  LIB.replace(
    '#define T uT',
    `#define T uT\n#define EX ${GRADE[n][0].toFixed(3)}\n#define SAT ${GRADE[n][1].toFixed(3)}`,
  ) +
  WORLDS[n] +
  '\n' +
  END;
