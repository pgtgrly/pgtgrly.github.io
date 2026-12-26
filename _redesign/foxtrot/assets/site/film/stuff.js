/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Watercolour on card, under two studio lamps. One shader for the whole miniature: pigment that pools at the edge of a sheet,
// pencil lines left in, the tooth of the paper; bricks, boards, tiles and stones as a brush would put them. And the shadow of the big lamp.
import * as T from '../kit/three.min.js';
import { rng } from '../kit/shape.js';

const SIZE = 256;
// a tile of clouds, grain, paper and specks, made once
export function noises() {
  const r = rng(5),
    data = new Uint8Array(SIZE * SIZE * 4),
    layer = (cells) => {
      const g = Array.from({ length: cells * cells }, r);
      return (x, y) => {
        const X = (x / SIZE) * cells,
          Y = (y / SIZE) * cells,
          i = Math.floor(X),
          j = Math.floor(Y),
          f = X - i,
          h = Y - j,
          u = f * f * (3 - 2 * f),
          v = h * h * (3 - 2 * h),
          at = (a, b) => g[(a % cells) + (b % cells) * cells];
        return (
          (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) +
          (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
        );
      };
    },
    sum = (list) => {
      const l = list.map(([c, a]) => [layer(c), a]),
        all = list.reduce((s, [, a]) => s + a, 0);
      return (x, y) => l.reduce((s, [f, a]) => s + f(x, y) * a, 0) / all;
    },
    parts = [
      sum([
        [4, 1],
        [8, 0.6],
        [16, 0.4],
        [32, 0.25],
      ]),
      sum([
        [32, 0.6],
        [64, 1],
        [128, 0.8],
      ]),
      sum([
        [64, 0.8],
        [128, 1],
        [256, 0.6],
      ]),
      layer(256),
    ];
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++)
      parts.forEach(
        (f, k) =>
          (data[(y * SIZE + x) * 4 + k] = Math.max(
            0,
            Math.min(255, (0.5 + (f(x, y) - 0.5) * [1.9, 1.5, 1.4, 1][k]) * 255),
          )),
      );
  const t = new T.DataTexture(data, SIZE, SIZE, T.RGBAFormat);
  Object.assign(t, {
    wrapS: T.RepeatWrapping,
    wrapT: T.RepeatWrapping,
    magFilter: T.LinearFilter,
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: true,
    needsUpdate: true,
  });
  return t;
}

export const all = {
  turn: { value: 0 }, // how far the table has turned
  beat: { value: new T.Vector4(1, 1, 0, 0) }, // how tall things stand on this drawing: those on the beat, those off it; and how they sway
  away: { value: 8.2 }, // how far the camera is from the glass
  lean: { value: 0 }, // how far the wall of the post office leans over to see
  noise: { value: null },
  shade: { value: null }, // the depth map of the lamp
  lamp: { value: new T.Matrix4() },
  toLamp: { value: new T.Vector3(-0.8, 0.44, 0.42).normalize() },
};

// foot.w: how much it dances, and in tens: 0 on the beat, 1 off it, 2 the leaning wall, 3 not on the table at all
const MOVE = `
uniform float turn, lean; uniform vec4 beat; in vec4 foot;
vec3 dance(vec3 p) {
  float amount = fract(foot.w / 10.) * 10., odd = floor(foot.w / 10.); vec2 b = odd > .5 && odd < 1.5 ? beat.yw : beat.xz; float up = p.y - foot.y;
  float s = 1. + (b.x - 1.) * amount; p.y = foot.y + up * s; p.xz = foot.xz + (p.xz - foot.xz) / sqrt(s);
  vec2 along = normalize(vec2(foot.z, -foot.x) + 1e-4); p.xz += along * b.y * amount * up * up * .02; if (odd > 1.5 && odd < 2.5) p.xz += normalize(foot.xz) * lean * up * up * .15; return p; }
vec3 table(vec3 p) { float t = foot.w < 29.5 ? turn : 0., c = cos(t), s = sin(t); return vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s); }`;

export const cast = new T.ShaderMaterial({
  glslVersion: '300 es',
  uniforms: all,
  side: T.DoubleSide,
  colorWrite: false,
  vertexShader: `${MOVE} void main() { gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(table(dance(position)), 1.); }`,
  fragmentShader: 'precision highp float; out vec4 o; void main() { o = vec4(1.); }',
});

export const card = new T.ShaderMaterial({
  glslVersion: '300 es',
  uniforms: all,
  side: T.DoubleSide,
  vertexShader: `${MOVE} in vec3 tone; in vec4 sheet; in vec3 kind; out vec3 vP, vN, vTone; out vec4 vSheet; flat out vec3 vKind; out float vR;
void main() { vec3 p = dance(position); vR = length(p.xz); vP = (modelMatrix * vec4(table(p), 1.)).xyz; vN = table(normal); vTone = tone; vSheet = sheet; vKind = kind; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`,
  fragmentShader: `precision highp float; precision highp sampler2DShadow;
in vec3 vP, vN, vTone; in vec4 vSheet; flat in vec3 vKind; in float vR; out vec4 o;
uniform sampler2D noise; uniform sampler2DShadow shade; uniform mat4 lamp; uniform vec3 toLamp; uniform float away;
const vec3 PAPER = vec3(.93, .85, .70);
float line(float d, float w) { float a = fwidth(d) + 1e-5; return smoothstep(w + a, w - a * .2, abs(d)); }
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float shadow(vec3 p, vec3 n) {
  vec4 q = lamp * vec4(p + n * .02, 1.); vec3 s = q.xyz / q.w * .5 + .5; if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) return 1.;
  float a = 6.2832 * fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))), k = 0.;
  for (int i = 0; i < 12; i++) { float r = sqrt((float(i) + .5) / 12.), t = a + float(i) * 2.39996; k += texture(shade, vec3(s.xy + vec2(cos(t), sin(t)) * r * (.0052 + .0004 * float(i)), s.z - .0016)); }
  return k / 12.; }
// the houses on this side of the street: nobody sees them, but their shadow lies on the paving
float opposite(vec3 p) {
  vec3 f = p + toLamp * ((13.4 - p.z) / toLamp.z); float x = (f.x + .06 * sin(f.y * 3.)) / 2.05, i = floor(x), u = fract(x) - .5, r = h1(vec2(i, 7.)), g = r > .5 ? 1.9 * abs(u) : .55 * u * u;
  float roof = 2.75 + .75 * h1(vec2(i, 3.)) - g; roof = max(roof, (2.9 + .75 * h1(vec2(i, 3.))) * step(abs(u - .24), .07)); roof *= smoothstep(.49, .45, abs(u)) * .55 + .45;
  return p.z > 13. ? 1. : .22 + .78 * smoothstep(-.26, .26, f.y - roof); }
void main() {
  vec3 n = normalize((gl_FrontFacing ? vN : -vN) + 1e-5), tone = vTone; vec2 s = vSheet.xy, z = vSheet.zw; float id = vKind.y, glow = 0., shine = 0.; int kind = int(vKind.x + .5);
  vec2 q = s + id * vec2(7.31, 3.17); vec4 a = texture(noise, q * .13), b = texture(noise, q * .55), g = texture(noise, q * 2.1);
  float wob = (b.r - .5) * .05, e = min(min(s.x, z.x - s.x), min(s.y, z.y - s.y)), big = smoothstep(.06, .3, min(z.x, z.y));
  // the wash: thin and thick, granulated, pooled where it ran up against the edge
  float d = .80 + .75 * (a.r - .5) + .38 * (b.r - .5) + .30 * (g.g - .5) * smoothstep(.0, .5, 1.) + big * .55 * exp(-max(0., e + wob * .6) / .028);
  float pencil = 0.;
  if (kind == 1) { // bricks: a few of them, here and there
    float row = floor(s.y / .078); vec2 c = vec2(s.x / .17 + .5 * mod(row, 2.), s.y / .078), f = fract(c); float r = h1(floor(c) + id * 31.);
    float in_ = smoothstep(.0, .09, f.x + wob * 1.6) * smoothstep(1., .91, f.x) * smoothstep(.0, .2, f.y + wob) * smoothstep(1., .84, f.y);
    d += in_ * (r > .55 ? .55 * (r - .4) : .06) * smoothstep(.35, .6, a.g + b.r * .4) * 1.7; pencil += (1. - in_) * .10 * step(.5, b.g);
  } else if (kind == 2) { float f = fract(s.y / .1 + wob * .5); d += .42 * smoothstep(.72, 1., f) + .12 * (h1(vec2(floor(s.y / .1 + wob * .5), id)) - .5); pencil += .5 * smoothstep(.93, .99, f); }
  else if (kind == 3) { // tiles in rows, round at the end
    float row = floor(s.y / .125 + wob); vec2 c = vec2(s.x / .135 + .5 * mod(row, 2.), s.y / .125 + wob), f = fract(c); float r = h1(floor(c) + id * 17.), y = f.y - .34 * pow(abs(f.x - .5) * 2., 2.4);
    d += .5 * (r - .45) + .55 * smoothstep(.34, .0, y) ; pencil += .75 * line(y, .035) + .3 * line(abs(f.x - .5) - .5, .03) * step(.3, f.y); tone *= .92 + .2 * r; }
  else if (kind == 4) { // panes: dark at the top, a lamp inside some of them
    float lit = vKind.z; vec2 f = s / z; d = 1.05 - .35 * f.y + .3 * (b.r - .5); vec3 warm = vec3(1., .60, .22) * (.55 + .75 * smoothstep(1.1, .1, length(f - vec2(.5, .35)))); tone = mix(tone, warm, min(1., lit) * .8); glow = lit * .42; tone *= .8;
    float streak = smoothstep(.09, .0, abs(f.x * .8 + f.y * .35 - .62)); tone = mix(tone, vec3(.75, .74, .62), streak * .35 * (1. - min(1., lit))); }
  else if (kind == 5) { // the street: a pale wash with some cobbles drawn in
    vec2 c = vec2(s.x / .3 + .5 * mod(floor(s.y / .2), 2.), s.y / .2), f = fract(c) - .5; float r = h1(floor(c) + 5.), some = smoothstep(.50, .62, texture(noise, s * .045).r + (r - .5) * .2);
    float ring = max(abs(f.x) * .92, abs(f.y)) + wob * .5; pencil += some * .42 * line(ring - .43, .03); d += some * (.22 * (r - .4) + .25 * smoothstep(.2, .46, f.x * .4 - f.y + .1));
    d += .22 * smoothstep(.45, .7, texture(noise, vec2(s.x * .02, s.y * .3)).r); }
  else if (kind == 6) { // grass: short strokes, and a path or two of bare paper
    float w = texture(noise, vec2(q.x * 1.7, q.y * .42)).g; d += .55 * smoothstep(.52, .74, w) * smoothstep(.3, .6, a.r) + .35 * (a.r - .5); tone = mix(tone, tone * vec3(1.18, .95, .62), smoothstep(.45, .75, b.r)); }
  else if (kind == 7) { vec2 c = vec2(s.x / .46 + h1(vec2(floor(s.y / .3), 3.)), s.y / .3), f = fract(c); float r = h1(floor(c) + id); d += .3 * (r - .5); pencil += .5 * max(line(min(f.x, 1. - f.x), .012), line(min(f.y, 1. - f.y), .02)) * step(.18, z.y); }
  else if (kind == 8) { // sponge, dabbed on
    float w = texture(noise, q * 1.1).r * .6 + texture(noise, q * 2.7).g * .5; d += .8 * (smoothstep(.45, .66, w) - .35); e = 1.; }
  else if (kind == 9) { // the face of the clock on the hill
    float ang = s.x, r = s.y; float tick = abs(fract(ang * 12. + .5) - .5) / 12. * 6.2832 * r; d = .5 + .3 * (b.r - .5) + .5 * smoothstep(.8, 1., r); pencil = 1.4 * step(.74, r) * step(r, .92) * smoothstep(.055, .035, tick) + 1.6 * step(r, .1) + 1.5 * step(r, .62) * smoothstep(.05, .03, abs(sin((ang - .93) * 6.2832)) * r) * step(0., cos((ang - .93) * 6.2832)) + 1.5 * step(r, .44) * smoothstep(.07, .05, abs(sin((ang - .17) * 6.2832)) * r) * step(0., cos((ang - .17) * 6.2832)); glow = .12; e = 1.; }
  else if (kind == 10) { float w = texture(noise, vec2(q.x * .35, q.y * 3.)).r; d += .8 * (w - .45); shine = .25; }
  else if (kind == 11) { d += .1; shine = .5; }
  else if (kind == 12) { // an envelope with its eyes shut: the flap, a stamp, two lashes and a mouth
    vec2 f = s / z; float asp = z.x / z.y; d += .1; pencil += .5 * line(f.y - (1. - .52 * (1. - abs(f.x - .5) * 2.)), .02) + .45 * line(e - .006, .003);
    vec2 st = abs(f - vec2(.87, .82)) * vec2(asp, 1.); if (max(st.x, st.y * .8) < .10) { tone = vec3(.52, .10, .05); d += .3; }
    for (int i = -1; i < 2; i += 2) { vec2 m = (f - vec2(.5 + float(i) * .16, .34)) * vec2(asp, 1.); pencil += 1.3 * line(length(m + vec2(0., -.05)) - .085, .016) * step(m.y, .03); }
    vec2 m = (f - vec2(.5, .17)) * vec2(asp, 1.); pencil += 1.1 * line(length(m) - .035, .014) * step(.4, fract(id * 7.)); e = 1.; }
  else if (kind == 13) { vec2 c = vec2(s.x / z.x * 6.2832, s.y / z.y); pencil += .8 * smoothstep(.16, .10, abs(sin(c.x * 4.)) * c.y) * step(c.y, .84) + .7 * line(c.y - .84, .02) + 1.2 * step(c.y, .2) + .5 * smoothstep(.35, .5, abs(sin(c.x * 4.)) * c.y) * step(c.y, .82); e = 1.; }
  // paper that the brush missed, then the pencil
  float miss = smoothstep(.70, .80, b.b * .6 + g.b * .25 + a.g * .25) * .5; d *= 1. - miss * step(float(kind), 3.5);
  vec3 dye = -log(clamp(tone / PAPER, .015, .98)), c = PAPER * exp(-dye * max(d, .08));
  if (kind != 4) { float broken = smoothstep(.3, .5, g.r * .5 + b.g * .5); pencil += big * .8 * line(e + wob * .12 - .011, .0035) * broken; }
  c *= 1. - clamp(pencil, 0., 1.) * vec3(.62, .66, .66);
  c *= .93 + .14 * g.b;                                                                   // the tooth of the paper
  // plaster and card are not quite flat
  vec3 bump = vec3(texture(noise, q * 1.3 + vec2(.004, 0)).b - texture(noise, q * 1.3 - vec2(.004, 0)).b, texture(noise, q * 1.3 + vec2(0, .004)).b - texture(noise, q * 1.3 - vec2(0, .004)).b, 0.); n = normalize(n + bump * .35);
  float l = max(0., dot(n, toLamp)), k = l > 0. ? shadow(vP, n) * opposite(vP) : 0.; vec3 at = vP - vec3(-.4, 1., 8.6); float pool = .55 + .75 * exp(-dot(at * vec3(.55, .6, .8), at * vec3(.55, .6, .8)) * .045);
  vec3 light = vec3(1.0, .74, .43) * 2.5 * l * k * pool + vec3(.36, .52, .54) * .26 * max(0., dot(n, normalize(vec3(.85, .3, .45)))) + mix(vec3(.17, .10, .06), vec3(.15, .235, .25), n.y * .5 + .5) * .95;
  light += vec3(1., .55, .22) * .12 * smoothstep(.6, .0, vP.y) * step(vR, 13.);                       // light off the street
  vec3 v = normalize(cameraPosition - vP), hv = normalize(v + toLamp); c = c * light + shine * k * vec3(1., .85, .6) * pow(max(0., dot(n, hv)), 30.) * .8; c += tone * glow * (kind == 9 ? .5 : 1.);
  // gauze hung between the front of the set and the back
  float far = length(cameraPosition - vP), mist = 1. - exp(-max(0., far - away - 1.4) * .058); c = mix(c, vec3(.60, .50, .36) * .62, mist * .55);
  o = vec4(c, 1.);
}`,
});

// the painted sky behind everything: washes, soft clouds, two rows of hills
// cloth: where it ends on the left, on the right and at the top
export const sky = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  new T.ShaderMaterial({
    glslVersion: '300 es',
    depthWrite: false,
    uniforms: {
      noise: all.noise,
      size: { value: new T.Vector2() },
      horizon: { value: new T.Vector2() },
      cloth: { value: new T.Vector3(-1, 2, 2) },
    },
    vertexShader: 'out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D noise; uniform vec2 size, horizon; uniform vec3 cloth;
vec3 sky(vec2 p) {
  vec2 q = vec2((p.x - .5) * size.x / size.y + horizon.y, p.y - horizon.x); float a = texture(noise, q * .22 + .3).r, b = texture(noise, q * .8).r, g = texture(noise, q * 3.).g;
  vec3 c = mix(vec3(.96, .60, .28), vec3(.13, .36, .37), smoothstep(-.06, .46, q.y + (a - .5) * .30)); float puff = smoothstep(.52, .60, a * .75 + b * .3 - .05 + .1 * sin(q.x * 3.)); c = mix(c, mix(vec3(.90, .62, .36), vec3(.52, .52, .43), smoothstep(.1, .5, q.y)), puff * .6); c *= .93 + .16 * (b - .5) + .1 * (g - .5);
  float far1 = .10 + .05 * sin(q.x * 3.1 + 1.) + .03 * sin(q.x * 7.3) + (b - .5) * .012, far2 = .035 + .04 * sin(q.x * 4.3 + 4.) + .02 * sin(q.x * 9.1) + (b - .5) * .01;
  c = mix(c, vec3(.34, .36, .30) * (.9 + .3 * (a - .5)), smoothstep(.004, -.004, q.y - far1) * .7); c = mix(c, vec3(.24, .25, .17) * (.9 + .4 * (b - .5)), smoothstep(.004, -.004, q.y - far2) * .8); return c * .68; }
void main() { vec3 c = sky(vUv); float e = min(min(vUv.x - cloth.x, cloth.y - vUv.x) * size.x / size.y, cloth.z - vUv.y + .006 * sin(vUv.x * 60.)); 
  c *= 1. - .35 * smoothstep(.06, .0, e) * (.5 + .5 * sin(vUv.x * 160.)); vec2 r = (vUv - vec2(.5, .55)) * vec2(size.x / size.y, 1.); vec3 room = vec3(.030, .017, .011) * exp(-dot(r, r) * 1.6); o = vec4(mix(room, c, smoothstep(-.002, .002, e)), 1.); }`,
  }),
);
sky.frustumCulled = false;
sky.renderOrder = 9;
