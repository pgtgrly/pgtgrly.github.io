// © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
// The small programs that lamp.js and lantern.js run on the graphics card.
import { HEAD } from './card.js';

// only what is solid stays: a glow is not in anybody's way
export const COPY = `${HEAD}
uniform sampler2D picture;
uniform vec2 pixel;
void main() {
  float a = 0.0;
  for (int i = 0; i < 4; i++) a += texture(picture, v + pixel * (vec2(i & 1, i >> 1) * 1.6 - 0.8)).a;
  o = vec4(smoothstep(0.35, 0.9, a / 4.0));
}`;

// around each light: angle across, distance down. The first light is in red, the second in green, the third in blue. So
// near a light (`bare`) nothing is in its way: it may itself be drawn on the near sheet
export const UNROLL = `${HEAD}
uniform sampler2D picture;
uniform vec2 size;
uniform vec2 spot[3];
uniform float reach, thick, slice, bare[3];
float at(vec2 q, float r) {
  if (v.y * reach < r) return 0.0;
  vec2 d = vec2(cos(v.x * 6.2831853), sin(v.x * 6.2831853)) * v.y * reach,
    p = (q + d) / size;
  return any(greaterThan(abs(p - 0.5), vec2(0.5))) ? 0.0 : texture(picture, p).r;
}
void main() {
  o = vec4(vec3(at(spot[0], bare[0]), at(spot[1], bare[1]), at(spot[2], bare[2])) * reach * slice / thick, 1.0);
}`;

export const ADD = `${HEAD}
uniform sampler2D picture;
uniform float hop;
void main() {
  vec4 a = texture(picture, v);
  if (v.y > hop) a += texture(picture, v - vec2(0.0, hop));
  o = min(a, 1.0);
}`;

// no lamp is a point, so the edge of a shadow gets softer the further it falls. The roll goes round, and so do the looks at it
export const SOFTEN = `${HEAD}
uniform sampler2D picture;
uniform float wide;
void main() {
  vec4 a = vec4(0.0);
  float n = 0.0;
  for (int i = -5; i < 6; i++) {
    float k = float(i) / 5.0, w = 1.0 - k * k * 0.8;
    a += texture(picture, v + vec2(k * wide, 0.0)) * w;
    n += w;
  }
  o = a / n;
}`;

export const BLUR = `${HEAD}
uniform sampler2D picture, wide;
uniform vec2 pixel;
uniform float more;
void main() {
  vec3 c = texture(picture, v).rgb * 0.227;
  c += (texture(picture, v + pixel * 1.385).rgb + texture(picture, v - pixel * 1.385).rgb) * 0.316;
  c += (texture(picture, v + pixel * 3.231).rgb + texture(picture, v - pixel * 3.231).rgb) * 0.0703;
  o = vec4(more > 0.0 ? c * (1.0 - more * 0.5) + texture(wide, v).rgb * more * 0.5 : c, 1.0);
}`;

export const FINAL = `${HEAD}
uniform sampler2D back, front, burn, bloom, way, form;
uniform vec2 size, spot[3];
uniform vec3 dim, light, rush;
uniform float power[3], reach, far, haze, glow, rim, shade, body, rich;
uniform vec2 pixel;

// how much light gets from a light to here
float through(int n, vec2 p) {
  vec2 d = p - spot[n];
  return 1.0 - shade * texture(way, vec2(atan(d.y, d.x) / 6.2831853, length(d) / reach))[n];
}
// weaker with every step away. What lands on things does so in broad, soft steps, and what hangs in the air has none
float fall(vec2 p, vec2 q, float r) {
  float f = max(0.0, 1.0 - length(p - q) / r);
  return f * f;
}
float steps(float f) {
  return mix(f, (floor(f * 6.0) + smoothstep(0.0, 0.35, fract(f * 6.0))) / 6.0, 0.4);
}
// which way a thing on the near sheet bends away from us, as if it had been blown up a little
vec2 bulge(vec2 q) {
  vec2 e = pixel * 1.5;
  return vec2(texture(form, q - vec2(e.x, 0.0)).r - texture(form, q + vec2(e.x, 0.0)).r,
              texture(form, q - vec2(0.0, e.y)).r - texture(form, q + vec2(0.0, e.y)).r);
}
void main() {
  vec2 p = v * size;
  vec4 a = texture(back, v), b = texture(front, v);
  if (rush.z > 0.002) {
    // falling: everything is drawn out from the place it falls into, and what falls with us less than the rest
    a *= 0.0;
    b *= 0.0;
    vec2 d = (v - rush.xy) * rush.z;
    float n = 0.0;
    for (int i = 0; i < 9; i++) {
      float k = (float(i) - 4.0) / 8.0, w = 1.0 - abs(k) * 1.2;
      a += texture(back, v - d * k) * w;
      b += texture(front, v - d * k * 0.4) * w;
      n += w;
    }
    a /= n;
    b /= n;
  }
  vec4 fire = texture(burn, v);
  vec3 around = texture(bloom, v).rgb, sum = vec3(0.0), air = vec3(0.0);
  vec2 bent = bulge(v) * body;
  float side = 0.0;
  for (int n = 0; n < 3; n++) {
    if (power[n] <= 0.0) continue;
    float t = through(n, p), f = fall(p, spot[n], far * (n == 0 ? 1.0 : 1.4)) * power[n];
    vec2 at = normalize(spot[n] - p);
    float turned = clamp(dot(bent, at), -1.0, 1.0) * b.a;
    side += turned * min(1.0, f * 2.5 + 0.25) * min(1.0, power[n]);
    sum += light * steps(f) * t * (1.0 + 0.9 * turned);
    air += light * f * f * t * haze;
    // the side of a thing that faces the light
    vec2 to = at * rim;
    float edge = smoothstep(0.5, 0.9, b.a) - smoothstep(0.5, 0.9, texture(front, v + to / size).a);
    air += light * max(0.0, edge) * f * (0.35 + 0.65 * t) * 0.8;
  }
  // the more light there is already, the less one more makes of it
  vec3 lit = dim + (1.0 - exp(-(sum + around * glow))) * 1.2;
  // a thing's far side goes towards violet and never towards grey
  lit *= mix(vec3(1.0), vec3(0.62, 0.52, 0.86), clamp(-side, 0.0, 1.0));
  vec3 plain = a.rgb * (1.0 - b.a) + b.rgb;
  // what burns by itself needs no light, and keeps its own colour in any. The fire sheet is coarse and reaches past the
  // edge of what burns, so only what is bright there counts
  float own = min(1.0, 1.3 * max(fire.r, max(fire.g, fire.b))) * smoothstep(0.35, 0.85, max(plain.r, max(plain.g, plain.b)));
  vec3 c = mix(plain * lit, plain, own);
  c += (air * (1.0 - 0.85 * own) + around * glow * 0.45 * (1.0 - own)) * (1.0 - 0.6 * c);
  // too bright turns white, and keeps its colour on the way there
  float most = max(c.r, max(c.g, c.b));
  if (most > 1.0) c = mix(c / most, vec3(1.0), min(1.0, (most - 1.0) * 0.55));
  c = mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, rich);
  vec2 q = v - 0.5;
  c *= mix(vec3(1.0), vec3(0.62, 0.5, 0.82), dot(q, q) * 0.9 * (1.0 - own) * (1.0 - 0.7 * most));
  // a grain too fine to see, so that long soft shades show no steps
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  o = vec4(c + grain / 170.0, 1.0);
}`;
