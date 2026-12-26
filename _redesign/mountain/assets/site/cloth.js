/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the cloth looks. One picture, worked out for each dot of the screen: a line of sight goes through the hanging sheets one after
// another, nearest first. At each it finds the crest, the folds, the dye, and what light still reaches the back of the cloth past
// every sheet behind it. When little light is left to find, it stops.
export const TEXELS = 10; // numbers that describe a sheet, four at a time: see sheets.js
export const LAMPS = 10;
export const PUFFS = 8;

export const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 res, shift, sun, wind;
uniform vec3 eye, sunlight, zenith, night;
uniform float lens, focus, aperture, now, expose, high;
uniform int first, count, lamps;
uniform vec4 lamp[${LAMPS}];
uniform vec4 ring;   // a gust: where it was let go, how long ago, how strong
uniform vec4 turned; // the end of the way: stars, how far they have run together into a river, how far the eye has turned over, the thread
uniform vec4 thread; // the thread of light: its height, how much of it is drawn, how thick
uniform vec4 sung;   // the letter that is sounding: which word, from where to where, how loud
uniform int puffs;   // colour thrown into the air
uniform vec4 puff[${PUFFS}], powder[${PUFFS}];
uniform float thrown;  // how far off it is
uniform vec4 stain;  // and what of it came down on white cloth: where, how far round, how much
uniform vec4 fold;   // the studio's cloth being folded over: which way, how far, and how much of the old one is left
uniform vec3 strip;  // the size of one word's strip, and how many there are
uniform sampler2D sheets, lines, swell, grain, name, play, prints;
out vec4 colour;

const vec3 GOLD = vec3(1., .62, .2);
vec4 S(int i, int k) { return texelFetch(sheets, ivec2(k, i), 0); }
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
// a crest: a player's line, a summit if it has one, a shelf for words to stand on, and a little roughness
struct Crest { vec4 a, b, top, shelf; float rough; };
Crest crest(int i, vec4 a) { return Crest(a, S(i, 1), S(i, 6), S(i, 7) * step(S(i, 8).x, .5) * step(S(i, 4).x, -.5), S(i, 5).y); }
float rise(Crest s, float x) {
  float l = s.a.z * texture(lines, vec2((x - s.b.x) / s.a.w, s.b.y)).r, h = s.a.y + l;
  float u = abs(x - s.top.x) / s.top.z;
  h += s.top.z < 0. ? s.top.y * min(u * u, 1.6) : s.top.y * pow(max(0., 1. - u), 1.45); // a summit, or a swag hung between two sides
  if (s.shelf.w > 0.) h = mix(h, s.shelf.z + l * .35, smoothstep(s.shelf.x - s.shelf.w, s.shelf.x + s.shelf.w, x) * smoothstep(s.shelf.y + s.shelf.w, s.shelf.y - s.shelf.w, x));
  if (s.rough > 0.) {
    float t = (x - s.b.x) / s.a.w;
    h += (texture(swell, vec2(t * .9 + s.b.z, s.b.z * 3.7)).r - .5) * s.rough + (texture(swell, vec2(t * 4.1, s.b.z * 1.7)).r - .5) * s.rough * .22;
  }
  return h;
}
// both sums, joined as if one were poured into the other
float join(float a, float b, float k) {
  float h = clamp(.5 + .5 * (a - b) / k, 0., 1.);
  return mix(b, a, h) + k * h * (1. - h);
}

/* ---- light ---- */
// how bright the sky is behind a sheet, seen in this direction
vec3 glow(vec2 way) {
  vec2 o = way - sun;
  float r = length(o * vec2(.62, o.y > 0. ? 1.5 : 2.6));
  return sunlight * (exp(-r * 3.1) + .16 * exp(-r * 1.1));
}
// what of it gets past the sheets behind: each lets through a little, in its own colour
vec3 passed(int i, vec3 p, float z) {
  vec3 v = vec3(1.);
  int met = 0;
  for (int j = i + 1; j < count && met < 4; j++) {
    vec4 a = S(j, 0), d = S(j, 3);
    if (d.x > .5 || S(j, 8).x > .5) continue;
    met++;
    vec4 c = S(j, 2);
    float far = a.x - z;
    vec2 q = p.xy + vec2(sun.x, high) * far;
    float in_ = rise(crest(j, a), q.x) - q.y;
    float soft = .05 + far * .11;
    v *= mix(vec3(1.), (c.rgb * .5 + .02) * (.4 + c.a), smoothstep(-soft, soft, in_));
  }
  return v;
}
vec3 lamplight(vec3 p, float z, float side) {
  vec3 l = vec3(0.);
  for (int k = 0; k < lamps; k++) {
    float dz = (lamp[k].z - z) * side;
    if (dz < 0. || dz > 3.5) continue;
    vec2 d = lamp[k].xy - p.xy;
    l += abs(lamp[k].w) * vec3(1., .47, .13) / (.05 + dot(d, d) * 5. + dz * dz * 3.) * exp(-dz * .7);
  }
  return l;
}

/* ---- threads ---- */
struct Yarn { float thick, gap, shine, shade; };
// one thread. u: across it, -1 to 1; v: along it; its fibres are twisted together, so they run round it at a slant
float fibres(float u, float v, float own) {
  float s = asin(clamp(u, -1., 1.)) * .36;
  vec2 q = vec2(v * .86 + s * .5, s * .86 - v * .5);
  return texture(grain, vec2(q.x * .035 + own * 3.1, q.y * 1.3 + own * 5.7)).g * .6 + texture(grain, vec2(q.x * .09 + own, q.y * 3.1 + own * 2.3)).b * .4;
}
// c: thread numbers across and up; fp: how many threads one dot of the screen covers. How much thread the light has to go
// through, how much is open air, how the upper thread catches the light, and the shade one thread throws on the other
Yarn weave(vec2 c, float fp, float open, float seed, float loose) {
  float close = smoothstep(mix(.36, .5, loose), mix(.13, .17, loose), fp); // holes as small as a dot of the screen would only be a pattern of dots
  if (close <= 0.) return Yarn(1., open, 0., 1.);
  c += (vec2(texture(swell, c * vec2(.017, .006) + seed).r, texture(swell, c * vec2(.006, .017) + seed + .5).r) - .5) * 2.6;
  vec2 id = floor(c), f = fract(c) - .5;
  vec2 own = vec2(hash(id.x + seed), hash(id.y + seed + 9.3));
  f -= (own - .5) * .18;
  vec2 wide = vec2(.5 - .5 * sqrt(open)) + (own - .5) * .16;
  // no thread is the same width all along
  wide *= .9 + .25 * vec2(texture(grain, vec2(own.x, c.y * .011)).r, texture(grain, vec2(own.y, c.x * .011)).r);
  vec2 u = f / wide;
  float aa = fp * .7 + .015;
  vec2 on = smoothstep(wide + aa, wide - aa, abs(f));
  vec2 thick = sqrt(max(vec2(0.), 1. - u * u)) * on;
  float sharp = smoothstep(.16, .04, fp);
  vec2 hair = vec2(.5);
  if (sharp > 0.) hair = mix(hair, clamp((vec2(fibres(u.x, c.y, own.x), fibres(u.y, c.x, own.y)) - .5) * 2.3 + .5, 0., 1.), sharp);
  thick *= 1. + (hair - .5) * 1.1;
  thick *= .82 + own * .36;
  bool over = mod(id.x + id.y, 2.) > .5;
  float top = over ? on.x : on.y;
  // the upper thread arches over the lower one, which lies in its shade
  float arch = over ? cos(f.y * 2.7) : cos(f.x * 2.7);
  vec2 way = over ? vec2(u.x, thick.x) : vec2(u.y, thick.y);
  float round_ = clamp(way.y * .75 - way.x * .45, 0., 1.);
  float shine = (round_ * arch * top + .3 * (1. - top) * (over ? thick.y : thick.x)) * (.1 + 1.8 * (over ? hair.x : hair.y));
  float edge = over ? abs(f.x) - wide.x : abs(f.y) - wide.y;
  float shade = mix((.22 + .78 * smoothstep(.05, .95, way.y)) * (.5 + .5 * arch), (.3 + .7 * smoothstep(0., .22, edge)) * (.5 + .5 * smoothstep(.05, .9, over ? thick.y : thick.x)), 1. - top);
  shade = mix(1., shade, max(on.x, on.y));
  float tau = (over ? thick.x * .62 + thick.y * .3 : thick.y * .62 + thick.x * .3) * 1.05;
  float gap = (1. - on.x) * (1. - on.y);
  // here and there a loose hair across a hole
  if (sharp > 0. && gap > 0.) {
    vec2 at = floor(c + .5), g = fract(c + .5) - .5;
    float n = hash(at.x * 3.7 + at.y * 11.3 + seed), turn = n * 40.;
    float off = abs(dot(g, vec2(cos(turn), sin(turn))) + (n - .5) * .16 + dot(g, g) * 1.6 * (n - .5));
    gap *= 1. - .75 * sharp * step(.35, n) * smoothstep(.012 + aa * .4, .004, off);
  }
  return Yarn(mix(1., tau, close), mix(open, gap, close), shine * close, mix(1., shade, close));
}
// blocks of a printed border, pressed one beside another by hand. 1 where there is dye
float printed(float x, float down, float seed, float w) {
  const float BLOCK = 1.1;
  float n = floor(x / BLOCK);
  x += (hash(n + seed) - .5) * .016;
  down += (hash(n * 1.7 + seed) - .5) * .014;
  w += .003;
  float m = smoothstep(w, -w, abs(down - .055) - .008) + smoothstep(w, -w, abs(down - .325) - .012);
  float cell = .22, f = abs(fract(x / cell) - .5) * cell; // 0 in the middle of a gap, .11 at the middle of a peak
  float peak = (.27 - (.11 - f) * 1.55) ; // one peak, and a smaller one cut out of it
  float body = min(down - .1 - (.11 - f) * 1.45, .275 - down);
  float cut = min(down - .155 - (.11 - f) * 1.45, .245 - down);
  m += smoothstep(-w, w, body) - smoothstep(-w, w, cut);
  vec2 dot_ = vec2(f, down - .115);
  m += smoothstep(w, -w, length(dot_) - .021);
  m = clamp(m, 0., 1.);
  return m * (.72 + .4 * texture(grain, vec2(x, down) * .9 + n * .37).b) * (.86 + .28 * hash(n + 3. + seed));
}

/* ---- other shapes ---- */
// a cloth hung by its top edge, or a patch: q from its middle, half its size, how round its corners are
float piece(vec2 q, vec2 half_, float r) {
  vec2 d = abs(q) - half_ + r;
  return r - length(max(d, 0.)) - min(max(d.x, d.y), 0.);
}
// houses along a crest. q: width of a plot, height of a wall, how far the search has come, which window it finds
float houses(vec2 p, Crest s, vec4 q, out vec3 pane) {
  float id = floor(p.x / q.x), x = (fract(p.x / q.x) - .5) * q.x;
  float n = hash(id + s.b.z * 31.), m = hash(id * 1.7 + s.b.z * 13.);
  float ground = rise(s, (id + .5) * q.x), half_ = q.x * (.27 + .19 * n), top = ground + q.y * (.5 + .8 * m), pitch = .45 + .5 * n;
  x -= (m - .5) * (q.x - half_ * 2.) * .8;
  float wall = half_ - abs(x);
  // windows: one or two beside each other, on one floor or two
  float many = n > .45 ? 2. : 1., w = half_ * (many > 1. ? .2 : .26), step_ = half_ * .95;
  float col = many > 1. ? sign(x) : 0., row = floor((top - p.y) / (q.y * .62));
  vec2 at = vec2(x - col * step_ * .5, top - p.y - (row + .42) * q.y * .62);
  float in_ = row < 0. || row > 1. || p.y < ground - q.y * .1 ? -1. : min(w - abs(at.x), w * 1.35 - abs(at.y));
  float bar = min(abs(at.x), abs(at.y + w * .3));
  pane = vec3(in_, bar, id * 4. + row * 2. + max(col, 0.));
  return min(wall, (top + wall * pitch - p.y) / sqrt(1. + pitch * pitch));
}
// colour thrown into the air
void clouds(vec2 way, vec3 light, inout vec3 T, inout vec3 C) {
  for (int k = 0; k < puffs; k++) {
    vec2 d = (way - puff[k].xy) / puff[k].z;
    float far = length(d * vec2(1., 1.15));
    if (far > 1.7) continue;
    float own = float(k) * .37 + powder[k].w;
    float curl = texture(swell, way * 1.1 / (.4 + puff[k].z) + own).r * 1.3 + texture(swell, way * 3.7 + own * 3.).r * .5 + texture(grain, way * 6. + own).g * .22 - 1.;
    float much = smoothstep(1.05, .1, far + curl * 1.25) * puff[k].w;
    much *= .86 + .3 * texture(grain, way * 23. + own).b;
    much = min(much, 1.);
    float side = clamp(.72 + .55 * d.y + curl * .9, .25, 1.7);
    C += T * much * powder[k].rgb * light * side;
    T *= 1. - much * .93;
  }
}

/* ---- the sky is a sheet too: dipped, let up a little, dipped again ---- */
uniform vec3 dips[5];
// holes in the night: small ones, and the lamps that went up
float pins(vec2 q, float cell, float seed, float few) {
  vec2 id = floor(q / cell), f = fract(q / cell) - .5;
  float n = hash(id.x * 17.31 + id.y * 91.73 + seed);
  if (n < few) return 0.;
  vec2 o = (vec2(hash(n * 57.3 + 1.), hash(n * 113.9 + 2.)) - .5) * .6;
  float r = length(f - o) * cell, big = .0011 + .0032 * pow(hash(n * 7.7), 5.);
  float blink = .72 + .28 * sin(now * (1.1 + 2. * hash(n * 3.1)) + n * 90.);
  float edge = smoothstep(.2, .04, r / cell); // its glow ends before the next one's begins
  return (smoothstep(big + 1.1 / (lens * res.y), big * .4, r) + .0016 * big / .003 / (.0016 + r * r * 12.) * .1 * edge) * blink * (.35 + .65 * hash(n * 29.));
}
vec3 starlight(vec2 way) {
  // a river seen from high up: everything runs together towards the line where the thread will be
  float s = turned.y, high_ = shift.y / lens, e = way.y - high_ + thread.x / lens;
  vec2 q = vec2(way.x + now * .006 * s, e * (1. + s * s * 46.) + high_);
  q.y += (texture(swell, vec2(way.x * .8, .3)).r - .5) * .7 * (1. - s) * s * 4.;
  float off = q.y - high_, band = mix(1., exp(-off * off * 1.6), smoothstep(0., .5, s));
  float all = pins(q, .062, 3., mix(.72, .45, s)) + pins(q + 7.3, .031, 8., mix(.8, .6, s)) * .6 + pins(q * vec2(1., .8) + 3.1, .17, 5., .5) * 1.7;
  return vec3(1., .74, .38) * all * band * turned.x * mix(1.7, 7., s);
}
vec3 sky(vec2 way) {
  float x = way.x, e = way.y - sun.y;
  vec2 f = texture(swell, vec2(x * .42 + .2, e * .07)).rg, g = texture(swell, vec2(x * 1.7 + .6, e * .13 + .4)).rg;
  float soak = texture(swell, vec2(x * .4, e * .5 + .3)).r + .35 * texture(swell, vec2(x * 2.1, .7 + e * 1.4)).r;
  float up = e * 1.5 + (soak - .67) * .2 - abs(x) * .06;
  vec3 dye = dips[0];
  float tide = 0.;
  vec4 at = vec4(.085, .2, .33, .5), wet = vec4(.07, .075, .08, .11);
  for (int k = 0; k < 4; k++) {
    float edge = up - at[k];
    dye = mix(dye, dips[k + 1], smoothstep(-wet[k], wet[k], edge));
    tide += exp(-pow((edge - wet[k] * .45) / .010, 2.)) * .10 + exp(-pow((edge + wet[k] * .3) / .007, 2.)) * .05;
  }
  float path = sqrt(1. + pow(f.g * .24 + g.g * .07, 2.));
  float seam = smoothstep(.0035, .0015, abs(fract(x * 1.7 + .23) - .5) / 1.7);
  dye = pow(dye, vec3(path * (1. + tide + seam * .25)));
  vec3 light = zenith * .9 + glow(way) * .75 + sunlight * (.12 + .26 * exp(-max(e, 0.) * 2.));
  float fine = texture(grain, way * vec2(9., 1.6)).g * .5 + texture(grain, way * vec2(1.6, 9.)).g * .5;
  return dye * light * (.92 + .16 * fine) / (.6 + .4 * path) + starlight(way);
}

void main() {
  vec2 way = (gl_FragCoord.xy - .5 * res) / res.y;
  float over_ = cos(turned.z), up_ = sin(turned.z);
  way = (mat2(over_, up_, -up_, over_) * way + shift) / lens;
  vec3 T = vec3(1.), C = vec3(0.);
  float last = 2.; // the first two metres in front of us are clear
  int next = 0;
  bool blown = puffs == 0;
  float dither = hash(dot(gl_FragCoord.xy, vec2(.7548, .5698)));
  // a gust goes out in a ring from where it was let go
  vec2 out_ = way - ring.xy;
  float far_ = length(out_) + .0001;
  for (int i = first; i <= count; i++) {
    bool end = i == count;
    vec4 a = end ? vec4(1e3) : S(i, 0);
    float t = a.x - eye.z;
    // the lamps that hang before this sheet
    for (; next < lamps && (end || lamp[next].z < a.x); next++) {
      float tl = lamp[next].z - eye.z;
      if (tl < .1 || lamp[next].w <= 0.) continue; // below nothing: a light whose flame is part of a picture
      float big = .055 * min(1., .55 + lamp[next].w);
      vec2 o = eye.xy + way * tl - lamp[next].xy;
      float b = aperture * abs(tl - focus) / focus + tl / (lens * res.y);
      float lean = sin(now * 7. + lamp[next].x * 9.) * .1 + sin(now * 11.3 + float(next)) * .05;
      vec2 q = vec2(o.x - o.y * lean, o.y) / big;
      float drop = length(vec2(q.x * (1.45 + max(q.y, 0.) * .75), q.y - .25)) - .8;
      float core = smoothstep(b / big + .25, -b / big - .1, drop);
      float r = length(o);
      C += T * lamp[next].w * smoothstep(.1, 1.2, tl) * (vec3(1., .74, .36) * core * 3.2 + vec3(1., .42, .1) * (.05 / (.03 + r * r * 14.) * exp(-r * 1.8)));
    }
    if (!blown && (end || t > thrown)) {
      blown = true;
      clouds(way, zenith * 1.1 + glow(way) * .8 + night * 1.5 + .4, T, C);
    }
    if (end) break;
    if (t < .06) continue;
    vec4 g = S(i, 8);
    vec3 p = eye + vec3(way, 1.) * t;
    float dot_ = t / (lens * res.y), blur = aperture * abs(t - focus) / focus, w = dot_ * .75 + blur;
    if (p.y > g.w + w) continue; // nothing of it reaches up here
    vec4 k5 = S(i, 5);
    if (k5.x <= 0.) continue;
    vec4 b = S(i, 1), shape = S(i, 7);
    float seed = b.z;
    // the air moves it
    float gust = sin(p.x * .7 + wind.x + seed * 6.3) * .5 + sin(p.x * 1.9 - wind.x * 1.7 + seed * 2.1) * .22;
    p.y += gust * wind.y * .02;
    float push = 0.;
    if (ring.w > 0.) {
      float q = (far_ - ring.z * .42 + t * .016) / .075;
      push = ring.w * exp(-q * q) * smoothstep(.06, .2, ring.z + .1);
      p.xy -= out_ / far_ * push * .035 * t * .35;
      push *= -q * 1.5;
    }

    /* the ones who walk ahead, cut from the same cloth: a picture that is drawn elsewhere (puppets.js) and lit here */
    if (g.x > 2.5 && g.x < 3.5) {
      vec2 uv = (p.xy - shape.xy) / shape.zw;
      if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) continue;
      vec4 d = textureLod(play, uv, max(0., log2(blur / dot_ + .001)));
      if (d.a < .004) continue;
      vec3 dye = clamp(d.rgb / d.a, .0, 1.);
      float bright = smoothstep(.9, .97, min(dye.r, min(dye.g, dye.b)));
      vec2 c = p.xy / b.w;
      float fp = dot_ / b.w;
      Yarn y = weave(c, fp, .02, seed, 0.);
      float streak = smoothstep(.1, .4, fp) * (texture(grain, vec2(c.x * .0016, c.y * .061) + seed, -1.).r + texture(grain, vec2(c.x * .061, c.y * .0016) + seed * 2., -1.).r - 1.);
      vec3 through = pow(dye, vec3((.55 + .5 * y.thick) * (1. + streak * .5)));
      vec3 lamp_ = lamplight(p, a.x, -1.) * .5;
      float day_ = dot(night * 1.6 + zenith * .5 + glow(way) * .12, vec3(.33));
      vec3 front = mix(night * 1.6 + zenith * .5, vec3(1.08, 1., .92) * day_, .7) + vec3(.1, .085, .065) + lamp_;
      vec3 body = (through * front * 1.5 + front * y.shine * .3) * mix(1., y.shade, .7);
      body = mix(body, vec3(1.9, 1.75, 1.15), bright);
      float cover = d.a * k5.x;
      C += T * cover * body;
      T *= 1. - cover;
      continue;
    }

    float lift = 0.;
    vec2 pull = vec2(0.);
    vec4 near4 = S(i, 9);
    if (near4.z > .002) { // lifted by the visitor's breath: it fills like a sail
      vec2 d = (p.xy - near4.xy) / near4.w;
      lift = near4.z * exp(-dot(d, d));
      pull = -2. * d * lift;
      p.y -= lift * near4.w * .36;
    }

    int type = int(g.x + .5);
    Crest line = crest(i, a);
    float h, slope = 0., in_, under;
    vec3 pane = vec3(-1.);
    float cord = 1.;
    vec4 kind = S(i, 3), word = S(i, 4), dye4 = S(i, 2);
    vec2 q = vec2(0.), half_ = shape.zw;
    bool part = type == 1 || type == 5;
    if (part) {
      q = p.xy - shape.xy;
      q.x += g.z * (half_.y - q.y);              // swinging
      float sag = g.y < .1 ? .035 * half_.x * (1. - pow(q.x / half_.x, 2.)) * smoothstep(-half_.y, half_.y, q.y) : 0.;
      q.y += sag;
      h = shape.y + half_.y;
      vec2 s = q;
      if (g.y > .1) { // a stone: broader at the foot, and no two alike
        s.x /= mix(1.04, .9, smoothstep(-1., 1., q.y / half_.y));
        s += (vec2(texture(swell, q * .13 / half_.y + b.z).r, texture(swell, q * .13 / half_.y + b.z + .5).r) - .5) * half_.y * .55;
      }
      in_ = piece(s, half_, g.y);
      under = half_.y - q.y;
    } else {
      h = rise(line, p.x);
      float e = .06;
      slope = (rise(line, p.x + e) - rise(line, p.x - e)) / (2. * e);
      in_ = (h - p.y) / sqrt(1. + slope * slope);
      under = in_;
    }
    if (type == 2) {
      float house = houses(p.xy, line, shape, pane);
      if (house > in_) slope = 0.;
      in_ = max(in_, house);
    }
    float loud = 0.;
    if (word.x >= 0.) {
      vec2 uv = (p.xy - word.yz) / word.w;
      uv.x = shape.x + (uv.x - shape.x) / (abs(g.y) < .02 ? .02 : g.y); // the wind can turn it round
      vec2 at = uv / strip.xy;
      if (at.x > 0. && at.x < 1.) {
        // letters come up one after another
        float up = clamp(g.z * 1.8 - at.x * .8, 0., 1.);
        up = up * up * (3. - 2. * up);
        at.y = (shape.y + (uv.y - shape.y) / max(up, .01)) / strip.y;
        if (up > .01 && at.y > 0. && at.y < 1.) {
          float cut = texture(name, vec2(at.x, (at.y + word.x) / strip.z)).r * word.w * min(1., up * .7 + .3) * min(1., .15 + abs(g.y));
          in_ = join(in_, cut, .09 * word.w * up);
          if (abs(word.x - sung.x) < .5) loud = sung.w * smoothstep(sung.y - .04, sung.y + .06, uv.x) * smoothstep(sung.z + .04, sung.z - .06, uv.x) * smoothstep(-.1, .3, uv.y - shape.y);
        }
      }
    }
    // the studio's cloth: the old one is folded back over itself, and the next is under it
    float flap = 0., crook = 0.;
    vec4 cloth_ = vec4(0.);
    if (type == 5) {
      float reach = abs(fold.x) * half_.x + abs(fold.y) * half_.y, c = mix(-reach - .05, reach + .05, fold.z), s = dot(q, fold.xy) - c;
      vec2 at = q;
      float side = 0.;
      if (fold.z > 0. && s < 0.) side = 1.;
      if (fold.z > 0. && s > 0.) {
        vec2 back = q - 2. * s * fold.xy;
        float own = piece(back, half_, g.y);
        if (own > -w && fold.w > .01) {
          flap = smoothstep(-w, w, own) * fold.w;
          in_ = max(in_, own);
          at = back;
        }
        crook = exp(-s / .05) * flap;
      } else crook = -.75 * exp(s / .16) * step(0.001, fold.z) * fold.w;
      cloth_ = texture(prints, vec2((clamp(at.x / half_.x * .5 + .5, .004, .996) + side) * .5, clamp(at.y / half_.y * .5 + .5, 0., 1.)));
      dye4.rgb = mix(cloth_.rgb, sqrt(cloth_.rgb) * .82 + .1, flap);
    }
    if (kind.x > .5) in_ = min(in_, p.y - h + k5.z * (.6 + .8 * texture(swell, vec2(p.x * .07 + seed, seed)).r));
    if (type == 4) { in_ = min(in_, 0.); kind.x = 0.; }
    if (in_ < -w - .03) continue;

    /* a hit */
    vec3 dye = dye4.rgb;
    float open = dye4.a;
    float down = max(in_, 0.);
    bool muslin = kind.x > .5;

    // a summit is left undyed: the cloth was tied there, and the dye crept up its folds
    float bare = 0.;
    if (!muslin && k5.z > 0.) {
      float creep = texture(swell, vec2(p.x * .9 / k5.z, .3)).r * .9 + texture(swell, vec2(p.x * 3.1 / k5.z, p.y * .5 / k5.z)).r * .55 - .72;
      bare = smoothstep(-.05, .09, (p.y - line.top.y - a.y + k5.z * .62) / k5.z + creep * .85);
      dye = mix(dye, vec3(1., .93, .82), bare);
    }
    // white cloth takes whatever colour comes down on it
    if (type == 0 && word.x < 0. && g.y > .5 && stain.w > 0.) {
      vec2 d = p.xy - stain.xy;
      float reach = smoothstep(stain.z, stain.z * .25, length(d) + (texture(swell, p.xy * .23 + seed).r - .5) * 2.2);
      for (int k = 0; k < 5; k++) {
        float n = texture(swell, p.xy * .19 + vec2(float(k) * .31, seed + float(k) * .17)).r + .16 * texture(swell, p.xy * .9 + float(k)).r + .05 * texture(grain, p.xy * 2.3).g;
        float on = smoothstep(.60, .69, n) * reach * stain.w;
        dye = mix(dye, min(vec3(.97), dye * (powder[k].rgb * 1.1 + .16)), on);
      }
    }

    // folds: they fan out below a peak and gather in a dip
    float fold_ = line.top.w;
    float run = (p.x + slope * down / (1. + down * fold_ * 1.4) * .5 + gust * .05 * wind.y) * fold_;
    under *= fold_;
    vec2 f1 = texture(swell, vec2(run * .085 + seed, under * .022 + seed * 5. + wind.x * .0016)).rg;
    vec2 f2 = texture(swell, vec2(run * .31 + seed * 3., under * .05 + seed)).rg;
    vec2 f3 = texture(swell, vec2(run * .9 + seed * 7., under * .12 + seed * 2.)).rg;
    float deep = b.w * (1. - .8 * min(lift, 1.));
    vec3 soft = 1. / (1. + pow(vec3(.085, .31, .9) * fold_ * blur * 14., vec3(2.))); // out of focus there are no small folds
    float tilt = (f1.g * .20 * soft.x + f2.g * .10 * soft.y + f3.g * .032 * soft.z) * deep + pull.x * 1.1 - pull.y * .5 + push;
    float path = sqrt(1. + tilt * tilt * .8);
    float crease = smoothstep(.36, .2, f2.r) * .5 * deep;

    // the dye: never quite even, darker where the wet edge dried, and each width of cloth from its own bath
    float uneven = texture(swell, p.xy * .11 + seed).r, patch_ = texture(swell, p.xy * .37 + seed * 4.).r;
    float level = uneven * .75 + patch_ * .25;
    float tide = exp(-pow((level - .56) / .008, 2.)) * .35 + exp(-pow((level - .41) / .006, 2.)) * .22;
    float panel = (p.x + seed * 31.) / 2.35, side = abs(fract(panel) - .5) * 2.35;
    if (part) side = 9.;
    float bath = part ? 0. : hash(floor(panel + .5) + seed * 17.) - .5;
    float seam = smoothstep(.022 + w, .022 - w, side);
    float hem = smoothstep(.034 + w, .034 - w, in_) * (muslin ? .3 : .55);
    float much = (1. + ((level - .5) * 1.1 + tide) * (part ? .5 : 1.) + bath * .34 + crease) * (1. + seam * .6 * (muslin ? .2 : 1.) + hem * .85);

    // threads
    vec2 c = vec2(p.x + f2.r * .09 * deep, p.y) / kind.w;
    float fp = (dot_ + blur * 1.6) / kind.w;
    float streak = smoothstep(.1, .4, fp) * (texture(grain, vec2(c.x * .0016, c.y * .061) + seed, -1.).r + texture(grain, vec2(c.x * .061, c.y * .0016) + seed * 2., -1.).r - 1.);
    Yarn y = weave(c, fp, open, seed, muslin ? 1. : 0.);
    float amount = much * path * (.3 + y.thick * .8) * (1. + streak * .55 * smoothstep(5., .8, fp));
    float gap = clamp(y.gap / path, 0., 1.) * (1. - hem * .8) * (1. - seam * .8);
    if (kind.y > 0.) {
      // printed as yardage, in rows, before anybody cut a mountain out of it. The dye creeps along the threads, so no edge is quite straight
      vec2 own = (vec2(hash(floor(c.y) + seed), hash(floor(c.x) - seed)) - .5) * kind.w * 1.7 * smoothstep(.3, .08, fp);
      float ink;
      if (part) {
        float high_ = min(half_.y * .34, .42), s = .42 / high_;
        ink = printed((q.x + own.x) * s, (.40 * high_ / .42 - (half_.y + q.y + own.y - .02)) * s, seed, w * s + .004);
      } else {
        float rows = (a.y - p.y + own.y) / .56 + 40.;
        ink = printed(c.x * kind.w + own.x + seed * 3. + floor(rows) * .11, .385 - fract(rows) * .42, seed + floor(rows), w + kind.w * .6);
      }
      amount += ink * kind.y * 1.3;
    }
    vec3 through = pow(dye, vec3(amount));

    if (muslin) gap = mix(gap, .97, smoothstep(.1, 1., (h - p.y) / k5.z)); // mist: an edge, and then less and less
    float cover = smoothstep(-w, w, in_ + (hash(floor(c.x * 2.)) - .5) * kind.w * .3 * smoothstep(1.2, .4, fp)) * k5.x;
    if (type == 5 && in_ > 0. && piece(q, half_, g.y) < 0.) cover *= flap;
    if (type == 4) cover = 0.;

    // light
    // the light comes over the crest and falls off down the cloth
    float fall = part ? 1. : exp(-down / t * (muslin ? 2. : 5.));
    vec3 air = glow(way) * (part ? vec3(1.) : passed(i, p, a.x)) * (.22 + .78 * fall);
    // a fold turned to the light is bright, its other side is not
    float faces = clamp(1. + tilt * (muslin ? .4 : .8), .25, 1.9);
    vec3 back = (zenith * .5 + air) * faces * k5.w * (muslin ? 1. : .4 + .6 * fall) + lamplight(p, a.x, 1.);
    // where it is lifted, the light behind it gets in
    back += (zenith * .7 + glow(way) * .55 + vec3(.10, .07, .05)) * lift * 1.5;
    back += (vec3(1., .72, .36) * .9 + glow(way) * .4) * loud;
    // and the first light finds the summit before anything else
    back += sunlight * vec3(.42, .36, .36) * bare * (.55 + .45 * faces);
    vec3 front = night * min(1., .2 + k5.w) + lamplight(p, a.x, -1.) * .5; // it is darker close to the ground
    // the thinnest cloth hangs loose and takes light from above as well
    if (muslin) back += (zenith * 1.05 + glow(way) * .2) * faces * k5.w;
    float lean = clamp(.5 + tilt * .32, 0., 1.2);
    vec3 body = (through * back * 1.15 + pow(through, vec3(.7)) * (front * (.45 + lean) + (front * 3. + back * .2) * y.shine)) * y.shade;
    // the fuzz of the edge catches the sun
    body += air * sqrt(dye) * .55 * exp(-down / (.02 + dot_ * 1.5)) * (muslin ? .3 : 1.);
    body *= 1. + crook * .55;

    // a window: somebody is up, or was, or the search is just going past
    if (pane.x > -w) {
      float on = smoothstep(-w, w, pane.x), id = pane.z;
      float found = step(abs(id - shape.w), .3);
      float seen = exp(-pow((p.x - shape.z) / .32, 2.)) * step(.35, hash(id * 1.3 + 4.));
      float woke = smoothstep(.25, .8, lift * (.7 + .6 * hash(id)));
      float lit_ = max(found, max(seen * .75, woke));
      float cross_ = smoothstep(.004, .004 + w * 2., pane.y);
      vec3 pane_ = mix(night * .4 + body * .2, vec3(1., .57, .16) * (.9 + .5 * found) * (1.1 + .9 * smoothstep(0., .05, pane.x)), lit_);
      body = mix(body, pane_ * mix(.35, 1., cross_), on);
      gap *= 1. - on;
    }

    // thin air between this sheet and the last
    float dim = 1. - exp(-max(0., a.x - last) * (.002 + .0001 * min(t, 38.)));
    last = max(last, a.x);
    C += T * dim * (glow(way) * .55 + zenith * .25);
    T *= 1. - dim;

    // small stitches down both sides of a seam
    if (!muslin && fp < .4 && !part) {
      vec2 st = vec2(side - .017, (fract(p.y / .034 + step(0., fract(panel) - .5) * .5) - .5) * .034);
      float r = .0021, off = length(vec2(st.x + st.y * .12, max(abs(st.y) - .0085, 0.))) / r;
      float on = smoothstep(1. + w / r, 1. - w / r, off) * k5.x * smoothstep(.4, .2, fp) * step(.02, in_) * step(type == 4 ? 1. : 0., .5);
      float round_ = sqrt(max(0., 1. - off * off));
      vec3 lay = vec3(.9, .74, .5) * (.25 + .75 * round_) * (.55 + .9 * texture(grain, vec2(st.y * 9. + st.x * 60., st.x * 90.)).g);
      body *= 1. - .5 * smoothstep(3.2, 1., off) * smoothstep(.4, .2, fp);
      C += T * on * lay * (front * 5. + back * .42);
      T *= 1. - on;
    }
    // the cord laid along the crest and held down by small stitches: it lies on the cloth, so it is met first
    if (kind.z > 0.) {
      float r = .0075 * (type == 4 ? 1.7 : 1.), u = clamp(in_ / r, -1., 1.);
      float along = p.x + p.y * .55;
      float over = smoothstep(r + w, r - w, abs(type == 4 ? (h - p.y) / sqrt(1. + slope * slope) : in_)) * min(1., r * 1.3 / w) * k5.x;
      float fine = smoothstep(.45, .12, w / r); // is the twist of it wide enough to be seen
      float bow = asin(u), edge = sqrt(max(0., 1. - u * u));
      float ply = fract(along * 30. + bow * .33) - .5; // two strands, each of them round
      float strand = sqrt(max(0., 1. - ply * ply * 3.9));
      float hairs = texture(grain, vec2(along * 5. + ply * .16, ply * .55 + bow * .05)).g;
      float lit_ = clamp(.35 * edge + .75 * strand * (.55 + .5 * u) * edge, 0., 1.4) * (.6 + .8 * hairs);
      float tie = fract(along * 4.6 + bow * .035) - .5, hold = smoothstep(.052, .046, abs(tie)) * fine;
      vec3 around = glow(way) * .6 + back * .45 + front * 3. + .02 + turned.w * vec3(1., .8, .5) * .9 + loud * .8;
      vec3 lay = GOLD * kind.z * mix(.62, lit_, fine) * (1. - .6 * smoothstep(.12, .05, abs(tie)) * fine);
      vec3 red = vec3(.42, .05, .035) * (.25 + .9 * sqrt(max(0., 1. - tie * tie * 370.)) * (.6 + .4 * u)) * (.7 + .6 * texture(grain, vec2(bow * .3, tie * 9.)).g);
      lay = mix(lay, red, hold) * around;
      C += T * over * lay;
      T *= 1. - over;
      body *= 1. - .55 * smoothstep(r * 3.4, r, in_) * fine; // and its shade on the cloth
    }

    C += T * cover * (1. - gap) * body;
    // seen close, a thread is a solid thing: what is behind it shows in the holes only
    T *= 1. - cover * (1. - gap - (1. - gap) * .16 * through * smoothstep(.03, .2, fp) * (type == 5 ? 0. : 1.));
    if (max(T.r, max(T.g, T.b)) < .012) break;
  }
  if (max(T.r, max(T.g, T.b)) >= .012) C += T * sky(way);
  // the first thing there is, and the last: one thread of light
  if (turned.w > 0.) {
    vec2 flat_ = (gl_FragCoord.xy - .5 * res) / res.y; // on the window, not in the world: it is there whichever way the eye looks
    float e = (flat_.y - thread.x - (texture(swell, vec2(flat_.x * .27 + now * .004, .21)).r - .5) * .016) / lens;
    float x = flat_.x * res.y / res.x + .5, on = smoothstep(thread.y + .02, thread.y - .12, x);
    float r = .0011 * thread.z + .6 / (lens * res.y);
    C += turned.w * on * vec3(1., .72, .36) * (smoothstep(r * 1.8, r * .3, abs(e)) * 1.6 + .0011 / (.0011 + e * e * 14.) * .22 + .3 * exp(-abs(e) * 26.) * .3);
  }
  C *= expose;
  // paper white is only ever approached
  C = C * (1. + C * .12) / (1. + C * .78);
  C = pow(max(C, 0.), vec3(1. / 2.2)) + (dither - .5) / 255.;
  colour = vec4(C, 1.);
}`;
