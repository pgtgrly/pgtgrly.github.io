/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rostrum camera. In front, on a sheet of glass, hang the drawings; behind them the miniature. The lens is sharp on the glass and
// a little soft on what is far behind it; the drawings throw a soft shadow on the set. Then the print: two and a half colours, a little dirt.
import { compileScene } from '../linking.js';
import * as T from '../kit/three.min.js';
import { all } from './stuff.js';

const QUAD = new T.PlaneGeometry(2, 2),
  EYE = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
export function pass(fragmentShader, uniforms) {
  const mesh = new T.Mesh(
      QUAD,
      new T.ShaderMaterial({
        glslVersion: '300 es',
        uniforms,
        depthTest: false,
        depthWrite: false,
        vertexShader: 'out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
        fragmentShader: 'precision highp float; in vec2 vUv; out vec4 o;\n' + fragmentShader,
      }),
    ),
    scene = new T.Scene();
  mesh.frustumCulled = false;
  scene.add(mesh);
  return {
    u: uniforms,
    warm(gl, to) {
      gl.setRenderTarget(to);
      return compileScene(gl, scene, EYE);
    },
    run(gl, to) {
      gl.setRenderTarget(to);
      gl.render(scene, EYE);
    },
  };
}
const target = (w, h, more = {}) =>
    new T.WebGLRenderTarget(w, h, {
      type: T.HalfFloatType,
      format: T.RGBAFormat,
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
      depthBuffer: false,
      ...more,
    }),
  box = (v = null) => ({ value: v });

const FAR =
  'uniform sampler2D depth; uniform vec2 near; float far(vec2 p) { float d = texture(depth, p).r * 2. - 1.; return 2. * near.x * near.y / (near.y + near.x - d * (near.y - near.x)); }';
// dirt in the corners: how much of the sky a point of the set can see
const CORNER = `${FAR} uniform vec2 px; uniform float scale;
void main() { float z = far(vUv), a = 6.2832 * fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))), s = 0., R = .34 * scale / z; vec2 dx = vec2(px.x, 0.), dy = vec2(0., px.y);
  float gx = abs(far(vUv + dx) - z) < abs(z - far(vUv - dx)) ? far(vUv + dx) - z : z - far(vUv - dx), gy = abs(far(vUv + dy) - z) < abs(z - far(vUv - dy)) ? far(vUv + dy) - z : z - far(vUv - dy);
  for (int i = 0; i < 12; i++) { float r = (float(i) + .5) / 12., t = a + float(i) * 2.39996; vec2 q = vec2(cos(t), sin(t)) * r * R; float dz = z + (gx * q.x + gy * q.y) - far(vUv + q * px); s += smoothstep(.015, .10, dz) * smoothstep(.9, .3, dz); }
  o = vec4(1. - s / 12., z, 0., 1.); }`;
const SMALL = `uniform sampler2D a, corner; uniform vec2 px; void main() { vec3 c = vec3(0.); float w = 0.; for (int i = -2; i < 2; i++) for (int j = -2; j < 2; j++) w += texture(corner, vUv + (vec2(i, j) + .5) * px).r;
  for (int i = 0; i < 4; i++) c += texture(a, vUv + (vec2(i & 1, i >> 1) - .5) * px).rgb; o = vec4(c * .25, w / 16.); }`;
const SOFT = `uniform sampler2D a; uniform vec2 step_; void main() { vec4 c = texture(a, vUv) * .2; for (int i = 1; i < 5; i++) { float w = i == 1 ? .165 : i == 2 ? .12 : i == 3 ? .075 : .04; c += (texture(a, vUv + step_ * float(i) * 1.6) + texture(a, vUv - step_ * float(i) * 1.6)) * w; } o = c; }`;
const PRINT = `${FAR} uniform sampler2D set, small, cel, halo, noise; uniform vec2 px, weave, size; uniform float frame, quiet, unit, away; uniform vec4 cue; uniform vec3 speck[3]; uniform vec4 hair;
float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
vec3 curve(vec3 x) { x = max(x, 0.); return (x * (2.3 * x + .16)) / (x * (2.25 * x + .72) + .16); }
void main() {
  vec2 p = vUv + weave * px; float z = far(p), back = step(near.y * .98, z), soft = back > .5 ? 1. : smoothstep(away + .6, away + 8.8, z);
  // the set through a lens that is sharp on the glass in front of it
  vec4 s = texture(small, p); vec3 c = texture(set, p).rgb; float near_ = 1.;
  { vec3 sum = c; float w = 1.; float a = 6.2832 * h(gl_FragCoord.xy); for (int i = 0; i < 6; i++) { float t = a + float(i) * 1.0472; vec2 q = p + vec2(cos(t), sin(t)) * px * unit * (.7 + 2.6 * soft) * (.5 + .5 * h(gl_FragCoord.xy + float(i))); float k = step(z - .8, far(q)); sum += texture(small, q).rgb * k * soft + texture(set, q).rgb * k * (1. - soft); w += k; } c = sum / w; }
  float ao = mix(s.a, 1., back); c *= mix(vec3(.38, .27, .20), vec3(1.), smoothstep(.12, 1., ao));
  // the drawings' own shadow, further off and softer the further away the set is
  float gap = back > .5 ? 0. : clamp((z - away + .2) * .16, .05, 1.); vec2 off = vec2(-.016, .013) * (.4 + 1.6 * gap) * min(1., 8.2 / away) * vec2(size.y / size.x, 1.); float sh = textureLod(cel, p + off, 2.3 + 1.6 * gap + log2(unit)).a * .6 + textureLod(cel, p + off * 1.5, 3.8 + 1.4 * gap + log2(unit)).a * .4; c *= 1. - sh * (1. - back) * vec3(.80, .76, .70) * (1. - .4 * gap);
  // the cel: flat paint under the same lamps
  vec2 r = (p - vec2(.42, .52)) * vec2(size.x / size.y, 1.); float lamp = .98 - .40 * dot(r, r); vec4 k = texture(cel, p); if (k.a > .001) { vec3 ink = lin(k.rgb / k.a) * lamp * vec3(1.06, 1., .90) * (.985 + .05 * (texture(noise, p * 3.7).r - .5)); ink += vec3(.004, .0028, .002); c = mix(c * .985, ink, k.a); } else c *= .985;
  c += max(vec3(0.), texture(halo, p).rgb - .42) * vec3(.34, .22, .13) * (1. - .88 * k.a);
  // the print: a red record and a blue-green one
  vec2 v = (vUv - .5) * vec2(size.x / size.y, 1.) / max(1., size.x / size.y); c *= 1.0 * (1. - 1.5 * dot(v, v)); vec3 two = vec3(c.r, dot(c, vec3(.10, .74, .16)), dot(c, vec3(.06, .42, .52))); c = mix(c, two, .62); c = curve(c * 1.02);
  c = mix(vec3(.007, .0045, .004), vec3(1., .965, .88), c);
  float y = dot(c, vec3(.3, .6, .1)), g = n2(gl_FragCoord.xy / unit * .8 + frame * 17.3) + n2(gl_FragCoord.xy / unit * 1.35 - frame * 9.1) - 1.; c += g * quiet * .030 * (.35 + 2. * y * (1. - y));
  vec2 e = vec2((vUv.x - .5) * size.x / size.y, vUv.y - .5);
  for (int i = 0; i < 3; i++) { float t = abs(speck[i].z); if (t == 0.) continue; vec2 d = e - speck[i].xy; float a = atan(d.y, d.x), q = smoothstep(1.25, .5, length(d) / (t * (.7 + .3 * sin(a * 3. + speck[i].x * 90.)))); c = mix(c, speck[i].z > 0. ? vec3(.93, .87, .74) : vec3(.06, .04, .035), q * .7); }
  if (hair.z > 0.) { float t = (e.y + .5) / hair.w, x = hair.x + hair.y * (t * t * .8 + .22 * sin(t * 5.)); c *= 1. - hair.z * step(t, 1.) * smoothstep(.0019, .0006, abs(e.x - x) / (1. + abs(hair.y) * 5.)); }
  if (cue.z > 0.) c = mix(c, vec3(.95, .9, .78), cue.w * smoothstep(1.06, .94, length((e - cue.xy) * vec2(1., .8)) / cue.z));
  // the gate of the projector: soft black corners
  vec2 m = abs(vUv - .5) * size - size * .5 + unit * 20.; float gate = length(max(m, 0.)) + min(max(m.x, m.y), 0.) - unit * 20.; c *= smoothstep(unit * .6, -unit * 2.2, gate + unit * 1.6 * (n2(vUv * size / unit * .05) - .5));
  o = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.);
}`;

export class Lens {
  constructor(gl, noise, samples) {
    this.samples = samples;
    this.gl = gl;
    this.near = new T.Vector2();
    const depth = { depth: box(), near: { value: this.near } };
    this.corner = pass(CORNER, { ...depth, px: box(new T.Vector2()), scale: box(1) });
    this.small = pass(SMALL, { a: box(), corner: box(), px: box(new T.Vector2()) });
    this.soft = pass(SOFT, { a: box(), step_: box(new T.Vector2()) });
    this.print = pass(PRINT, {
      ...depth,
      set: box(),
      small: box(),
      cel: box(),
      halo: box(),
      noise: { value: noise },
      px: box(new T.Vector2()),
      weave: box(new T.Vector2()),
      size: box(new T.Vector2()),
      frame: box(0),
      quiet: box(1),
      unit: box(1),
      away: all.away,
      cue: box(new T.Vector4()),
      speck: box([0, 1, 2].map(() => new T.Vector3())),
      hair: box(new T.Vector4()),
    });
  }
  resize(w, h, unit) {
    for (const t of [this.set, this.half, this.dirt, this.h1, this.h2]) t?.dispose();
    this.set = target(w, h, { depthBuffer: true, samples: this.samples });
    this.set.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
    const a = w >> 1,
      b = h >> 1;
    this.dirt = target(a, b);
    this.half = target(a, b);
    this.h1 = target(a >> 2, b >> 2);
    this.h2 = target(a >> 2, b >> 2);
    Object.assign(this, { w, h, unit });
  }
  // scene and camera: the miniature. cel: a texture with the drawings
  shoot(scene, cam, cel, to = null) {
    const { gl, corner, small, soft, print, set, half, dirt, h1, h2, w, h } = this;
    this.near.set(cam.near, cam.far);
    gl.setRenderTarget(set);
    gl.render(scene, cam);
    corner.u.depth.value = print.u.depth.value = set.depthTexture;
    corner.u.px.value.set(1 / dirt.width, 1 / dirt.height);
    corner.u.scale.value = cam.projectionMatrix.elements[5] * dirt.height * 0.5;
    corner.run(gl, dirt);
    small.u.a.value = set.texture;
    small.u.corner.value = dirt.texture;
    small.u.px.value.set(1 / half.width, 1 / half.height);
    small.run(gl, half);
    soft.u.a.value = half.texture;
    soft.u.step_.value.set(1 / h1.width, 0);
    soft.run(gl, h1);
    soft.u.a.value = h1.texture;
    soft.u.step_.value.set(0, 1 / h1.height);
    soft.run(gl, h2);
    const u = print.u;
    u.set.value = set.texture;
    u.small.value = half.texture;
    u.halo.value = h2.texture;
    u.cel.value = cel;
    u.px.value.set(1 / w, 1 / h);
    u.size.value.set(w, h);
    u.unit.value = this.unit;
    print.run(gl, to);
  }
}
export { all };
