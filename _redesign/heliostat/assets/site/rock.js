/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cliff, the floor of the valley and the sky. The rock and the clouds are worked out once, at the start, into two small
// pictures. After that one pass over the screen looks things up in them and gives them the colour of the hour.
import { HEAD } from './stage/card.js';
import { ease } from './paintbox.js';

export const TILE = 48; // metres of rock in the picture. It repeats, up and across
const SIZE = { full: 1024, light: 640, still: 640 };

const DICE = `
float dice(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float soft(vec2 p, vec2 round) {
  vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f);
  vec2 a = mod(i, round), b = mod(i + 1., round);
  return mix(mix(dice(a), dice(vec2(b.x, a.y)), f.x), mix(dice(vec2(a.x, b.y)), dice(b), f.x), f.y);
}
float rough(vec2 p, vec2 round) {
  float s = 0., k = .5;
  for (int i = 0; i < 5; i++) { s += k * soft(p, round); p *= 2.; round *= 2.; k *= .5; p += 7.; }
  return s / .97;
}`;

// How far each place stands out: thick beds of stone, broken into blocks that lean every way. In two bytes, for a smooth slope
const HEIGHT = `${HEAD}${DICE}
float ledges(vec2 p, float many) {
  float y = p.y * many, r = floor(y), f = y - r;
  float here = soft(vec2(p.x * 6., mod(r, many) * 1.7), vec2(6., 1e4)), above = soft(vec2(p.x * 6., mod(r + 1., many) * 1.7), vec2(6., 1e4));
  return mix(here, above, smoothstep(.86, 1., f)) - .3 * smoothstep(.1, 0., abs(f - .9)) * dice(vec2(mod(r, many), 4.));
}
float broken(vec2 p, vec2 many) {
  vec2 g = p * many, i = floor(g), f = g - i, who = vec2(0.), way = vec2(0.);
  float a = 9., b = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(x, y), c = mod(i + o, many), d = o + .5 + .82 * (vec2(dice(c + 3.), dice(c + 17.)) - .5) - f;
    float l = dot(d, d);
    if (l < a) { b = a; a = l; who = c; way = d; } else if (l < b) b = l;
  }
  float gap = smoothstep(0., .16, sqrt(b) - sqrt(a));
  float h = dice(who + 5.) + 1.1 * dot(way, vec2(dice(who + 9.), dice(who + 31.)) - .5);
  return h * .8 - .42 * (1. - gap);
}
void main() {
  vec2 p = v + .02 * (vec2(rough(v * 5., vec2(5.)), rough(v * 4. + 3., vec2(4.))) - .5) + .006 * (vec2(rough(v * 23., vec2(23.)), rough(v * 21. + 3., vec2(21.))) - .5);
  p = fract(p);
  float flute = rough(vec2(p.x * 15., p.y * 2.), vec2(15., 2.));
  float worn = smoothstep(.35, .65, soft(p * 4. + 2., vec2(4.)));
  float h = .3 * ledges(p, 7.) + .27 * broken(p, vec2(6., 11.)) + mix(.05, .17, worn) * broken(p + .31, vec2(17., 26.)) + .05 * broken(p + .7, vec2(43., 60.))
    + .22 * flute + .15 * rough(p * 12., vec2(12.)) + .06 * rough(p * 50., vec2(50.));
  h = clamp(h, 0., .999) * 255.;
  o = vec4(floor(h) / 255., fract(h), 0., 1.);
}`;

// What light makes of it: r from the sky above, g from the mirrors below, b how far it stands out, a which bed of stone it is
const SHADE = `${HEAD}${DICE}
uniform sampler2D high;
uniform float dot1;
float h(vec2 p) { vec4 c = texture(high, p); return c.r + c.g / 255.; }
void main() {
  vec2 e = vec2(dot1, 0.);
  float here = h(v);
  vec2 slope = vec2(h(v - e) - h(v + e), h(v - e.yx) - h(v + e.yx)) / (2. * dot1 * ${TILE}.) * 3.1;
  vec3 n = normalize(vec3(slope, 1.));
  float round = 0.;
  for (int i = 0; i < 8; i++) { float a = float(i) * .785 + .3; round += h(v + vec2(cos(a), sin(a)) * (i % 2 == 0 ? .006 : .016)); }
  float open = clamp(1. - 3.4 * (round / 8. - here), .12, 1.35);
  float sky = (.3 + .8 * max(0., dot(n, normalize(vec3(-.2, .8, .52))))) * open;
  float field = (.16 + 1.02 * pow(max(0., dot(n, normalize(vec3(.28, -.46, .8)))), 1.6)) * open;
  float y = v.y + .03 * rough(v * 4., vec2(4.));
  float bed = .55 * soft(vec2(v.x * 2., floor(y * 7.) * 1.7 + 3.), vec2(2., 1e4)) + .5 * rough(v * vec2(7., 9.), vec2(7., 9.));
  bed *= 1. - .62 * smoothstep(.5, .8, rough(vec2(v.x * 31., v.y * 2.), vec2(31., 2.))) * smoothstep(.35, .7, soft(v * 3. + 5., vec2(3.)));
  o = clamp(vec4(sky, field, here, bed), 0., 1.);
}`;

// r the far mountains, g the near ones, b clouds, a stars
const HEAVEN = `${HEAD}${DICE}
float ridge(float x, float s) { return rough(vec2(x * s, s), vec2(1e4)) * .7 + .3 * (1. - abs(2. * rough(vec2(x * s * 1.7, s + 4.), vec2(1e4)) - 1.)); }
void main() {
  vec2 q = vec2((v.x - .5) * 3.4, v.y * .9 - .06);
  float a = .035 + .17 * pow(ridge(q.x + 9., 3.1), 1.6), b = -.012 + .1 * pow(ridge(q.x + 5., 6.3), 1.5);
  float w = .0035;
  float veil = rough(vec2(q.x * 2.1 + q.y * 2., q.y * 15.) + 40., vec2(1e4)) * .7 + .3 * rough(vec2(q.x * 9., q.y * 34.) + 11., vec2(1e4));
  float cloud = smoothstep(.5, .83, veil) * smoothstep(.0, .12, q.y) * (1. - .6 * smoothstep(.3, .8, q.y));
  o = vec4(1. - smoothstep(a - w, a + w, q.y), 1. - smoothstep(b - w, b + w, q.y), cloud, 1.);
}`;

// How high the rock is at x, without its teeth. The same sum stands in the shader below. `more`: at the last stop the rock
// is as much higher as the words there are longer than the window
export const crest = (x, more = 0) =>
  38 +
  24 * step(13, 38, x) * (1 - step(116, 142, x)) +
  more * step(142, 160, x) +
  1.6 * Math.sin(x * 0.13 + 0.9) +
  1.1 * Math.sin(x * 0.31 + 2);
const step = (a, b, x) => ease((x - a) / (b - a));

export const STAGE = `${HEAD}${DICE}
uniform vec3 eye, front, right, up;
uniform sampler2D rock, heaven, spots;
uniform vec4 win;    // the part of the wall that the picture of the spots' light covers: middle, half its size
uniform vec3 zenith, middle, horizon;
uniform vec3 stone, bounce, sand, far, near, chill;
uniform vec4 sun;    // where it is seen in the window, how large, how strong
uniform vec4 glare;  // the brightest place of its edge, how strong, the width of the window for a height of one
uniform vec4 moon;   // where it stands before the sun, its size, and how much of the corona is seen
uniform vec4 hour;   // how much sun lies on the floor and from where on, stars, light on the edge of the cliff
uniform vec4 deep;   // whether the rock stands out, one dot of the window, seconds, how much higher the rock is at the end
uniform vec3 umbra;  // the moon's shadow on the ground: where its edge is in the window, how dark, 1 when it comes and -1 when it goes
float dust(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
// how high the rock is: without its teeth, and with them
float crest(float x) { return 38. + 24. * smoothstep(13., 38., x) * (1. - smoothstep(116., 142., x)) + deep.w * smoothstep(142., 160., x) + 1.6 * sin(x * .13 + .9) + 1.1 * sin(x * .31 + 2.); }
float rim(float x) {
  return crest(x) + 5.5 * texture(rock, vec2(x / 61., .31)).b + 2.2 * texture(rock, vec2(x / 17., .77)).b;
}
vec3 wall(vec2 w, vec3 d, float edge) {
  vec2 p = w / ${TILE}.;
  vec4 r = texture(rock, p);
  if (deep.x > 0.) r = texture(rock, p + (r.b - .5) * 1.7 * d.xy / d.z / ${TILE}.);
  vec4 fine = texture(rock, p * 4.7 + .3), wide = texture(rock, vec2(p.x * .31 + .13, p.y * .23 + .4));
  float grain = .72 + .56 * fine.r;
  // plum, rust and sand: the beds of the stone
  vec3 dye = mix(mix(vec3(.56, .4, .66), vec3(1.08, .74, .6), smoothstep(.12, .5, r.a)), vec3(1.5, 1.16, .8), smoothstep(.5, .86, r.a)) * (.86 + .28 * fine.a);
  // whole walls stand out or lie back
  float mass = .42 + 1. * wide.r * (.55 + .75 * wide.b), foot = smoothstep(-2., 13., w.y);
  vec3 c = stone * dye * r.r * 1.6 * grain * mass * (.62 + .38 * foot);
  c += chill * (1. - r.r) * (.35 + .65 * wide.b);
  vec2 q = (w - win.xy) / win.zw;
  if (max(abs(q.x), abs(q.y)) < 1.) {
    vec3 light = texture(spots, q * .5 + .5).rgb;
    light /= 1. + .75 * light.r; // many spots together must not burn the rock away
    c += light * (.35 + light) * vec3(1., .7, .4) * dye * r.g * 1.7 * grain;
  }
  c += bounce * dye * r.g * grain * mass * 1.2 * (1. - smoothstep(0., 24., w.y));
  c += horizon * hour.w * exp(-edge * 1.5) * (.4 + r.r);
  return c;
}
vec3 stars(vec2 q) {
  vec2 g = q * 31., i = floor(g), f = g - i - .5;
  float k = dice(i + 60.), e = deep.y * 31.;
  if (k < .55) return vec3(0.);
  float big = (k - .55) / .45, twinkle = .82 + .18 * sin(deep.z * (1. + big) + k * 90.);
  float l = length(f - .6 * (vec2(dice(i + 71.), dice(i + 83.)) - .5));
  return mix(vec3(1., .86, .7), vec3(.8, .9, 1.), dice(i + 97.)) * (smoothstep(e * (.8 + 1.5 * big * big), 0., l) * (.35 + big) + .1 * big * big * smoothstep(.2, 0., l)) * twinkle;
}
vec3 air(vec3 d, vec2 q, vec2 s, float above) {
  vec4 h = texture(heaven, vec2(q.x / 3.4 + .5, (q.y + .06) / .9));
  vec3 c = mix(horizon, middle, smoothstep(-.02, .22, q.y));
  c = mix(c, zenith, smoothstep(.14, .95, q.y));
  c += (horizon * .55 + .05) * h.b * .5;
  // the air is brightest just behind the edge of the rock
  c = mix(c, mix(middle, horizon, .35), .6 * exp(-above * .1) * (1. - hour.z));
  if (hour.z > .02) c += hour.z * stars(q);
  float r = length(s);
  c += horizon * sun.w * (1.1 / (1. + r * r * .055) + .35 / (1. + r * r * .004));
  c = mix(c, far, h.r * .94);
  c = mix(c, mix(near, mix(far, horizon, .35), smoothstep(.05, -.01, q.y) * .6), h.g);
  // while it is dark the sun sets all round, behind every edge
  c += moon.w * (horizon * vec3(1.45, 1.3, .8) * exp(-above * .26) + vec3(.09, .055, .07) * exp(-above * .07));
  if (r < 9.) {
    float whole = 1. - smoothstep(.96, 1.04, r), bite = smoothstep(.97, 1.03, length(s - moon.xy) / moon.z);
    c = mix(c, vec3(1.5, 1.4, 1.2), whole * bite * smoothstep(0., .02, sun.w));
    if (moon.w > 0.) {
      vec2 m = s - moon.xy;
      float l = length(m), a = atan(m.y, m.x);
      float ray = texture(rock, vec2(a / 6.2832, .5 + .015 * l)).b, wisp = texture(rock, vec2(a / 6.2832 * 3., .2)).b;
      float glow = pow(max(l, 1.), -2.1) * (.25 + 1.9 * ray * ray + .5 * wisp) + .5 * pow(max(l, 1.), -7.);
      glow *= 1. - smoothstep(5., 9., l);
      vec3 pearl = glow * vec3(.86, .93, 1.05) + .9 * vec3(1., .32, .36) * smoothstep(.985, 1.01, l) * exp(-34. * (l - 1.)) * (.4 + wisp);
      c = mix(c, mix(vec3(.004, .005, .012), c + pearl, smoothstep(.985, 1.012, l)), moon.w);
    }
  }
  return c;
}
vec3 floor1(vec2 p, float away) {
  // two ways across the same picture, so that no line in it is seen twice
  vec4 r = texture(rock, mat2(.6, .8, -.8, .6) * p / 37.), f = texture(rock, mat2(.28, -.96, .96, .28) * p / 13.);
  vec3 c = sand * (.42 + .5 * r.r * f.r + .5 * f.b * r.b) * (.8 + .4 * r.a);
  float lit = smoothstep(hour.y - 2.5, hour.y + 2.5, p.y + 5. * (r.b - .5));
  c *= .42 + 1.05 * lit * hour.x;
  c += bounce * .5 * exp(-p.y * .16);
  return mix(c, horizon * .5 + stone * .3, clamp(away * .004, 0., .6));
}
void main() {
  vec2 s = v * 2. - 1.;
  vec3 d = front + right * s.x + up * s.y;
  vec2 round1 = (s - sun.xy) * vec2(glare.w, 1.) / sun.z;
  vec3 c;
  bool ahead = d.z < -1e-4;
  vec2 q = ahead ? d.xy / -d.z : vec2(sign(d.x) * 1.6, d.y);
  float k = ahead && eye.z > 0. ? eye.z / -d.z : 0.;
  vec2 w = eye.xy + k * d.xy;
  float top = k > 0. ? rim(w.x) : 0.;
  float night = 1. - umbra.y * smoothstep(.6, -.6, (s.x + .4 * s.y - umbra.x) * umbra.z);
  if (k > 0. && w.y > 0. && w.y < top) c = wall(w, d, top - w.y) * night;
  else if (d.y < 0. && w.y <= 0.) { float a = eye.y / -d.y; c = floor1(eye.xz + a * d.xz, a) * night; }
  else if (d.y < 0.) {
    float high = 47., a = (high - eye.y) / d.y;
    vec2 p = eye.xz + a * d.xz;
    vec4 r = texture(rock, mat2(.6, .8, -.8, .6) * p / 90.);
    c = mix(stone * (.7 + r.r) * 1.5 + sand * .22 * r.r * hour.x, mix(far, horizon, .35), clamp(1. - exp(-a * .006), 0., 1.));
  } else c = air(d, q, round1, k > 0. ? max(0., w.y - 4. - mix(crest(w.x), 41. + deep.w, .7)) : 60.);
  if (glare.z > 0.) {
    // light that is too much for an eye runs over all edges
    vec2 b = round1 - glare.xy, t = vec2(b.x + b.y * .12, b.y - b.x * .12);
    float l = dot(b, b);
    c += glare.z * vec3(1., .95, .86) * (1.1 * exp(-l * 7.) + .2 / (1. + l * 2.2) + .045 / (1. + l * .09) + .5 * exp(-abs(t.y) * 17.) / (1. + t.x * t.x * .35) + .22 * exp(-abs(t.x) * 21.) / (1. + t.y * t.y * .8));
  }
  c *= 1. - .22 * dot(s, s) * .5;
  o = vec4(c + (dust(gl_FragCoord.xy) - .5) / 200., 1.);
}`;

// The three pictures are drawn in strips, so that no single step keeps a weak card busy for long
export function quarry(kit, level) {
  const { gl } = kit;
  const height = kit.program(HEIGHT),
    shade = kit.program(SHADE),
    heaven = kit.program(HEAVEN);
  const size = SIZE[level];
  function* strips(target, many, prepare) {
    for (let i = 0; i < many; i++) {
      kit.onto(target);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.SCISSOR_TEST);
      const from = Math.floor((target.h * i) / many),
        to = Math.floor((target.h * (i + 1)) / many);
      gl.scissor(0, from, target.w, to - from);
      prepare();
      kit.fill();
      gl.disable(gl.SCISSOR_TEST);
      yield;
    }
  }
  const smooth = (t, round) => {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, round ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    if (!round) return;
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  };
  return function* cut() {
    const high = kit.target(size, size, { round: true });
    yield* strips(high, 4, () => kit.use(height, {}));
    const rock = kit.target(size, size, { round: true });
    gl.bindTexture(gl.TEXTURE_2D, high.t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    yield* strips(rock, 4, () => kit.use(shade, { high, dot1: 1 / size }));
    smooth(rock.t, true);
    kit.drop(high);
    const sky = kit.target(1024, 256);
    yield* strips(sky, 2, () => kit.use(heaven, {}));
    // how high the teeth of its edge are, for those who walk on it. Ask only when the card has finished
    const row = (v) => {
      const line = new Uint8Array(size * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, rock.f);
      gl.readPixels(0, Math.floor(v * size), size, 1, gl.RGBA, gl.UNSIGNED_BYTE, line);
      return (x) => line[(Math.floor((x - Math.floor(x)) * size) % size) * 4 + 2] / 255;
    };
    const teeth = () => {
      const a = row(0.31),
        b = row(0.77);
      return (x) => 5.5 * a(x / 61) + 2.2 * b(x / 17);
    };
    return { rock, sky, teeth };
  };
}
