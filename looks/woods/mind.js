/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{HEAD,QUAD}from'./stuff.js';
export{QUAD};
const GRP=`float grp(float d) { d = floor(d + .5); return d == 0. ? 0. : d == 1. || d == 3. || d == 10. || d == 20. || d == 19. || d == 15. || d == 16. ? 1. : d == 11. || d == 12. ? 2. : d == 4. ? 3. : d == 2. ? 4. : d == 13. ? 5. : d == 14. ? 6. : d == 17. ? 7. : 8.; }
`;

export const DEVELOP=
HEAD+
`in vec2 uv; out vec4 o; uniform sampler2D a, b, c; uniform vec3 k, tint, wA, wB; void main() { vec4 s = texture(a, uv) * k.x; o = vec4(s.rgb * tint + texture(b, uv).rgb * k.y * wA + texture(c, uv).rgb * k.z * wB, s.a); }`;
export const AVERAGE=
HEAD+
`in vec2 uv; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2; uniform sampler2D a, b, c; uniform vec3 k; void main() { o0 = texture(a, uv) * k.x; o1 = texture(b, uv) * k.y; o2 = texture(c, uv) * k.z; }`;

export const EDGE=
HEAD+
GRP+
`in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 dir; uniform float first; void main() { float R = 14., b = first > .5 ? 1. : texture(t, uv).r, g = first > .5 ? grp(texture(t, uv).z) : 0., m = first > .5 ? 1. : b; for (float i = 1.; i <= R; i++) for (float s = -1.; s < 2.; s += 2.) { vec2 q = uv + dir * i * s; if (first > .5) { if (grp(texture(t, q).z) != g) m = min(m, i / R); } else { float v = texture(t, q).r; m = min(m, sqrt(v * v + i * i / R / R)); } } o = vec4(clamp(m, 0., 1.)); }`;
export const FACE=
HEAD+
`in vec2 uv; out vec4 o; uniform sampler2D t; uniform float face; uniform vec3 uF, uR, uU; uniform vec2 uTan; void main() { vec2 q = uv * 2. - 1.; vec3 d = face < .5 ? vec3(1., -q.y, -q.x) : face < 1.5 ? vec3(-1., -q.y, q.x) : face < 2.5 ? vec3(q.x, 1., q.y) : face < 3.5 ? vec3(q.x, -1., -q.y) : face < 4.5 ? vec3(q.x, -q.y, 1.) : vec3(-q.x, -q.y, -1.); float w = dot(d, uF); o = texture(t, vec2(dot(d, uR), dot(d, uU)) / (w * uTan) * .5 + .5); }`;
export const SEE=
HEAD+
GRP+
`in vec2 uv; out vec4 o; precision highp samplerCube;
uniform sampler2D tPh, tPh2, tG, tNo, tD, tE, tNet, uN; uniform samplerCube tB0, tB1;
uniform mat3 uRay; uniform vec3 uEye, uF, uR, uU, uF2, uR2, uU2, uC, uCT, uCB, uHand; uniform vec2 uTan, uTan2, uW, uSlide, uGaze, uLook; uniform vec4 uEyes[6]; uniform float uLid[6];
uniform float uMip, uT, uEve, uBase, uCol, uSwell, uFlow, uRim, uFold, uForm, uTwist, uNet, uTun, uAt, uWater, uGlow, uPop, uAsp; uniform vec4 uShade, uPuff, uLog; uniform float uDark, uHeld, uHush;
float lum(vec3 c) { return dot(c, vec3(.25, .65, .10)); } vec4 no(vec2 p) { return textureLod(uN, p, 0.); }
vec2 at(vec3 P) { vec3 d = P - uEye; return vec2(dot(d, uR), dot(d, uU)) / (max(dot(d, uF), .05) * uTan) * .5 + .5; }
float edge(vec2 u) { vec2 q = min(u, 1. - u); return clamp(min(q.x, q.y) * 26., 0., 1.); }
vec3 plain(vec3 d) { vec3 b = uBase > .5 ? mix(texture(tB0, d).rgb, texture(tB1, d).rgb, uEve) : mix(mix(vec3(.050, .026, .012), vec3(.040, .052, .022), smoothstep(-.45, -.05, d.y)), mix(vec3(.20, .23, .17), vec3(.30, .19, .10), uEve), smoothstep(-.10, .55, d.y)) * (.75 + .5 * no(vec2(atan(d.x, -d.z) * .5, d.y * .12)).a); float w1 = dot(d, uF), w2 = dot(d, uF2); vec2 a = vec2(dot(d, uR), dot(d, uU)) / (max(w1, .01) * uTan), c = vec2(dot(d, uR2), dot(d, uU2)) / (max(w2, .01) * uTan2); float ka = w1 > .05 ? edge(a * .5 + .5) * uW.x : 0., kc = w2 > .05 ? edge(c * .5 + .5) * uW.y : 0., s = max(ka, kc); ka *= pow(max(1. - .9 * max(abs(a.x), abs(a.y)), .02), 2.); kc *= pow(max(1. - .9 * max(abs(c.x), abs(c.y)), .02), 2.); vec3 p = vec3(0.); if (ka > 0.) p += ka * textureLod(tPh, a * .5 + .5, uMip).rgb; if (kc > 0.) p += kc * textureLod(tPh2, c * .5 + .5, uMip).rgb; return ka + kc > 0. ? mix(b, p / (ka + kc), min(s, 1.)) : b; }
vec3 spec(float x) { return .5 + .5 * cos(TAU * (x + vec3(.0, .33, .67))); }
// the pattern groups: six mirrors through every corner; or the same drawn on a cone, which makes webs, tunnels and spirals
vec2 mirror(vec2 g, float n) { float a = atan(g.y, g.x), l = length(g), w = TAU / n; a = abs(mod(a, w) - w * .5); return vec2(cos(a), sin(a)) * l; }
vec2 six(vec2 q, float s) { q /= s; const vec2 r = vec2(1., 1.7320508); vec2 a = mod(q, r) - r * .5, b = mod(q - r * .5, r) - r * .5; return mirror(dot(a, a) < dot(b, b) ? a : b, 6.) * s; }
vec2 cone(vec2 q, float n, float tw, float t, float s) { float l = log(max(length(q), .02)), a = atan(q.y, q.x) / TAU; vec2 z = vec2(l * n / TAU - t + a * tw, a * n); z = abs(fract(z * .5) - .5) * 2. - .5; return z * s; }
// the wood above: through its gap there is the wood above
vec4 up(vec2 g, float lod, out float wood) { vec2 u = g / uTan * .5 + .5; u = 1. - abs(1. - mod(u, 2.)); float d = texture(tG, u).z; wood = d > 10.5 && d < 12.5 ? 1. : d > 18.5 && d < 19.5 ? .7 : 0.; return textureLod(tPh, u, max(uMip, lod)); }
vec3 tunnel(vec2 g, float t, float fold) { float K = 1.02, f = fract(t / 30.), l_ = length(g), l = log(max(length(g), 1e-3)); vec3 sk = mix(vec3(.30, .42, .52), vec3(.70, .50, .30), uEve * .8) * (.75 + 1.7 * exp(-l_ * 4.5)); sk *= mix(vec3(1.), .55 + .95 * spec(log(max(l_, .01)) * .30 - t * .012 + .1), .65 * uTun * uCol); vec3 c = sk; g = rot(uTun * .30 * sin(t * .05) * (l + .4)) * g; g = mix(g, mirror(rot(t * .012) * g, 7.), fold);
  for (int i = 4; i >= 0; i--) { float z = float(i) - f * uTun, s = exp(K * z); vec2 q = rot(z * 1.1 * uTun) * g * s; float wood; vec4 p = up(q, max(z * 1.2, 0.), wood); float far = clamp(z, 0., 4.), a = p.a; if (i > 0) a *= smoothstep(.02, .35, uTun); else a = mix(1., a * mix(1., smoothstep(1., .35, f), uTun), smoothstep(0., .25, uTun)); vec3 tint = mix(vec3(1.), .55 + 1.05 * spec(z * .19 + .62), .75 * uTun * uCol * smoothstep(-.3, .8, z)); float run = pow(.5 + .5 * sin(l_ < .0 ? 0. : log(max(l_, .01)) * 7. + t * 1.05 + z), 3.), vein = wood * uTun; c = mix(c, mix(p.rgb * tint * 1.15 + vec3(1.1, .52, .13) * vein * (.015 + .20 * run) * exp(-far * .3), sk, 1. - exp(-far * .16)), a); } return c; }
vec3 pondsky(vec3 r) { float az = atan(r.x, -r.z); vec4 n = no(vec2(az * .9, r.y * .7)); float gap = smoothstep(.50, .66, n.r * .6 + n.a * .4 + .16 * r.y); return mix(vec3(.035, .06, .02), mix(vec3(.60, .72, .80), vec3(.85, .58, .34), uEve), gap) * (1. - .8 * smoothstep(.55, .62, no(vec2(az * 1.6, .3)).g) * step(r.y, .8)); }
vec3 deep(vec3 rd) {
  vec2 u0 = at(uEye + rd); vec4 g = texture(tG, u0); float id = floor(g.z + .5), G = grp(id), D = texture(tD, u0).r, in_ = texture(tE, u0).r; vec3 n = texture(tNo, u0).xyz * 2. - 1., P = uEye + rd * (D > 0. ? D : 30.);
  if (uTun > .001 && uF.y > .7) { vec2 t = vec2(dot(rd, uR), dot(rd, uU)) / dot(rd, uF); float l = length(t); t *= 1. - uSwell * .035 * (.5 + .5 * sin(l * 5. - uT * .85)); float f = smoothstep(.42, .72, uTun), e = uRim * .004 * l; vec3 c = f < 1. ? tunnel(t, uT, 0.) : vec3(0.); if (f > 0.) { vec3 k = tunnel(t, uT, 1.); k.r = tunnel(t * (1. - e), uT, 1.).r; c = mix(c, k, f); } float q = lum(c); return mix(vec3(q), c, 1. + .35 * uCol); }
  float A = uAt * exp(-dot((uv - uLook) * vec2(uAsp, 1.), (uv - uLook) * vec2(uAsp, 1.)) / .035), sw = uSwell + A * .9, fl = uFlow + A * .7, rm = uRim + A * .55, fo = uFold + A * .0, still = G == 8. ? 0. : 1.;
  vec3 dv = vec3(0.), F = vec3(0.); float br = sin(uT * .95 - length(P.xz) * .9);
  if (G == 1.) { dv = n * (id == 3. ? .016 : .007) * br; vec4 a = no(P.xz * .23 + uT * .004), b = no(P.xz * .23 + vec2(.013, 0.) + uT * .004), c = no(P.xz * .23 + vec2(0., .013) + uT * .004); F = vec3(c.a - a.a, 0., a.a - b.a) * 1.0; }
  else if (G == 2.) { dv = n * .020 * sin(P.y * 3.2 - uT * .95 + g.w) ; F = vec3(0., -.085, 0.); }
  else if (G == 3.) { dv = vec3(sin(uT * .9 + P.x * 5.), .6 * sin(uT * .7 + P.z * 6.), cos(uT * .8 + P.y * 5.)) * .010; }
  else if (G == 4.) dv = vec3(sin(uT * .9 + P.x * 5.), .6 * sin(uT * .7 + P.z * 6.), 0.) * .02;
  else if (G == 5.) { vec3 q = P - uLog.xyz; float r = length(q) / uLog.w, a = uTwist * (.16 * sin(uT * .28) + .10 * sin(r * 7. - uT * .5)) * smoothstep(1., .75, r) * r; vec3 ax = n; dv = -(cross(ax, q) * a) + q * uSwell * .018 * sin(r * 9. - uT * .95); }
  else if (G == 6.) dv = n * .006 * br;
  else if (G == 7.) dv = n * uPuff.w * (.030 * sin(uT * .95) * uSwell - uPop);
  dv *= still * (G == 5. || G == 7. ? 1. : sw); F *= still * fl;
  float ph = fract(uT / 11.), w = smoothstep(.28, .72, abs(ph * 2. - 1.)); vec3 c; vec2 ua = u0;
  float E = smoothstep(0., 1., in_);
  if (G == 0. || still < .5) c = textureLod(tPh, u0, uMip).rgb; else { ua = mix(u0, at(P - dv - F * (ph - .5)), E); vec2 ub = mix(u0, at(P - dv - F * (fract(ph + .5) - .5)), E); if (grp(texture(tG, ua).z) != G) ua = u0; if (grp(texture(tG, ub).z) != G) ub = u0; c = mix(textureLod(tPh, ua, uMip).rgb, textureLod(tPh, ub, uMip).rgb, fl > .01 ? w : 0.); }
  // knots that look back
  if (G == 2.) { vec3 T = normalize(cross(vec3(0., 1., 0.), n)); for (int i = 0; i < 6; i++) { if (uEyes[i].z <= 0. || abs(uEyes[i].w - g.w) > .3) continue; vec2 q = (g.xy - uEyes[i].xy) / uEyes[i].z; if (abs(q.x) > 1.9 || abs(q.y) > 1.3) continue; float lid = .74 * cos(clamp(q.x * 1.15, -1.57, 1.57)); lid *= q.y > 0. ? 1. : .62; float op = uLid[i], y = abs(q.y), fade = smoothstep(1.9, 1.5, abs(q.x)) * smoothstep(1.3, .9, y); vec2 m = q; if (y < lid * op) { float r = length(q * vec2(1., 1.25)); vec2 z = q - uGaze * .30; m = length(z * vec2(1., 1.25)) < .42 ? z : r < .44 ? z * vec2(1.) + normalize(z) * .10 : q; if (abs(m.y) > .70 * cos(clamp(m.x * 1.15, -1.57, 1.57)) * (m.y > 0. ? 1. : .62)) m.y = sign(m.y) * .67 * cos(clamp(m.x * 1.15, -1.57, 1.57)) * (m.y > 0. ? 1. : .62); } else m.y = sign(q.y) * (lid + .04 + (y - lid * op) * mix(.75, 1., smoothstep(0., .9, y))); vec3 Q = P + (T * (m.x - q.x) + vec3(0., 1., 0.) * (m.y - q.y)) * uEyes[i].z; vec3 e = textureLod(tPh, at(Q), uMip).rgb; if (y < lid * op) { e = e * 1.35 + vec3(1.1, 1.05, .95) * smoothstep(.070, .035, length(q - uGaze * .24 - vec2(-.12, .13))); e *= mix(.45, 1., smoothstep(0., .16, lid * op - y)); } c = mix(c, e, fade); } }
  // leaves that agree with each other
  if (G == 1. && fo + uForm > .001) { vec3 d = P - uC; vec2 q = vec2(dot(d, uCT), dot(d, uCB)); float gr = no(q * .16 + .3).a, R = length(q), m = smoothstep(.0, .22, fo * 1.5 - gr * .75 - .10 * R) * E * (uAsp < .8 ? 1. - smoothstep(.22, .55, abs(dot(d, cross(uCT, uCB)))) : 1.), z = D / max(length(uC - uEye), .1); vec2 f = six(q, .46); vec2 uf = at(uC + uCT * f.x + uCB * f.y - n * .012 * sw * br); vec3 k = textureLod(tPh, uf, max(uMip, log2(z))).rgb; { vec2 h = six(rot(.55) * q + 3.1, 1.13); vec2 uh = at(uC + uCT * h.x + uCB * h.y); float o2 = smoothstep(.40, .52, no(q * .31 + .71).a) * step(abs(grp(texture(tG, uh).z) - 1.), .5); k = mix(k, textureLod(tPh, uh, max(uMip, log2(z))).rgb, o2); } { vec4 gg = texture(tG, uf); float bad = step(.5, abs(grp(gg.z) - 1.)); if (bad > .5) { f = -f; uf = at(uC + uCT * f.x + uCB * f.y); bad = step(.5, abs(grp(texture(tG, uf).z) - 1.)); k = textureLod(tPh, uf, max(uMip, log2(z))).rgb; } m *= 1. - bad; } if (uForm > .001) { vec2 e = cone(q, 14., 2., uT * .035, .34); vec3 k2 = textureLod(tPh, at(uC + uCT * e.x + uCB * e.y), max(uMip, log2(.34 / max(R * TAU / 14., .02)) * .7)).rgb; float mf = smoothstep(.0, .35, uForm * 1.4 - gr * .8 + .15 * sin(R * 3. - uT * .3)); k = mix(k, k2, mf); m = max(m, mf * E); } c = mix(c, k, m * .94); }
  // running water
  if (uWater > .01 && (id == 20. || id == 14. || id == 10. || id == 1.) && P.y < -.10 && rd.y < -.02) { float t = (-.10 - uEye.y) / rd.y; vec3 S = uEye + rd * t; float dep = clamp((-.10 - P.y) * 7., 0., 1.), cx = 2.35 + .15 * sin(S.z * 1.3 + 1.) + 1.1 * pow(max(0., -.1 - S.z), 1.25) + .5 * pow(max(0., S.z - 2.6), 1.3); vec2 q = vec2(S.x - cx, S.z), v = vec2(0., uT * .028); float e = .008; vec2 k = q * vec2(.80, .36), k2 = q * vec2(2.1, 1.25); float h0 = no(k - v).a + .4 * no(k2 - v * 2.3).a, hx = no(k + vec2(e, 0.) - v).a + .4 * no(k2 + vec2(e * 2., 0.) - v * 2.3).a, hz = no(k + vec2(0., e) - v).a + .4 * no(k2 + vec2(0., e * 2.) - v * 2.3).a; vec3 wn = normalize(vec3((h0 - hx) * 1.3, 1., (h0 - hz) * 1.3)); vec2 ur = at(P + vec3(wn.x, 0., wn.z) * .10 * dep); if (texture(tG, ur).z < 13.5) ur = u0; vec3 b = textureLod(tPh, ur, uMip).rgb * mix(vec3(1.), vec3(.50, .56, .42), dep); float fr = .03 + .97 * pow(1. - clamp(dot(-rd, wn), 0., 1.), 5.); vec3 r = reflect(rd, wn); r.y = abs(r.y); vec3 k3 = pondsky(r); k3 = mix(k3, k3 * (.5 + spec(h0 * 1.2 + uT * .03)), uCol * .4); c = mix(c, mix(b, k3 * 1.15, clamp(fr * 1.5, 0., 1.)), smoothstep(0., .12, dep) * uWater); }
  float L = lum(c), nv = clamp(dot(n, -rd), 0., 1.), low = 1. - clamp(lum(textureLod(tPh, u0, 0.).rgb) / max(lum(textureLod(tPh, u0, 4.5).rgb), .004), 0., 1.), rk = G == 1. ? .30 : 1.;
  // edges come apart into their colours
  if (rm > .001 && G > 0. && still > .5) { float f = pow(1. - nv, 2.2); vec2 e = vec2(dot(n, uR), dot(n, uU)) / vec2(uAsp, 1.) * rm * rk * f * .0042; float a = 1. - smoothstep(.25, .6, fo + uForm); vec3 z = textureLod(tPh, u0, uMip).rgb; c.r = max(c.r + (textureLod(tPh, u0 + e, uMip).r - z.r) * a, c.r * .3); c.b = max(c.b + (textureLod(tPh, u0 - e, uMip).b - z.b) * a, c.b * .3); c *= mix(vec3(1.), .45 + 1.1 * spec(f * 1.3 + P.y * .8 + uT * .035 + .1 * g.w), min(rm, 1.) * .42 * rk * smoothstep(.15, .8, f)); }
  // colours step apart from one another
  { float l = lum(c); vec4 a = no(P.xz * .11 + P.y * .07 + uT * .003); float k = uCol + A * .5; k *= still < .5 ? 0. : G == 5. || G == 7. || G == 6. ? .25 : 1.; c = max(vec3(0.), l + (c - l) * (1. + .30 * k)); c *= mix(vec3(1.), G == 1. && id != 3. ? mix(vec3(1.14, .74, .92), vec3(1.16, .92, .60), smoothstep(.4, .6, a.a)) : mix(vec3(.62, .98, .98), vec3(.88, 1.02, .70), smoothstep(.4, .6, a.a)), k * .8); c *= 1. + .10 * k; }
  // threads of light under the leaves, from everything to everything
  if (uNet > .001 && G > 0. && still > .5) { vec3 gl = mix(vec3(1.5, .72, .16), vec3(1.2, .95, .40), smoothstep(.45, .62, no(P.xz * .13 + .2).a)); float dh = distance(P.xz, uHand.xy), hd = uHeld * smoothstep(uHand.z, uHand.z - 1.4, dh), wave = uHeld * exp(-pow(dh - uHand.z + .5, 2.) * 3.); float q = 0., lit = 0.; if (G == 1. || G == 3. || G == 4.) { vec2 nu = P.xz / 11. + .5; vec4 t = texture(tNet, nu); float run = .35 + .65 * pow(.5 + .5 * sin(t.g * 60. - uT * 1.1), 3.), ln = smoothstep(.08, .60, t.r), halo = textureLod(tNet, nu, 3.).r + .6 * textureLod(tNet, nu, 4.5).r; q = ln * run * (.10 + 1.25 * smoothstep(.10, .75, low)); lit = (smoothstep(.34, .80, t.r) * (.55 + run) * (.55 + .75 * smoothstep(.0, .55, low)) + halo * .035) * (G == 1. ? 1. : .4); } if (G == 2.) { float y = max(P.y - (uC.y - .1), 0.), up_ = .30 + .70 * pow(.5 + .5 * sin(y * 5. - uT * 1.1 + g.w * 4.), 2.); q = smoothstep(.30, .85, low) * exp(-y * 1.5) * up_ * .55; lit = smoothstep(.45, .95, low) * .55 * exp(-y * .75) * up_; } if (G == 4.) lit = .30 * pow(1. - nv, 1.5) + .03; if (G == 3.) { q = .06 * (1. - nv); lit = lit * .5 + .05 * pow(1. - nv, 2.); } c *= mix(1., .13 / (.36 + lum(c) * 3.2), hd); c += gl * q * uNet * 1.15 * (1. - .6 * hd) + mix(vec3(1.05, .40, .05), vec3(1.25, .80, .26), smoothstep(.3, 1.3, lit)) * lit * (hd * 1.0 + wave * .35); }
  if (still > .5 && G != 7.) c *= mix(1., .30 + .20 / (1. + 3. * lum(c)), uHush);
  return c; }
void main() { vec2 s = uv * 2. - 1.; vec3 rd = normalize(uRay * vec3(s, 1.)), c; float mv = length(uSlide);
  if (mv > .0004 || uW.x < .999) { c = vec3(0.); float j = h21(gl_FragCoord.xy) - .5; for (int i = 0; i < 6; i++) { float k = (float(i) + .5 + j) / 6. - .5; c += plain(normalize(uRay * vec3(s + uSlide * k, 1.))); } c /= 6.; } else c = deep(rd);
  vec2 q = (uv - uShade.xy) / uShade.zw; c *= 1. - uDark * smoothstep(1., .25, dot(q, q) * (.85 + .3 * no(uv * .7).a)); o = vec4(max(c, 0.), 1.); }`;
export const FILM=
HEAD+
`in vec2 uv; out vec4 o; uniform sampler2D t; uniform float ex, sd, open; uniform vec2 px;
vec3 tone(vec3 x) { vec3 n = x * (2.51 * x + .03), d = x * (2.43 * x + .59) + .14; return clamp(n / d, 0., 1.); }
void main() { vec3 c = texture(t, uv).rgb, b = vec3(0.); for (int i = 0; i < 8; i++) { float a = float(i) * 2.4, r = 3. + float(i) * 2.6; b += max(texture(t, uv + vec2(cos(a), sin(a)) * r * px * 2.).rgb - 1.5, 0.); } c += min(b / 8., 1.) * .16; vec2 q = uv - .5; c *= 1. - .55 * dot(q, q); float y = abs(uv.y - .5) * 2.; c *= mix(1., smoothstep(open * 1.6, open * 1.6 - .6, y + .25 * (1. - 4. * q.x * q.x) * (1. - open)), step(open, .999)); c = tone(c * ex); c = pow(c, vec3(1. / 2.2)); c += (h21(gl_FragCoord.xy + sd) - .5) * .022 * (1. - .5 * c); o = vec4(c, 1.); }`;

export const LIVE=`out vec4 o; uniform sampler2D tD, tG1; uniform vec3 uSun, uSunC, uSkyC, uEyeP, uEm; uniform vec2 uRes; uniform float uA, uBias; uniform vec3 uPoolL;
void main() { Mat m = look(); vec3 V = normalize(uEyeP - vP), n = m.n; if (dot(n, V) < 0. && max(m.tr.r, m.tr.g) > .01) n = -n; float d = dot(n, uSun), D = texture(tD, gl_FragCoord.xy / uRes).r; if (D > 0. && distance(vP, uEyeP) > D + uBias) discard; vec2 q = vP.xz + uSun.xz / max(uSun.y, .1) * 9.; float s = mix(textureLod(tG1, q * .105, 1.).r * .7, 1., .55 * smoothstep(uPoolL.z, uPoolL.z * .4, length(vP.xz - uPoolL.xy))); vec3 li = uSunC * s; vec3 c = m.al * (max(d, 0.) * li + uSkyC * (.55 + .45 * n.y)) + m.tr * max(-d, 0.) * li * .8; vec3 H = normalize(uSun + V); float a2 = pow(m.ro, 4.), nh = max(dot(n, H), 0.), k = nh * nh * (a2 - 1.) + 1.; c += li * min(a2 / (k * k * 3.14) * .06 * m.sp * max(d, 0.), 2.); o = vec4((c + uEm + EM) * uA, uA); }`;
export const DOTS_V=
HEAD+
`layout(location=0) in vec4 a; layout(location=1) in vec4 b; uniform mat4 uVP; uniform vec2 uRes; uniform vec3 uEyeP; out vec4 k; out float dist; void main() { gl_Position = uVP * vec4(a.xyz, 1.); dist = distance(a.xyz, uEyeP); gl_PointSize = clamp(a.w * uRes.y / gl_Position.w, 1., 160.); k = b; }`;
export const DOTS_F=
HEAD+
`in vec4 k; in float dist; out vec4 o; uniform sampler2D tD; uniform vec2 uRes; void main() { float D = texture(tD, gl_FragCoord.xy / uRes).r; if (D > 0. && dist > D + .02) discard; vec2 q = gl_PointCoord * 2. - 1.; float a = smoothstep(1., .25, dot(q, q)) * k.a; o = vec4(k.rgb * a, a); }`;
