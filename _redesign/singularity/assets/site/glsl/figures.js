/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, a small orange space suit with a clock for a tummy, and Fetch, a probe with a sheet of solar cells for an ear.
// Both are solid shapes, drawn in a small picture of their own (one half each) and lit by the hole; the big shader then bends that picture.
export const LIMBS = 12;

const SHAPES = `
in vec2 uv;
out vec4 o;
uniform float uDog, uTurns, uRun, uT, uSize;
uniform mat3 uBody, uHead; // how they are turned
uniform vec3 uLimb[${LIMBS}], uKey; // elbows, hands, knees, feet and what they carry; where the hole is
uniform vec4 uEyes; // looking right, looking up, how open, how glad
uniform sampler2D uN;
const float SUIT = 1., IVORY = 2., GLASS = 3., DIAL = 4., TEAL = 5., LAMP = 6., DARK = 7., COFFEE = 8., CELLS = 9.;

float box(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r;
}
float rod(vec3 p, vec3 a, vec3 b, float r) {
  vec3 q = p - a, v = b - a;
  return length(q - v * clamp(dot(q, v) / dot(v, v), 0., 1.)) - r;
}
float disc(vec3 p, float r, float h, float round_) {
  vec2 q = vec2(length(p.xy) - r, abs(p.z) - h);
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - round_;
}
float blend(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.) / k;
  return min(a, b) - h * h * k * .25;
}
void put(inout vec2 have, float d, float what) {
  if (d < have.x) have = vec2(d, what);
}
vec3 inhead(vec3 p) {
  return (p - (uDog > .5 ? vec3(.40, .20, 0.) : vec3(0., .04, 0.))) * uHead;
}
// the case of the head, its dark window, and what stands out from it
void head(vec3 h, vec3 size, inout vec2 m) {
  float shell = box(h, size - .15, .15);
  put(m, max(shell, -box(h - vec3(0., -.01, size.z), vec3(size.xy * .82 - .10, .06), .09)), uDog > .5 ? IVORY : SUIT);
  // the window bulges a little, so what it mirrors bends too
  vec3 g = h - vec3(0., -.01, size.z - .115);
  g.z += dot(g.xy, g.xy) * .42;
  put(m, box(g, vec3(size.xy * .82 - vec2(.055, .075), .045), .05) * .85, GLASS);
}
vec2 botch(vec3 p) {
  vec2 m = vec2(9., 0.);
  vec3 h = inhead(p) - vec3(0., .33, 0.);
  head(h, vec3(.40, .31, .33), m);
  vec3 e = vec3(abs(h.x) - .41, h.y, h.z);
  put(m, disc(e.zyx, .085, .025, .02), SUIT);
  put(m, disc(e.zyx - vec3(0., 0., .045), .045, .01, .01), IVORY);
  put(m, min(rod(h, vec3(.12, .29, 0.), vec3(.14, .42, 0.), .018), rod(h, vec3(.14, .42, 0.), uLimb[10], .018)), DARK);
  put(m, box(h - uLimb[10], vec3(.028), .016), LAMP);
  put(m, disc((p - vec3(0., -.005, 0.)).xzy, .15, .02, .02), IVORY);
  float suit = box(p - vec3(0., -.22, 0.), vec3(.10, .09, .06), .14);
  for (int s = 0; s < 2; s++) {
    float side = s == 0 ? -1. : 1.;
    vec3 a = vec3(side * .21, -.12, 0.), l = vec3(side * .10, -.38, 0.);
    suit = blend(suit, min(rod(p, a, uLimb[s * 2], .068), rod(p, uLimb[s * 2], uLimb[s * 2 + 1], .062)), .05);
    suit = blend(suit, min(rod(p, l, uLimb[4 + s * 2], .078), rod(p, uLimb[4 + s * 2], uLimb[5 + s * 2], .072)), .05);
    put(m, length(p - uLimb[s * 2 + 1]) - .078, IVORY);
    put(m, box(p - uLimb[5 + s * 2] - vec3(0., -.03, .03), vec3(.035, .015, .06), .045), IVORY);
  }
  put(m, suit, SUIT);
  put(m, disc(p - vec3(0., -.225, .185), .150, .012, .022), DARK);
  put(m, disc(p - vec3(0., -.225, .200), .128, .012, .012), DIAL);
  put(m, box(p - vec3(0., -.18, -.26), vec3(.13, .15, .05), .05), IVORY);
  // his coffee: the mug stays in the glove, the coffee has its own ideas
  vec3 c = p - uLimb[8];
  put(m, max(disc(c.xzy, .070, .070, .012), -disc((c - vec3(0., .03, 0.)).xzy, .056, .07, .01)), IVORY);
  put(m, length(vec2(length(c.xy - vec2(-.09, 0.)) - .042, c.z)) - .013, IVORY);
  float wob = .006 * sin(c.x * 40. + uT * 3.) + .006 * sin(c.y * 36. - uT * 2.3);
  put(m, length(p - uLimb[9]) - .058 + wob, COFFEE);
  return m;
}
// a place as his ear sees it: the ear hangs on a hinge and flies up when he runs
vec3 ear(vec3 h) {
  float a = uLimb[10].x, ca = cos(a), sa = sin(a);
  vec3 r = h - vec3(-.262, .175, -.01);
  return vec3(mat2(ca, sa, -sa, ca) * r.xy, r.z);
}
vec2 fetch(vec3 p) {
  vec2 m = vec2(9., 0.);
  vec3 q = p;
  q.yz *= 1. + .16 * smoothstep(.1, -.3, p.x); // a little slimmer behind
  float trunk = box(q, vec3(.27, .06, .055), .118) * .86;
  put(m, trunk, abs(p.x + .02) < .10 ? TEAL : IVORY);
  put(m, rod(p, vec3(.27, .05, 0.), vec3(.38, .19, 0.), .085), TEAL);
  vec3 k = p - vec3(.345, .145, 0.), way = normalize(vec3(.6, .8, 0.));
  put(m, length(vec2(length(k - way * dot(k, way)) - .092, dot(k, way))) - .026, LAMP);
  for (int i = 0; i < 4; i++) {
    float front = i < 2 ? 1. : -1., side = (i & 1) == 0 ? 1. : -1.;
    vec3 hip = vec3(front * .24, -.05, side * .115), knee = uLimb[i * 2], paw = uLimb[i * 2 + 1];
    put(m, rod(p, hip, knee, .058), TEAL);
    put(m, rod(p, knee, paw, .040), IVORY);
    put(m, length((p - paw - vec3(.02, 0., 0.)) * vec3(.8, 1.1, 1.)) - .055, IVORY);
  }
  put(m, min(rod(p, vec3(-.34, .06, 0.), uLimb[8], .020), rod(p, uLimb[8], uLimb[9], .018)), TEAL);
  put(m, length(p - uLimb[9]) - .042, IVORY);
  vec3 h = inhead(p) - vec3(0., .20, 0.);
  head(h, vec3(.25, .205, .225), m);
  put(m, box(h - vec3(0., -.125, .27), vec3(.055, .022, .06), .042), IVORY);
  put(m, length((h - vec3(0., -.092, .365)) * vec3(.8, 1.1, 1.)) - .028, DARK);
  put(m, rod(h, vec3(.05, .2, 0.), uLimb[11], .014), DARK);
  put(m, box(h - uLimb[11], vec3(.022), .013), LAMP);
  // the ear on this side is the sheet of cells, on a hinge
  vec3 r = ear(h);
  put(m, box(r - vec3(0., -.155, 0.), vec3(.002, .165, .105), .014), TEAL);
  put(m, box(r - vec3(-.008, -.155, 0.), vec3(.002, .145, .085), .010), CELLS);
  put(m, rod(r, vec3(0., 0., -.09), vec3(0., 0., .09), .022), DARK);
  put(m, box(h - vec3(.245, .13, 0.), vec3(.01, .06, .05), .025), TEAL);
  return m;
}
vec2 map(vec3 p) {
  return uDog > .5 ? fetch(p) : botch(p);
}`;

const LIGHT = `
vec3 normal(vec3 p, float e) {
  vec2 k = vec2(e, -e);
  return normalize(k.xyy * map(p + k.xyy).x + k.yyx * map(p + k.yyx).x + k.yxy * map(p + k.yxy).x + k.xxx * map(p + k.xxx).x);
}
float shadow(vec3 p, vec3 to) {
  float s = 1., t = .03;
  for (int i = 0; i < 12; i++) {
    float d = map(p + to * t).x;
    s = min(s, 7. * d / t);
    if (s < .02 || t > 1.4) break;
    t += clamp(d, .03, .16);
  }
  return clamp(s, 0., 1.);
}
// the hole as it is seen in something shiny: a black spot, a bright ring, the disc across it, a few stars
vec3 mirror(vec3 r, vec3 key) {
  float a = acos(clamp(dot(r, key), -1., 1.));
  vec3 c = vec3(1., .72, .42) * exp(-pow((a - .34) / .07, 2.)) * 2.6;
  c += vec3(1., .62, .30) * exp(-pow(dot(r, normalize(vec3(.2, 1., .1))) * 11., 2.)) * smoothstep(1.1, .3, a) * smoothstep(.16, .26, a) * 2.;
  vec3 g = floor(r * 16.);
  return c + vec3(.6, .75, 1.) * step(.94, h33(g).x) * smoothstep(.45, .1, length(r * 16. - g - .5)) * .8 + vec3(.012, .016, .03);
}
// two tall pale eyes on the dark window: they look about, close to a line, and turn up at the ends when they are glad
float eyes(vec2 q, vec2 size) {
  q -= uEyes.xy * size * .22;
  float side = abs(q.x) - size.x * .42, bow = side * side / size.x * 3.4 * uEyes.w;
  vec2 b = abs(vec2(side, q.y + bow * 1.4 - uEyes.w * size.y * .10)) - vec2(size.x * mix(.13, .20, uEyes.w), size.y * mix(.07, .40, uEyes.z * (1. - uEyes.w * .86)));
  return length(max(b, 0.)) + min(max(b.x, b.y), 0.) - size.x * .05;
}
vec3 dial(vec2 q, float turns) {
  float r = length(q), a = fract(atan(q.x, q.y) / TAU), hand = fract(turns), aw = 3. / uSize / .13, mark = abs(fract(a * 10. + .5) - .5) * r * .628;
  vec3 c = mix(vec3(.86, .83, .72), vec3(1., .24, .03), smoothstep(.01, 0., a - hand) * step(r, .80));
  c = mix(c, vec3(.05, .05, .08), smoothstep(aw, -aw, mark - .04) * step(.74, r));
  vec2 tip = vec2(sin(hand * TAU), cos(hand * TAU)) * .72;
  float d = length(q - tip * clamp(dot(q, tip) / dot(tip, tip), 0., 1.)) - .06;
  return mix(c, vec3(.03, .03, .06), smoothstep(aw, -aw, min(d, r - .14)));
}
vec3 shade(vec3 p, vec3 v, float what, vec3 key) {
  vec3 N = normal(p, .004), h = inhead(p) - vec3(0., uDog > .5 ? .20 : .33, 0.);
  if (what == DIAL && N.z > .5) return dial((p.xy - vec2(0., -.225)) / .13, uTurns) * 1.25;
  vec3 R = reflect(v, N);
  if (what == GLASS) {
    vec2 size = uDog > .5 ? vec2(.17, .10) : vec2(.255, .175);
    float d = eyes(h.xy - vec2(0., uDog > .5 ? .045 : -.01), size);
    vec3 c = vec3(.010, .013, .022) + mirror(R, key) * (.10 + .9 * pow(1. - max(dot(N, -v), 0.), 3.)) * .55;
    float on = smoothstep(.006, -.006, d) * step(0., h.z);
    return mix(c, vec3(.72, 1., .86) * 1.9, on) + vec3(.3, .9, .7) * exp(-max(d, 0.) * 26.) * .22 * step(0., h.z);
  }
  if (what == LAMP) return vec3(1., .20, .025) * (uDog > .5 ? 1.5 : 2.2);
  vec3 q = uDog > .5 ? p : (h.y > -.31 ? h : p);
  float wear = texture(uN, q.xy * .9 + q.z * .7).x, seam = 0.;
  vec3 c = what == SUIT ? vec3(1., .165, .018) : what == IVORY ? vec3(.86, .80, .68) : what == TEAL ? vec3(.02, .22, .22) : what == COFFEE ? vec3(.055, .018, .006) : vec3(.10, .11, .13);
  if (what == CELLS) {
    vec2 g = abs(fract(ear(h).zy * 11.8 + vec2(0., .33)) - .5);
    c = mix(vec3(.015, .10, .34), vec3(.50, .75, .85), smoothstep(.09, .03, min(g.x, g.y)));
  }
  if (uDog > .5 && what == IVORY && p.x < -.16 && abs(p.z) > .1) { // the plus on his hip
    vec2 g = abs(p.xy - vec2(-.25, .015));
    c = mix(c, vec3(.02, .22, .22), step(min(g.x, g.y), .016) * step(max(g.x, g.y), .05));
  }
  c *= .82 + .36 * wear;
  float lit = max(dot(N, key), 0.), open = clamp(map(p + N * .09).x / .09, 0., 1.) * .6 + .4, s = lit > 0. ? shadow(p + N * .012, key) : 0.;
  float gloss = what == COFFEE || what == CELLS ? 1. : what == DARK ? .5 : .28, fr = pow(1. - max(dot(N, -v), 0.), 4.);
  vec3 col = c * (vec3(1., .74, .46) * 2.7 * lit * s + vec3(.16, .23, .42) * (.62 + .38 * N.y) * open + vec3(1., .5, .2) * .10 * max(0., -N.y));
  col += vec3(1., .78, .52) * pow(max(dot(R, key), 0.), 26.) * s * gloss * 1.3 + mirror(R, key) * gloss * (.05 + .5 * fr);
  return col + vec3(.42, .62, 1.) * fr * .42 * open;
}
// small blue puffs that push his paws along
vec3 puffs(vec3 q) {
  vec3 c = vec3(0.);
  if (uRun > 0.) for (int i = 0; i < 4; i++) {
    vec3 p = uBody * uLimb[i * 2 + 1], w = uBody * normalize(uLimb[i * 2 + 1] - uLimb[i * 2] + vec3(-.12, 0., 0.));
    vec2 l = q.xy - p.xy, d = normalize(w.xy + 1e-4);
    float a = dot(l, d), b = dot(l, vec2(-d.y, d.x)), wide = .022 + .16 * max(a, 0.);
    c += vec3(.35, .65, 1.) * exp(-b * b / (wide * wide)) * smoothstep(-.03, .05, a) * exp(-max(a, 0.) * 11.) * (.8 + .2 * sin(uT * 9. + float(i) * 2.)) * uRun;
  }
  return c;
}
void main() {
  vec3 q = vec3(uv * 2. - 1., 2.), p = q * uBody, v = vec3(0., 0., -1.) * uBody;
  float t = 1., near = 9., wide = 2. / uSize;
  vec2 m = vec2(0.);
  bool met = false;
  if (length(q.xy) < 1.) for (int i = 0; i < 64; i++) {
    m = map(p + v * t);
    if (m.x < near) near = m.x;
    if (m.x < wide * .3) {
      met = true;
      break;
    }
    t += m.x * .9;
    if (t > 3.2) break;
  }
  float a = met ? 1. : clamp(1. - near / wide, 0., 1.);
  vec3 c = met ? shade(p + v * t, v, m.y, normalize(uKey) * uBody) : vec3(.35, .28, .22);
  vec3 g = puffs(q) * (1. - a);
  o = vec4(c * a + g, max(a, clamp(max(g.b, 0.) * .8, 0., 1.)));
}`;

export const FIGURES = SHAPES + LIGHT;
