/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The burin. Tone is never grey here: it is the width of a line. Lines follow the skin of whatever they cut, and split or run out so that
// they stay the same distance apart on the sheet, however the skin turns away.
import { Program, WHOLE } from './gl.js';
export const NB = 12; // bands of lace a plate can have
export const LINES = `
uniform sampler2D uNz; uniform float uPx, uS; uniform vec3 uL;
float cut1(float w, float d, float f) { return clamp((.5 * w - d) / f + .5, 0., 1.) * min(1., w / f); }
float rule(float ph, float c) { // ph: a length in page pixels that climbs across the lines. c: how much ink, 0 to 1
  float q = ph / uS; float g = length(vec2(dFdx(q), dFdy(q))) * uPx, lv = log2(max(g * uS, .02)) + .45, k = floor(lv), r = lv - k; q *= exp2(-k); float f = max(g / uPx * exp2(-k), 1e-4);
  float wo = c * (1. - smoothstep(.3, .95, r)), we = 2. * c - wo, n = round(q), e = 2. * round(q * .5), a = cut1(we, abs(q - e), f); if (abs(mod(n, 2.)) > .5) a = max(a, cut1(wo, abs(q - n), f)); return mix(a, c, smoothstep(.4, .75, f)); }
float grain(vec2 p) { return texture(uNz, p / 700.).r; }`;

// ---- anything with a skin
const VS = `layout(location = 0) in vec3 aP; layout(location = 1) in vec3 aN; layout(location = 2) in vec2 aH; layout(location = 3) in vec4 aE;
uniform mat4 uM; uniform vec4 uR; uniform float uGrow; uniform vec2 uLean; out vec3 vN; out vec2 vH; out vec4 vE; out vec3 vP;
void main() { vec4 w = uM * vec4(aP, 1.); vN = normalize(mat3(uM) * aN); w.xyz += vN * uGrow; w.xy += uLean * w.z; vP = w.xyz; vH = aH; vE = aE; gl_Position = vec4((w.xy - uR.xy) / uR.zw, -w.z / 1400., 1.); }`;
// kind 0 black ink, 1 and 2 the two colours with black shading, 3 a letter tile, 4 bare paper, 5 solid black, 6 black skin that changes, 7 glows, 8 black, 9 a dark screen
const FS = `in vec3 vN; in vec2 vH; in vec4 vE; in vec3 vP; out vec4 o; uniform vec4 uFlat; uniform float uT, uSkin, uDim, uCols, uFace[6], uStamp; uniform sampler2D uTile;
${LINES}
void main() {
  if (uFlat.a > 0.) { o = uFlat; return; }
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; float kind = floor(vE.x + .5), tone = vE.y;
  float nl = dot(n, uL), lum = .1 + .98 * max(nl, 0.) + .16 * max(0., n.z) * step(0., nl) + .3 * pow(1. - max(n.z, 0.), 2.5) * max(0., -dot(n.xy, uL.xy)); vec2 h = vH; h.x += (grain(h.yx * 3.) - .5) * 1.6;
  if (kind == 6.) { float s = grain(vH * vec2(1.7, 2.3) + vec2(uT * 5., 0.)), s2 = texture(uNz, vH / 190. + vec2(0., uT * .004)).r; lum *= mix(1., mix(1.12, .42, smoothstep(.38, .62, s)), uSkin) * mix(1., .72, smoothstep(.55, .7, s2)); }
  float c = clamp(1.03 - lum * tone, 0., .97); c = mix(c, c * c * (3. - 2. * c), .45);
  float dash = 1.; if (c < .2) { float row = floor(h.x / uS); dash = smoothstep(-.12, .12, c / .2 - abs(fract(h.y / (uS * 5.) + row * .37) * 2. - 1.) + .04); }
  float a = rule(h.x, max(c, .05)) * dash; if (c > .52) a = max(a, rule(h.y + h.x * .35, (c - .52) * 1.25));
  if (kind == 1. || kind == 2.) { float f = kind == 1. ? .92 : .9; float k = clamp(.46 + (1. - lum) * .7, .3, 1.) * f; float t = max(rule(h.x + uS * .5, k), .64 + .26 * (1. - lum)); a *= smoothstep(.45, .85, c); o = vec4(a, kind == 1. ? t : 0., kind == 2. ? t : 0., 1.); return; }
  if (kind == 3.) { vec2 q = vE.zw; float id = uFace[int(tone + .5)], letter = floor((id + .5) / 2.), gold = step(1., mod(id + .5, 2.)); vec2 z = abs(q - .5); float edge = length(max(z - .30, 0.)) - .17, px = fwidth(q.x) + 1e-4, on = clamp(.5 - edge / px, 0., 1.), d = texture(uTile, uStamp == 0. ? vec2((letter + clamp(q.x, .02, .98)) / uCols, q.y) : q).r, ink = clamp(d / px + .5, 0., 1.), bev = smoothstep(-.09, -.015, edge); float sh = clamp(.75 * (1. - nl) + bev * (.5 - .9 * dot(normalize(q - .5), uL.xy)), 0., 1.);
    float shade = rule(vP.y, sh * .55) * smoothstep(.12, .3, sh);
    if (uStamp != 0.) {
      float blue = abs(uStamp) == 1. ? .05 : abs(uStamp) == 3. ? .98 : .68;
      if(uStamp < 0.) blue = 1.-blue;
      float stroke = 1. - smoothstep(.009,.018+px,abs(d));
      float print = ink * (.78 + .22 * rule(vP.x + .25 * vP.y, .56));
      float black = max(max(stroke*.94,ink*.32),max(shade*on*.9,(1.-on)*.93));
      o = vec4(black, print*(1.-blue), print*blue, 1.);
      return;
    }
    o = vec4(max(ink, max(shade * on * .9, (1. - on) * .93)), gold * on * (1. - ink) * (.72 + .28 * rule(vP.x + vP.y, .5)), 0., 1.); return; }
  if (kind == 7.) { float w = clamp(.16 + .8 * lum, .1, .85); a = rule(h.x, w); vec3 k = tone < 1.5 ? vec3(1., 0., 0.) : tone < 2.5 ? vec3(0., 1., 0.) : vec3(0., 0., 1.); o = vec4(k * a, 1.); return; }
  if (kind == 9.) { float g = smoothstep(.9, 1., sin((vP.x * .8 + vP.y) / uS * .16 + uL.x * 7. - uL.y * 4.)); o = vec4(max(1. - g, rule(h.x, .72)), 0., 0., 1.); return; }
  if (kind == 8.) { o = vec4(0., 0., 0., 1.); return; }
  if (kind == 4.) { a = rule(h.x, max(0., c - .35) * .9) * step(.38, c); o = vec4(a, 0., 0., 1.); return; }
  if (kind == 5.) { float w = 1. - smoothstep(.78, .98, lum); o = vec4(max(w, rule(h.x, .8)), 0., 0., 1.); return; }
  o = vec4(a * uDim, 0., 0., 1.); }`;

// ---- the name: a chiselled face, a block of depth, and the light it cuts off
const TITLE = `out vec2 vX; uniform vec4 uR, uBox; void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vX = uBox.xy + q * uBox.zw; gl_Position = vec4((vX - uR.xy) / uR.zw, 0., 1.); }`;
const TITLE_F = `in vec2 vX; out vec4 o; uniform sampler2D uType; uniform vec4 uBox; uniform vec2 uTypeS, uLean; uniform float uArch, uFat, uDeep, uDim, uWave; ${LINES}
vec2 lay(vec2 p) { vec2 t = p - uBox.xy; float k = t.x / (uTypeS.x * .5); t.y -= uArch * (1. - k * k) - uArch * .5; return t; }
float d0(vec2 t) { return texture(uType, t / uTypeS + .5).r + uFat; }
vec2 slope(vec2 t) { float e = 1.3; return vec2(d0(t + vec2(e, 0.)) - d0(t - vec2(e, 0.)), d0(t + vec2(0., e)) - d0(t - vec2(0., e))) / (2. * e); }
void main() {
  vec2 t = lay(vX); float px = 1. / uPx, d = d0(t); vec2 e = normalize(vec2(-.58, .8) - uLean * 1.6); float z = 0., a;
  if (d > -px) { vec2 g = slope(t); vec3 n = normalize(vec3(-g * 1.25, .72)); float lum = .1 + 1.02 * max(dot(n, uL), 0.) + .1 * n.y, c = clamp(1.04 - lum, .05, .97); c = mix(c, c * c * (3. - 2. * c), .55);
    a = rule(vX.y + d * .5, c); if (c > .7) a = max(a, rule(vX.x * .8 + vX.y * .6, (c - .7) * 1.6)); float line = 1. - smoothstep(1.7 - px, 1.7 + px, d), gap = smoothstep(1.7, 2.2, d) * (1. - smoothstep(4.1, 4.9, d)); a = max(a * (1. - gap), line); a = max(a, (1. - smoothstep(.45, 1.1, abs(d - 5.3))) * .9); o = vec4(a * uDim, 0., 0., 1.); gl_FragDepth = .5; return; }
  float s = 0., q = d; for (int i = 0; i < 16; i++) { s += max(-q, .8); q = d0(t + e * s); if (q > 0. || s > uDeep) break; }
  if (q > 0. && s <= uDeep) { vec2 g = -slope(t + e * s); float under = smoothstep(.2, .8, -normalize(g + 1e-4).y); float c = mix(.36, .74, under); a = rule(vX.y * 1.25 + vX.x * .02, c); a = max(a, smoothstep(uDeep - 2., uDeep - .9, s)); o = vec4(a * uDim, uDim * .94, 0., 1.); gl_FragDepth = .5 + s / 2800.; return; }
  float far = d0(t + e * (uDeep + 13.)), c = smoothstep(-15., 9., far) * .5, near = max(smoothstep(-13., -4., d), 0.); if (c < .03 && near < .03) discard; o = vec4(rule(vX.x * .7 + vX.y * .72, c) * uDim * step(.03, c), 0., 0., max(c * .7, near * .9)); gl_FragDepth = .56; }`;

// ---- the ground: lace. Every curve is y = A cos(n x + shift), and a whole family of them is worked out at once
const GROUND = `in vec2 vU; out vec4 o; uniform vec4 uR, uShock, uFrame; uniform vec2 uHalf; uniform vec4 uA[${NB * 2}], uB[${NB * 2}], uC[${NB * 2}], uQ[4]; uniform vec3 uI0, uI1, uI2, uI3; uniform float uT, uField, uBent, uWave, uRows; uniform vec2 uIris; uniform sampler2D uPrint, uType; uniform vec4 uGhost;
${LINES}
const float TAU = 6.2831853;
float thin(float w, float dist, float per) { float p = 1. / uPx; float a = clamp((w * .5 - dist) / p + .5, 0., 1.) * min(1., w / p); return mix(a, min(.85, w / per), smoothstep(1.6, .9, per / p)); }
float lace(vec2 p, vec4 a, vec4 b, float w) { // a: centre, radius, swing. b: petals, curves, second petals, how much
  vec2 q = p - a.xy; float r = length(q), th = atan(q.y, q.x) + b.w * 0., m = 1. + fract(b.w) * cos(b.z * th), A = a.w * m, x = (r - a.z) / A; if (abs(x) >= .9995) return 0.;
  float s = max(sqrt(1. - x * x), .06), k = b.y / TAU, ac = acos(x), da = -a.w * fract(b.w) * b.z * sin(b.z * th), out1 = 0.;
  for (int j = 0; j < 2; j++) { float sg = j == 0 ? 1. : -1., ph = k * (b.x * th + sg * ac + floor(b.w) * .1 * r / a.w), gr = k * (-sg / (A * s) + floor(b.w) * .1 / a.w), gt = k * (b.x + sg * x * da / (A * s)) / max(r, 1.), g = length(vec2(gr, gt)); out1 = max(out1, thin(w, abs(fract(ph + .5) - .5) / g, 1. / g)); } return out1; }
float band(float x, float y, float A, float n, float N, float w) { float v = y / A; if (abs(v) >= .9995) return 0.; float s = max(sqrt(1. - v * v), .06), k = N / TAU, ac = acos(v), o1 = 0.; for (int j = 0; j < 2; j++) { float sg = j == 0 ? 1. : -1., ph = k * (n * x + sg * ac), g = k * length(vec2(n, 1. / (A * s))); o1 = max(o1, thin(w, abs(fract(ph + .5) - .5) / g, 1. / g)); } return o1; }
void main() {
  vec2 p = uR.xy + (vU * 2. - 1.) * uR.zw, home = p; int from = 0; if (uShock.w > 0.) { vec2 v = p - uShock.xy; float r = length(v), z = (r - uShock.z) / 60.; if (r < uShock.z) from = ${NB}; p -= v / max(r, 1.) * exp(-z * z) * uShock.w; }
  if (uWave > 0.) p += uWave * vec2(sin(p.y * .021 + uT * 2.), sin(p.x * .017 - uT * 1.7)) * 14.;
  float quiet = 1.; for (int i = 0; i < 4; i++) if (uQ[i].z > 0.) { vec2 v = abs(home - uQ[i].xy) - uQ[i].zw; quiet *= smoothstep(-34., 26., max(v.x, v.y) + min(0., min(v.x, v.y)) * 0.); }
  float ir = dot(p, uIris) + .5 + .05 * sin(p.y * .01 + p.x * .004); vec3 ink = mix(uI0, uI1, smoothstep(0., .5, ir)); ink = mix(ink, uI2, smoothstep(.5, 1., ir)); vec3 c = vec3(1.);
  vec2 inn = uHalf - uFrame.x - uFrame.y - 3.; vec2 fr = abs(home) - inn; float inside = max(fr.x, fr.y);
  if (inside < 0.) {
    float ghost = 0.; if (uGhost.w > 0.) { float dd = texture(uType, (p - uGhost.xy) / uGhost.z / vec2(textureSize(uType, 0)) * 1.6 + .5).r; ghost = smoothstep(-3., 3., dd) * uGhost.w; }
    float y = p.y + 9. * sin(p.x * .011 + 1.3 * sin(p.y * .006)) + 5. * sin(p.x * .027 - p.y * .013), sp = 5.2, g = length(vec2(dFdx(y), dFdy(y))) * uPx; float ph = y / sp + ghost * .5; c *= mix(vec3(1.), ink, thin(.95 * mix(.55, 1., quiet), abs(fract(ph + .5) - .5) * sp / max(g, .3), sp) * uField);
    for (int i = 0; i < ${NB}; i++) { vec4 a = uA[from + i]; if (a.w <= 0.) continue; vec4 e = uC[from + i]; float w = e.x * mix(.42, 1., quiet), l = lace(p, a, uB[from + i], w); if (l > 0.) c *= mix(vec3(1.), e.y > .5 ? e.y > 1.5 ? uI3 : mix(uI2, uI0, smoothstep(0., 1., ir)) : ink, l * e.z * mix(.62, 1., quiet)); }
  }
  // the frame: lace between two rules, and a line of small print
  vec2 q = abs(home); vec2 m = uHalf - uFrame.x; bool side = q.x - m.x > q.y - m.y; float dp = side ? m.x - q.x : m.y - q.y, run = side ? home.y : home.x, h = uFrame.y; 
  if (dp > -2. && dp < h + 12.) { float a = 0.; float A = h * .5 - 3., L = side ? m.y : m.x, n = floor(L * 2. / 64.) * TAU / (L * 2.); vec2 cr = m - h * .5 - q; float corner = max(abs(cr.x), abs(cr.y)) - h * .5; if (corner < 0.) { a = max(lace(q, vec4(m - h * .5, h * .31, h * .15), vec4(8., 3., 0., 0.), 1.), lace(q, vec4(m - h * .5, h * .12, h * .09), vec4(5., 2., 0., 0.), 1.)); a = max(a, thin(1.2, abs(length(cr) - h * .485), 9.)); } else a = max(band(run + L, dp - h * .5, A, n, 9., .85), band(run + L, dp - h * .5, A * .5, n * 2., 7., .7)); a = max(a, thin(2.2, abs(dp), 20.)); a = max(a, thin(1., abs(dp - 3.4), 20.)); a = max(a, thin(1.6, abs(dp - h), 20.)); if (corner >= -1.) a = max(a, thin(1., abs(corner), 9.) * step(dp, h));
    float ty = (dp - h - 3.) / 5.4; if (ty > 0. && ty < 1. && min(cr.x, cr.y) > h * .5) { float row = side ? 1. : 0., v = (side ? home.x > 0. : home.y < 0.) ? ty : 1. - ty; a = max(a, texture(uPrint, vec2(run * (side ? sign(home.x) : 1.) / (5.4 * 64.), 1. - (row + 1. - v) / uRows)).r * .95); }
    c *= mix(vec3(1.), uFrame.z > .5 ? uI3 : ink, a * .95); }
  o = vec4(c, 1.); }`;
// ---- a turned disc in a ring, for the studio's mark
const QUAD = `out vec2 vX; uniform vec4 uR, uBox; void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vX = q * uBox.zw; gl_Position = vec4((uBox.xy + vX - uR.xy) / uR.zw, .8, 1.); }`;
const DISC = `in vec2 vX; out vec4 o; uniform float uRad, uT; ${LINES} void main() { float r = length(vX), th = atan(vX.y, vX.x), px = 1. / uPx, R = uRad; if (r > R) discard; float a = 0., g = 0., out1 = R * .902;
  if (r < out1) { float f = r + 3.4 * sin(th * 18. + r * .10) + 2.2 * sin(th * 30. - r * .16); g = max(.74, rule(f, .86)); a = rule(f + uS * .5, .22 * smoothstep(.45, 1., r / out1) + .10 * smoothstep(.2, .9, dot(vX, vec2(.6, -.8)) / R)); } else { float v = (r - out1) / (R - out1); for (int j = 0; j < 5; j++) { float s = abs(v - .5 - .36 * sin(th * 44. + float(j) * 1.2566)) * (R - out1); a = max(a, smoothstep(.9, .3, s * .45)); } }
  a = max(a, smoothstep(1.5, .6, abs(r - R + 1.3))); a = max(a, smoothstep(1.9, .9, abs(r - out1))); o = vec4(a, g, 0., 1.); }`;
// ---- fire: strokes thrown out from a point
const BURST = `in vec2 vX; out vec4 o; uniform float uRad, uT, uIn, uAmt, uSeed; ${LINES} float h1(float n) { return fract(sin(n * 91.7 + uSeed * 7.1) * 4373.5); } void main() { float r = length(vX), th = atan(vX.y, vX.x) / 6.2831853 + .5; if (r > uRad) discard; float a = 0., g = 0.; for (int l = 0; l < 3; l++) { float n = float(l) * 22. + 26., i = floor(th * n), f = fract(th * n) - .5, h = h1(i + float(l) * 57.), len = uRad * (.35 + .65 * h), st = uIn * (.75 + .5 * h1(i + 9.)); float w = r * 6.2831 / n, k = (r - st) / max(len - st, 1.); if (k < 0. || k > 1.) continue; float hw = w * .42 * (1. - k) * smoothstep(0., .12, k) * (.4 + .6 * h), d = abs(f) * w; float c = clamp((hw - d) * uPx + .5, 0., 1.); if (l == 1) a = max(a, c); else g = max(g, c); } if (max(a, g) * uAmt < .02) discard; o = vec4(a * uAmt, g * uAmt, 0., max(a, g) * uAmt); }`;
// ---- a medal, engraved the way it was done for notes: a machine rules straight lines, and a pin that rides over the real
// medal pushes them aside. Where the relief climbs, the lines crowd. uTurn turns it on its edge, uClip hides what is still in the slot
const MEDAL = `in vec2 vX; out vec4 o; uniform vec4 uBox; uniform float uRad, uTurn, uClip, uThick; uniform vec3 uStrike; uniform sampler2D uMark; ${LINES}
float high(vec2 q) { float r = length(q) / uRad, w = uRad * 1.64, d = texture(uMark, q / w + .5).r * w, an = atan(q.y, q.x) / 6.2831853 * 72.; vec2 b = vec2((fract(an) - .5) * 6.2831853 * uRad * .865 / 72., (r - .865) * uRad) / uRad;
  return smoothstep(-uRad * .012, uRad * .055, d) * 1. + .12 * smoothstep(uRad * .05, uRad * .2, d) + .5 * smoothstep(.026, .006, length(b)) + .85 * smoothstep(.905, .93, r) * smoothstep(1., .975, r) + .5 * (1. - r * r) * .5; }
void main() { vec2 p = vX; if (p.y + uBox.y < uClip) discard; float c = cos(uTurn), s = sin(uTurn), side = c < 0. ? -1. : 1.; c = max(abs(c), .012); float e = .5 * uThick * abs(s), half1 = sqrt(max(0., uRad * uRad - p.y * p.y)); if (abs(p.y) > uRad) discard; float dir = s * side < 0. ? -1. : 1.;
  vec2 q = vec2((p.x + dir * e) / c, p.y); 
  if (length(q) < uRad) { float t = 1.6 / uPx, h = high(q); vec2 g = vec2(high(q + vec2(t, 0.)) - high(q - vec2(t, 0.)), high(q + vec2(0., t)) - high(q - vec2(0., t))) / (2. * t); float up = uRad * .085; vec3 n = normalize(vec3(-g.x * up / c * 1.5, -g.y * up * 1.5, 1.)); n = normalize(n + vec3(dir * s * side, 0., 0.) * .55);
    float lum = .16 + 1.02 * max(dot(n, uL), 0.), k = clamp(1.05 - lum, .1, .93); float P = uS * .92, ph = (q.y - h * up * 1.15) / P, f = max(length(vec2(dFdx(ph), dFdy(ph))), 1e-3); float a = mix(cut1(k, abs(fract(ph) - .5), f), k, smoothstep(.45, .85, f)); if (k > .62) a = max(a, rule(q.x * c + q.y * .5, (k - .62) * 1.3)); float r = length(q); a = max(a, 1. - smoothstep(1., 2., (uRad - r) * min(1., c * 2.))); // Coloured intaglio. A thin wave in the crosshatching follows the die.
    vec2 unit = q / uRad;
    float d = texture(uMark,unit/1.64+.5).r;
    float face = smoothstep(-.008,.004,d);
    float path = uStrike.y == 1. ? abs(unit.x)*10. :
      uStrike.y == 2. ? atan(unit.y, unit.x)*3. :
      uStrike.y == 3. ? unit.y*10.+sin(unit.x*6.) : length(unit)*9.;
    float glint = smoothstep(.6,.995,sin(path + uStrike.x)) * face;
    float field = (.23 + .42 * (1. - lum)) * (1. - face);
    float ink = (.78 + .2*rule(q.x+q.y*.31,.47) - .4*glint) * face;
    float blue = uStrike.y == 1. ? .05 : uStrike.y == 3. ? .97 : .68;
    if(uStrike.z < 0.)blue=1.-blue;
    float edge = 1. - smoothstep(.001,.012,abs(d));
    o = vec4(max(edge*.88,a*(1.-.38*face)),field + ink*(1.-blue),ink*blue,1.); return; }
  if (abs(p.x) < half1 * c + e) { float an = asin(clamp(p.y / uRad, -1., 1.)) * 30.; float k = .34 + .4 * step(.5, fract(an)); o = vec4(max(rule(p.x * dir, k * .6), k), .55, 0., 1.); return; }
  float sh = length((p - vec2(uRad * .07, -uRad * .09)) / vec2(max(c, .1), 1.)) / uRad; if (sh > 1.02) discard; float a = rule(p.x * .7 + p.y * .7, .5 * smoothstep(1.02, .9, sh)); o = vec4(a, 0., 0., .7 * smoothstep(1.02, .95, sh)); }`;
export const make = () => ({
  disc: new Program(QUAD, DISC),
  burst: new Program(QUAD, BURST),
  skin: new Program(VS, FS),
  medal: new Program(QUAD, MEDAL),
  title: new Program(TITLE, TITLE_F),
  ground: new Program(WHOLE, GROUND),
});
