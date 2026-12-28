/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The burin. There is no grey anywhere in here: a tone is how wide a line is. The lines follow the skin of whatever they cut, and split
// or run out so that they stay the same distance apart on the paper, however the skin turns away.
const CUT = `
uniform sampler2D uGrain; uniform float uGap; // uGap: dots of the screen from one line to the next
float grain(vec2 p) { return texture(uGrain, p).r; }
// how much of this dot of the screen a line of that width covers. d: how far off, w: how wide, both in dots of the screen
float line(float d, float w) { return clamp(.5 * w - d + .5, 0., 1.) * min(1., w * 1.4); }
// ph climbs by one from line to line at the closest. c: how much ink, 0 to 1. more: half a line further along
vec3 rule(float ph, float c) {
  float g = max(length(vec2(dFdx(ph), dFdy(ph))), 1e-6), lv = log2(g * uGap), k = floor(lv), r = lv - k, q = ph * exp2(-k), step = 1. / (g * exp2(-k)); // step: dots of the screen between two lines, from uGap to twice that
  float keep = 1. - smoothstep(.12, .92, r); // every second line runs out as the skin turns away from us
  float n = round(q), d = abs(q - n) * step, odd = abs(mod(n, 2.));
  float all = c * step, w = odd > .5 ? all * keep : all * (2. - keep);
  float near = line(d, w), other = 0.;
  if (odd > .5) { float e = q > n ? n + 1. : n - 1.; other = line(abs(q - e) * step, all * (2. - keep)); }
  return vec3(max(near, other), fract(q), step); }
`;

/* ---- anything with a skin ---- */
const SKIN_OUT = `out vec3 vTurn, vAt; out vec2 vSkin, vMore; out vec4 vDye, vHow; flat out vec4 vRun;`;
const PAGE = `uniform mat4 uPlace; uniform vec4 uPut; uniform vec2 uPage; uniform float uHull; // uPut: where on the plate, in its points, and how big
vec4 page(vec3 p) { vec2 on = (uPut.xy + vec2(p.x, -p.y) * uPut.z) / uPage; return vec4(on.x * 2. - 1., 1. - on.y * 2., -p.z * uPut.w, 1.); }`;
export const SKIN_V = `
layout(location = 0) in vec3 aAt; layout(location = 1) in vec3 aTurn; layout(location = 2) in float aJoint; layout(location = 3) in vec2 aSkin;
layout(location = 4) in vec4 aRun; layout(location = 5) in vec2 aMore; layout(location = 6) in vec4 aDye; layout(location = 7) in vec4 aHow;
uniform sampler2D uJoints; ${PAGE} ${SKIN_OUT}
mat4 joint(float k) { int i = int(k) * 4; return mat4(texelFetch(uJoints, ivec2(i, 0), 0), texelFetch(uJoints, ivec2(i + 1, 0), 0), texelFetch(uJoints, ivec2(i + 2, 0), 0), texelFetch(uJoints, ivec2(i + 3, 0), 0)); }
void main() {
  float k = floor(aJoint), f = aJoint - k; mat4 m = joint(k); if (f > .001) { mat4 b = joint(k + 1.); m = m * (1. - f) + b * f; }
  m = uPlace * m; vec4 p = m * vec4(aAt, 1.); vTurn = normalize(mat3(m) * aTurn);
  p.xy += normalize(vTurn.xy + 1e-5) * uHull / uPut.z;
  vAt = p.xyz; vSkin = aSkin; vRun = aRun; vDye = aDye; vHow = aHow; vMore = aMore; gl_Position = page(p.xyz); }`;

// A shell by the rule, worked out on the card so that its numbers can slide while one looks. aAt: round the mouth, along the growth, which skin
// uRule: how fast it widens, how far it stands from its axis, how fast it climbs, how tall its mouth is. uTrim: turns, knobs, cords, ribs
export const SHELL_V = `
layout(location = 0) in vec3 aAt; uniform vec4 uRule, uTrim, uLip; uniform vec3 uTint[4]; // uLip: how far the lip flares, how long the spout, how big the knobs, how much it leans
 ${PAGE} ${SKIN_OUT}
const float TAU = 6.2831853;
float round1(float a, float at, float w) { float d = mod(a - at + 9.42477796, TAU) - 3.14159265; return exp(-d * d / w / w); }
vec3 at(float a, float t, float inn) { // t: turns, counted back from the mouth
  float th = -t * TAU, g = pow(uRule.x, -t), own = th + uTrim.x * TAU;
  float r = 1. + .12 * cos(a - .6) + uLip.y * pow(max(0., cos(a + 1.72)), 6.);
  float knob = round1(a, .95, .33) * pow(.5 + .5 * cos(own * uTrim.y), 4.);
  r *= 1. + .018 * (.5 + .5 * cos(a * uTrim.z)) + .2 * uLip.z * knob + .06 * uTrim.w * pow(.5 + .5 * cos(own * 13. - sin(a) * .9), 3.);
  r *= 1. + uLip.x * smoothstep(.13, 0., t) - inn;
  float x = max(.004, uRule.y + .5 * (r * cos(a) + r * sin(a) * uLip.w * .3)) * g, y = (.5 * uRule.w * r * sin(a) - r * cos(a) * uLip.w * .5 - uRule.z + uRule.z * .55 / g) * g;
  return vec3(cos(th) * x, y, sin(th) * x); }
void main() {
  float a = aAt.x * TAU + 3.14159265, deep = aAt.y, skin = aAt.z; vec3 p, u, v;
  if (skin < .5) { float t = uTrim.x * (1. - deep); p = at(a, t, 0.); u = at(a + .03, t, 0.); v = at(a, t + .012, 0.); vTurn = cross(u - p, p - v);
    vSkin = vec2(aAt.x * 64., (uTrim.x - t) * 40.); vRun = vec4(.5, 1., 1., -.25); float k = clamp(.3 * sin(aAt.x * TAU + .6) + .3 + .4 * (1. - deep), 0., 1.); vDye = vec4(mix(uTint[0], uTint[1], k), .8);
    vHow = vec4(.56, 80. / 255., .5, .75 * round1(a, 2.05, .34)); }
  else if (skin < 1.5) { float t = deep * .62, i = .055 + .03 * deep; p = at(a, t, i); u = at(a + .03, t, i); v = at(a, t + .012, i); vTurn = cross(u - p, v - p);
    vSkin = vec2(aAt.x * 64., deep * 30.); vRun = vec4(.5, 1., 1., 0.); vDye = vec4(mix(uTint[2], uTint[3], smoothstep(0., .7, deep)), 1.); vHow = vec4(.52, 0., .5, .95 * smoothstep(.06, .75, deep)); }
  else { vec3 q = at(a, 0., .055); p = at(a, 0., 0.); vec3 n = vec3(0., 0., 1.); vec3 e = mix(p, q, deep) + n * sin(deep * 3.14159) * .012; vTurn = normalize(n * sin(deep * 3.14159) + normalize(p - q) * cos(deep * 3.14159) * .8 + 1e-4); p = e;
    vSkin = vec2(aAt.x * 64., deep * 6.); vRun = vec4(1., 0., 0., 1.); vDye = vec4(.985, .955, .875, 0.); vHow = vec4(.65, 0., .5, 0.); }
  vTurn = normalize(mat3(uPlace) * vTurn); p = (uPlace * vec4(p, 1.)).xyz; p.xy += normalize(vTurn.xy + 1e-5) * uHull / uPut.z; vAt = p; vMore = vec2(skin < .5 ? deep : 1., 0.); gl_Position = page(p); }`;

// vHow: tone, kind of skin, how far apart the lines are, how much of the light never gets here
// kinds: 0 bare, 1 scales, 2 barbs of a feather, 3 pits, 4 rings, 5 with a drawing of its own, 6 wing dust, 7 metal, 8 leaf, 9 the flesh of a fruit, 10 glass, 11 a wing with a picture in its scales, 12 petal, 13 a seed with a letter on it
export const SKIN_F = `
in vec3 vTurn, vAt; in vec2 vSkin, vMore; in vec4 vDye, vHow; flat in vec4 vRun;
layout(location = 0) out vec4 oInk; layout(location = 1) out vec4 oDye;
uniform vec3 uSun, uMark, uGold; uniform float uHull, uWet, uGrow, uMix, uHollow; uniform sampler2D uCoat, uCoat2; uniform vec4 uCoatWay, uCut, uGlow; // uCut: which way the burin goes, and how far it is
${CUT}
void main() {
  if (vMore.x > uGrow) discard;
  float when = dot(vAt.xy, uCut.xy) + uCut.z, gone = uCut.w * 1.3; // gone: how much of the plate has been cut
  if (uHollow > .5) { oInk = vec4(uHull > 0. ? 0. : 1., 0., 0., 1.); oDye = vec4(1.); return; } // only its outline is left
  if (uHull > 0.) { oInk = vec4(smoothstep(0., .03, gone - when - .1), 0., 0., 1.); oDye = vec4(1.); return; }
  vec3 n = normalize(vTurn); if (!gl_FrontFacing) n = -n;
  float kind = floor(vHow.y * 255. / 16. + .5), tone = vHow.x * 2., open = max(vHow.z * 2., .1), shut = vHow.w;
  vec2 s = vSkin; float wob = grain(s * .021) - .5; vec3 dye = vDye.rgb;
  // small shapes in the skin, as shade
  float cut = 0., hard = 0.; // hard: a line cut for its own sake
  if (kind == 1.) { vec2 q = vec2(s.x / 4., s.y / 6.); q.x += .5 * mod(floor(q.y), 2.); vec2 f = fract(q) - vec2(.5, 0.); float r = length(vec2(f.x * 1.1, f.y - .1)); cut = smoothstep(.62, .3, abs(r - .62) * 3.) * .5 + smoothstep(.35, 1., f.y) * .22; }
  else if (kind == 3.) { vec2 q = s / vec2(3.2, 3.6); vec2 i = floor(q), f = fract(q) - .5; f += (vec2(grain(i * .137), grain(i * .137 + .5)) - .5) * .7; cut = smoothstep(.34, .1, length(f)) * .55; }
  else if (kind == 6. || kind == 11.) { float vein = abs(fract(s.x / 7.67) - .5) * 7.67; cut = .16 + .34 * smoothstep(.75, .1, vein) + .22 * smoothstep(.5, .9, grain(s * vec2(.035, .012))); if (kind == 11.) cut *= .6; }
  else if (kind == 2.) cut = .1 + .3 * smoothstep(1.6, 0., s.x) ;
  else if (kind == 4.) cut = smoothstep(.72, 1., fract(s.y / 9.)) * .4;
  else if (kind == 8.) { float px = fwidth(s.x), v = abs(fract((s.y - s.x * .4) / 5.2) - .5) * 5.2, py = fwidth(s.y - s.x * .4); hard = max(smoothstep(1.5, .5, abs(s.x - 17.) / px), smoothstep(1.7, .6, s.x / px)); hard = max(hard, smoothstep(1.1, .3, v / py) * smoothstep(17., 11., s.x) * .8 * smoothstep(1.6, .7, py)); cut = .16 * smoothstep(1.7, .2, v) + .16 * smoothstep(5., 0., s.x); }
  else if (kind == 12.) { hard = smoothstep(1.5, .5, abs(s.x - 17.) / fwidth(s.x)); cut = .2 * smoothstep(.55, .85, grain(vec2(s.x * .06, s.y * .004))); }
  else if (kind == 9.) { float cell = grain(s * vec2(.045, .012)) * .6 + grain(s * vec2(.11, .03)) * .4; cut = smoothstep(.58, .4, cell) * .28; dye *= .93 + .16 * cell; }
  float nl = dot(n, uSun), back = max(0., -dot(n.xy, normalize(uSun.xy))), rim = pow(1. - max(n.z, 0.), 2.2);
  float lum = (.2 + .92 * max(nl, 0.) + .34 * rim * back) * (1. - shut * .82); // light thrown back from below keeps the far edge from going dead
  if (kind == 7.) { vec3 r = reflect(vec3(0., 0., -1.), n); float sky = smoothstep(-.25, .75, r.y + .25 * r.x) ; lum = (.1 + .62 * sky + .5 * pow(max(0., dot(r, uSun)), 6.) + .3 * smoothstep(.12, 0., abs(r.y + .32)) * back) * (1. - shut * .82); }
  if (kind == 10.) { lum = 1.02 - .62 * pow(1. - max(n.z, 0.), 1.7) - .12 * smoothstep(.2, -.6, nl) - shut * .5; cut = smoothstep(.8, 1., fract(s.x / 8.)) * .16; }
  if (kind == 5.) { // the drawing on a shell. While one shell grows into the next, the new drawing comes in from the lip
    vec2 k = s * uCoatWay.xy + uCoatWay.zw, miss = (vec2(grain(s * .013 + .2), grain(s * .013 + .7)) - .5) * uCoatWay.xy * 2.6; float come = smoothstep(1. - uMix * 1.1, 1.06 - uMix * 1.1, vMore.x) * step(.001, uMix);
    float p = smoothstep(.36, .64, mix(texture(uCoat, k).r, texture(uCoat2, k).r, come)), hand = smoothstep(.36, .64, mix(texture(uCoat, k + miss).r, texture(uCoat2, k + miss).r, come)); dye = mix(dye, uMark, hand * .9); cut += p * .3; }
  if (kind == 11.) { // a picture laid in scales, one colour to a scale, row over row
    vec2 g = vec2(92., 124.), q = vMore * g; q.x += .5 * mod(floor(q.y), 2.); vec2 cell = floor(q), f = fract(q) - vec2(.5, 0.); vec4 one = texture(uCoat, (cell + vec2(.5 - .5 * mod(cell.y, 2.), .5)) / g); float own = grain(cell * vec2(.137, .211));
    dye = mix(dye * (.88 + .22 * own), uMark, one.r * (.8 + .2 * own)); dye = mix(dye, uGold, one.g); cut = cut * (1. - one.g) + one.r * .3; float px = fwidth(q.y); cut += .3 * smoothstep(.8, 1., f.y + abs(f.x) * .5) * smoothstep(.3, .1, px); }
  if (kind == 13.) {
    if (uCoatWay.w > .5) {
      float ring = length((vMore - vec2(.5,.515)) * vec2(1.,.89));
      float wash = .22 + .78 * smoothstep(.25, .46, ring + .017 * wob);
      dye = mix(dye,uMark,wash * .86);
      cut += (1. - smoothstep(.003,.012,abs(ring-.374))) * .66;
    }
    float d = texture(uCoat, vMore).r, px = max(fwidth(d), .02); hard = smoothstep(.5 - px, .5 + px, d); cut *= 1. - hard; cut -= 1.7 * smoothstep(.03, .3, textureLod(uCoat, vMore, 3.4).r); } // no shading close to the letter, or an E would be read as an F
  float glow = uGlow.z * exp(-pow((vMore.y - uGlow.x) / uGlow.y, 2.)); lum += glow * .8; cut *= 1. - glow; dye = mix(dye, uGold, clamp(glow, 0., 1.) * .85);
  float c = clamp(1.02 - lum * tone, 0., 1.) + cut * .55; c = clamp(c, 0., .96); c = mix(c, c * c * (3. - 2. * c), .5);
  float p1 = (s.x * vRun.x + s.y * vRun.y) / open + wob * .9, p2 = (s.x * vRun.z + s.y * vRun.w) / open - wob * .7;
  // one set of lines; where it is pale they break up into flicks and then into dots
  float c1 = clamp(c * 1.12 + .03, .06, .78); vec3 a = rule(p1, c1);
  float g1 = max(length(vec2(dFdx(p1), dFdy(p1))), 1e-6), row = floor(p1 * exp2(-floor(log2(g1 * uGap))) + .5);
  float along = (s.x * vRun.z + s.y * vRun.w) / open;
  float dash = 1.; if (c < .3) { float g = max(length(vec2(dFdx(along), dFdy(along))), 1e-6), k = exp2(floor(log2(g * uGap * 2.6))), t = abs(fract(along / k + row * .5 + grain(vec2(row * .173, .3))) * 2. - 1.), px = g / k * 2.; dash = smoothstep(-px, px, c / .3 * 1.06 - t); }
  // the burin has got as far as this, a little further in one line than in the next
  float done = smoothstep(0., .035, gone - when - .22 * grain(vec2(row * .173, .71)));
  float ink = a.x * dash * done;
  // a second set across it, only where it is darker, and a dot in every opening where it is neither
  float later = smoothstep(.02, .06, gone - when - .24);
  if (c > .5) ink = max(ink, rule(p2, (c - .5) * 1.25).x * later);
  if (c > .8) ink = max(ink, rule(p1 * .5 - p2 * .5, (c - .8) * 1.6).x * later);
  ink = max(ink, hard * done);
  oInk = vec4(ink, c, 0., 1.);
  // the washes go on one colour after another: yellows, reds, greens, blues
  float turn = clamp(.5 + .8 * (dye.b - dye.r), 0., 1.), wet = smoothstep(0., .05, uWet * 1.15 - turn * .7 - grain(s * .017) * .28);
  float sheen = vDye.a * pow(max(0., dot(reflect(vec3(0., 0., -1.), n), uSun)), 24.);
  oDye = vec4(mix(vec3(1.), mix(dye, dye * dye, c * .45), wet), 1. - sheen); }`;
