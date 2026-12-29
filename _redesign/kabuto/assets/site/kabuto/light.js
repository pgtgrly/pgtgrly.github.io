/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light: one flame, its soft shadows, and the dark room that polished lacquer reflects.
// Everything here is in millimetres. The flame is a small upright shape, so highlights stretch and shadows soften with distance.
import * as T from '../kit/three.min.js';

const SHADOW_SIZE = document.documentElement.hasAttribute('data-low-power')
  ? 768
  : Math.min(innerWidth, innerHeight) < 620
    ? 1280
    : 2048;
const NEAR = 12;
const FAR = 2400;
export const OWN = 1; // the layer for what the flame itself does not see: its candle
const WIDE = 112; // degrees the flame's own view covers

export class Flame {
  constructor() {
    this.cam = new T.PerspectiveCamera(WIDE, 1, NEAR, FAR);
    this.map = new T.WebGLRenderTarget(SHADOW_SIZE, SHADOW_SIZE, {
      depthTexture: new T.DepthTexture(SHADOW_SIZE, SHADOW_SIZE, T.UnsignedIntType),
    });
    this.blank = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    this.blank.needsUpdate = true;
    this.at = new T.Vector3(-160, 80, 220);
    this.aim = new T.Vector3();
    this.power = 1;
    // shared by every material in the scene
    this.uniforms = {
      uFlame: { value: this.at },
      uFlameC: { value: new T.Vector3() },
      uFlameM: { value: new T.Matrix4() },
      tFlame: { value: this.blank },
      uShadowPass: { value: 0 },
      uScreen: { value: 1 },
      uDawn: { value: 0 },
      uTime: { value: 0 },
    };
  }
  // draw the scene as the flame sees it. dress(cam, high, dark) makes everything as plain as it looks from there
  cast(renderer, scene, dress) {
    const { cam, uniforms: u } = this;
    cam.position.copy(this.at);
    cam.lookAt(this.aim);
    cam.updateMatrixWorld();
    cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    u.uFlameM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    u.uFlameC.value.set(1, 0.66, 0.36).multiplyScalar(this.power);
    u.tFlame.value = this.blank;
    u.uShadowPass.value = 1;
    dress(cam, SHADOW_SIZE, true);
    renderer.setRenderTarget(this.map);
    renderer.clear();
    renderer.render(scene, cam);
    u.uShadowPass.value = 0;
    u.tFlame.value = this.map.depthTexture;
  }
}

const f = (n) => n.toFixed(4);
export const LIGHT = /* glsl */ `
uniform vec3 uFlame, uFlameC;
uniform mat4 uFlameM;
uniform sampler2D tFlame;
uniform float uShadowPass, uScreen, uDawn, uTime;
const float PI = 3.14159265;

float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  vec2 a = i.xy + i.z * vec2(37., 17.), b = a + vec2(37., 17.);
  return mix(mix(mix(hash(a), hash(a + vec2(1, 0)), f.x), mix(hash(a + vec2(0, 1)), hash(a + 1.), f.x), f.y),
             mix(mix(hash(b), hash(b + vec2(1, 0)), f.x), mix(hash(b + vec2(0, 1)), hash(b + 1.), f.x), f.y), f.z);
}
float fbm(vec3 p) { return noise(p) * .5 + noise(p * 2.03 + 7.) * .25 + noise(p * 4.1 + 3.) * .125 + noise(p * 8.3) * .0625; }
float dither() { return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); }

float depthOf(vec2 uv) { return ${f(NEAR * FAR)} / (${f(FAR)} - texture2D(tFlame, uv).x * ${f(FAR - NEAR)}); }

// how much of the flame a point can see: sharp where things touch, soft further away
float seen(vec3 p, vec3 n) {
  float far = distance(uFlame, p);
  vec4 q = uFlameM * vec4(p + n * (.5 + .0035 * far), 1.);
  if (q.w <= 0.) return 1.;
  vec2 uv = q.xy / q.w * .5 + .5;
  if (uv.x < .002 || uv.y < .002 || uv.x > .998 || uv.y > .998) return 1.;
  const float flame = 7., onMap = ${f(0.5 / Math.tan((WIDE * Math.PI) / 360))};
  float z = q.w - .4 - .0015 * far, turn = dither() * 6.283, near = 0., hits = 0.;
  float reach = min(flame * onMap * (z - ${f(NEAR)}) / (z * ${f(NEAR)}), .035);
  for (int i = 0; i < 12; i++) {
    float a = turn + float(i) * 2.39996, r = sqrt((float(i) + .5) / 12.) * reach;
    float d = depthOf(uv + vec2(cos(a), sin(a)) * r);
    if (d < z) { near += d; hits += 1.; }
  }
  if (hits < .5) return 1.;
  near /= hits;
  float wide = clamp(flame * (z - near) / near * onMap / z, .00035, .03), s = 0.;
  for (int i = 0; i < 20; i++) {
    float a = turn + float(i) * 2.39996, r = sqrt((float(i) + .5) / 20.) * wide;
    s += step(z, depthOf(uv + vec2(cos(a), sin(a)) * r));
  }
  return s / 20.;
}

// the light that arrives from the flame, before the surface's own angle
vec3 arrives(vec3 p) { vec3 l = uFlame - p; return uFlameC * (40000. / (dot(l, l) + 900.)); }

// what a mirror would show: a black room, a paper screen with its lattice and faint moonlight, a warm floor,
// and the smoky air that glows round the flame
vec3 room(vec3 p, vec3 d, float rough) {
  float soft = .10 + rough * .9, near = 1. - max(dot(d, normalize(uFlame - p)), 0.);
  vec3 c = mix(vec3(.0035, .0028, .0024), vec3(.03, .015, .007), smoothstep(.3, -.9, d.y));
  if (d.x > .05) {
    vec2 q = vec2(d.z, d.y) / d.x - vec2(.75, .25);
    vec2 e = smoothstep(vec2(1.05, .95) + soft, vec2(1.05, .95) - soft, abs(q));
    vec2 bar = abs(fract(q * vec2(1.6, 2.1)) - .5);
    float lattice = mix(1., smoothstep(.02, .09, min(bar.x, bar.y)), .8 * smoothstep(.35, .1, rough));
    c += vec3(.24, .27, .33) * uScreen * e.x * e.y * lattice;
  }
  c += arrives(p) * (.34 * exp(-near * near * 60.) + .10 * exp(-near * 7.));
  return c;
}

// daylight coming through the paper behind everything: it only catches edges
vec3 dawn(vec3 n, vec3 v) { return vec3(.62, .72, .95) * uDawn * pow(1. - max(dot(n, v), 0.), 2.5) * smoothstep(.55, -.5, n.z); }

float ggx(float nh, float a) { float k = nh * nh * (a * a - 1.) + 1.; return a * a / (PI * k * k); }
// the flame seen in a shiny surface: an upright shape, not a dot
float glint(vec3 p, vec3 n, vec3 v, float rough) {
  vec3 r = reflect(-v, n), a = uFlame + vec3(0., -9., 0.) - p, ab = vec3(0., 30., 0.);
  float rb = dot(r, ab), t = clamp((dot(r, a) * rb - dot(ab, a)) / (dot(ab, ab) - rb * rb), 0., 1.);
  vec3 l = a + ab * t, c = dot(l, r) * r - l;
  l += c * clamp(5. / length(c), 0., 1.);
  float far = length(l);
  l /= far;
  float al = rough * rough, norm = al / clamp(al + 9. / (2. * far), 0., 1.);
  float nl = max(dot(n, l), 0.), nv = max(dot(n, v), .05), k = al * .5 + .02;
  return ggx(max(dot(n, normalize(l + v)), 0.), al) * norm * norm * nl / ((nl * (1. - k) + k) * (nv * (1. - k) + k) * 4.);
}
float fresnel(float c, float f0) { return f0 + (1. - f0) * pow(1. - c, 5.); }
`;
