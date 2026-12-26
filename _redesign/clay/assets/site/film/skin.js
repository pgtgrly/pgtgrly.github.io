/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The skin of the clay: a tile of thumb prints, grown on the graphics card once, at the start.
// A print starts as specks. The ridges grow out of them along the lines a real finger has (a loop, a whorl, an arch),
// so they fork and end where real ones do. Then a few dozen prints are pressed into the tile, one over the other.
// The tile holds: slope across, slope up, height, and how freshly a finger has been there.
import * as T from '../kit/three.min.js';
import { rng } from '../kit/shape.js';

const QUAD = new T.PlaneGeometry(2, 2),
  EYE = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  flat = 'out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export const PRINT = 256; // one print, in pixels. There are four in the sheet
export const SPAN = 1.25; // how much of the world one tile covers

export function pass(fragmentShader, uniforms, more = {}) {
  const m = new T.ShaderMaterial({
    glslVersion: '300 es',
    vertexShader: flat,
    fragmentShader: 'precision highp float; in vec2 vUv; out vec4 o;\n' + fragmentShader,
    uniforms,
    depthTest: false,
    depthWrite: false,
    ...more,
  });
  const mesh = new T.Mesh(QUAD, m);
  mesh.frustumCulled = false;
  const scene = new T.Scene();
  scene.add(mesh);
  const run = (gl, target) => {
    gl.setRenderTarget(target);
    gl.render(scene, EYE);
  };
  return { m, u: uniforms, run, mesh, scene };
}
export const target = (w, h, more = {}) =>
  new T.WebGLRenderTarget(w, h, {
    type: T.HalfFloatType,
    format: T.RGBAFormat,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
    depthBuffer: false,
    ...more,
  });

const NOISE = `
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float tiled(vec2 p, float n) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(mod(i, n)), h21(mod(i + vec2(1, 0), n)), f.x), mix(h21(mod(i + vec2(0, 1), n)), h21(mod(i + 1., n)), f.x), f.y); }
float cloud(vec2 p, float n) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * tiled(p * n, n); n *= 2.; a *= .5; p += .37; } return s; }`;

// ridges: every step looks along the ridge and across it, and keeps what fits
const GROW = `
uniform sampler2D was; uniform float first;
${NOISE}
float arg(vec2 v) { return atan(v.y, v.x); }
void main() {
  vec2 cell = floor(vUv * 2.), p = fract(vUv * 2.) * 2. - 1.; float id = cell.x + cell.y * 2.;
  if (first > .5) { o = vec4(h21(floor(gl_FragCoord.xy / 2.)) * 2. - 1.); return; }
  p.x *= .82;
  float a;
  if (id < .5) a = .5 * (arg(p - vec2(.02, .12)) - arg(p - vec2(.62, -.72))) + .35;                                                   // a loop
  else if (id < 1.5) a = .5 * (arg(p - vec2(.0, .2)) + arg(p - vec2(.03, -.12)) - arg(p - vec2(-.72, -.78)) - arg(p - vec2(.74, -.8))); // a whorl
  else if (id < 2.5) a = .5 * (arg(p - vec2(-.04, .06)) - arg(p - vec2(-.66, -.66))) - 1.2;                                           // a loop the other way
  else a = atan(-1.5 * exp(-3. * p.y * p.y) * sin(p.x * 3.) * .8);                                                                    // an arch
  vec2 along = vec2(cos(a), sin(a)), across = vec2(-along.y, along.x), px = 1. / vec2(textureSize(was, 0));
  float period = 8.6 + .9 * sin(p.x * 3. + id) , sum = 0.;
  for (int j = -6; j <= 6; j++) for (int i = -4; i <= 4; i++) {
    float x = float(j) * 1.15, y = float(i) * 1.6;
    float w = exp(-x * x / 26. - y * y / 18.) * cos(6.2832 * x / period);
    vec2 q = vUv + (across * x + along * y) * px;
    sum += w * texture(was, clamp(q, cell * .5 + .004, cell * .5 + .496)).r;
  }
  o = vec4(clamp(sum * .55, -1., 1.));
}`;

const STAMP_V = `
in vec4 place; in vec4 how; out vec2 vP; out vec2 vQ; flat out vec4 vHow;
void main() {
  float c = cos(place.z), s = sin(place.z);
  vec2 q = position.xy * vec2(.84, 1.) * place.w;
  vP = position.xy; vHow = how; vQ = position.xy;
  gl_Position = vec4((place.xy + mat2(c, s, -s, c) * q) * 2. - 1., 0., 1.);
}`;
const STAMP_F = `
precision highp float; in vec2 vP; flat in vec4 vHow; uniform sampler2D prints; out vec4 o;
${NOISE}
void main() {
  // how.x which print, how.y how hard, how.z dragged sideways, how.w a number of its own
  float e = length(vP * vec2(1., .94)), rag = (cloud(vP * .5 + vHow.w, 8.) - .5) * .5;
  float on = 1. - smoothstep(.62, .94, e + rag);
  if (on < .003) discard;
  vec2 cell = vec2(mod(vHow.x, 2.), floor(vHow.x * .5)), q = vP * .5 + .5;
  q.y = mix(q.y, .5 + (q.y - .5) * .12, vHow.z);
  float r = texture(prints, (cell + clamp(q, .02, .98)) * .5).r;
  float worn = smoothstep(.18, .62, cloud(vP * .4 + vHow.w * 3.1, 6.));
  r = (r * .5 + .5) * mix(.25, 1., worn);
  o = vec4(r * vHow.y, -(1. - e * e) * vHow.y, vHow.y * worn, on * .96);
}`;

// how high the clay is at every point of the tile
const RISE = `
uniform sampler2D pressed;
${NOISE}
float scratch(vec2 p, float n, float a) { float c = cos(a), s = sin(a); vec2 q = p * n; vec2 i = floor(q), f = fract(q) - .5; float r = h21(mod(i, n) + 7.);
  if (r > .16) return 0.; float t = r * 39.27 + a; f = mat2(cos(t), sin(t), -sin(t), cos(t)) * f; return smoothstep(.012, .0, abs(f.y + sin(f.x * 5.) * .04)) * smoothstep(.42, .2, abs(f.x)); }
void main() {
  vec2 p = vUv; vec4 s = texture(pressed, p); float ridge = s.r, scoop = s.g;
  float grain = (cloud(p, 64.) - .5) * .5, lump = (cloud(p + .3, 7.) - .5);
  float pit = smoothstep(.79, .9, tiled(p * 150., 150.)) * smoothstep(.45, .65, tiled(p * 9., 9.));
  float nick = scratch(p, 5., .3) + scratch(p + .43, 7., 1.9);
  o = vec4((ridge * .0011 + scoop * .0052 + grain * .0011 + lump * .006 - pit * .0014 - nick * .0022) * 64.);   // in units of the world, 64 times too big
}`;
const FINISH = `
uniform sampler2D pressed, rise; uniform vec2 px; uniform float world;
${NOISE}
void main() {
  float a = texture(rise, vUv - vec2(px.x, 0.)).r, b = texture(rise, vUv + vec2(px.x, 0.)).r, c = texture(rise, vUv - vec2(0., px.y)).r, d = texture(rise, vUv + vec2(0., px.y)).r;
  vec2 slope = vec2(b - a, d - c) / (128. * px * world);
  vec4 s = texture(pressed, vUv); float ridge = s.r;
  float pit = smoothstep(.79, .9, tiled(vUv * 150., 150.)) * smoothstep(.45, .65, tiled(vUv * 9., 9.));
  o = vec4(clamp(slope * .7 + .5, 0., 1.), clamp(.62 + ridge * .5 - .25 * s.b - pit * .4, 0., 1.), clamp(s.b, 0., 1.));
}`;

// tell(ms) is asked how big the tile should be and how long the ridges may grow, once it is known how fast the first few steps went
export function skin(gl, tell = () => [2048, 15], seed = 4) {
  const old = gl.getRenderTarget(),
    began = performance.now(),
    r = rng(seed);
  let a = target(PRINT * 2, PRINT * 2),
    b = target(PRINT * 2, PRINT * 2);
  const grow = pass(GROW, { was: { value: null }, first: { value: 1 } });
  let size = 0,
    steps = 5;
  for (let i = 0; i < steps; i++) {
    grow.u.first.value = i ? 0 : 1;
    grow.u.was.value = b.texture;
    grow.run(gl, a);
    [a, b] = [b, a];
    if (i === 3) [size, steps] = tell(pace(gl, began));
  }
  // the presses, each drawn again on the other side where it crosses the edge
  const place = [],
    how = [];
  for (let i = 0; i < 58; i++) {
    const x = r(),
      y = r(),
      turn = r() * 6.283,
      big = 0.088 + r() * 0.03,
      H = [Math.floor(r() * 4), 0.35 + r() * 0.65, r() < 0.12 ? 0.35 + r() * 0.3 : 0, r() * 10];
    for (let u = -1; u <= 1; u++)
      for (let v = -1; v <= 1; v++) {
        if (x + u < -0.15 || x + u > 1.15 || y + v < -0.15 || y + v > 1.15) continue;
        place.push(x + u, y + v, turn, big);
        how.push(...H);
      }
  }
  const g = new T.InstancedBufferGeometry();
  g.index = QUAD.index;
  g.setAttribute('position', QUAD.attributes.position);
  g.setAttribute('place', new T.InstancedBufferAttribute(new Float32Array(place), 4));
  g.setAttribute('how', new T.InstancedBufferAttribute(new Float32Array(how), 4));
  g.instanceCount = place.length / 4;
  const stamps = new T.Mesh(
      g,
      new T.ShaderMaterial({
        glslVersion: '300 es',
        vertexShader: STAMP_V,
        fragmentShader: STAMP_F,
        uniforms: { prints: { value: b.texture } },
        depthTest: false,
        depthWrite: false,
        transparent: true,
        side: T.DoubleSide,
      }),
    ),
    tiled = { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping },
    pressed = target(size, size, tiled),
    rise = target(size, size, tiled);
  stamps.frustumCulled = false;
  const scene = new T.Scene();
  scene.add(stamps);
  gl.setRenderTarget(pressed);
  gl.setClearColor(0x000000, 0);
  gl.clear();
  gl.render(scene, EYE);
  const out = new T.WebGLRenderTarget(size, size, {
    type: T.UnsignedByteType,
    wrapS: T.RepeatWrapping,
    wrapT: T.RepeatWrapping,
    minFilter: T.LinearMipmapLinearFilter,
    magFilter: T.LinearFilter,
    generateMipmaps: true,
    depthBuffer: false,
    anisotropy: 4,
  });
  pass(RISE, { pressed: { value: pressed.texture } }).run(gl, rise);
  pass(FINISH, {
    pressed: { value: pressed.texture },
    rise: { value: rise.texture },
    px: { value: new T.Vector2(1 / size, 1 / size) },
    world: { value: SPAN },
  }).run(gl, out);
  gl.setRenderTarget(old);
  pressed.dispose();
  rise.dispose();
  a.dispose();
  b.dispose();
  return out.texture;
}

// how long the graphics card took over everything since `from`, in thousandths of a second. Asking for a pixel makes it finish
function pace(gl, from) {
  const x = gl.getContext();
  gl.setRenderTarget(null);
  x.readPixels(0, 0, 1, 1, x.RGBA, x.UNSIGNED_BYTE, new Uint8Array(4));
  return performance.now() - from;
}
