/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every program on the graphics card knows: where the eye is, and the one light of the hour. By day that is the sun, and
// what stands in its way is in `dark`, a picture of the land as the sun sees it. By night `dark` belongs to the lamps.
// Colours are worked out as light and turned into what a screen wants at the very end, in finish().
export const PLACES = [
  'cam0 cam1 cam2 cam3', // rows: across, up, deep, distance
  'eye', // and the time
  'sun', // where its light comes from, and how much of it is there
  'orb', // where it is seen itself, and half its width
  'sunlight',
  'above', // light from overhead, and how much night there is
  'beyond', // light from the side that has no sun, and what is left of the light on the ground at your feet
  'air0', // haze away from the sun, and how thick it is
  'air1', // haze in front of the sun, and how strong the rays are
  'sky0', // the sky at the horizon, and how far up that goes
  'sky1', // a hand above it
  'sky2', // and on top
  'dark0 dark1 dark2 dark3', // rows, into the picture of what is in the way
  'lampAt', // and how bright
  'lampTo', // and the cosine of its edge
  'lampInk', // its colour, and how much of its beam is seen in the air
  'moon', // where it stands, and how much of its light there is
  'size', // the window in dots, one dot, looks along a ray
  'ring0 ring1 ring2 ring3 ring4 ring5', // on the water: x, z, age, strength
  'torch', // the lamp that a finger holds: where it points, and how bright
  'plain', // how far the ground has slid by under a running herd: x, z, whether this is the plain, and how soon a lamp grows weak
];
export const NAMES = PLACES.flatMap((line) => line.split(' '));

export const SCENE = `
precision highp float;
precision highp int;
precision highp sampler2DShadow;
layout(std140) uniform Scene { ${NAMES.map((n) => `vec4 ${n};`).join(' ')} };
uniform sampler2DShadow dark;
uniform sampler2D grain;
vec4 seen(vec3 p) { vec4 q = vec4(p, 1.0); return vec4(dot(cam0, q), dot(cam1, q), dot(cam2, q), dot(cam3, q)); }
// how much of the light of the hour gets here, 0 to 1
float lit(vec3 p) {
  vec4 q = vec4(p, 1.0);
  vec4 s = vec4(dot(dark0, q), dot(dark1, q), dot(dark2, q), dot(dark3, q));
  if (s.w <= 0.0) return 0.0;
  s.xyz /= s.w;
  vec2 e = abs(s.xy - 0.5);
  if (max(e.x, e.y) > 0.498 || s.z > 1.0) return 1.0;
  return textureLod(dark, s.xyz, 0.0);
}
// the beam of the lamps: strong in the middle, gone at its edge
float beam(vec3 p) {
  if (lampAt.w <= 0.0) return 0.0;
  vec3 d = p - lampAt.xyz;
  float l = length(d), c = dot(d / l, lampTo.xyz);
  float f = smoothstep(lampTo.w, mix(lampTo.w, 1.0, 0.75), c);
  return f * lampAt.w / (1.0 + l * l * plain.w);
}
float torchOn(vec3 p) {
  if (torch.w <= 0.0) return 0.0;
  vec3 d = p - eye.xyz;
  float c = dot(normalize(d), torch.xyz);
  return (smoothstep(0.986, 0.9975, c) + 0.18 * smoothstep(0.93, 0.998, c)) * torch.w;
}`;

export const SKY = `
vec3 skyAt(vec3 d) {
  float h = max(0.0, d.y), s = dot(d, sun.xyz);
  float a = 1.0 - exp(-h / sky0.w), b = smoothstep(0.1, 0.85, h);
  vec3 c = mix(mix(sky0.rgb, sky1.rgb, a), sky2.rgb, b);
  float near = max(0.0, s);
  c += air1.rgb * sun.w * (pow(near, 6.0) * 0.16 + pow(near, 40.0) * 0.42);
  return c;
}
vec3 hazeAt(vec3 d) {
  float s = max(0.0, dot(d, sun.xyz));
  return mix(air0.rgb, air1.rgb, (0.75 * s * s * s + 0.25 * pow(s, 24.0)) * min(1.0, sun.w * 1.4));
}`;

export const LIGHT = `
${SKY}
// a grain that is another one in each dot, for the ends of rays
float speck(vec2 q) { return fract(52.9829189 * fract(dot(q, vec2(0.06711056, 0.00583715)))); }
// the same as lit() for the ground: a sun this large throws no hard shadows, and where the picture of them ends, they fade
float mild(vec3 p, vec2 dot2) {
  if (lampAt.w > 0.0) return lit(p);
  vec4 q = vec4(p, 1.0);
  vec3 s = vec3(dot(dark0, q), dot(dark1, q), dot(dark2, q));
  vec2 wide = vec2(length(dark0.xyz) * 0.24, length(dark1.xyz) * 0.13);
  float edge = smoothstep(0.4, 0.495, max(abs(s.x - 0.5), abs(s.y - 0.5)));
  if (edge >= 1.0) return 1.0;
  float a = speck(dot2) * 6.283, sum = 0.0;
  // four looks all round tell whether there is an edge here at all
  for (int i = 0; i < 4; i++) {
    float t = a + float(i) * 1.571;
    sum += textureLod(dark, vec3(s.xy + vec2(cos(t), sin(t)) * (0.62 + 0.36 * float(i & 1)) * wide, min(s.z, 1.0)), 0.0);
  }
  if (sum > 0.01 && sum < 3.99) {
    int n = size.w > 8.0 ? 10 : 6;
    for (int i = 0; i < n; i++) {
      float r = sqrt((float(i) + 0.5) / float(n)), t = a + 0.6 + float(i) * 2.4;
      sum += textureLod(dark, vec3(s.xy + vec2(cos(t), sin(t)) * r * wide, min(s.z, 1.0)), 0.0);
    }
    sum *= 4.0 / float(4 + n);
  }
  return mix(sum / 4.0, 1.0, edge);
}
float given = -1.0; // how much light there is here, where that is known already
vec3 body = vec3(0.0); // which way a thing faces without its small dents: only that has a rim of light
// the light that hangs in the air between the eye and here. What stands in front of the sun leaves dark rays in it
vec4 between(vec3 p, vec2 dot2) {
  vec3 d = p - eye.xyz;
  float l = length(d);
  vec3 v = d / l;
  float low = exp(-max(0.0, min(p.y, eye.y)) * 0.05);
  float f = 1.0 - exp(-l * air0.w * low);
  float far = min(l, 46.0), open = 1.0;
  int n = int(size.w);
  // where there is hardly any air nobody misses the rays
  if (air1.w > 0.0 && n > 0 && f > 0.04) {
    float sum = 0.0, j = speck(dot2);
    for (int i = 0; i < n; i++) sum += lit(eye.xyz + v * far * (float(i) + j) / float(n));
    open = mix(1.0, sum / float(n), air1.w);
  }
  float s = max(0.0, dot(v, sun.xyz));
  vec3 c = mix(air0.rgb, air1.rgb * (0.12 + 0.88 * open), (0.75 * s * s * s + 0.25 * pow(s, 24.0)) * min(1.0, sun.w * 1.4));
  if (lampAt.w > 0.0 && n > 0) {
    // the beam of the lamps, seen from the side
    float sum = 0.0, j = speck(dot2), reach = min(l, 34.0);
    for (int i = 0; i < n; i++) {
      vec3 q = eye.xyz + v * reach * (float(i) + j) / float(n);
      sum += beam(q) * lit(q) * exp(-max(0.0, q.y) * 0.12);
    }
    float b = sum / float(n) * reach * lampInk.w, a = min(1.0, f + b * 0.5);
    return vec4((c * f + lampInk.rgb * b) / max(a, 0.001), a);
  }
  return vec4(c, f);
}
vec3 onto(vec3 ink, vec3 p, vec3 n, vec3 v, float open, float thin, float gloss, float wool) {
  float s = dot(n, sun.xyz), facing = max(0.0, dot(n, v));
  vec3 big = dot(body, body) > 0.5 ? body : n;
  float edge = 1.0 - max(0.0, dot(big, v)), around = dot(big, sun.xyz);
  float here = lampAt.w > 0.0 ? 1.0 : given >= 0.0 ? given : lit(p + big * 0.09 + sun.xyz * 0.12);
  edge *= edge * edge;
  // what the sun does: on the side that faces it, through what is thin, and round the edge of what stands before it
  float back = max(0.0, -dot(v, sun.xyz));
  vec3 c = ink * sunlight.rgb * here * (max(0.0, mix(around, s, 0.45)) * (0.4 + 0.6 * open));
  c += ink * sunlight.rgb * vec3(1.0, 0.36, 0.15) * thin * here * (0.25 + 0.75 * max(0.0, -around)) * (0.4 + 1.3 * back);
  c += sunlight.rgb * (0.12 + ink * 0.9) * edge * here * smoothstep(-0.45, 0.5, around) * (0.25 + 1.15 * back) * wool;
  // what the sky does, and the ground
  vec3 sky = mix(beyond.rgb, above.rgb, smoothstep(-0.2, 1.0, n.y));
  float away = max(0.0, -dot(n, sun.xyz) * 0.5 + 0.5);
  c += ink * (sky * (0.45 + 0.55 * away) + sunlight.rgb * 0.05 * max(0.0, -n.y) * sun.w) * open;
  c += sky * edge * 0.2 * open * wool;
  // what shines
  if (gloss > 0.0) {
    vec3 r = reflect(-v, n);
    c += gloss * (skyAt(vec3(r.x, abs(r.y), r.z)) * (0.06 + 0.5 * edge) + sunlight.rgb * here * pow(max(0.0, dot(r, sun.xyz)), 60.0) * 1.6);
  }
  // the moon
  if (moon.w > 0.0) {
    float m = dot(n, moon.xyz);
    c += (ink * max(0.0, m * 0.8 + 0.2) + edge * 0.12 * smoothstep(-0.3, 0.6, m) * wool) * moon.w * vec3(0.85, 1.2, 1.9) * open * (lampAt.w > 0.0 ? 1.0 : here);
  }
  // the lamps
  if (lampAt.w > 0.0) {
    vec3 to = normalize(lampAt.xyz - p);
    float b = beam(p);
    if (b > 0.002) {
      float t = lit(p + n * 0.08), m = dot(n, to);
      c += lampInk.rgb * b * t * (ink * max(0.0, m * 0.85 + 0.15) * open + edge * 0.1 * wool + gloss * pow(max(0.0, dot(reflect(-to, n), v)), 40.0));
    }
  }
  if (torch.w > 0.0) c += vec3(1.0, 0.86, 0.62) * torchOn(p) * ink * (0.3 + 0.7 * facing) * open;
  return c;
}
// light into the colours of a screen: soft at the bright end, deep and never black at the dark one
vec3 finish(vec3 c, vec2 dot2) {
  c = max(vec3(0.0), c);
  float most = max(c.r, max(c.g, c.b));
  c = mix(c, vec3(most), smoothstep(1.2, 6.0, most) * 0.5);
  c = c * (2.4 * c + 0.05) / (c * (2.3 * c + 0.62) + 0.12);
  c = pow(clamp(c, 0.0, 1.0), vec3(0.4545));
  vec2 q = dot2 / size.xy - 0.5;
  c *= 1.0 - dot(q, q) * vec3(0.34, 0.5, 0.36);
  c += (speck(dot2 + 7.0) - 0.5) / 110.0;
  return c;
}`;
