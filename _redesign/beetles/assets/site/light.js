/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How light falls here. Everything lies in front of the eye: x to the right, y up, the eye at 0 and looking towards -z. `turn`
// says how the eye itself is turned in the garden, because what is mirrored in a shell is the garden all round it.
// There is Botch's lamp, there is the sun or the moon, and there is the garden. A shell has no colour of its own: it takes the
// one that belongs to the angle between itself, the light and the eye.
export const PLACES = ['at', 'face', 'dye', 'stuff', 'skin', 'own0', 'own1', 'own2', 'own3'];

const VIEW = `
uniform vec3 lens;           // across, up, and how near
vec4 seen(vec3 q) { return vec4(q.x / lens.x, q.y / lens.y, -q.z * 1.0016 - 2.0016 * lens.z, -q.z); }
`;
export const VERTEX = `#version 300 es
precision highp float;
in vec3 at, face;
in vec4 dye, stuff;
in vec2 skin;
in vec4 own0, own1, own2, own3; // three rows of its place, then: how much of it is there, how it glows, another hue, how dead it is
uniform vec4 dim[4];
out vec3 p, n, shady;
out vec4 colour;
out vec2 q;
flat out vec4 is, mine;
#ifdef RELIEF
out vec3 along;
#endif
${VIEW}
void main() {
  vec4 a = vec4(at, 1.);
  p = vec3(dot(own0, a), dot(own1, a), dot(own2, a));
  vec3 k = 1. / max(vec3(own0.x * own0.x + own1.x * own1.x + own2.x * own2.x, own0.y * own0.y + own1.y * own1.y + own2.y * own2.y, own0.z * own0.z + own1.z * own1.z + own2.z * own2.z), 1e-6);
  vec3 f = face * k;
  n = vec3(dot(own0.xyz, f), dot(own1.xyz, f), dot(own2.xyz, f));
#ifdef RELIEF
  along = vec3(own0.z, own1.z, own2.z);
#endif
  colour = dye;
  is = stuff;
  mine = own3;
  q = skin;
  a = vec4(p + normalize(n) * .05, 1.);
  float w = dot(dim[3], a);
  shady = vec3(dot(dim[0], a), dot(dim[1], a), dot(dim[2], a)) / w * .5 + .5;
  gl_Position = seen(p);
}`;

// what the lamp sees: only how far away things are
export const DIM_VERTEX = `#version 300 es
precision highp float;
in vec3 at;
in vec4 own0, own1, own2, own3;
uniform vec4 dim[4];
void main() {
  vec4 a = vec4(at, 1.);
  a = vec4(dot(own0, a), dot(own1, a), dot(own2, a), 1.);
  gl_Position = vec4(dot(dim[0], a), dot(dim[1], a), dot(dim[2], a), dot(dim[3], a));
}`;
export const DIM = `#version 300 es
precision mediump float;
out vec4 o;
void main() { o = vec4(1.); }`;

// The end of every shader. With a film the light itself goes out, without one the finished picture
export const FINISH = `
uniform vec4 mood; // exposure, dark corners, warmth, saturation
uniform vec2 dots;
vec3 toned(vec3 c) {
  c = max(c, 0.) * mood.x;
  c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14);
  return sqrt(clamp(c, 0., 1.));
}
// darker towards the bottom, or the top, where words lie on what is painted
uniform vec4 veil; // how much below, how high it reaches, how much above, how far down
float graded() {
  float y = gl_FragCoord.y / dots.y;
  return (1. - veil.x * smoothstep(veil.y, 0., y)) * (1. - veil.z * smoothstep(1. - veil.w, 1., y));
}
#ifdef FILM
vec4 give(vec3 c, float a) { return vec4(min(max(c * graded(), 0.), vec3(60.)) * a, a); }
#else
vec4 give(vec3 c, float a) {
  c = toned(c * graded());
  vec2 e = gl_FragCoord.xy / dots - .5;
  c *= mix(vec3(1.), vec3(.30, .30, .42), dot(e, e) * mood.y);
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 140.;
  return vec4(c * a, a);
}
#endif
`;
export const SKIES = `
uniform samplerCube skyA, skyB;
uniform vec4 sky;     // how much of the second one, how bright, how much sharper than 128 dots a side
uniform vec3 turn[3]; // from the eye to the garden
vec3 around(vec3 d, float soft) {
  d = vec3(dot(turn[0], d), dot(turn[1], d), dot(turn[2], d));
  vec3 a = sky.x < .999 ? textureLod(skyA, d, soft + sky.z).rgb : vec3(0.);
  if (sky.x > .001) a = mix(a, textureLod(skyB, d, soft + sky.z).rgb, sky.x);
  return a * a * 4. * sky.y;
}
`;
export const LIGHTS = `
${SKIES}
uniform sampler2D colours;
uniform vec3 lampAt, lampHot, sunWay, sunHot, haze;
uniform vec4 reach;   // how far the lamp gets (squared), where haze begins, how long it takes, how much there is at the most
uniform float whose;  // whose shadows these are: 1 the lamp's, 2 the sun's
uniform highp sampler2DShadow dark;
vec3 row(float hue) { vec3 c = texture(colours, vec2(hue, .5)).rgb; return c * c; }
float lit(vec3 s) {
  vec2 e = abs(s.xy - .5);
  if (whose < .5 || max(e.x, e.y) > .495 || s.z > 1. || s.z < 0.) return 1.;
#ifdef FILM
  float w = 1.3 / float(textureSize(dark, 0).x), a = 0., r = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.283;
  for (int i = 0; i < 7; i++) {
    float t = r + float(i) * 2.39996, k = sqrt(float(i) + .5) * w;
    a += texture(dark, s + vec3(cos(t), sin(t), 0.) * k);
  }
  return a / 7.;
#else
  return texture(dark, s);
#endif
}
// what is far away takes the colour of the sky behind it
vec3 far(vec3 c, vec3 p) {
  float k = clamp((-p.z - reach.y) / reach.z, 0., 1.) * reach.w;
  return k < .004 ? c : mix(c, haze * .55 + around(p, 5.) * .55, k);
}

// what a shell gives back is its own colour, however the light was tinted
vec3 pale(vec3 c) { return mix(vec3(dot(c, vec3(.34, .5, .16))), c, .42); }
// The shell. In thin layers one length of wave comes back stronger than all others, and which one depends on how the
// light runs through them. Towards the light it goes to gold and copper, towards the edge to blue and violet.
vec3 shell(vec3 p, vec3 n, vec3 v, float hue, float shade, float gloss, float on, float swing) {
  float nv = clamp(dot(n, v), 0., 1.), edge = 1. - nv;
  vec3 r = reflect(-v, n), way = lampAt - p;
  float l2 = dot(way, way), near = reach.x / (reach.x + l2);
  way *= inversesqrt(l2);
  vec3 H = normalize(way + v), S = normalize(sunWay + v);
  float nl = max(0., dot(n, way)), nh = max(0., dot(n, H)), sl = max(0., dot(n, sunWay)), sh = max(0., dot(n, S));
  float lampOn = whose < 1.5 ? on : 1., sunOn = whose > 1.5 ? on : 1.;
  float a = nh * nh, b = a * a, c = b * b, d = c * c;       // 2 4 8 16
  float e = sh * sh, f = e * e, g = f * f, h = g * g;
  vec3 own = row(hue - .36 * swing * edge * edge - .05 * swing), toLamp = row(hue + .40 * swing * d * c - .02), toSun = row(hue + .34 * swing * h * g - .02);
  vec3 o = own * pale(around(r, 3.2) * .72 + around(n, 5.2) * .34 + around(r, .5) * .85 * gloss) * shade * 1.15;
  o += toLamp * lampHot * near * lampOn * (nl * .16 + d * d * 1.1 + pow(d, 14.) * 5. * gloss);
  o += toSun * sunHot * sunOn * (sl * .10 + h * h * .8 + pow(h, 14.) * 4. * gloss);
  // a clear skin over all of it
  float skin = .03 + .97 * edge * edge * edge * edge * edge;
  o += around(r, .3) * skin * .75 * shade;
  o += (lampHot * near * lampOn * pow(d, 40.) + sunHot * sunOn * pow(h, 40.)) * gloss * 1.4;
  return o;
}
`;

const BUMP = `
vec3 bumped(vec3 N, vec2 slope, vec2 uv) {
  vec3 dx = dFdx(p), dy = dFdy(p), a = cross(dy, N), b = cross(N, dx);
  vec2 ux = dFdx(uv), uy = dFdy(uv);
  vec3 T = a * ux.x + b * uy.x, B = a * ux.y + b * uy.y;
  float k = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12));
  return normalize(N - (T * slope.x + B * slope.y) * k);
}
`;
export const SOLID = `#version 300 es
precision highp float;
in vec3 p, n, shady;
in vec4 colour;
in vec2 q;
flat in vec4 is, mine;
uniform sampler2D grain, pictures, dust;
out vec4 o;
${FINISH}
${LIGHTS}
${BUMP}
void main() {
  int kind = int(is.x * 255. + .5);
  vec3 c = colour.rgb * colour.rgb;
  float gloss = is.y, left = mine.x;
  if (kind == 3) { o = give(c * (1.3 + mine.y * 6.), left); return; }
  vec3 v = normalize(-p), N = normalize(n);
  if (dot(N, v) < -.2) N = -N;
  float on = lit(shady), shade = colour.a;
  vec4 g = texture(grain, q);
  if (kind == 2) {
    // pits, and on the small ones ribs as well
    float rib = max(0., colour.g - .52) * 2.;
    vec2 slope = (g.rg - .5) * 8.8 * is.w;
    slope.x += rib * .55 * cos(q.x * 25.);
    N = bumped(N, slope, q);
    shade *= 1. - rib * .35 * (.5 + .5 * sin(q.x * 25.));
    float hue = is.z + mine.z + (colour.r - .5) * .6;
    vec3 s = shell(p, N, v, hue, shade * mix(1., g.b * .6 + .55, is.w), gloss, on, .3);
    // a dead one has lost its light: what is left is horn
    if (mine.w > 0.) {
      vec3 way = normalize(lampAt - p);
      float nl = max(0., dot(N, way)), l2 = dot(lampAt - p, lampAt - p);
      s = mix(s, vec3(.10, .066, .05) * (around(N, 5.) * .9 + lampHot * nl * on * reach.x / (reach.x + l2) * .5) * shade + around(reflect(-v, N), 3.) * .02, mine.w);
    }
    o = give(far(s, p) + row(hue) * mine.y, left);
    return;
  }
  vec3 way = lampAt - p, r;
  float l2 = dot(way, way), near = reach.x / (reach.x + l2);
  way *= inversesqrt(l2);
  if (kind == 9) {
    vec4 t = texture(dust, q);
    vec2 e = 1. / vec2(textureSize(dust, 0)), i = floor(q / e * 2.);
    float a = texture(dust, q - vec2(0., e.y)).r, b = texture(dust, q + vec2(e.x, 0.)).r - texture(dust, q - vec2(e.x, 0.)).r;
    float r1 = fract(sin(dot(i, vec2(12.9898, 78.233))) * 43758.5453), r2 = fract(r1 * 57.3);
    N = normalize(N + vec3(-b * .6 + (r1 - .5) * .9, (t.r - a) * .8 + (r2 - .5) * .9, 0.));
    vec3 s = shell(p, N, v, t.g + r1 * .10, .75 + .35 * r2, .8, on, .5) * 1.5;
    o = give(s, left * smoothstep(.35, .62, t.r));
    return;
  }
  if (kind == 7) { vec4 t = texture(pictures, q); c *= t.rgb * t.rgb; left *= t.a; }
  else if (kind == 4) {
    // walnut: long fibres, dark years, and a shimmer that moves with the lamp
    float years = texture(grain, q * vec2(.11, .5)).a, fine = g.a;
    N = bumped(N, vec2(fine - .5, 0.) * .10, q);
    c = mix(c, c * c * 1.6, smoothstep(.35, .75, years)) * (.72 + .56 * fine);
  } else if (kind == 5) {
    // the pile lies this way here, and that way there
    vec4 w = texture(grain, q.yx * .31 + .2), f = texture(grain, q * 4.3);
    N = bumped(N, (w.ba - .5) * .8 + (f.ab - .5) * .35, q);
    c *= .62 + .5 * w.b + .3 * f.a;
  } else if (kind == 6) {
    N = bumped(N, (g.ab - .5) * .14, q);
    c *= .93 + .12 * g.b;
  } else if (kind == 0 && is.w > 0.) {
    N = bumped(N, (g.rg - .5) * is.w * 2., q);
  }
  float lampOn = whose < 1.5 ? on : 1., sunOn = whose > 1.5 ? on : 1.;
  float nv = clamp(dot(N, v), 0., 1.), edge = 1. - nv, nl = dot(N, way), sl = dot(N, sunWay);
  r = reflect(-v, N);
  vec3 H = normalize(way + v), S = normalize(sunWay + v);
  float nh = max(0., dot(N, H)), sh = max(0., dot(N, S)), rough = 1. - gloss, tight = mix(9., 420., gloss * gloss);
  float glint = pow(nh, tight) * (.25 + 2.6 * gloss * gloss), glare = pow(sh, tight) * (.25 + 2.6 * gloss * gloss);
  vec3 lamp = lampHot * near * lampOn, sun = sunHot * sunOn, s;
  if (kind == 1) {
    s = c * ((around(r, rough * 5.) * 1.25 + around(N, 5.) * .25) * shade + lamp * (max(0., nl) * .22 + glint * 1.6 + pow(nh, 14.) * .5) + sun * (max(0., sl) * .2 + glare * 1.5));
    s += around(r, rough * 4.) * edge * edge * edge * .4 * shade;
  } else if (kind == 8) {
    // what is behind it comes through turned over, and lights the far side from within
    vec3 b = refract(-v, N, .7);
    b = vec3(-b.x, -b.y, b.z);
    s = c * around(b, 1.) * 1.5 + c * lamp * (.35 + 1.2 * max(0., -nl) + .8 * pow(max(0., dot(b, way)), 6.)) + c * sun * pow(max(0., dot(b, sunWay)), 5.) * 1.6;
    float skin = .04 + .96 * edge * edge * edge * edge * edge;
    s += around(r, .5) * skin + (lamp * pow(nh, 600.) * 6. + sun * pow(sh, 600.) * 5.);
  } else {
    float wrap = kind == 6 || kind == 5 ? .25 : .08;
    vec3 light = around(N, 5.) * shade + lamp * max(0., (nl + wrap) / (1. + wrap)) + sun * max(0., (sl + wrap) / (1. + wrap));
    s = c * light;
    if (kind == 5) {
      // the pile stands up: it is brightest where one looks along it
      float along = edge * edge;
      s += sqrt(c) * c * 1.8 * along * (around(N, 4.) * shade + lamp * (.4 + max(0., nl)));
    } else {
      float skin = .035 + .9 * edge * edge * edge * edge * edge;
      s += around(r, rough * 4.) * skin * gloss * 1.3 * shade + (lamp * glint + sun * glare) * gloss * .7;
    }
  }
  o = give(far(s, p) + c * mine.y, left);
}`;

// The back of the big one. relief: how it slopes (rg), what is letter (b), how much light gets in (a).
// field: what hue the visitor's knocks have left there (r), what rings of light run over it (g), and where the lamp has been (b)
export const BACK = `#version 300 es
precision highp float;
in vec3 p, n, shady, along;
in vec4 colour;
in vec2 q;
flat in vec4 is, mine;
uniform sampler2D relief, field, grain;
uniform vec4 name; // how much of it is there, how gold, and how the hue leans as the phone is tilted
out vec4 o;
${FINISH}
${LIGHTS}
void main() {
  vec4 e = texture(relief, q), was = texture(field, q);
  vec3 v = normalize(-p), N = normalize(n), S = normalize(along - N * dot(N, along)), T = cross(S, N);
  vec2 slope = (e.rg - .5) * 3.2;
#ifdef FILM
  // close to the eye the skin between the pits is not smooth either
  vec2 fine = (texture(grain, q * vec2(26., 30.)).ba - .5) * .16 * (1. - e.b * .8);
  slope += fine;
#endif
  vec3 M = normalize(N - T * slope.x - S * slope.y);
  float on = lit(shady), letter = e.b * name.x, been = was.b;
  float hue = is.z + mine.z + name.z + was.r * .92 + (colour.r - .5) * .5;
  // the lamp leaves copper on the ridge and violet at the foot, and green where the name is
  float low = been * (1. - letter), foot = low * smoothstep(.48, .74, q.y);
  low *= max(smoothstep(.36, .08, q.y), smoothstep(.56, .96, abs(q.x)) * (1. - foot));
  hue += .31 * low - .38 * foot;
  // the letters lie a few layers deeper: once the lamp has been there, they are always warmer than the ground
  hue += letter * mix(.03, .28, been * name.y);
  float shade = colour.a * mix(e.a, 1., letter * .6);
  // smooth where the ground is rough: a letter is one clear plane of colour
  M = normalize(mix(M, N, letter * .35));
  vec3 s = shell(p, M, v, hue, shade, mix(.55, 1., letter), on, 1.) * mix(mix(.8, .62, been) + .3 * (low + foot), mix(1., 1.35, been * name.y), letter);
  s += (low + .8 * foot) * row(hue) * around(M, 5.2) * .8 * e.a;
  s += letter * row(hue) * (around(M, 5.2) * 1.5 + lampHot * .10 * been + vec3(.05, .07, .08)) * name.w;
  // the ring that a knock sends out
  vec3 ring = row(hue + .16) * was.g * was.g;
  s += ring * (.5 + 1.2 * e.a) * (.35 + lampHot * .12);
  // seen from below, the shell is dark horn with a little copper in it
  o = give(far(s, p), mine.x);
}`;

/* ---- a wing ---- */
// span from the root to the tip, chord from its front to its back edge. It is folded twice: the outer half lies back on the
// inner one, and the whole of it lies back over the body, in pleats.
export const WING_PLACES = ['at', 'own0', 'own1', 'own2', 'own3'];
export const WING_VERTEX = `#version 300 es
precision highp float;
in vec2 at;                     // span and chord, 0 to 1
in vec4 own0, own1, own2, own3; // its place at the shoulder, then: how far it is unfolded, how far spread, how it beats, how much of it there is
uniform vec4 shape;             // how long, how wide, where it folds
out vec3 p, n;
out vec2 q;
out float there;
${VIEW}
vec3 where(vec2 a) {
  float u = a.x, w = a.y;
  float lead = -.55 * sin(u * 2.7) * u - .10 * sin(u * 3.14159);
  float wide = shape.y * pow(max(1. - pow(abs(u - .56) / .56, 2.6), 0.), .55) * (.55 + .45 * smoothstep(0., .3, u));
  float pleat = 1. - own3.y;
  vec3 s = vec3(u * shape.x, 0., lead * 1.6 + w * wide * mix(.36, 1., own3.y));
  s.y = .10 * sin(w * 25.) * (1. - w * .4) * smoothstep(0., .2, u) * (.5 + pleat * 2.6) + .35 * sin(w * 3.14159) * wide * .2;
  // the tip comes over
  float f = shape.z * shape.x, over = max(0., s.x - f), a1 = (1. - own3.x) * 2.96;
  if (over > 0.) { s.x = f + over * cos(a1); s.y += over * sin(a1) * .55 + (1. - own3.x) * .25; }
  // beating: the front edge goes first, the rest is dragged behind
  float beat = own3.z, drag = beat * (.35 + .65 * u) ;
  float c = cos(drag), d = sin(drag);
  s.xy = vec2(s.x * c - s.y * d, s.x * d + s.y * c);
  // and back over the body
  float b = -(1. - own3.y) * 1.42, c2 = cos(b), d2 = sin(b);
  s.xz = vec2(s.x * c2 + s.z * d2, -s.x * d2 + s.z * c2);
  return s;
}
void main() {
  vec3 a = where(at), b = where(at + vec2(.012, 0.)), c = where(at + vec2(0., .02));
  vec3 m = cross(b - a, c - a);
  vec4 h = vec4(a, 1.);
  p = vec3(dot(own0, h), dot(own1, h), dot(own2, h));
  n = vec3(dot(own0.xyz, m), dot(own1.xyz, m), dot(own2.xyz, m));
  q = at;
  there = own3.w;
  gl_Position = seen(p);
}`;
export const WING = `#version 300 es
precision highp float;
in vec3 p, n;
in vec2 q;
in float there;
uniform sampler2D veins;
uniform float time;
out vec4 o;
${FINISH}
${LIGHTS}
void main() {
  vec4 w = texture(veins, q);
  vec3 v = normalize(-p), N = normalize(n);
  if (dot(N, v) < 0.) N = -N;
  float nv = clamp(dot(N, v), 0., 1.), edge = 1. - nv;
  vec3 r = reflect(-v, N), way = lampAt - p;
  float l2 = dot(way, way), near = reach.x / (reach.x + l2);
  way *= inversesqrt(l2);
  // as thin as a soap bubble, and as colourful
  float thick = w.b * 1.1 + q.y * .55 + q.x * .35 + edge * .8;
  vec3 film = mix(vec3(1.), row(fract(thick * 1.6 + .2)) * 1.6 + .12, .8);
  float skin = .09 + .8 * edge * edge * edge;
  vec3 c = film * around(r, 1.6) * skin * 1.9;
  vec3 H = normalize(way + v), S = normalize(sunWay + v);
  c += film * (lampHot * near * pow(max(0., abs(dot(N, H))), 40.) * 1.1 + sunHot * pow(max(0., abs(dot(N, S))), 40.) * .9);
  // light from behind stays in it for a moment
  float through = pow(max(0., dot(-v, sunWay)), 5.), lamp = pow(max(0., dot(-v, way)), 3.) * near;
  vec3 warm = vec3(1., .62, .26) * (.5 + .5 * film);
  c += warm * (sunHot * through * .20 + lampHot * lamp * .16) * (.5 + .7 * w.g);
  vec3 vein = vec3(.30, .11, .035) * (around(N, 4.) * .9 + sunHot * (.25 + through * .5) + lampHot * near * (.3 + lamp)) + around(r, 2.) * .10;
  float a = mix(.10 + .10 * w.g + .25 * edge * edge, .9, w.r);
  c = mix(c, vein, w.r * .86);
  c = far(c, p);
#ifdef FILM
  o = vec4(c, a) * there;
#else
  o = vec4(toned(c), a) * there;
#endif
}`;

/* ---- leaves, blades, petals ---- */
// skin: 0 to 1 across, 0 to 1 from the stalk to the tip. own3: how much of it is there, how blurred its edge is, another hue, a number of its own
export const LEAF = `#version 300 es
precision highp float;
in vec3 p, n, shady;
in vec4 colour;
in vec2 q;
flat in vec4 is, mine;
uniform sampler2D grain;
out vec4 o;
${FINISH}
${LIGHTS}
${BUMP}
void main() {
  vec3 v = normalize(-p), N = normalize(n);
  float a = abs(q.x * 2. - 1.), kind = is.w, blur = mine.y;
  // the middle rib, and the ones that leave it
  float rib = smoothstep(.055, .0, a), lines = kind > .5 ? .5 + .5 * sin(q.x * 75.) : abs(fract(q.y * 8. - a * 2.1 + mine.w) * 2. - 1.);
  float side = kind > .5 ? lines * .25 : smoothstep(.17, .02, lines) * (1. - a * .45);
  vec4 g = texture(grain, q * vec2(3., 5.) + mine.w);
  float vein = max(rib, side) * (1. - blur);
  N = bumped(N, vec2(q.x > .5 ? 1. : -1., .4) * (vein - .3) * .22 * (1. - blur) + (g.ba - .5) * .3 * (1. - blur), q);
  if (dot(N, v) < 0.) N = -N;
  vec3 way = lampAt - p;
  float l2 = dot(way, way), near = reach.x / (reach.x + l2);
  way *= inversesqrt(l2);
  float on = lit(shady), lampOn = whose < 1.5 ? on : 1., sunOn = whose > 1.5 ? on : 1.;
  float nl = dot(N, way), sl = dot(N, sunWay), nv = max(0., dot(N, v)), edge = 1. - nv;
  vec3 c = colour.rgb * colour.rgb;
  c *= .82 + .36 * g.b;
  vec3 warm = c * vec3(1.3, 1.25, .4);
  vec3 s = c * (around(N, 5.) * colour.a + lampHot * near * max(0., nl) * lampOn + sunHot * max(0., sl) * sunOn);
  // light that comes through: warmer, and stopped by the ribs
  s += warm * (1. - .55 * vein) * (around(-N, 5.) * .55 * colour.a + lampHot * near * max(0., -nl) * .8 + sunHot * max(0., -sl) * .6);
  // the finest net, and drops of light that come through the leaves above
  float net = smoothstep(.52, .6, g.a) * (1. - blur);
  s *= 1. + .10 * net;
  // between the ribs it is darker, and darkest at the edge
  s *= mix(1., .62 + .3 * smoothstep(.0, .5, lines) + .38 * vein, (1. - blur) * step(kind, .5)) * (1. - .28 * a * a);
  s = mix(s, s * 1.3 + vec3(.05, .06, .01), vein * .85);
  vec3 r = reflect(-v, N);
  float wet = is.y;
  s += around(r, 3.) * (.04 + .6 * edge * edge * edge * edge) * wet * colour.a;
  vec3 H = normalize(way + v), S = normalize(sunWay + v);
  s += wet * (lampHot * near * lampOn * pow(max(0., dot(N, H)), 40.) * .35 + sunHot * sunOn * pow(max(0., dot(N, S)), 40.) * .3);
  float e = 1. - a, t = min(q.y, 1. - q.y) * 3.;
  float cover = blur > 0. ? smoothstep(0., blur, min(e, t)) : 1.;
  o = give(far(s, p) + c * is.z * mine.z, cover * mine.x);
}`;

/* ---- small lights and dust ---- */
export const MOTE_PLACES = ['corner', 'where', 'what'];
export const MOTE_VERTEX = `#version 300 es
precision highp float;
in vec2 corner;
in vec4 where;  // its place, and how large it is
in vec4 what;   // colour, and what it is: 0 a glow, 1 out of focus, 2 a spark, 3 a speck of dust
out vec2 q;
flat out vec4 is;
${VIEW}
void main() {
  q = corner;
  is = what;
  vec3 a = where.xyz + vec3(corner * where.w, 0.);
  gl_Position = where.w > 0. ? seen(a) : vec4(2., 2., 2., 1.);
}`;
export const MOTE = `#version 300 es
precision highp float;
in vec2 q;
flat in vec4 is;
out vec4 o;
${FINISH}
void main() {
  float d = length(q), a;
  if (is.w < .5) { a = max(0., 1. - d); a = a * a * (.35 + a * a * 1.4); }
  else if (is.w < 1.5) a = smoothstep(1., .9, d) * (.42 + .58 * smoothstep(.5, .95, d));
  else if (is.w < 2.5) { vec2 e = abs(q); a = max(0., 1. - d) * .5 + .02 / (.02 + e.x * e.y * 40. + d * d * .6) * max(0., 1. - d); }
  else a = smoothstep(1., .2, d);
  vec3 c = is.rgb * a;
#ifdef FILM
  o = vec4(c, 0.);
#else
  o = vec4(toned(c * 1.2), 0.);
#endif
}`;

/* ---- what is behind everything ---- */
export const BEHIND = `#version 300 es
precision highp float;
in vec2 v;
out vec4 o;
uniform vec3 lens;
uniform float blur;
${FINISH}
${SKIES}
void main() {
  vec2 e = v * 2. - 1.;
  o = give(around(vec3(e.x * lens.x, e.y * lens.y, -1.), blur), 1.);
}`;
