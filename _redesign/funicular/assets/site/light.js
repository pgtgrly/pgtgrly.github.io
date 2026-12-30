/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One sun for everything: the mountain, the trees, the cars and whoever sits in them. It comes up behind us on the left and
// lights the peak first, so that the shadow of the valley slides down the line while we ride up, and it goes down on the right.
// Colours are flat inks in two or three steps, as on a printed poster. Only where the steps are is worked out.
import { clip, ease, mix } from './paintbox.js';

const flat = (x, z) => [x / Math.hypot(x, z), z / Math.hypot(x, z)];
const MORNING = flat(-0.84, 0.54),
  EVENING = flat(0.72, 0.69);
export const WAYS = [...MORNING, ...EVENING];

// high: degrees over the horizon. side: 0 the morning's sun, 1 the evening's. edge: lit from this height on, in metres.
// lamps: how much the lamps give. far, mist: what the air does with what is far away, and with what is down in the valley
const rgb = (n) => [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
const hour = (u, o) => ({
  u,
  high: o.high,
  side: o.side ?? 0,
  edge: o.edge,
  lamps: o.lamps ?? 0,
  stars: o.stars ?? 0,
  thick: o.thick ?? 1,
  glow: o.glow ?? 0,
  sun: rgb(o.sun).map((v) => v * (o.strong ?? 1)),
  shade: rgb(o.shade),
  far: rgb(o.far),
  mist: rgb(o.mist),
  top: rgb(o.top),
  middle: rgb(o.middle),
  low: rgb(o.low),
  cloud: rgb(o.cloud),
  under: rgb(o.under),
  thickness: o.thickness,
  damp: o.damp ?? 6,
});
// the clouds lie between these two heights, and the line goes through them
export const LAYER = [70, 83];
const DAY = [
  hour(0, {
    damp: -4,
    cloud: 0x5f98a6,
    under: 0x2f6478,
    thickness: 0,
    high: 9,
    edge: 97,
    lamps: 0.85,
    glow: 1,
    sun: 0xffb45e,
    strong: 1.02,
    shade: 0x33627c,
    far: 0x6fa3ac,
    mist: 0x1d4a61,
    top: 0x0e3a56,
    middle: 0x2f7788,
    low: 0xffcf8a,
  }),
  hour(1, {
    damp: 13,
    cloud: 0x6aa3b1,
    under: 0x37718a,
    thickness: 0,
    high: 18,
    edge: 84,
    lamps: 0.6,
    glow: 0.7,
    sun: 0xffc273,
    strong: 1,
    shade: 0x3a6e88,
    far: 0x7fb0b8,
    mist: 0x79adb8,
    top: 0x10466a,
    middle: 0x3f8ea0,
    low: 0xffdc9e,
  }),
  hour(1.72, {
    cloud: 0x78adba,
    under: 0x4a869c,
    thickness: 1,
    high: 27,
    edge: 88,
    lamps: 0.45,
    glow: 0.4,
    sun: 0xffcf86,
    strong: 0.98,
    shade: 0x40748f,
    far: 0x8dbcc6,
    mist: 0x6aa1b0,
    top: 0x135579,
    middle: 0x4aa0b2,
    low: 0xffe6b4,
  }),
  // the sun reaches them just where they meet
  hour(1.97, {
    cloud: 0x8cc4c8,
    under: 0x5b98a8,
    thickness: 1,
    high: 24,
    edge: 48,
    lamps: 0.3,
    glow: 0.9,
    sun: 0xffc06a,
    strong: 1.04,
    shade: 0x477893,
    far: 0x9ccaca,
    mist: 0x7ba6ad,
    top: 0x155a7e,
    middle: 0x57aab6,
    low: 0xffdf9f,
  }),
  hour(2.5, {
    cloud: 0xc7dcd9,
    under: 0x7fb0bd,
    thickness: 1,
    high: 35,
    edge: 62,
    sun: 0xffd98f,
    strong: 0.95,
    shade: 0x5186a4,
    far: 0xa9d0d6,
    mist: 0x4f8ba0,
    top: 0x145f86,
    middle: 0x55adbd,
    low: 0xffecc2,
  }),
  hour(3, {
    cloud: 0xfff0cf,
    under: 0x9cc3cb,
    thickness: 1,
    high: 44,
    edge: 20,
    sun: 0xffdc95,
    strong: 0.86,
    shade: 0x6a9bb6,
    far: 0xb9d9da,
    mist: 0x8db9c2,
    top: 0x176a90,
    middle: 0x67b7c0,
    low: 0xfff0c9,
  }),
  hour(3.3, {
    cloud: 0xffdba6,
    under: 0x9aa6b8,
    thickness: 1,
    high: 30,
    side: 0.5,
    edge: 10,
    sun: 0xffc074,
    strong: 0.86,
    shade: 0x6b86ab,
    far: 0xd9bf9f,
    mist: 0x8d9bb0,
    top: 0x2b5f88,
    middle: 0x9aa9a4,
    low: 0xffd691,
    thick: 1.1,
  }),
  hour(3.6, {
    cloud: 0xffab70,
    under: 0x7a5c90,
    thickness: 0.2,
    high: 14,
    side: 1,
    edge: -20,
    lamps: 0.35,
    sun: 0xff9a55,
    strong: 0.98,
    shade: 0x585c94,
    far: 0xb9808a,
    mist: 0x5b4f86,
    top: 0x2f3a74,
    middle: 0xa8627e,
    low: 0xffb068,
    thick: 1.1,
    glow: 0.9,
    damp: 10,
  }),
  // the last sun comes from in front, low enough to fill the valley with long shadows
  hour(4, {
    cloud: 0xe0705e,
    under: 0x4a3f76,
    thickness: 0,
    high: 8.5,
    side: 1,
    edge: -40,
    lamps: 0.75,
    stars: 0.3,
    sun: 0xff8444,
    strong: 1,
    shade: 0x3f427c,
    far: 0x8a5f86,
    mist: 0x43396f,
    top: 0x1d2358,
    middle: 0x7d4674,
    low: 0xff9152,
    thick: 0.9,
    glow: 1,
    damp: -2,
  }),
  // who stays sees it get dark
  hour(4.5, {
    cloud: 0x3a3a6a,
    under: 0x1c2450,
    thickness: 0,
    high: 3,
    side: 1,
    edge: 150,
    lamps: 1,
    stars: 0.7,
    sun: 0xe04a3c,
    strong: 0.8,
    shade: 0x232b5c,
    far: 0x3a3566,
    mist: 0x1c1c48,
    top: 0x0c1236,
    middle: 0x2c2a5e,
    low: 0x9a4a5c,
    glow: 0.4,
    damp: -4,
  }),
  hour(5, {
    cloud: 0x2a3866,
    under: 0x16204a,
    thickness: 0,
    high: 34,
    side: 1,
    edge: 175,
    lamps: 1,
    stars: 1,
    sun: 0x46659c,
    strong: 0.72,
    shade: 0x1d2c5a,
    far: 0x22345f,
    mist: 0x0f1a3c,
    top: 0x070e2b,
    middle: 0x162454,
    low: 0x33406f,
    damp: -4,
  }),
];

// everything the shaders need to know at a place `u` of the page. `wake`: 0 before the first light, 1 when it is there
export function light(u, wake = 1) {
  let i = 0;
  while (i < DAY.length - 2 && u > DAY[i + 1].u) i++;
  const a = DAY[i],
    b = DAY[i + 1],
    k = clip((u - a.u) / (b.u - a.u));
  const go = (name) =>
    Array.isArray(a[name]) ? a[name].map((v, n) => mix(v, b[name][n], k)) : mix(a[name], b[name], k);
  const high = (go('high') * Math.PI) / 180,
    side = ease(go('side')),
    way = flat(
      mix(MORNING[0], EVENING[0], side) + 1e-4,
      mix(MORNING[1], EVENING[1], side) + 0.35 * Math.sin(Math.PI * side),
    );
  const evening = u > 3.42;
  const dark = 1 - wake;
  const dim = (c, n) => c.map((v) => v * (1 - n * dark));
  return {
    sun: [way[0] * Math.cos(high), Math.sin(high), way[1] * Math.cos(high), side],
    climb: high / (Math.PI / 2), // how high it stands, 1 is overhead
    sunlight: dim(go('sun'), 1),
    shade: dim(go('shade'), 0.42),
    far: dim(go('far'), 0.45),
    mist: dim(go('mist'), 0.4),
    top: dim(go('top'), 0.45),
    middle: dim(go('middle'), 0.4),
    low: dim(go('low'), 0.55),
    // from where on it is light, how much further up that is to the right, how soft, and how thick the air is
    border: [go('edge'), evening ? -0.1 : 0.2, 1.1, go('thick')],
    lamps: go('lamps'),
    stars: go('stars'),
    glow: go('glow') * wake,
    cloud: go('cloud'),
    under: go('under'),
    layer: [...LAYER, go('thickness'), 0],
    damp: [go('damp'), 11],
    snowline: 71,
  };
}
// how much sun gets to a place
export const sunAt = (day, x, y) => ease((y - day.border[0] - day.border[1] * x) / 3 + 0.5);

export const LIT = `
uniform vec4 sun, border;
uniform vec3 sunlight, shade;
uniform float snowline, lamps, climb;
const vec3 WARM = vec3(1., .62, .25);
float see(vec2 high) {
  return mix(smoothstep(-.012, .018, climb - high.r), smoothstep(-.012, .018, climb - high.g), sun.w);
}
float edge(vec3 p, float ragged) {
  return smoothstep(-border.z, border.z, p.y - border.x - border.y * p.x + (ragged - .5) * 9.);
}
// the inks: two steps in the sun and two in the shade. The speck roughens where one goes over into the other
vec3 shine(vec3 dye, vec3 n, float open, float speck, float free) {
  float s = dot(n, sun.xyz), g = speck * .16;
  float lit = (.62 * smoothstep(-.01, .05, s + g) + .38 * smoothstep(.36, .46, s + g)) * open;
  float away = .5 * smoothstep(-.04, .04, dot(n, vec3(-.55, .62, .56)) - .52 + g) + .5 * smoothstep(-.05, .05, dot(n, vec3(.62, .5, .3)) - .3 + g);
  vec3 low = shade * (.62 + .5 * away) * (.72 + .5 * free);
  return dye * mix(low, sunlight * (.74 + .3 * smoothstep(.36, .46, s + g)) + shade * .22, lit > 0. ? min(1., lit * 1.1) : 0.);
}
`;
export const AIR = `
uniform vec3 eye, far, mist;
uniform vec2 damp; // how high the mist in the valley stands, and how soft its top is
vec3 air(vec3 c, vec3 p) {
  float d = length(p - eye);
  float a = (1. - exp(-d * d * border.w / 160000.)) * .86;
  float b = (1. - exp(-max(0., d - 10.) * border.w / 120.)) * exp(-max(0., p.y - damp.x) / damp.y) * .92;
  return mix(mix(c, far, a), mist, b);
}
uniform vec3 cloud, under;
uniform vec4 layer; // from, to, how thick, seconds
// how much cloud lies between the eye and a place: 0 to 1
float cover(vec3 p, float bump) {
  float a = layer.x + bump * 4., b = layer.y + bump * 13., lo = min(eye.y, p.y), hi = max(eye.y, p.y);
  float part = max(0., min(hi, b) - max(lo, a)) / max(.02, hi - lo);
  return 1. - exp(-length(p - eye) * part * .085 * layer.z);
}
vec3 veil(vec3 c, vec3 p) {
  if (layer.z <= 0.) return c;
  return mix(c, mix(cloud, under, .5), cover(p, 0.));
}
`;
// the clouds from above: heaps in three flat tones, lit from where the sun is. For who has the grain
export const SEA = `
vec3 sea(vec3 c, vec3 p, float bump) {
  if (layer.z <= 0.) return c;
  float a = cover(p, bump);
  if (a < .004) return c;
  vec3 d = p - eye;
  float down = eye.y > layer.y ? clamp((layer.y - eye.y) / min(-.001, d.y), 0., 1.) : 0.;
  vec3 q = eye + d * down;
  vec2 w = q.xz * .0062 + layer.w * vec2(.0011, .0004), s = normalize(sun.xz + 1e-4) * .013;
  float n = texture(grain, w).x * .6 + texture(grain, w * 2.9 + .31).x * .4;
  float m = texture(grain, w + s).x * .6 + texture(grain, (w + s) * 2.9 + .31).x * .4;
  float lit = .5 * smoothstep(-.006, .004, n - m) + .5 * smoothstep(.022, .03, n - m) - .35 * smoothstep(.47, .455, n);
  float flat1 = down > 0. ? 1. - exp(-length(q - eye) / 420.) : 1.;
  vec3 tone = mix(under, cloud, mix(.35 + .65 * lit, .72, flat1 * .8));
  return mix(c, tone, a);
}
`;
