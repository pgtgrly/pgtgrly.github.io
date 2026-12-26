/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The colours and the air: what the graphics card does with the sheets. The pages hold light and dark, not colour;
// a sheet takes the colours of its region, and the further away it hangs the more it becomes mist.
export const LAMPS = 14; // no more lights than this at once
export const REGIONS = 7;

export const KIND = { painted: 0, shaft: 1, wisp: 2, halo: 3, mote: 4, sky: 5, frame: 6, crew: 7 };

export const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec2 corner;
layout(location=1) in vec4 place;  // x, y, z, how much of it is there
layout(location=2) in vec4 axes;   // where one unit to the right and one unit down go
layout(location=3) in vec4 box;
layout(location=4) in vec4 rect;   // on the page
layout(location=5) in vec4 what;   // page, kind, region, how dark
layout(location=6) in vec4 mist;   // colour, how much
layout(location=7) in vec4 more;   // sway, strength, where the foot starts to fade, over how long
layout(location=8) in vec4 edge;   // where the head starts to fade, over how long, 1: its picture in the water / 2: has words on it / 3: and is always sharp, soot
uniform vec3 eye;
uniform vec2 lean;    // how far the head is to one side: what is in focus stays where it is
uniform float sharp;  // the depth that is sharp
uniform vec4 lens;    // height of the view in focus / 2, distance of the focus, width / height, dots high
uniform vec2 iris;    // blur in front, blur behind
uniform float clock;
out vec2 uv; out vec2 loc; out vec2 at; out vec2 ndc;
flat out vec4 vRect; flat out vec4 vWhat; flat out vec4 vMist; flat out vec4 vMore; flat out vec4 vEdge; flat out float vz; flat out float blur; flat out float per; flat out float gone; flat out float dist;
void main() {
  float d = place.z - eye.z;
  int kind = int(what.y + .5);
  vRect = rect; vWhat = what; vMist = mist; vMore = more; vEdge = edge; vz = place.z; dist = d;
  vec2 c = corner;
  gone = smoothstep(.5, 1.5, d) * place.w;
  bool flat_ = kind == 5 || kind == 6;
  if (flat_) { ndc = c * 2. - 1.; at = ndc; loc = c; uv = c; blur = 0.; per = 1.; gone = 1.; }
  else {
    float k = lens.y / max(d, .01);           // how big a unit is there, against one in focus
    float unit = k * lens.w / (2. * lens.x);  // dots a unit
    float coc = edge.z > 2.5 ? 0. : 1. / sharp - 1. / d;
    blur = min(abs(coc) * lens.w * (coc < 0. ? iris.x : iris.y), .06 * lens.w);
    float size = length(axes.xy);
    vec2 grow = (c * 2. - 1.) * (blur + 1.) / (unit * size);
    loc = mix(box.xy, box.zw, c) + grow;
    uv = mix(rect.xy, rect.zw, c) + grow * (rect.zw - rect.xy) / (box.zw - box.xy);
    per = (rect.z - rect.x) / (box.z - box.x) / (unit * size);  // share of the page for one dot of the screen
    vec2 w = place.xy + axes.xy * loc.x + axes.zw * loc.y;
    float up = max(0., -loc.y);
    w.x += more.x * up * up * .05 * (sin(clock * 1.1 + place.x * .7 + place.z) + .4 * sin(clock * 2.7 + place.x));
    at = w;
    ndc = ((w - eye.xy) * k + lean) / (lens.x * vec2(lens.z, 1.));
  }
  gl_Position = vec4(ndc, d < .3 && !flat_ ? 5. : 0., 1.);
}`;

export const fragment = `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 uv; in vec2 loc; in vec2 at; in vec2 ndc;
flat in vec4 vRect; flat in vec4 vWhat; flat in vec4 vMist; flat in vec4 vMore; flat in vec4 vEdge; flat in float vz; flat in float blur; flat in float per; flat in float gone; flat in float dist;
uniform sampler2DArray pages;
uniform sampler2D brush;
uniform vec3 ramp[${REGIONS * 4}];
uniform vec4 lamp[${LAMPS}];
uniform vec3 lampInk;
uniform vec4 him;       // where on the screen Botch and Fetch are, how deep, and how wide the hole is that their light makes in whatever passes in front of them
uniform vec4 bath;      // where on the screen the light from below stands, how wide, how strong
uniform float water, pond;  // how high the water stands, how much of it there is
uniform vec2 lean;
uniform vec3 skyIn, skyOut, skyTop, gloom;  // gloom: how much of the mist's colour is left where no light falls
uniform vec4 lens;
uniform float clock, page;
out vec4 ink;

const vec2 TAPS[12] = vec2[](vec2(.0,.29), vec2(-.37,-.2), vec2(.42,-.17), vec2(-.3,.44), vec2(.36,.5), vec2(.03,-.62), vec2(-.72,.05), vec2(.74,.13), vec2(-.55,-.66), vec2(.62,-.66), vec2(-.52,.78), vec2(.2,.93));

bool twin() { return abs(vEdge.z - 1.) < .5; }  // is this the picture in the water?
vec2 wave() {  // what the water does to a picture in it: more, the further down
  float down = max(0., water - at.y);
  return vec2(sin(at.y * 7. + clock * 1.3 + vz) + .5 * sin(at.y * 17. - clock * 2.1 + at.x), 0.) * min(.05, .012 + .012 * down);
}
vec4 look(vec2 p, float lod) { float in_ = exp2(lod) / page; return textureLod(pages, vec3(clamp(p, vRect.xy + in_, vRect.zw - in_), vWhat.x), lod); }
vec4 seen() {
  float most = vWhat.x < .5 ? 3. : 5.;      // the first page has fewer pictures of each thing
  vec2 uv = uv; if (twin()) uv += wave() * (vRect.zw - vRect.xy) * .5;
  float dots = per * page;                  // dots of the page under one of the screen
  float lod = clamp(log2(dots), 0., most);
  if (blur < .7) return look(uv, lod);
  float r = blur * per;
  lod = min(max(lod, log2(blur * dots * .85)), most);
  vec4 s = look(uv, lod);
  for (int i = 0; i < 12; i++) s += look(uv + TAPS[i] * r, lod);
  return s / 13.;
}
vec3 colour(float t, float region) {
  t = clamp(t, 0., 1.) * 3.;
  int i = int(min(t, 2.)), a = int(region) * 4, b = min(a + 4, ${(REGIONS - 1) * 4});
  float f = t - float(i), g = fract(region);
  return mix(mix(ramp[a + i], ramp[a + i + 1], f), mix(ramp[b + i], ramp[b + i + 1], f), g);
}
float shines(vec2 p) { vec2 q = (p - bath.xy) * vec2(lens.z, 1.) / bath.z; return exp(-dot(q, q)); }
float under() { return shines(ndc); }
// mist is dark where the rock is near and bright where the light comes up
vec3 air(vec3 c) { float b = under(); return mix(c * gloom, c * (1. + .12 * b), smoothstep(0., .85, b + .06)); }
vec3 lamps(float takes, float tone) {
  float s = 0.;
  for (int i = 0; i < ${LAMPS}; i++) {
    if (lamp[i].w <= 0.) break;
    float q = length(vec3(at - lamp[i].xy, (vz - lamp[i].z) * 1.4)) / lamp[i].w;
    float g = max(0., 1. - q);
    s += g * g * (.75 + .25 * smoothstep(.3, .36, g));
  }
  return lampInk * min(s, 1.3) * (takes * .95 + .1) * (.18 + tone);
}
// light on paint: it gets brighter without losing its hue
vec3 lift(vec3 c, vec3 l) { vec3 s = c + l; float m = max(s.r, max(s.g, s.b)); return m > .8 ? mix(s * (.8 + .2 * (1. - exp(-(m - .8) * 3.))) / m, vec3(1., .95, .82), .35 * smoothstep(.9, 2., m)) : s; }
float grain() { return texture(brush, at * .11 / (1. + max(0., vz) / 12.) + vz * .37).r - .5; }
float speck() { return fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5; }

void main() {
  int kind = int(vWhat.y + .5);
  if (kind == 0 || kind == 7) {
    vec4 t = seen();
    if (t.a < .004) discard;
    vec3 m = t.rgb / t.a, c;
    float glow = 0.;
    if (kind == 7) {
      c = lift(m * (.66 + .1 * under()), m * lamps(.9, .5) * .6);
    } else {
      float tone = m.r + grain() * .2 * smoothstep(.06, .3, m.r);
      c = colour(tone, vWhat.z) * (.8 + .34 * under());
      c = lift(c, lamps(m.g, tone) + skyIn * m.g * under() * .12 * bath.w);
      if (vEdge.z > 1.5) c = lift(c, c * .3 * smoothstep(.6, .9, tone));
      glow = m.b;
      vec3 shine = mix(vec3(.93, .5, .17), vec3(1.0, .9, .66), smoothstep(.55, 1., tone));
      c = mix(c, shine * (.55 + .45 * tone), clamp(glow * 1.15 * vMore.y, 0., 1.));
    }
    c = mix(c, ramp[int(vWhat.z) * 4] * .5, vWhat.w);
    c = mix(c, vec3(.03, .02, .035), vEdge.w * .85);
    if (twin()) c = mix(c * vec3(.62, .66, .74), air(vMist.rgb) * .8, .12);
    float foot = vMore.w > 0. ? smoothstep(vMore.z, vMore.z + vMore.w, loc.y + grain() * 1.2) * .94 : 0.;
    float f = 1. - (1. - vMist.a) * (1. - foot * (1. - vWhat.w));
    f *= 1. - .45 * glow;
    c = mix(c, air(vMist.rgb) * (1. + grain() * .16), f);
    c += speck() / 160.;
    // what is close loses its foot and its head altogether, so that nothing ends in a straight cut
    float a = gone * (1. - foot * smoothstep(14., 8., dist));
    if (kind == 0 && him.w > 0. && vz < him.z) { vec2 q = (ndc - him.xy) * vec2(lens.z, 1.) / him.w; a *= 1. - .82 * exp(-dot(q, q)) * smoothstep(0., .8, him.z - vz); }
    if (vEdge.y > 0.) a *= smoothstep(vEdge.x + vEdge.y, vEdge.x, -loc.y + grain() * 1.2);
    if (pond > 0.) { float over = smoothstep(-.012, .012, at.y - water); a *= twin() ? (1. - over) * pond * smoothstep(9., 1., water - at.y) : mix(1., over, pond); }
    ink = vec4(c, 1.) * t.a * a;
  } else if (kind == 1) {        // light that falls between the sheets
    vec2 q = uv;
    float edge = smoothstep(0., .3, q.x) * smoothstep(1., .7, q.x);
    float rays = .35 + 1.1 * texture(brush, vec2(q.x * .42 + vz * .13, q.y * .02 + clock * .004)).r;
    float s = min(1., edge * rays * rays * smoothstep(0., .12, q.y) * pow(1. - q.y, 1.2) * vMist.a);
    ink = vec4(vMist.rgb * s, s * .8);
  } else if (kind == 2) {        // a bank of mist
    vec2 q = uv * 2. - 1.;
    float n = texture(brush, at * vec2(.035, .075) + vec2(clock * .004 + vz * .21, vz * .13)).r * .65 + texture(brush, at * vec2(.09, .16) - vec2(clock * .007, 0.) + vz * .4).r * .35;
    float a = smoothstep(1., .2, abs(q.x)) * smoothstep(1., .1, abs(q.y)) * smoothstep(.22, .8, n) * vMist.a * gone;
    ink = vec4(air(vMist.rgb) * 1.08, 1.) * a;
  } else if (kind == 3) {        // round a lamp
    vec2 q = uv * 2. - 1.;
    float r = length(q), s = (exp(-r * r * 9.) * .7 + exp(-r * r * 60.) * .5) * smoothstep(1., .6, r) * vMist.a;
    ink = vec4(vMist.rgb * s, s * .75);
  } else if (kind == 4) {        // dust in the light
    vec2 q = uv * 2. - 1.;
    float r = length(q), s = smoothstep(1., .75, r) * (.6 + .4 * smoothstep(.5, .95, r)) * vMist.a * (.4 + .6 * under()) * gone;
    ink = vec4(vMist.rgb * s, s * .7);
  } else if (kind == 5) {        // the last thing there is: light
    vec2 p = ndc;
    float down = max(0., lean.y / lens.x - ndc.y) * step(.001, pond);  // under the horizon the water shows it all again
    p.y += 2. * down;
    p.x += down * pond * .1 * (sin(60. / (down + .12) + clock) + .6 * sin(145. / (down + .1) - clock * 1.7));
    float n = texture(brush, p * vec2(lens.z, 1.) * .16).r - .5, b = shines(p);
    vec3 c = mix(mix(skyOut, skyTop, smoothstep(-.2, 1., p.y)), skyIn, smoothstep(0., .95, b + n * .12));
    c *= 1. - pond * smoothstep(0., .05, down) * (.16 + .5 * smoothstep(.1, 1., down));
    ink = vec4(c + speck() / 160., 1.);
  } else if (kind == 6) {        // darker towards the edge of the picture
    vec2 q = ndc * vec2(.92, .98);
    float a = smoothstep(.55, 1.55, length(q)) * .62;
    ink = vec4(vec3(.035, .018, .045) * a, a);
  }
}`;
