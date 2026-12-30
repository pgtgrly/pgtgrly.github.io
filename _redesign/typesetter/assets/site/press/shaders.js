/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the card does here. A page of type is one small picture, the relief: which way the surface leans at each dot, how much
// ink is there, and which of the page's three inks. Seen from the front it is ink pressed into paper. Turned round and raised it is
// the metal that pressed it, so the two fit to a dot.
//
//   PLATE   a flat thing somewhere in the depth of the press    BAKE   letters in black and white to a relief
//   PAPER   the sheet: fibres, dents, ink, and the shine on it while it is wet
//   METAL   the wall of type    ROLL  an ink roller    TOUCH  a thumb or a paw in the wet ink, kept in the relief
export const FOCUS = 900; // px from the eye to the paper, as in stage/sheets.js

export const PLATE = `#version 300 es
precision highp float;
in vec2 at;
uniform vec4 view; // the window, and the eye
uniform vec4 box; // where it is, in px of the window
uniform vec4 page; // which part of the page that is, in px of the page
uniform vec4 whole; // the sheet that it is a part of, for the draught that moves it
uniform vec4 air; // how far it swings, its place in the swing, how much it curls, px further away
uniform float turn;
out vec2 p, g, lean;
void main() {
  vec2 w = box.xy + at * box.zw, q = (w - whole.xy) / whole.zw;
  g = page.xy + at * page.zw;
  float z = air.w;
  lean = vec2(0.0);
  if (air.x != 0.0 || air.z != 0.0) {
    float down = max(0.0, q.y), wave = q.x * 2.4 + down * 3.1 - air.y;
    z += air.x * down * sin(wave) + air.z * down * down;
    w.x += air.x * 0.16 * down * sin(air.y * 0.63 + 1.0);
    w.y -= abs(air.x) * 0.05 * down * down;
    lean = vec2(2.4, 3.1) * cos(wave) * air.x * down / whole.zw + vec2(0.0, sin(wave) * air.x + 2.0 * air.z * down) / whole.w;
  }
  if (turn != 0.0) {
    vec2 c = whole.xy + whole.zw * vec2(0.5, 0.0), d = w - c;
    w = c + mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * d;
  }
  float k = (${FOCUS}.0 + z) / ${FOCUS}.0;
  p = view.zw + (w - view.zw) / k;
  gl_Position = vec4((p / view.xy * 2.0 - 1.0) * vec2(1.0, -1.0) * k, k - 0.12, k);
}`;

const HEAD = `#version 300 es
precision highp float;
out vec4 o;
`;

export const BAKE = `${HEAD}
in vec2 v;
uniform sampler2D mask;
uniform vec2 one; // a px of the page
void main() {
  vec3 c = texture(mask, v).rgb, near = c * 2.0;
  vec2 g = vec2(0.0);
  for (int i = 0; i < 24; i++) {
    float r = i < 8 ? 0.8 : i < 16 ? 1.9 : 3.6, a = float(i) * 0.7853982 + r;
    vec2 d = vec2(cos(a), sin(a));
    vec3 q = texture(mask, v + d * r * one).rgb;
    g += d * min(1.0, q.r + q.g + q.b) * (i < 8 ? 0.13 : i < 16 ? 0.14 : 0.09);
    near += q * (i < 8 ? 1.0 : 0.25);
  }
  float n = near.r + near.g + near.b;
  o = vec4(0.5 + 0.5 * clamp(g, -1.0, 1.0), min(1.0, c.r + c.g + c.b), n > 0.02 ? (near.g * 0.5 + near.b * 0.9) / n : 1.0);
}`;

// the three inks of a page. `which` is 0, a half, or 0.9 and more. What was printed is 0.9, and what somebody has left there is 1
const INKS = `
uniform vec3 inks[3];
vec3 inkOf(float which) {
  return which < 0.5 ? mix(inks[0], inks[1], which * 2.0) : mix(inks[1], inks[2], min(1.0, which * 2.5 - 1.25));
}
`;
// what a wet surface shows of the lamp: a long window of light that slides over it, and a thinner one beside it. `q` is the
// place, bent by every dent
const GLOSS = `
float gloss(float q) {
  float a = q * 3.1, b = (q + 0.42) * 7.0, c = (q - 0.5) * 9.0;
  return exp(-a * a * a * a) * 0.72 + exp(-b * b) * 0.4 + exp(-c * c) * 0.22;
}
`;

// the air in the press: cold and blue far away, and warm round the lamp
const AIR = `
uniform vec4 view, lamp; // the window and the eye; where the lamp is, how high above the sheet, how strong
uniform vec3 warm, cool, haze;
uniform float reach;
vec3 air(vec2 p) {
  vec2 d = (p - lamp.xy) / reach, c = (p - view.zw) / view.xy;
  return haze * (1.25 - dot(c, c) * 1.3) * (0.45 + 0.55 * lamp.w) + warm * vec3(1.0, 0.62, 0.34) * lamp.w * (0.3 * exp(-dot(d, d) * 5.0) + 0.1 * exp(-length(d) * 2.0));
}
`;

export const PAPER = `${HEAD}
in vec2 p, g, lean;
uniform sampler2D relief, grain, veil;
uniform vec4 view;
uniform vec2 size; // of the page, in px
uniform vec4 rim; // where the sheet ends: left, top, right, foot
uniform vec4 lamp; // where it is, how high above the sheet, and how strong
uniform vec4 wave; // a knock that runs through the sheet: where from, how far it has got, how strong
uniform vec2 over; // the second colour is printed up to here, and its roller is that wide
uniform vec3 tint; // the flat colour that is printed under the letters, and its place
uniform vec4 field;
uniform vec2 lid; // the iron above it ends at this height, and its shade that far below
uniform vec3 warm, cool, stock;
uniform vec3 front; // what is not printed yet: everything on one side of this line
uniform vec4 words; // the small words of the page, which the browser writes: here is only their dent, in bare paper
uniform vec2 rest; // or in a flat black, when the first is 1. From the second on, downwards, stands the small print
uniform float wet, dent, sweep, reach, fade, fine, shine;
${INKS}${GLOSS}
void main() {
  vec2 d = g - wave.xy;
  float l = length(d) + 0.001, ring = (l - wave.z) / 46.0;
  ring = exp(-ring * ring) * wave.w;
  vec2 push = d / l * ring;
  vec4 r = texture(relief, (g - push * 4.0) / size);
  vec4 t = texture(grain, g / 256.0 * fine);
  // so much larger than it was drawn, its dots would show if they lay straight
  vec4 wide = texture(grain, vec2(g.x * 0.82 - g.y * 0.57, g.x * 0.57 + g.y * 0.82) / 1130.0 + 0.37);
  // where there is something to read, shadows are thin and the letters are not pressed in as deep
  vec2 inside = min(g - words.xy, words.zw - g);
  float text = min(inside.x, inside.y);
  vec2 lay = (r.xy - 0.5) * dent * (text > 0.0 ? 0.5 : 1.0) - lean * 2.2;
  // the sheet sticks to the type and is pulled up along the edge of the iron, before it comes off
  float pulled = (p.y - lid.x) / (26.0 + lid.y * 0.12);
  lay.y -= 1.5 * exp(-pulled * pulled) * step(0.0, pulled);
  vec2 rough = (t.xy - 0.5) * 0.34 + (wide.xy - 0.5) * 0.09;
  vec3 to = vec3(lamp.xy - p, lamp.z);
  float far = length(to);
  to /= far;
  float pool = lamp.w / (1.0 + far * far / (reach * reach));
  // the lamp stands low: whatever leans towards it is bright, and whatever leans away is dark
  float side = dot(lay + rough + push * 0.9, to.xy);
  vec2 at = vec2(p.x / view.x, 1.0 - p.y / view.y), soft = 4.2 / view.xy;
  float shut = texture(veil, at).r * 0.2 + 0.2 * (texture(veil, at + soft * vec2(1.0, 0.4)).r + texture(veil, at + soft * vec2(-0.4, 1.0)).r + texture(veil, at + soft * vec2(-1.0, -0.4)).r + texture(veil, at + soft * vec2(0.4, -1.0)).r);
  shut = max(shut * 0.86 * (1.0 - 0.84 * smoothstep(-30.0, 12.0, max(text, g.y - rest.y))), smoothstep(lid.x + lid.y, lid.x, p.y));
  text = step(0.0, text);
  float light = pool * max(0.0, 1.0 + side * 1.9) * (1.0 - 0.8 * shut);
  float tone = 0.985 + (t.z - 0.5) * 0.07 + (wide.z - 0.5) * 0.07;
  // a large flat colour never takes everywhere: it is thin on the hills of the paper, and its edge is not quite straight
  vec2 f = min(g - field.xy, field.zw - g) + (wide.xy - 0.5) * 5.0 + (t.xy - 0.5) * 1.6;
  vec3 sheet = stock * mix(vec3(1.0), tint * (1.05 - 0.1 * t.z), smoothstep(0.0, 1.6, min(f.x, f.y)) * (0.9 + 0.1 * smoothstep(0.16, 0.34, t.z)));
  // its shade is violet and not grey, and light goes through the sheet a little
  vec3 c = sheet * tone * (cool * mix(vec3(1.0), vec3(1.06, 0.9, 1.05), shut) + warm * light);
  // ink: a little thin where the paper is low
  float salt = smoothstep(0.1, 0.3, t.z + wet * 0.08), ink = clamp(r.b * 1.12 - 0.04, 0.0, 1.0) * mix(mix(0.8, 0.95, rest.x), 1.0, salt);
  ink *= mix(1.0, smoothstep(over.x + 5.0, over.x - 5.0, g.x + (t.z - 0.5) * 14.0), smoothstep(0.72, 0.8, r.a) * smoothstep(0.985, 0.955, r.a));
  float left = step(0.985, r.a) * step(0.02, r.b); // a thumb was here
  text *= 1.0 - left;
  ink = mix(ink, rest.x * mix(0.95, 1.0, salt) * step(0.0, min(f.x, f.y)), text);
  ink *= 1.0 - (1.0 - left) * smoothstep(-1.0, 3.0, dot(vec3(g, 1.0), front) + (t.z - 0.5) * 9.0);
  vec3 lies = mix(inkOf(r.a), inks[1], text) * (cool * 1.15 + warm * light) * (1.0 - 0.1 * wet);
  if (wet > 0.004) {
    vec2 skin = (r.xy - 0.5) * 1.5 + (t.xy - 0.5) * 0.2 + (wide.xy - 0.5) * 0.5 + push * 1.3;
    float q = (p.x - view.x * 0.5) / view.x * 0.95 + (p.y - view.y * 0.5) / view.y * 0.55 + skin.x * 0.55 + skin.y * 0.4 - sweep;
    float s = gloss(q) * wet * shine * (0.35 + 0.65 * pool) * (1.0 - 0.8 * shut);
    // the brim of ink that is squeezed out at the edge of a letter stands highest and shines most
    float brim = pow(max(0.0, -dot(r.xy - 0.5, to.xy)) * 2.0, 1.5) * wet * shine * pool;
    lies += (warm * 0.62 + 0.24) * (s * (0.75 + 0.25 * salt) + brim * 0.9 * (1.0 - shut));
  }
  c = mix(c, lies, ink);
  // the edge of the sheet: torn a little, and the light catches its thickness
  vec2 e = vec2(min(g.x - rim.x, rim.z - g.x), min(g.y - rim.y, rim.w - g.y)) + (t.z - 0.5) * 2.6 + (wide.z - 0.5) * 7.0;
  float in_ = min(e.x, e.y);
  c += (warm * light * 0.4) * smoothstep(3.4, 0.6, in_) * smoothstep(-0.5, 0.8, in_);
  float a = smoothstep(-0.4, 0.7, in_) * fade;
  o = vec4(c * a, a);
}`;

export const METAL = `${HEAD}
in vec2 p, g, lean;
uniform sampler2D relief, grain;
uniform vec2 size;
uniform vec4 inked; // from here to the right it has ink on it, up to there, how thick, how much is left
uniform vec4 calm; // a piece of the window where words stand: hardly any light there
uniform float sweep, fog, dark, chase, fine;
${AIR}${INKS}${GLOSS}
float hash(float a) {
  return fract(sin(a * 12.9898) * 437.585);
}
void main() {
  // the wall is the page turned round
  vec2 m = vec2(size.x - g.x, g.y);
  vec4 r = texture(relief, m / size);
  vec4 t = texture(grain, g / 256.0 * fine);
  vec4 wide = texture(grain, g / 700.0 + 0.2);
  vec2 lay = vec2(r.x - 0.5, 0.5 - r.y) * 2.0;
  vec3 to = vec3(lamp.xy - p, lamp.z);
  float far = length(to);
  to /= far;
  float pool = lamp.w / (1.0 + far * far / (reach * reach));
  float face = smoothstep(0.35, 0.65, r.b);
  // between the letters: long strips of lead and bars of wood, a good deal lower. In every 48 px one, two or four of them
  float band = floor(g.y / 48.0), many = exp2(floor(hash(band + 3.0) * 2.99)), row = floor(g.y * many / 48.0);
  float long_ = 170.0 + 330.0 * hash(row + 0.7), along = g.x / long_ + hash(row) * 7.0, block = floor(along);
  vec2 cut = vec2(fract(along) * long_, fract(g.y * many / 48.0) * 48.0 / many);
  float seam = min(min(cut.x, long_ - cut.x), min(cut.y, 48.0 / many - cut.y)), kind = hash(row * 1.7 + block * 9.1);
  vec4 wood = texture(grain, vec2(g.x / 900.0 + kind, g.y / 70.0 + kind * 3.0));
  float lead = step(0.42, kind + 0.1 * many - 0.2), rule = step(0.86, hash(kind * 37.0)) * lead;
  vec3 low = mix(vec3(0.56, 0.335, 0.175) * (0.72 + 0.8 * (wood.z - 0.35)), vec3(0.35, 0.4, 0.43) * (0.86 + (t.z - 0.5) * 0.6), lead) * (0.74 + 0.5 * hash(kind * 91.0));
  low = mix(low, vec3(0.8, 0.56, 0.24) * (0.9 + 0.5 * (t.z - 0.5)), rule);
  float lit = max(0.0, 0.62 + dot((t.xy - 0.5) * 0.7 + (wide.xy - 0.5) * 0.3 + (many < 3.0 ? vec2(0.0, (0.5 - cut.y * many / 48.0) * 0.5) : vec2(0.0)), to.xy));
  low *= 1.0 - 0.7 * smoothstep(1.9, 0.0, seam);
  // a band of light runs over all of it while the paper moves
  float band_ = (p.x - view.x * 0.5) / view.x * 0.9 + (p.y - view.y * 0.5) / view.y * 0.5 - sweep + (kind - 0.5) * 0.5;
  low += warm * (0.05 + 0.3 * rule) * lead * exp(-band_ * band_ * 9.0) * pool;
  // the letters stand up and throw their shade over it, away from the lamp
  float over = texture(relief, (m + vec2(-to.x, to.y) * 7.0) / size).b, over2 = texture(relief, (m + vec2(-to.x, to.y) * 15.0) / size).b;
  float shut = max(over, over2 * 0.85);
  vec3 c = low * (cool * 0.95 + warm * pool * lit * 1.05 * (1.0 - 0.85 * shut));
  c += warm * pool * 0.16 * smoothstep(1.0, 2.2, seam) * smoothstep(3.6, 2.2, seam) * (1.0 - shut) * step(cut.y, 4.0);
  // the flanks of a letter
  float side = dot(lay, to.xy), flank = length(lay) * (1.0 - face * 0.5);
  vec3 steel = vec3(0.62, 0.68, 0.73);
  c = mix(c, steel * (cool * 0.8 + warm * pool * (0.1 + max(0.0, side) * 2.6)), min(1.0, flank * 1.5));
  // its face: worn bright, scratched, or under ink
  vec2 skin = lay * 0.5 + (t.xy - 0.5) * 0.22 + (wide.xy - 0.5) * 0.4;
  float q = (p.x - view.x * 0.5) / view.x * 0.9 + (p.y - view.y * 0.5) / view.y * 0.5 + skin.x * 0.8 + skin.y * 0.5 - sweep;
  float shine = gloss(q);
  vec3 top = steel * (0.98 + 0.3 * (t.z - 0.5) + 0.2 * (wide.z - 0.5)) * (cool * 1.1 + warm * pool * (0.5 + max(-0.3, side) * 0.9)) + (warm * 0.8 + 0.12) * shine * pool * 0.5;
  float y = g.x + (t.z - 0.5) * 16.0;
  float on = smoothstep(inked.x - 3.0, inked.x + 3.0, y) * smoothstep(inked.y + 3.0, inked.y - 3.0, y) * inked.w;
  vec3 k = inkOf(r.a) * (cool * 1.7 + warm * pool * (0.7 + max(-0.5, side) * 1.2)) + (warm * 0.75 + 0.2) * shine * (0.3 + 0.7 * pool) * inked.z;
  top = mix(top, k, on);
  c = mix(c, top, face);
  c += (warm * 0.9 + 0.06) * pow(max(0.0, side), 2.0) * pool * 0.8 * (1.0 - 0.35 * on);
  // the iron frame around all of it
  vec2 e = max(-g, g - size);
  float out_ = max(e.x, e.y);
  if (out_ > 0.0) {
    float h = out_ / chase;
    vec2 from = e.x > e.y ? vec2(g.x < 0.0 ? 1.0 : -1.0, 0.0) : vec2(0.0, g.y < 0.0 ? 1.0 : -1.0);
    vec2 n = from * (smoothstep(0.2, 0.1, h) - smoothstep(0.84, 0.94, h)) + (t.xy - 0.5) * 0.34 + (wide.xy - 0.5) * 0.2;
    float lean_ = dot(n, to.xy);
    c = vec3(0.14, 0.27, 0.285) * (0.85 + 0.4 * t.z) * (cool * 1.2 + warm * pool * max(0.0, 0.7 + lean_ * 1.5));
    c += (warm * pool * 0.7 + 0.02) * pow(max(0.0, lean_), 2.0) * 0.7;
    c *= 1.0 - 0.5 * smoothstep(2.0, 0.0, out_);
  }
  if (calm.z > calm.x) {
    vec2 d = max(calm.xy - p, p - calm.zw);
    c = mix(vec3(0.02, 0.045, 0.052) + c * 0.09, c, smoothstep(0.0, 90.0, max(d.x, d.y)));
  }
  c = mix(c * dark, air(p), fog);
  float a = smoothstep(chase, chase - 1.6, out_);
  o = vec4(c * a, a);
}`;

// a block with rounded edges, turned and put in its place. For its shadow every corner is pushed along the light, down to the paper
export const SOLIDS = (shadow) => `#version 300 es
precision highp float;
in vec3 way, looks;
in vec4 m0, m1, m2, body, skin, more, ink;
uniform vec4 view, lamp;
uniform float sheet; // how far away the paper is that shadows fall on
out vec3 P, N, l, ln;
flat out vec4 colour, how, inks_;
flat out vec3 big;
flat out float turned; // 1 for a drum
void main() {
  vec3 at = way * body.xyz + looks * abs(body.w);
  P = vec3(dot(m0.xyz, at) + m0.w, dot(m1.xyz, at) + m1.w, dot(m2.xyz, at) + m2.w);
  N = vec3(dot(m0.xyz, looks), dot(m1.xyz, looks), dot(m2.xyz, looks));
  l = at;
  ln = looks;
  big = body.xyz + abs(body.w);
  turned = step(body.w, 0.0);
  colour = skin;
  how = more;
  inks_ = ink;
  float k = (${FOCUS}.0 + P.z) / ${FOCUS}.0;
  ${
    shadow
      ? `vec3 L = vec3(lamp.xy, -lamp.z * 2.3);
  float high = max(0.0, sheet - P.z), t = -L.z / max(-L.z * 0.4, -L.z - high), far = (${FOCUS}.0 + sheet) / ${FOCUS}.0;
  vec2 q = view.zw + (L.xy + (P.xy - L.xy) * t - view.zw) / far;
  if (how.w > 9.0 || P.z > sheet + 60.0) q = vec2(-1e5);
  gl_Position = vec4((q / view.xy * 2.0 - 1.0) * vec2(1.0, -1.0), 0.0, 1.0);`
      : `vec2 q = view.zw + (P.xy - view.zw) / k;
  gl_Position = vec4((q / view.xy * 2.0 - 1.0) * vec2(1.0, -1.0) * k, k - 0.12, k);`
  }
}`;
export const SHADE = `${HEAD}
void main() {
  o = vec4(1.0);
}`;
export const SOLID = (weak) => `${HEAD}
#define WEAK ${weak}
in vec3 P, N, l, ln;
flat in vec4 colour, how, inks_; // colour and how much it is bare metal; how much it shines, its letter, how worn, whether it glows
flat in vec3 big;
flat in float turned;
uniform sampler2D grain, letters;
uniform float fine, sheet, deep; // deep: how far one can see
uniform vec4 second; // another lamp: where, and how strong. With a z under -9000 it stands for all the bulbs in the shaft
${AIR}
// what a polished thing sees around it: the lamp, long and warm, a cold window on the other side, and iron in the dark
vec3 around(vec3 r, vec3 to, float sharp) {
  float a = max(0.0, dot(r, to));
  vec3 c = haze * (1.1 - r.y * 0.9) + cool * 0.35 * smoothstep(0.6, -0.8, r.y);
  c += warm * lamp.w * (pow(a, mix(3.0, 26.0, sharp)) * mix(0.8, 2.2, sharp) + 0.35 * exp(-pow((r.y + 0.12) * 5.0, 2.0)) * smoothstep(0.3, -0.7, r.x));
  float b = max(0.0, dot(r, vec3(0.82, -0.34, -0.46)));
  return c + vec3(0.42, 0.7, 0.8) * pow(b, mix(4.0, 18.0, sharp)) * 0.75;
}
float mark(vec2 q) {
  float n = floor(how.y) - 1.0;
  vec2 cell = vec2(mod(n, 8.0), floor(n / 8.0));
  return textureLod(letters, (cell + clamp(q, 0.03, 0.97)) / 8.0, max(0.0, log2(64.0 / max(4.0, big.y * 2.6)))).r;
}
void main() {
  vec3 n = normalize(N), a = abs(ln);
  vec2 q = a.z > 0.6 ? l.xy : a.x > 0.6 ? l.zy : l.xz;
  vec4 t = texture(grain, q / 190.0 * fine + big.xy * 0.013), w = WEAK ? t : texture(grain, q / 620.0 + big.yz * 0.007);
  float edge = 1.0 - smoothstep(0.86, 0.995, max(turned > 0.5 ? length(a.xy) : max(a.x, a.y), a.z)), bare = colour.w;
  vec3 base = colour.rgb;
  // where paint is rubbed off at the edges there is metal under it
  float off = smoothstep(0.62, 0.8, edge * 0.75 + t.z * 0.45) * how.z * (1.0 - bare);
  base = mix(base * (0.94 + 0.12 * w.z), vec3(0.6, 0.62, 0.62), off);
  bare = max(bare, off * 0.8);
  vec2 rough = (t.xy - 0.5) * 0.2 * (1.25 - how.x) + (w.xy - 0.5) * 0.08;
  float glossy = how.x, on = 0.0;
  if (how.y >= 1.0 && ln.z < -0.6) {
    vec2 u = l.xy / big.xy * 0.5 + 0.5;
    if (fract(how.y) < 0.25) u.x = 1.0 - u.x;
    on = smoothstep(0.35, 0.65, mark(u));
    vec2 s = vec2(mark(u + vec2(0.03, 0.0)) - mark(u - vec2(0.03, 0.0)), mark(u + vec2(0.0, 0.03)) - mark(u - vec2(0.0, 0.03)));
    if (fract(how.y) < 0.25) s.x = -s.x;
    float raised = fract(how.y) < 0.25 ? 1.0 : 0.0;
    rough -= s * 0.75 * raised;
    // round the letter the lead is lower and dark
    base *= mix(1.0, mix(0.55, 1.2, on), raised);
    if (inks_.w >= 0.0) {
      base = mix(base, inks_.rgb, on);
      bare = mix(bare, 0.0, on);
      glossy = mix(glossy, 0.45 + 0.5 * inks_.w, on);
    }
  }
  n = normalize(n + (a.z > 0.6 ? vec3(rough, 0.0) : a.x > 0.6 ? vec3(0.0, rough.y, rough.x) : vec3(rough.x, 0.0, rough.y)));
  // for things that stand on the paper the lamp hangs a good deal higher than for the paper itself, or their faces were dark
  vec3 to = vec3(lamp.xy, sheet - lamp.z * 2.3) - P, eye = normalize(vec3(view.zw, -${FOCUS}.0) - P);
  float far = length(to.xy);
  to = normalize(to);
  float pool = lamp.w / (1.0 + far * far / (reach * reach)) * mix(1.0, 0.62, smoothstep(0.0, 2400.0, P.z));
  float d = dot(n, to), light = max(0.0, d * 0.8 + 0.2);
  // the paper throws light back on whatever is turned towards it, and a little comes from the eye's side
  vec3 sky = cool * (0.95 - n.y * 0.4 - n.z * 0.3) + warm * pool * 0.2 * max(0.0, n.z) + warm * lamp.w * 0.16 * max(0.0, -n.z);
  vec3 c = base * (sky + warm * pool * light * 1.75);
  // the bulbs in the shaft: together they are a light that is always a little nearer than what it falls on
  bool all_ = second.z < -9000.0;
  vec3 down = (all_ ? vec3(second.xy, P.z - 300.0) : second.xyz) - P;
  float bulbs = second.w * (all_ ? smoothstep(-40.0, 220.0, P.z) * exp(-max(0.0, P.z) / 3400.0) : 1.0 / (1.0 + dot(down, down) / (reach * reach * 0.55)));
  down = normalize(down);
  c += base * vec3(1.0, 0.72, 0.42) * bulbs * (0.16 + 1.25 * max(0.0, dot(n, down)));
  vec3 r = reflect(-eye, n);
  vec3 seen = around(r, to, glossy) + vec3(1.0, 0.74, 0.44) * bulbs * pow(max(0.0, dot(r, down)), mix(3.0, 14.0, glossy)) * 1.6;
  float grazing = 1.0 - max(0.0, dot(n, eye));
  grazing *= grazing;
  grazing *= grazing;
  c = mix(c, base * (seen * 1.25 + 0.06), bare * 0.82);
  float mirror = glossy * glossy * glossy;
  mirror *= mirror * mirror * mirror;
  c += seen * (1.0 - bare) * (glossy * (0.12 + 0.5 * grazing) + mirror * 0.34);
  // and an edge of light on both sides: warm where the lamp is, cold where it isn't
  c += (vec3(0.3, 0.52, 0.6) * 0.42 * max(0.0, n.x) + warm * pool * 0.35 * max(0.0, -n.x)) * grazing;
  c += warm * pool * edge * max(0.0, d) * 0.22;
  float glow = mod(how.w, 10.0);
  c = mix(c, colour.rgb * 1.25, min(1.0, glow));
  float fog = 1.0 - exp(-max(0.0, P.z) / deep);
  o = vec4(mix(c, air(view.zw + (P.xy - view.zw) * ${FOCUS}.0 / (${FOCUS}.0 + P.z)), fog), 1.0);
}`;

// a page as it looks from far away: only its colours. Without what came onto it later, it is one of the clean ones
export const SMALL = `${HEAD}
in vec2 v;
uniform sampler2D relief;
uniform vec4 part; // of the page, in shares of it
uniform vec3 stock, tint;
uniform vec4 field; // in shares as well
uniform float black; // 1 when there is ink everywhere, also under what came later
${INKS}
void main() {
  vec2 q = part.xy + v * part.zw;
  vec4 r = texture(relief, q);
  bool later = r.a > 0.955;
  float on = r.b * (later ? black : 1.0) * step(0.0, min(min(q.x, 1.0 - q.x), min(q.y, 1.0 - q.y)));
  vec2 f = min(q - field.xy, field.zw - q);
  o = vec4(mix(stock * 0.97 * (min(f.x, f.y) > 0.0 ? tint : vec3(1.0)), inkOf(later ? 0.5 : r.a), on), 1.0);
}`;

export const HANGS = `#version 300 es
precision highp float;
in vec2 at;
uniform vec4 view;
uniform vec4 spots[60]; // x and y of its upper edge, how far away, its own place in the swing
uniform vec2 size;
uniform vec4 air; // how far they swing, the time, a gust
out vec2 q;
out vec3 P, N;
flat out float own;
void main() {
  vec4 s = spots[gl_InstanceID];
  float down = at.y, a = s.w * 6.2831853, swing = air.x * (0.7 + 0.6 * fract(s.w * 7.0)) + air.z;
  float wave = at.x * 2.2 + down * 2.7 - air.y * (1.0 + 0.3 * fract(s.w * 5.0)) - a;
  P = vec3(s.x + (at.x - 0.5) * size.x, s.y + down * size.y, s.z);
  P.z += swing * down * sin(wave) - air.z * down * down * 1.5;
  P.x += swing * 0.2 * down * sin(air.y * 0.7 + a);
  P.y -= abs(swing) * 0.09 * down * down;
  N = normalize(vec3(-2.2 * cos(wave) * swing * down / size.x, -(sin(wave) + 2.7 * down * cos(wave)) * swing / size.y, -1.0));
  q = at;
  own = s.w;
  float k = (${FOCUS}.0 + P.z) / ${FOCUS}.0;
  vec2 p = view.zw + (P.xy - view.zw) / k;
  gl_Position = vec4((p / view.xy * 2.0 - 1.0) * vec2(1.0, -1.0) * k, k - 0.12, k);
}`;
export const HANG = `${HEAD}
in vec2 q;
in vec3 P, N;
flat in float own;
uniform sampler2D small, grain;
uniform vec4 bulb; // the lamp that hangs among them, and how strong it is
uniform float deep;
${AIR}
void main() {
  vec3 n = normalize(N), to = bulb.xyz - P;
  vec4 t = texture(grain, q * vec2(1.4, 2.1) + own * 3.0);
  float edge = min(min(q.x, 1.0 - q.x), min(q.y, 1.0 - q.y));
  if (edge * 400.0 + (t.z - 0.5) * 4.0 < 0.6) discard;
  vec3 base = texture(small, q).rgb;
  float far = length(to), pool = bulb.w / (1.0 + dot(to, to) / (reach * reach * 0.3));
  to /= far;
  float front = max(0.0, dot(n, to)), through = max(0.0, -dot(n, to));
  // light comes through a sheet that hangs before the lamp, warmer than it was, and print is dark in it
  vec3 c = base * (cool * (0.85 + 0.5 * n.x) + warm * pool * (front * 1.3 + 0.12));
  c += base * base * vec3(1.0, 0.7, 0.44) * min(1.0, pool * (0.35 + 0.65 * through)) * (0.92 + 0.16 * t.z) * 0.8;
  c += warm * 0.12 * pool * smoothstep(0.012, 0.0, edge);
  float fog = 1.0 - exp(-max(0.0, P.z) / deep);
  o = vec4(mix(c, air(view.zw + (P.xy - view.zw) * ${FOCUS}.0 / (${FOCUS}.0 + P.z)), fog), 1.0);
}`;

// writes into a piece of the relief: what was there before, dragged along a little, and the mark on top of it
export const TOUCH = `${HEAD}
in vec2 v;
uniform sampler2D was;
uniform vec4 mark; // px across, turned by, 0 a thumb or 1 a paw or 2 the point of a pen or 3 a drop, how much ink
uniform float share; // of the picture that the piece fills
uniform vec2 drag; // how far the wet ink under it moves, in shares of the piece
float drop(vec2 q, vec2 c, vec2 r) {
  return smoothstep(1.08, 0.86, length((q - c) / r));
}
void main() {
  vec2 q = (v - 0.5) * 2.0, s = vec2(sin(mark.y), cos(mark.y));
  float away = length(q);
  vec4 old = texture(was, clamp(v - drag * exp(-away * away * 2.6), 0.01, 0.99) * share);
  q = vec2(q.x * s.y - q.y * s.x, q.x * s.x + q.y * s.y);
  float a;
  if (mark.z < 0.5) {
    // the lines of a thumb go round a point below its middle, and over it they are only bows
    vec2 w = q * vec2(1.32, 1.02);
    float shape = smoothstep(0.93, 0.78, length(w * vec2(1.0, w.y > 0.0 ? 0.92 : 1.0)) + 0.03 * sin(q.x * 21.0) * sin(q.y * 17.0));
    vec2 c = w - vec2(0.04, 0.16);
    float l = length(c * vec2(1.0, c.y < 0.0 ? 0.72 : 1.15)) + 0.05 * sin(atan(c.y, c.x) * 2.0 + 1.0);
    float lines = smoothstep(-0.25, 0.4, sin(l * 44.0 + 0.6 * sin(q.x * 6.0)));
    float torn = 0.62 + 0.5 * sin(q.x * 9.0 + 2.0) * sin(q.y * 7.0 + q.x * 4.0);
    a = shape * mix(lines, 1.0, 0.16) * clamp(torn, 0.25, 1.0);
  } else if (mark.z > 1.5) {
    // red on red is not seen, and the ink between two colours would draw a ring round the drop
    a = smoothstep(0.98, 0.66, away) * (1.0 - step(2.5, mark.z) * old.b * step(old.a, 0.9));
  } else {
    a = max(drop(q, vec2(0.0, 0.3), vec2(0.42, 0.34)), max(drop(q, vec2(-0.55, -0.12), vec2(0.17, 0.23)), drop(q, vec2(0.55, -0.12), vec2(0.17, 0.23))));
    a = max(a, max(drop(q, vec2(-0.2, -0.5), vec2(0.17, 0.25)), drop(q, vec2(0.2, -0.5), vec2(0.17, 0.25))));
    a *= 0.86 + 0.14 * sin(q.x * 31.0) * sin(q.y * 27.0);
  }
  a *= mark.w;
  o = vec4(mix(old.xy, vec2(0.5), a * 0.4), max(old.b, a), mix(old.a, 1.0, a));
}`;
