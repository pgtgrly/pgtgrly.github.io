/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How light falls in the workshop. There is one lamp, low and warm, and a window full of evening. What stands in the way of
// the lamp is looked up in one picture taken from where the lamp is (`dark`). Inside the violin the lamp only comes in
// through the two holes, and a little of it through the wood itself.
export const PLACES = ['at', 'face', 'dye', 'made', 'plank', 'grew', 'own0', 'own1', 'own2', 'own3'];

// the sheet is 16 by 28, and its field has 41 by 71 points
const SWING = `float swing(vec2 q) { return texture(waves, (vec2(q.x / 16., q.y / 28.) + .5) * vec2(40. / 41., 70. / 71.) + vec2(.5 / 41., .5 / 71.)).r; }`;
export const VERTEX = `#version 300 es
precision highp float;
in vec3 at, face, plank, grew;
in vec4 dye, made;
in vec4 own0, own1, own2, own3; // three rows of its place, then: how much of it is left, how much it shines, haze, how far it swings
uniform vec4 rows[4], dim[3]; // the camera, and the lamp's camera
uniform highp sampler2D waves;  // how the sheet swings at this pitch
uniform vec3 toLamp;
out vec3 p, n, wood, fibre, shady;
out vec4 colour;
flat out vec4 mine;
out vec4 stuff;
${SWING}
void main() {
  vec4 q = vec4(at, 1.);
  vec3 up = face;
  if (own3.w != 0.) {
    q.y += own3.w * swing(at.xz);
    float e = .35;
    up = normalize(up + step(.5, face.y) * own3.w * vec3(swing(at.xz - vec2(e, 0.)) - swing(at.xz + vec2(e, 0.)), 0., swing(at.xz - vec2(0., e)) - swing(at.xz + vec2(0., e))) / (2. * e));
  }
  p = vec3(dot(own0, q), dot(own1, q), dot(own2, q));
  n = vec3(dot(own0.xyz, up), dot(own1.xyz, up), dot(own2.xyz, up));
  fibre = vec3(dot(own0.xyz, grew), dot(own1.xyz, grew), dot(own2.xyz, grew));
  wood = plank;
  colour = dye;
  stuff = made;
  mine = own3;
  vec4 w = vec4(p + normalize(n) * .09, 1.);
  shady = vec3(dot(dim[0], w), dot(dim[1], w), dot(dim[2], w)) * .5 + .5;
  w = vec4(p, 1.);
  gl_Position = vec4(dot(rows[0], w), dot(rows[1], w), dot(rows[2], w), dot(rows[3], w));
}`;

// what the lamp sees: only how far away things are
export const DIM_VERTEX = `#version 300 es
precision highp float;
in vec3 at;
in vec4 own0, own1, own2, own3;
uniform vec4 dim[3];
void main() {
  vec4 q = vec4(at, 1.);
  vec4 w = vec4(dot(own0, q), dot(own1, q), dot(own2, q), 1.);
  gl_Position = vec4(dot(dim[0], w), dot(dim[1], w), dot(dim[2], w), 1.);
}`;
export const DIM = `#version 300 es
precision mediump float;
out vec4 o;
void main() { o = vec4(1.); }`;

export const FINISH = `
uniform vec2 dots;
uniform vec4 mood;     // how strong the dark corners are, how warm the picture is, exposure, saturation
vec3 finish(vec3 c) {
  c *= mood.z;
  c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14);
  c = sqrt(clamp(c, 0., 1.));
  vec2 q = gl_FragCoord.xy / dots - .5;
  c *= mix(vec3(1.), vec3(.42, .34, .52), dot(q, q) * mood.x);
  float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  return c + g / 130.;
}
`;

const LIGHT = `
uniform vec3 eye, toLamp, lampAt, lampHot, over, under, toDusk, dusk, haze;
uniform vec4 reach;   // how far the lamp reaches, where haze begins, how long it takes, 1 when we are inside the violin
uniform vec4 hole;    // the top of the violin: how high, and where its middle is, in the sheet of the holes
uniform highp sampler2DShadow dark;
uniform sampler2D holes;

float lit(vec3 s) {
  vec2 e = abs(s.xy - .5);
  if (max(e.x, e.y) > .499 || s.z > 1.) return 1.;
#ifdef FULL
  float a = texture(dark, s) * .2, w = 1.1 / float(textureSize(dark, 0).x);
  a += texture(dark, s + vec3(w, w * .4, 0.)) * .2 + texture(dark, s + vec3(-w * .4, w, 0.)) * .2;
  a += texture(dark, s + vec3(-w, -w * .4, 0.)) * .2 + texture(dark, s + vec3(w * .4, -w, 0.)) * .2;
  return a;
#else
  return texture(dark, s);
#endif
}
// the two holes, as the lamp throws them on what is at p
float window(vec3 p) {
  float up = (hole.x - p.y) / max(toLamp.y, .05);
  vec2 q = (p.xz + toLamp.xz * up - hole.yz) * hole.w + .5;
  float d = texture(holes, q).r, soft = .05 + .012 * up;
  return smoothstep(.5 - soft, .5 + soft, d) * step(p.y, hole.x);
}
// what a shiny thing shows of the room
vec3 mirror(vec3 r, float rough) {
  vec3 c = mix(under, over, smoothstep(-.5, .7, r.y)) * .55;
  float f = dot(r, toDusk);
  if (f < 0.) return c;
  vec2 q = vec2((r.x * toDusk.z - r.z * toDusk.x) * inversesqrt(dot(toDusk.xz, toDusk.xz)), r.y - toDusk.y) / max(f, .05);
  vec2 a = abs(q) - vec2(.34, .46);
  float pane = smoothstep(rough, -rough, max(a.x, a.y));
  pane *= smoothstep(.0, .06 + rough, abs(q.x)) * .8 + .2;
  return c + dusk * pane * 2.2;
}
`;

export const SOLID = `#version 300 es
precision highp float;
uniform sampler2D timber, sheet;
float g0(vec3 w) { return texture(timber, w.xy * .05).a; }
in vec3 p, n, wood, fibre, shady;
in vec4 colour, stuff;
flat in vec4 mine;
out vec4 o;
${LIGHT}
${FINISH}
void main() {
  int kind = int(stuff.w * 255. + .5);
  vec3 c = colour.rgb * colour.rgb;
  float gloss = stuff.x, alpha = mine.x;
  if (kind == 2) {
    o = vec4(finish(c * (1.6 + mine.y * 3.)) * alpha, alpha);
    return;
  }
  if (kind == 6) {
    // a soft shadow
    float a = colour.a * colour.a * alpha;
    o = vec4(c * .1 * a, a);
    return;
  }
  if (kind == 7) {
    // light in dusty air
    o = vec4(sqrt(c) * colour.a * colour.a * alpha * (.8 + .4 * g0(wood)), 0.);
    return;
  }
  vec3 v = eye - p;
  float far = length(v);
  v /= far;
  vec3 N = normalize(n), F = normalize(fibre);
  if (kind == 5) {
    vec4 t = texture(sheet, wood.xy);
    c *= t.rgb * t.rgb;
    alpha *= t.a;
    if (mine.y > .9) {
      // the walls of the room, far away and out of focus: no grain, no shadow, no varnish
      vec3 l = lampAt - p;
      c *= mix(under, over, N.y * .5 + .5) + dusk * max(0., dot(N, toDusk)) * .5 + lampHot * reach.x / (reach.x + dot(l, l)) * max(0., dot(N, toLamp)) + mine.y;
      o = vec4(finish(mix(c, haze, clamp((far - reach.y) / reach.z, 0., .92) + mine.z)) * alpha, alpha);
      return;
    }
  }
  float grain = stuff.y * 2., flame = stuff.z * 2.;
  vec4 g = texture(timber, vec2(wood.x + .4 * wood.z, wood.y * .52) * .09);
  float end = abs(dot(N, F));
  // autumn is darker and redder than spring, and an end drinks more varnish than a side
  vec3 red = c * mix(vec3(1.), c / (max(c.r, .02) + .02), .75);
  float line = g.r * grain;
  c = mix(c, red * .34, clamp(line * .62, 0., .9));
  c *= 1. + grain * ((g.b - .5) * .3 + (g.a - .55) * .5);
  if (kind == 0) c *= 1. - .42 * smoothstep(.75, 1., end) * min(1., grain + flame);
  float nl = dot(N, toLamp), nv = max(dot(N, v), 0.), up = N.y * .5 + .5;
  vec3 far2 = lampAt - p;
  float near = reach.x / (reach.x + dot(far2, far2));
  float on = 0.;
  if (reach.w > .5) on = nl > 0. ? window(p) : 0.;
  else if (nl > -.02) on = lit(shady);
  vec3 lamp = lampHot * near;
  float shine = 0.;
  if (flame > .01) {
    vec3 H = normalize(toLamp + v);
    // the fibres of maple dip up and down in waves, and each looks its best from another side
    vec3 T = normalize(F + N * (g.g - .5) * 1.5 * flame);
    float th = dot(T, H), tl = dot(T, toLamp);
    float s2 = max(0., 1. - th * th), s4;
    s2 *= s2;
    s4 = s2 * s2;
    shine = s4 * s4 * s4 * s2;
    c *= 1. + flame * ((1. - tl * tl) * .7 - .46 + (g.g - .5) * .55);
    shine *= flame * .55;
  }
  vec3 light = mix(under, over, up) * colour.a + dusk * max(0., dot(N, toDusk)) * .5 * colour.a;
  float wrap = kind == 4 ? max(0., nl * .8 + .2) : max(0., nl);
  light += lamp * wrap * on;
  vec3 out3 = c * light;
  if (kind == 3) out3 += c * c * 1.6 * lamp * max(0., -nl) * (1. - .75 * line) * (reach.w > .5 ? .4 : on * .7 + .3);
  out3 += c * lamp * on * shine * 2.4 * step(0., nl);
  // varnish: a clear skin over the colour. It shows the window and the lamp
  vec3 R = reflect(-v, N);
  float rim = (1. - nv) * (1. - nv), skin = .04 + .5 * rim * rim * (1. - nv), tight = mix(14., 260., gloss * gloss);
  float hits = dot(R, toLamp), spot = on > 0. && gloss > .12 && hits > .5 ? pow(hits, tight) * (.25 + 2.4 * gloss * gloss) * on : 0.;
  if (kind == 1) {
    out3 = c * (light * .3 + mirror(R, .3 * (1. - gloss)) * 1.25 * colour.a + lamp * spot * 2.6 + lamp * pow(max(0., dot(R, toLamp)), 5.) * .7 * on);
  } else {
    if (gloss > .12) out3 += gloss * (mirror(R, .3) * skin * 2. * colour.a + lamp * spot * .55);
  }
  // the window behind draws a thin cool edge
  out3 += dusk * rim * rim * .28 * colour.a * (.3 + .7 * up);
  out3 += c * mine.y;
  out3 = mix(out3, haze, clamp((far - reach.y) / reach.z, 0., .92) + mine.z);
  o = vec4(finish(out3) * alpha, alpha);
}`;

/* ---- sand ---- */
// One square for each grain. `leap` 1 draws only the shadow it throws, 0 the grain. From far it is a bright dot with a dark
// side, now and then with a spark: every grain has one flat face, and at some moment it looks at the lamp
export const SAND_PLACES = ['corner', 'grain'];
export const SAND_VERTEX = `#version 300 es
precision highp float;
in vec2 corner;
in vec4 grain;               // where, and a number of its own
uniform vec4 rows[4], own[4];  // own: the sheet it lies on, and how far that swings
uniform highp sampler2D waves;
uniform vec3 toLamp, eye, right, upright; // the lamp as the sheet has it
uniform vec4 look;           // size, 1 for shadows, how high the wood is there, how far dots are apart at one unit
uniform vec4 sharp;          // where the picture is sharp, how quickly it gets soft, how deep the sharp part is, how large soft ones get
out vec2 q;
out float high, soft;
flat out vec4 self;
flat out vec3 a0, a1;        // two axes of the crystal, as the eye sees them
flat out float big;          // how many dots it is wide, half
${SWING}
void main() {
  q = corner;
  float s = fract(grain.w * 7.13), size = look.x * (.72 + .62 * s * s);
  vec3 c = grain.xyz;
  float lifts = own[3].w == 0. ? 0. : own[3].w * swing(c.xz), k = length(own[0].xyz);
  c.y += lifts * smoothstep(1., .2, c.y);
  self = vec4(fract(grain.w * vec3(13.7, 29.3, 51.1)), s);
  high = max(0., grain.y - look.z - size * .5);
  vec4 C = vec4(c, 1.);
  vec3 w = vec3(dot(own[0], C), dot(own[1], C), dot(own[2], C));
  float far = distance(eye, w), dot1 = far * look.w / k;
  soft = clamp((abs(far - sharp.x) - sharp.z) * sharp.y, 0., 1.);
  vec3 p;
  if (look.y > .5) {
    // it lies on the wood, drawn out away from the lamp
    vec2 to = -toLamp.xz / toLamp.y, dir = normalize(to);
    float wide = size * (.62 + .1 * high) + dot1 * .3, drawn = size * length(to) * .5 + .12 * high;
    vec2 at = c.xz + to * (c.y - look.z) + dir * drawn * .3;
    p = vec3(at.x, look.z + .03 + lifts, at.y);
    p.xz += dir * corner.y * (wide + drawn) + vec2(-dir.y, dir.x) * corner.x * wide;
    C = vec4(p, 1.);
    p = vec3(dot(own[0], C), dot(own[1], C), dot(own[2], C));
  } else {
    float r = max(size * .55, dot1 * .62) * (1. + soft * sharp.w);
    big = r / dot1;
    r *= mix(1., 1.35, smoothstep(2.5, 4., big)); // a crystal's corners reach further out than a ball
    vec2 t = grain.w * vec2(39.1, 87.7) + grain.y * vec2(2.3, 1.7);
    vec3 A = vec3(cos(t.x), sin(t.x), 0.), B = vec3(-sin(t.x) * cos(t.y), cos(t.x) * cos(t.y), sin(t.y)), F = cross(right, upright);
    a0 = vec3(dot(A, right), dot(A, upright), dot(A, F));
    a1 = vec3(dot(B, right), dot(B, upright), dot(B, F));
    p = w + (right * corner.x + upright * corner.y) * r * k;
  }
  gl_Position = vec4(dot(rows[0], vec4(p, 1.)), dot(rows[1], vec4(p, 1.)), dot(rows[2], vec4(p, 1.)), dot(rows[3], vec4(p, 1.)));
}`;
export const SAND = `#version 300 es
precision highp float;
in vec2 q;
in float high, soft;
flat in vec4 self;
flat in vec3 a0, a1;
flat in float big;
uniform vec3 lampWay, right, upright, lampHot, over, dusk, ink, eye;
uniform vec4 look, sharp;
uniform float stay;
out vec4 o;
${FINISH}
void main() {
  float d = dot(q, q);
  if (look.y > .5) {
    float a = smoothstep(1., mix(.45, -.3, min(1., high * .5)), d) * .62 / (1. + high * .55);
    o = vec4(vec3(.16, .055, .09) * a * .35, a) * stay;
    return;
  }
  vec3 front = cross(right, upright), N;
  vec3 flat3 = normalize(self.xyz - .5);
  float a, inner = 0.;
  if (big > 2.5 && soft < .3) {
    // near by it is a crystal: what is between four pairs of planes
    vec3 a2 = cross(a0, a1), a3 = normalize(a0 + a1 * .8 + a2 * .6), n = vec3(0., 0., 1.);
    vec2 e = q * 1.35;
    float in0 = -9., out0 = 9.;
    vec4 w = vec4(.74, .62 + .2 * self.x, .56 + .22 * self.y, .7);
    for (int i = 0; i < 4; i++) {
      vec3 s = i == 0 ? a0 : i == 1 ? a1 : i == 2 ? a2 : a3;
      float d = s.z == 0. ? 1e-4 : s.z, m = -dot(s.xy, e) / d, r = w[i] / abs(d);
      if (m + r < out0) { out0 = m + r; n = s * sign(d); }
      in0 = max(in0, m - r);
    }
    float far = out0 - in0;
    a = clamp(far * big * .5, 0., 1.);
    if (a < .02) discard;
    N = normalize(right * n.x + upright * n.y + front * n.z);
    inner = clamp(far * .6, 0., 1.);
  } else {
    a = smoothstep(1., 1. - mix(.3, 1., soft), d);
    N = normalize(right * q.x + upright * q.y + front * sqrt(max(0., 1. - d)));
    N = normalize(N + flat3 * .7);
  }
  float nl = max(0., dot(N, lampWay));
  vec3 H = normalize(lampWay + front);
  float spark = pow(max(0., dot(normalize(flat3 + front * .45), H)), 60.);
  vec3 c = ink * (.55 + .9 * self.w);
  c = c * (over * 1.5 + lampHot * nl * 1.25) + dusk * .1 * max(0., N.y);
  // light that went in on one side glows on the other
  c += ink * lampHot * inner * (.25 + .5 * max(0., -dot(N, lampWay) + .3)) * vec3(.6, 1.6, 1.1);
  c += lampHot * (spark * 1.5 + pow(max(0., dot(N, H)), 24.) * mix(.22, .6, step(2.5, big)));
  a *= mix(1., .55, soft) * stay;
  o = vec4(finish(c) * a, a);
}`;
