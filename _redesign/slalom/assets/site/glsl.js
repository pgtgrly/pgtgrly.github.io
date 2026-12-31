/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every program on the graphics card knows: the eye, the one sun behind the mountain, how far the cloud has come, and
// the white inside of it. Metres. The slope is the floor: x across, y straight up from the snow, and uphill is -z. The sun is
// always uphill, so every edge has light in it and every shadow comes down towards you.
export const PLACES = [
  'cam0 cam1 cam2 cam3', // rows: across, up, deep, distance
  'eye', // and the time
  'ray0 rayX rayY', // the direction through a dot of the picture: ray0 + x rayX + y rayY
  'sun', // where the light comes from, and half the width of its disc
  'glow', // its colour, and how wide the shine round it is
  'shade', // the light of the sky, on whatever the sun doesn't reach. And how much the snow throws back
  'low mid top', // the sky: behind the mountain, a hand above it, overhead. low.w: how high up it goes
  'haze', // and how thick
  'front', // the cloud: where it is (z), how soft its edge, how much of it there is, how far its shadow runs ahead
  'white', // inside the cloud: its colour, and how thick
  'size', // the picture in dots, and one dot
  'beam', // where the sun is in the picture (0 to 1), how strong its rays are, and how much sun there is at all
  'tracks', // two skis: how far he swings, how often, where he is (z), and how deep
  'run', // how fast the snow goes by, how light the snow under the words is, where the words begin, and how soft that is
  'words', // the box of the words in the picture, 0 to 1
  'dig', // the field at the end: how high its waves are, and where it lies
  'crest', // the ridge in the morning: where it is (z), how high, how soft, and how much of its shadow there is
  'lamp0 lamp1 lamp2 lamp3 lamp4', // the lamps at the gates: where, and how bright
];
export const NAMES = PLACES.flatMap((line) => line.split(' '));

export const SCENE = `
precision highp float;
precision highp int;
precision highp sampler2D;
layout(std140) uniform Scene { ${NAMES.map((n) => `vec4 ${n};`).join(' ')} };
vec4 seen(vec3 p) { vec4 q = vec4(p, 1.0); return vec4(dot(cam0, q), dot(cam1, q), dot(cam2, q), dot(cam3, q)); }
`;
// The shape of the slope: a wide gully. land.js has the same in script
export const SLOPE = `
float slope(vec2 q) {
  float w = q.x + 2.2 * sin(q.y * 0.041) + 1.1 * sin(q.y * 0.093 + 1.7);
  float b = max(0.0, abs(w) - 8.0);
  float bank = b * b / (b + 16.0);
  float roll = sin(q.x * 0.33 + q.y * 0.21) * sin(q.y * 0.17 - q.x * 0.12 + 0.6);
  return (bank * 0.62 + roll * 0.24 * (0.35 + min(1.0, b * 0.2))) * (1.0 - dig.x) + dig.x * (0.5 * sin(q.x * 0.21 + 1.3) * sin(q.y * 0.19) + 0.006 * q.x * q.x);
}
`;
// How much sun gets to a place on the snow: the cloud throws its shadow far ahead, with towers in it, and in the morning the
// ridge itself keeps the upper half of the slope dark
export const LIT = `
float billow(float x) {
  float t = eye.w * 0.16;
  return sin(x * 0.13 + t) * 0.5 + sin(x * 0.29 - t * 1.7) * 0.3 + sin(x * 0.61 + t * 2.3) * 0.2;
}
float lit(vec3 p) {
  float edge = front.x + front.w * (1.0 + 0.3 * billow(p.x + p.y));
  float a = smoothstep(edge - 1.0, edge + 7.0 + front.w * 0.12, p.z - p.y * 2.2);
  a = mix(1.0, a, front.z);
  if (crest.w > 0.0) {
    // is the sun seen over the ridge from here? Down where the words are, it isn't yet
    float over = p.y + (p.z - crest.x) * sun.y / max(0.05, -sun.z);
    a *= mix(1.0, smoothstep(crest.y - crest.z, crest.y + crest.z, over) * smoothstep(9.0, 60.0, eye.z - p.z), crest.w);
  }
  return a * beam.w;
}
`;
export const NOISE = `
float hash1(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
`;
// The air: the haze takes the colour of the sky behind it, rays of the sun hang in it, and beyond a certain place there is
// nothing but the cloud, which was drawn before into a small picture of its own
export const AIR = `
uniform sampler2D cloud, rays;
vec3 sky(vec3 d) {
  float h = max(0.0, d.y + 0.03);
  float a = 1.0 - exp(-h / low.w), b = smoothstep(0.12, 1.0, h);
  vec3 c = mix(mix(low.rgb, mid.rgb, a), top.rgb, b);
  float s = max(0.0, dot(d, sun.xyz));
  c += glow.rgb * (pow(s, 8.0) * 0.1 + pow(s, 48.0) * 0.32) * glow.w;
  return c;
}
// light in the air between here and the sun, dark where a letter stands in its way
vec3 shine(vec2 at) {
  if (beam.z <= 0.0) return vec3(0.0);
  vec2 d = (at - beam.xy) * vec2(size.x / size.y, 1.0);
  float l = length(d);
  float r = texture(rays, vec2(atan(d.y, d.x) * 0.15915 + 0.5, 0.5)).r;
  float r2 = texture(rays, vec2(atan(d.y, d.x) * 0.15915 + 0.5 + 0.004 * sin(eye.w * 0.3 + l * 9.0), 0.5)).r;
  return glow.rgb * beam.z * (r * 0.6 + r2 * 0.4) * exp(-l * 2.4) * smoothstep(0.0, 0.05, l);
}
vec3 inside(vec2 at) {
  return white.rgb * (0.82 + 0.3 * at.y);
}
vec3 through(vec3 c, vec3 p, vec2 frag, float far) {
  vec2 at = frag * size.zw;
  float l = length(p - eye.xyz);
  vec3 d = (p - eye.xyz) / l;
  float s = max(0.0, dot(d, sun.xyz));
  vec3 h = haze.rgb + glow.rgb * (0.10 * s * s + 0.22 * pow(s, 12.0)) * glow.w;
  c = mix(c, h, (1.0 - exp(-l * haze.w)) * far);
  if (front.z > 0.0) {
    vec4 b = texture(cloud, at);
    float k = far < 0.5 ? 1.0 : smoothstep(front.x + front.y * 0.5, front.x - front.y, p.z);
    c = c * (1.0 - b.a * k) + b.rgb * b.rgb * (4.0 * k / max(b.a, 0.004));
  }
  if (white.w > 0.0) c = mix(c, inside(at), 1.0 - exp(-l * white.w * (far < 0.5 ? 9.0 : 1.0)));
  c += shine(at);
  return c;
}
`;
// What a shader gives out. With several passes (film.js) that is the light itself, with only one the finished picture
export const DONE = `
vec3 film(vec3 c) {
  c = max(c, 0.0);
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  c = sqrt(min(c, 1.0));
  return c * (0.303 + 0.9175 * c) / (0.2205 + c);
}
`;
export const give = (fine) => `${DONE}
vec4 give(vec3 c, float a) { return ${fine ? 'vec4(c * a, a)' : 'vec4(film(c) * a, a)'}; }
`;
// from what one sees on a screen to the light that makes it
export const light = (hex, k = 1) =>
  [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return (v <= 0.04 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * k;
  });
