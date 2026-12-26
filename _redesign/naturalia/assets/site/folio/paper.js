/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The paper and what lies on it: the leaf with its plate pressed in, the copper under it, the tissue guard, the brass of the lens.
const GRAIN = `
uniform sampler2D uGrain; uniform float uNarrow, uWide; // uWide: the page, in its points
float grain(vec2 p) { return texture(uGrain, p).r; }
vec3 paper(vec2 q) { // q: a place on the page, in its points, from the top left
  // clouds of pulp, each turned its own way so that nothing repeats
  float pulp = grain(mat2(.87, .5, -.5, .87) * q / 811.) * .5 + grain(mat2(.6, -.8, .8, .6) * q / 283.) * .32 + grain(mat2(.28, .96, -.96, .28) * q / 109.) * .18, fibre = grain(mat2(.96, .28, -.28, .96) * q * vec2(1., .6) / 67.);
  // laid lines close together, and the chain lines across them: never evenly spaced, and gone where the sheet is thick
  float laid = sin(q.y * 2.05 + grain(q / 900.) * 6.) * .5 + .5, x = q.x + 2.6 * grain(q / 640.), cell = floor(x / 118.);
  float own = grain(vec2(cell * .377, .21)), chain = exp(-pow((x - (cell + .5 + (own - .5) * .72) * 118.) / 1.3, 2.)) * smoothstep(.42, .8, grain(vec2(cell * .618, q.y / 1370.)));
  vec3 c = vec3(.925, .872, .755) * (.93 + .1 * pulp + .035 * fibre) * (1. - .014 * laid - .026 * chain);
  // brown spots, and one old tide line on every few pages
  float spot = grain(mat2(.8, .6, -.6, .8) * q / 467. + .37) * .5 + grain(q.yx / 1130. + .11) * .32 + grain(q / 57.) * .18, fox = smoothstep(.77, .9, spot) * .42 + smoothstep(.7, .8, spot) * .1; c *= mix(vec3(1.), vec3(.87, .75, .56), fox);
  float leaf = floor(q.y / 2700.), side = mod(leaf, 2.); vec2 t = (q - vec2(side > .5 ? uWide * .02 : uWide, leaf * 2700. + 1500.)) / vec2(min(380., uWide * .4), 560.); float tide = length(t) + (grain(q / 390.) - .5) * .5 + (grain(q / 71.) - .5) * .06;
  c *= mix(vec3(1.), vec3(.9, .8, .64), .5 * exp(-pow((tide - .97) * 34., 2.)) + .11 * smoothstep(1.02, .9, tide));
  // the fold of the book on one side, and the worn edge of the whole block on the other
  float edge = uWide - q.x, thick = uNarrow > .5 ? 5. : 11.; c *= 1. - .3 * exp(-q.x / (uNarrow > .5 ? 7. : 24.));
  if (edge < thick + 3.) { float leafy = grain(vec2(q.x * .9, q.y / 260.)), wear = grain(vec2(.3, q.y / 610.)) * .6 + grain(vec2(q.x / 20., q.y / 90.)) * .4; vec3 gilt = mix(vec3(.74, .6, .38), vec3(.93, .8, .5), leafy) * (.72 + .5 * grain(vec2(.5, q.y / 333.))); vec3 bare = vec3(.8, .71, .56) * (.8 + .3 * leafy);
    c = mix(c, mix(bare, gilt, smoothstep(.35, .6, wear)), smoothstep(thick + .6, thick - .4, edge)); c *= 1. - .35 * exp(-pow(edge - thick - .8, 2.) / 2.); }
  return c; }
`;

/* ---- a leaf: the page, or a piece of it, and it can be rolled up ---- */
// uPiece: which part of the page this is. uView: where the window is on it. uCurl: which way it rolls, how far it has got, how wide the roll is
export const LEAF_V = `
uniform vec4 uPiece, uView, uCurl; out vec2 vAt; out float vBack, vUp; const float PI = 3.14159265;
void main() {
  vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1), p; float z = 0.; vBack = 0.;
  if (uCurl.w > 0.) { // strips across the way it rolls
    k.y /= 160.; vec2 d = uCurl.xy, a = vec2(-d.y, d.x), mid = uPiece.xy + uPiece.zw * .5; float half1 = abs(d.x) * uPiece.z * .5 + abs(d.y) * uPiece.w * .5, wide = abs(d.y) * uPiece.z * .5 + abs(d.x) * uPiece.w * .5;
    float s = mix(-half1, half1, k.y); p = mid + a * (k.x * 2. - 1.) * wide; float r = uCurl.w, over = s - uCurl.z; vAt = p + d * s; float at = s;
    if (over > 0.) { if (over < PI * r) { at = uCurl.z + r * sin(over / r); z = r * (1. - cos(over / r)); vBack = over / r; } else { at = uCurl.z - (over - PI * r); z = 2. * r; vBack = PI; } }
    p += d * at; }
  else { p = uPiece.xy + uPiece.zw * k; vAt = p; }
  vUp = z; vec2 on = (p - uView.xy) / uView.zw; on = (on - .5) * (1. + z / 1300.) + .5; gl_Position = vec4(on.x * 2. - 1., 1. - on.y * 2., 0., 1.); }`;
// uPlate: the edge of the plate on the page. uTex: the part of the page that the picture covers. uDark: a black ground. uLens: middle, how wide, how strong
export const LEAF_F = `
in vec2 vAt; in float vBack, vUp; out vec4 o; uniform sampler2D uInk, uDye; uniform vec4 uPlate, uTex, uLens, uHole, uEdge, uFold; uniform float uHoles[8], uHas, uDark, uAlone, uBed, uSeen; uniform vec2 uDot; uniform vec3 uInkIs; uniform vec4 uFrame;
${GRAIN}
void main() {
  vec2 q = vAt; float glass = 0.;
  if (uLens.z > 0.) { vec2 d = (vAt - uLens.xy) / uLens.z; glass = length(d); if (glass > 1.) discard; q = uLens.xy + (vAt - uLens.xy) / uLens.w * (1. - .1 * pow(glass, 6.)); }
  if (uEdge.x > 0.) { // where this paper ends: torn by a mould, not cut
    float rag = 5. * grain(vec2(q.x / 210., .4)) + 3. * grain(vec2(q.x / 47., .8)) + 1.6 * grain(vec2(q.x / 11., .1)); if (q.y < uEdge.y + rag) discard; if (vAt.y > uEdge.z - rag && uEdge.w > .5) discard; }
  vec3 c = paper(q); float black = 0., has = 0.;
  if (uHas > .5) {
    // the plate: pressed into the sheet, so its edge catches the light
    vec2 mid = uPlate.xy + uPlate.zw * .5, e = abs(q - mid) - uPlate.zw * .5 + 7.; float edge = min(max(e.x, e.y), 0.) + length(max(e, 0.)) - 7.;
    vec2 way = e.x > e.y ? vec2(sign(q.x - mid.x), 0.) : vec2(0., sign(q.y - mid.y)); float bevel = exp(-pow((edge + 1.2) / 1.7, 2.)) * dot(way, vec2(.6, .8)), on = max(clamp(.5 - edge, 0., 1.), step(uTex.y + 1., uPlate.y) * step(q.y, uPlate.y + 8.)); // a picture may go on above its plate
    vec2 uv = (q - uTex.xy) / uTex.zw; uv.y = 1. - uv.y; vec4 ink = texture(uInk, uv); vec2 off = (vec2(grain(q / 120.), grain(q / 120. + .5)) - .5) * 3.4 / uTex.zw;
    vec2 in1 = step(vec2(0.), uv) * step(uv, vec2(1.)); ink *= in1.x * in1.y; has = ink.a; if (uAlone > .5 && has < .02) discard;
    vec4 dye = texture(uDye, uv + off); float pool = grain(q / 58.) * .5 + grain(q / 19.) * .5; vec3 sheet = c;
    c *= mix(vec3(1.), mix(vec3(1.), dye.rgb, .78 + .34 * pool), step(.001, has) * has); // the colour lies thicker in the hollows of the paper
    c += (1. - dye.a) * .1 * has; // gum on the dark parts
    if (uDark > 0.) { // a plate rocked all over until it prints black, and scraped back where the animals are
      float rock = grain(q * mat2(.8, .6, -.6, .8) / vec2(9., 31.)) + grain(q * mat2(.6, -.8, .8, .6) / vec2(9., 31.)) - 1.;
      vec2 k = (q - uPlate.xy) / uPlate.zw; float lift = .012 + .05 * smoothstep(.6, 1.05, k.y) + .022 * smoothstep(.9, .1, length((k - vec2(.36, .3)) * vec2(1., 1.2)));
      float tooth = smoothstep(.14, .34, fract(q.x * .41 + q.y * .13 + rock) * fract(q.y * .43 - q.x * .11 + rock * .7) + rock * .5);
      black = (1. - has) * (1. - lift * (.6 + tooth * 1.8)) * uDark * smoothstep(-.2, 1.1, -edge); }
    float over = min(1., ink.r * mix(.9, 1., pool) + black); c = mix(c, uInkIs * (.92 + .22 * grain(q / 97.)), over * .97 * (uAlone > .5 ? 1. : on));
    if (uAlone > .5) { o = vec4(c, has); return; }
    c *= 1. + bevel * .16; c *= 1. - .1 * smoothstep(9., 0., edge) * step(0., edge); }
  if (uFold.w > .5) { // a sheet that has been folded: every other crease stands up, and it has worn thin along them
    float k = (q.y - uFold.x) / uFold.y, n = round(k), d = (k - n) * uFold.y; if (n > .5 && n < uFold.z - .5) { float up = mod(n, 2.) * 2. - 1., w = .5 + .5 * grain(vec2(q.x / 90., n * .3)); c *= 1. + up * sign(d) * .1 * exp(-abs(d) / 30.); c = mix(c, vec3(.96, .92, .83), .55 * w * exp(-pow(d / (.8 + .8 * w), 2.))); c *= 1. - .16 * exp(-pow((d - 1.8) / 1.2, 2.)); } }
  if (uFrame.z > 0.) { // a printed border: a thick line, a thin one, and a turn in every corner
    vec2 h = uFrame.zw * .5, e = abs(q - uFrame.xy - h) - h; float in1 = -max(e.x, e.y), wob = (grain(q / 160.) - .5) * 1.2; float l1 = smoothstep(1.5, .7, abs(in1 - 13. + wob * .4)), l2 = smoothstep(.95, .25, abs(in1 - 18.5 + wob * .4)); vec2 g = -e - 18.5; float cut = length(g) - 15.;
    if (cut < 0.) { l1 = 0.; l2 = 0.; } float l3 = smoothstep(.95, .25, abs(cut)) * step(-5.5, min(g.x, g.y)) + smoothstep(.9, .2, abs(length(g - 4.) - 4.5)) + smoothstep(1.6, .9, length(g - 4.)); c = mix(c, uInkIs, max(max(l1, l2), min(1., l3) * step(0., in1 - 9.)) * (.8 + .2 * grain(q / 31.))); }
  for (int i = 0; i < 8; i++) if (uHole.z > 0. && abs(q.y - uHoles[i]) < 9. && uHoles[i] > 0.) { vec2 d = q - vec2(uHole.x, uHoles[i]); float r = length(d * vec2(1., .8)) + 2.2 * (grain(d / 60.) - .5); c = mix(vec3(.13, .09, .06), c, smoothstep(uHole.z - .7, uHole.z + .5, r)); c *= 1. + .12 * exp(-pow(r - uHole.z - 1., 2.)) * sign(d.y); }
  if (uBed > .5) { // rolled up: the back of the sheet, damp, with the picture showing through the wrong way round
    if (vBack > 1.5708) { vec2 b = vec2(uWide * .5 + (q.x - uWide * .5) * .7, q.y * .83 + 97.); vec3 thin = paper(b) * vec3(.985, .97, .95); float shown = dot(c, vec3(.3, .5, .2)) / dot(thin, vec3(.3, .5, .2)); c = thin * (1. - .2 * (1. - clamp(shown, 0., 1.))) * mix(vec3(1.), c / max(max(c.r, c.g), .2), .16 * has); }
    float a = min(vBack, 3.1416); // the light comes from above: bright where the roll begins to rise, dark under its edge, bright again on its back
    float light = a <= 0. ? 1. : a < 1.5708 ? 1. + .1 * sin(a * 2.2) - .62 * pow(a / 1.5708, 2.2) : .62 + .5 * sin((a - 1.5708) * 1.0) - .1 * smoothstep(2.4, 3.1416, a); c *= light; c *= 1. - .16 * smoothstep(3.1, 3.1416, a) * exp(-abs(vUp) / 900.); }
  if (uLens.z > 0.) { c *= 1. - .34 * pow(glass, 9.); c += .1 * smoothstep(.5, .0, length((vAt - uLens.xy) / uLens.z - vec2(-.42, -.52)) * 2.1) + .05 * smoothstep(.93, .98, glass); }
  o = vec4(c, uLens.z > 0. ? uSeen : 1.); }`;

/* ---- the bed of the press and the copper on it ---- */
// uPress: how far the sheet has been rolled off, how much of the ink has been wiped, where the light is. uRag: what the visitor has rubbed
export const COPPER_F = `
in vec2 vAt; out vec4 o; uniform sampler2D uInk, uRag; uniform vec4 uPlate, uView, uPress, uRoll; uniform float uClean; uniform vec2 uDot;
${GRAIN}
float deep(vec2 k) { vec4 i = texture(uInk, vec2(1. - k.x, 1. - k.y)); return i.r * i.a; } // the wrong way round, as it has to be
void main() {
  vec2 q = vAt, mid = uPlate.xy + uPlate.zw * .5, e = abs(q - mid) - uPlate.zw * .5 + 10.; float edge = min(max(e.x, e.y), 0.) + length(max(e, 0.)) - 10.;
  vec2 lamp = uPress.zw; float far = length((q - lamp) / vec2(uView.w)) ; float light = exp(-far * far * .8);
  // black iron with oil on it
  float rust = grain(q / 340.) * .6 + grain(q / 41.) * .4, brushed = grain(vec2(q.x / 900., q.y / 7.)); vec3 c = vec3(.085, .073, .068) * (.7 + .6 * rust + .35 * brushed); c += vec3(.33, .2, .1) * light * (.05 + .16 * pow(brushed, 3.)) ;
  c *= 1. - .75 * exp(-max(edge, 0.) / 26.) * step(0., edge);
  if (edge < 0.) {
    vec2 k = (q - uPlate.xy) / uPlate.zw, d = uDot / uPlate.zw; float has = texture(uInk, vec2(1. - k.x, 1. - k.y)).a, h = deep(k), hx = deep(k + vec2(d.x, 0.)) - deep(k - vec2(d.x, 0.)), hy = deep(k + vec2(0., d.y)) - deep(k - vec2(0., d.y));
    float scratch = grain(vec2(dot(q, vec2(.8, .6)) / 2.1, dot(q, vec2(-.6, .8)) / 610.)), rock = grain(q * mat2(.8, .6, -.6, .8) / vec2(9., 31.)) + grain(q * mat2(.6, -.8, .8, .6) / vec2(9., 31.)) - 1.;
    // smooth where an animal is, rocked rough everywhere else
    vec3 n = normalize(vec3((scratch - .5) * .16 + hx * .8 + rock * .5 * (1. - has) + (grain(q / 700.) - .5) * .22, (grain(q / 23.) - .5) * .05 + hy * .8 + rock * .5 * (1. - has) + (grain(q / 700. + .4) - .5) * .22, 1.));
    vec3 l = normalize(vec3(lamp - q, uView.w * .42)), r = reflect(-l, n); float spec = pow(max(r.z, 0.), mix(5., 26., has)), dif = max(dot(n, l), 0.);
    float room = smoothstep(.1, .9, grain((q + n.xy * 420.) / 1500.)); vec3 metal = mix(vec3(.62, .25, .115), vec3(.96, .56, .32), has * .55 + .2 * scratch);
    vec3 shine = metal * (.2 + .62 * dif * (.45 + light) + .42 * room * (.35 + has * .65)) + vec3(1., .74, .48) * spec * (.3 + .9 * light) * mix(.4, 1., has);
    float lip = exp(-pow((edge + 4.) / 2.6, 2.)); vec2 way = e.x > e.y ? vec2(sign(q.x - mid.x), 0.) : vec2(0., sign(q.y - mid.y)); shine *= 1. + lip * 1.4 * dot(way, normalize(lamp - q + 1e-3));
    // ink: it goes from the face of the plate and stays in the lines. On the smooth places there is hardly any to begin with
    float rag = texture(uRag, vec2(k.x, k.y)).r, swirl = grain(q / 190. + .03 * sin(q.yx / 37.)), wiped = smoothstep(-.06, .1, uClean * 1.25 - dot(k, vec2(.62, .38)) - .16 * swirl); wiped = max(wiped, smoothstep(.1, .6, rag + .3 * swirl * rag));
    float film = mix(mix(.86, .3, has) + .1 * swirl, .05 + .06 * swirl * (1. - has * .5), wiped), line1 = clamp(h * 1.25 + (1. - has) * .3 * smoothstep(.45, .7, rock + .55), 0., 1.) * .92, ink = max(film, line1);
    vec3 wet = vec3(.05, .036, .03) + vec3(.7, .55, .42) * pow(max(r.z, 0.), 30.) * (.2 + light) * .5 * film + .02 * swirl; c = mix(shine, wet, ink); }
  // under the roll it is dark
  float lift = dot(q - uRoll.xy, uRoll.zw); c *= mix(.12, 1., smoothstep(-10., uView.w * .42, lift));
  o = vec4(c, 1.); }`;

/* ---- the tissue over a plate ---- */
// it hangs on the outer edge and is turned over: uTurn is how far, 0 to 1
export const GUARD_V = `
uniform vec4 uPiece, uView; uniform float uTurn, uShade; out vec2 vK; out vec3 vN; out float vZ; 
void main() {
  float s = float(gl_VertexID >> 1) / 40., t = float(gl_VertexID & 1); float a = uTurn * 3.3, x = 0., z = 0., th = 0.;
  for (int i = 0; i < 24; i++) { float k = s * (float(i) + .5) / 24.; th = a * (.42 + .58 * smoothstep(0., 1., k)) * smoothstep(0., .4, uTurn + k * .5 * step(.001, uTurn)); th += .22 * sin(k * 5. - uTurn * 6.) * uTurn * (1. - uTurn) * 4. * .5; x += cos(th) * s / 24.; z += sin(th) * s / 24.; }
  z *= uPiece.z; vec2 p = vec2(uPiece.x + uPiece.z - x * uPiece.z, uPiece.y + t * uPiece.w); vK = vec2(1. - s, t); vN = vec3(sin(th), 0., cos(th)); vZ = z;
  if (uShade > .5) { p += vec2(z * .22 + 4., z * .3 + 5.); z = 0.; }
  vec2 on = (p - uView.xy) / uView.zw; vec2 eye = vec2(.5, .5); on = (on - eye) * (1. + z / 1900.) + eye; gl_Position = vec4(on.x * 2. - 1., 1. - on.y * 2., 0., 1.); }`;
export const GUARD_F = `
in vec2 vK; in vec3 vN; in float vZ; out vec4 o; uniform sampler2D uInk; uniform vec4 uPiece, uPlate, uView; uniform float uTurn, uShade, uDark, uSeen;
${GRAIN}
void main() {
  vec2 q = uPiece.xy + vK * uPiece.zw, m = min(vK, 1. - vK) * uPiece.zw; float in1 = smoothstep(0., 1.2, min(min(m.x, m.y) - 1.4 * grain(q / 31.), 40.));
  if (uShade > .5) { float soft = 6. + vZ * .16; float e = smoothstep(0., soft, m.y) * smoothstep(0., soft, vK.x * uPiece.z); o = vec4(.2, .13, .07, .2 * e * uSeen * smoothstep(0., 30., vZ)); return; }
  // very thin, crumpled once and smoothed out again, with threads in it
  float c1 = grain(mat2(.8, .6, -.6, .8) * q / 520.), c2 = grain(mat2(.6, -.8, .8, .6) * q / 290.), crease = pow(1. - abs(c1 * 2. - 1.), 14.) * .7 + pow(1. - abs(c2 * 2. - 1.), 20.) * .5, fibre = grain(mat2(.98, .17, -.17, .98) * q * vec2(1., .16) / 57.) * .6 + grain(mat2(.17, .98, -.98, .17) * q * vec2(1., .16) / 57.) * .4;
  vec3 n = normalize(vN * (vN.z < 0. ? -1. : 1.) + vec3(c1 - .5, c2 - .5, 0.) * .2); float light = .84 + .2 * dot(n, normalize(vec3(-.5, .58, .64))) + .16 * abs(vN.x) * smoothstep(0., .5, uTurn);
  // what lies under it, dimly
  float thru = 0.; float flat1 = exp(-vZ / 26.); vec2 k = (q - uPlate.xy) / uPlate.zw; float r = 2.5 + vZ * .35; for (int i = 0; i < 9; i++) { float a = float(i) * 2.4, w = sqrt(float(i) / 9.); vec2 g = k + vec2(cos(a), sin(a)) * w * r / uPlate.zw; if (g.x > 0. && g.y > 0. && g.x < 1. && g.y < 1.) { vec4 i1 = texture(uInk, vec2(g.x, 1. - g.y)); thru += (i1.g * i1.a * .8 + i1.r * .35 + uDark * (1. - i1.a)) / 9.; } }
  vec3 c = vec3(1., .955, .885) * light * (.93 + .1 * fibre) * mix(vec3(1.), vec3(.97, .95, .93), abs(vN.x)) + crease * vec3(.07, .06, .045); c *= 1. - thru * .62 * flat1; float a = mix(.6, .84, flat1) + crease * .12 + .1 * (fibre - .5); o = vec4(c, clamp(a, 0., 1.) * in1 * uSeen); }`;

/* ---- a hand lens: brass, with a turned handle ---- */
export const LENS_F = `
in vec2 vAt; out vec4 o; uniform vec4 uLens; uniform float uSeen, uShade;
${GRAIN}
float bar(vec2 p, vec2 a, vec2 b, float r) { vec2 d = b - a; float h = clamp(dot(p - a, d) / dot(d, d), 0., 1.); return length(p - a - d * h) - r; }
void main() {
  vec2 p = vAt - uLens.xy; float R = uLens.z, r = length(p); vec2 way = normalize(vec2(.62, .78)); float ring = abs(r - R - 3.) - 4.2, along = dot(p, way), side = dot(p, vec2(-way.y, way.x));
  float neck = bar(p, way * (R + 7.), way * (R + 22.), 3.6); float k = clamp((along - R - 20.) / 78., 0., 1.), fat = 6.4 + 2.2 * sin(k * 3.14) + 1.1 * exp(-pow((k - .06) * 26., 2.)) + .9 * exp(-pow((k - .94) * 26., 2.)); float hold = max(abs(side) - fat, abs(along - R - 59.) - 39. - sqrt(max(0., 1. - pow(side / fat, 2.))) * 4.);
  if (uShade > .5) { float d = min(min(ring, neck), hold); float inside = r < R ? .1 : 0.; o = vec4(.13, .08, .04, (.34 * smoothstep(9., -4., d) + inside) * uSeen); return; }
  float d = min(min(ring, neck), hold), a = clamp(.5 - d, 0., 1.); if (a <= 0.) discard;
  float x = ring < min(neck, hold) ? (r - R - 3.) / 4.6 : side / (hold < neck ? fat : 3.8); vec2 out1 = ring < min(neck, hold) ? p / r : vec2(-way.y, way.x); vec3 n = normalize(vec3(out1 * x, sqrt(max(.02, 1. - x * x))));
  vec3 t = reflect(vec3(0., 0., -1.), n); float sky = smoothstep(-.3, .8, -t.y - .3 * t.x), hot = pow(max(0., dot(t, normalize(vec3(-.52, -.58, .627)))), 18.); vec3 c;
  if (hold < min(ring, neck)) { float wood = grain(vec2(along / 160., side / 21. + .4)); c = mix(vec3(.19, .075, .035), vec3(.43, .2, .09), wood) * (.45 + .8 * sky) + hot * .5; }
  else c = mix(vec3(.33, .2, .06), vec3(.95, .76, .36), sky) * (.82 + .3 * grain(p / 53.)) + vec3(1., .93, .7) * hot * .9;
  o = vec4(c, a * uSeen); }`;

/* ---- the endpaper, once it has dried ---- */
// uLabel: where the label is pasted on, which throws a little shadow. uTop: where the last leaf ends
export const ENDS_F = `
in vec2 vAt; out vec4 o; uniform sampler2D uInk; uniform vec4 uPlate, uLabel; uniform float uTop;
${GRAIN}
void main() {
  vec2 q = vAt, k = (q - uPlate.xy) / uPlate.zw; float pulp = grain(q / 83.) * .6 + grain(q / 23.) * .4; vec3 c = texture(uInk, vec2(k.x, 1. - k.y)).rgb;
  c = mix(c, vec3(.93, .87, .74), .07 + .1 * smoothstep(.62, .9, pulp)); // the colour is thin on the high places of the paper
  c *= .93 + .1 * pulp; c += .035 * smoothstep(.45, .9, grain(q / 900. + .3));
  vec2 e = abs(q - uLabel.xy - uLabel.zw * .5 - vec2(3., 5.)) - uLabel.zw * .5; float d = length(max(e, 0.)) + min(max(e.x, e.y), 0.); c *= 1. - .5 * smoothstep(16., -2., d);
  c *= 1. - .5 * exp(-max(q.y - uTop, 0.) / 14.); c *= 1. - .45 * exp(-q.x / (uNarrow > .5 ? 7. : 26.));
  float thick = uNarrow > .5 ? 5. : 11., edge = uWide - q.x; if (edge < thick) c = mix(vec3(.55, .42, .25), vec3(.86, .72, .45), grain(vec2(q.x * .9, q.y / 260.))) * (.8 + .4 * grain(vec2(.5, q.y / 333.)));
  o = vec4(c, 1.); }`;
