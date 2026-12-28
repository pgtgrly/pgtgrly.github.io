/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light at the stall: one hard lamp behind the food on the left, a soft one in front, the fire, a cool sign on the right.
// Every material is lit by the functions in LIGHT, so all the food sits in the same picture. Lengths are centimetres.
import * as T from '../kit/three.min.js';

// how much of the space round a point is filled with noodles. Light has to find its way through it
export const CROWD = { w: 112, h: 72, d: 28, cell: 0.7, x: -39.2, y: -12, z: -9.8 };

export const U = {
  uTime: { value: 0 },
  uKey: { value: new T.Vector3(-0.52, 0.7, -0.46).normalize() },
  uKeyCol: { value: new T.Color(1.0, 0.85, 0.64).multiplyScalar(5.4) },
  uSoft: { value: new T.Vector3(0.3, 0.42, 0.86).normalize() },
  uSoftCol: { value: new T.Color(1.0, 0.88, 0.74).multiplyScalar(0.42) },
  uFireAt: { value: new T.Vector3(0, -3, -20) },
  uFireCol: { value: new T.Color(1.0, 0.34, 0.07).multiplyScalar(3.0) },
  uSign: { value: new T.Vector3(0.86, 0.22, -0.46).normalize() },
  uSignCol: { value: new T.Color(0.2, 0.62, 0.7).multiplyScalar(0.9) },
  uShade: { value: null },
  uShadeM: { value: new T.Matrix4() },
  uCrowd: { value: null },
  uCrowdAt: { value: new T.Vector3(CROWD.x, CROWD.y, CROWD.z) },
  uCrowdSize: {
    value: new T.Vector3(CROWD.w, CROWD.h, CROWD.d).multiplyScalar(CROWD.cell),
  },
};

export const NOISE = /* glsl */ `
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float h1(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
vec3 h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
`;

export const LIGHT = /* glsl */ `
precision highp sampler3D;
uniform float uTime;
uniform vec3 uKey, uKeyCol, uSoft, uSoftCol, uFireAt, uFireCol, uSign, uSignCol, uCrowdAt, uCrowdSize;
uniform sampler2D uShade; uniform mat4 uShadeM; uniform sampler3D uCrowd;
${NOISE}
// a lit panel seen in direction d: how much of it is there, with edges as soft as the surface is rough
float panel(vec3 d, vec3 to, vec2 half_, float turn, float r){
  vec3 x = normalize(cross(vec3(0,1,0), to)), y = cross(to, x); float w = dot(d, to); if (w < .02) return 0.;
  vec2 q = vec2(dot(d, x), dot(d, y)) / w; q = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * q; vec2 e = vec2(.02 + r * .9);
  vec2 s = smoothstep(half_ + e, half_ - e, abs(q)); return s.x * s.y;
}
// what a shiny thing sees when it looks along d
vec3 room(vec3 d, float r){
  vec3 c = mix(vec3(.010,.006,.004), vec3(.030,.018,.012), d.y * .5 + .5), warm = uFireCol / 3.;
  float loss = 1. / (1. + 14. * r * r);
  c += uKeyCol * panel(d, uKey, vec2(.62, .16), .35, r) * 3.6 * loss;
  c += uSoftCol * panel(d, uSoft, vec2(.5, .34), 0., r) * 1.5 * loss;
  c += uSignCol * panel(d, uSign, vec2(.10, .7), .1, r) * 2.4 * loss;
  // two tall strips on the left, as a food photographer sets them: they draw a wet line down anything that hangs
  c += uKeyCol * (panel(d, normalize(vec3(-.90, .04, -.26)), vec2(.24, 1.1), .06, r) * 2.5 + panel(d, normalize(vec3(-.52, .10, .80)), vec2(.20, .75), -.05, r) * 1.25) * loss;
  float low = exp(-pow((d.y + .10) / (.24 + r * .6), 2.)) * smoothstep(-.25 - r, .75, -d.z);
  c += warm * low * (.55 + .9 * vn(vec3(d.x * 7., d.y * 4. - uTime * 1.3, uTime * .5))) * 1.7;
  float a = atan(d.x, -d.z) * 6., i = floor(a), y = d.y - .42 - .05 * cos(a * .8); // the string of bulbs
  c += vec3(1., .62, .26) * smoothstep(.10 + r * .4, .0, length(vec2((fract(a) - .5) * .32, y))) * 5. * loss * loss * smoothstep(.02, .10, r);
  return c;
}
// 1 where the lamp reaches, 0 in shadow
float lamp(vec3 p, vec3 n){
  vec4 s = uShadeM * vec4(p + n * .10, 1.); vec3 q = s.xyz / s.w * .5 + .5; if (any(lessThan(q.xy, vec2(0.))) || any(greaterThan(q.xy, vec2(1.)))) return 1.;
  vec2 px = 1. / vec2(textureSize(uShade, 0)); float t = h1(gl_FragCoord.xy) * 6.283, k = 0.; mat2 m = mat2(cos(t), sin(t), -sin(t), cos(t));
  for (int i = 0; i < 9; i++) { float a = float(i) * 2.4, l = sqrt((float(i) + .5) / 9.) * 2.6; k += step(q.z - .0006, texture(uShade, q.xy + m * vec2(cos(a), sin(a)) * l * px).r); }
  return k / 9.;
}
float crowd(vec3 p){ vec3 q = (p - uCrowdAt) / uCrowdSize; return texture(uCrowd, q).r * step(0., min(min(q.x, q.y), q.z)) * step(max(max(q.x, q.y), q.z), 1.); }
// how open the sky is above a point that faces n
float open_(vec3 p, vec3 n){ return exp(-4.6 * (crowd(p + n * .55) * .9 + crowd(p + n * 1.3) * .8 + crowd(p + n * 2.4) * .5)); }
// how much of the fire's light comes through the food to get here
float through(vec3 p, vec3 to){ float s = 0.; for (int i = 0; i < 4; i++) s += crowd(p + to * (.7 + float(i) * 1.0)); return exp(-s * 1.15); }
float ggx(float nh, float a){ float a2 = a * a, d = nh * nh * (a2 - 1.) + 1.; return a2 / (3.1416 * d * d); }

struct Food { vec3 color; vec3 deep; float wet; float rough; float thin; };
// food: light goes in, comes out somewhere else with more colour, and a wet skin on top throws the lamps back.
// color: at the surface. deep: light that has been through it. wet: how much oil or sauce. thin: 1 lets light right through
vec3 cook(Food f, vec3 p, vec3 n, vec3 v, float occ){
  float lit = lamp(p, n), sky = open_(p, n) * occ, nk = dot(n, uKey), ns = dot(n, uSoft);
  vec3 wrap = vec3(.42, .22, .08), kd = clamp((nk + wrap) / (1. + wrap), 0., 1.);
  vec3 c = f.color * kd * uKeyCol * mix(vec3(lit), vec3(sqrt(lit)), vec3(.34, .13, .03)) * .56;
  vec3 to = uFireAt - p; to.x *= .35; float far = length(to); to /= far; float nf = dot(n, to), get = through(p, to) , reach = 520. / (far * far + 260.);
  c += f.color * uFireCol * clamp((nf + .55) / 1.55, 0., 1.) * sky * reach * .62;
  c += f.color * uSoftCol * clamp((ns + .5) / 1.5, 0., 1.) * mix(sky, 1., .05);
  c += f.color * uSignCol * clamp((dot(n, uSign) + .3) / 1.3, 0., 1.) * sky * .5;
  c += f.color * vec3(.022, .013, .009) * sky;
  // light coming out on our side, from the lamp and from the fire
  float edge = 1. - abs(dot(n, v));
  c += f.deep * uKeyCol * f.thin * (pow(max(dot(-v, uKey), 0.), 2.) * .55 + .14) * (.35 + .65 * edge) * mix(through(p, uKey), lit, .4);
  c += f.deep * uFireCol * f.thin * get * reach * (.30 + .70 * edge) * .62;
  // the wet skin
  float fr = .035 + .965 * pow(1. - max(dot(n, v), 0.), 5.); vec3 r = reflect(-v, n);
  vec3 shine = room(r, f.rough) * min(1., sky * 1.6 + .08); vec3 h = normalize(uKey + v); shine += uKeyCol * lit * ggx(max(dot(n, h), 0.), max(f.rough, .09)) * max(nk, 0.) * .10 / (.04 + max(fr, .04));
  return c * (1. - fr * f.wet) + shine * fr * f.wet * 1.7;
}
// things that are not food: pots, wood, enamel. metal: 0 to 1
vec3 solid(vec3 c, float rough, float metal, vec3 p, vec3 n, vec3 v, float occ){
  float lit = lamp(p, n), sky = open_(p, n) * occ, nv = max(dot(n, v), 0.); vec3 d = c * (1. - metal), o = d * max(dot(n, uKey), 0.) * uKeyCol * lit * .50;
  vec3 to = uFireAt - p; to.x *= .35; float far = length(to); to /= far; o += d * uFireCol * clamp((dot(n, to) + .3) / 1.3, 0., 1.) * sky * 520. / (far * far + 260.) * .5;
  o += d * uSoftCol * clamp((dot(n, uSoft) + .35) / 1.35, 0., 1.) * mix(sky, 1., .1) + d * uSignCol * clamp((dot(n, uSign) + .2) / 1.2, 0., 1.) * sky * .4 + d * vec3(.024, .015, .010) * sky;
  vec3 f0 = mix(vec3(.045), c, metal), fr = f0 + (1. - f0) * pow(1. - nv, 5.) * (1. - rough * .8), h = normalize(uKey + v); o += room(reflect(-v, n), rough) * fr * min(1., sky * 1.5 + .06) * 1.5;
  return o + uKeyCol * lit * ggx(max(dot(n, h), 0.), max(rough, .10)) * max(dot(n, uKey), 0.) * fr * .55;
}
`;

// the shadow of the hard lamp
export class Shade {
  constructor(size = 2048) {
    const d = new T.DepthTexture(size, size, T.UnsignedIntType);
    d.minFilter = d.magFilter = T.NearestFilter;
    this.rt = new T.WebGLRenderTarget(size, size, { depthTexture: d, format: T.RedFormat });
    this.hidden = [];
    this.was = [];
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 200);
    U.uShade.value = d;
  }
  // the ball of space that matters in this shot
  aim(at, radius) {
    const c = this.cam;
    c.left = c.bottom = -radius;
    c.right = c.top = radius;
    c.position.copy(U.uKey.value).multiplyScalar(90).add(at);
    c.up.set(0, 1, 0);
    c.lookAt(at);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    c.matrixWorldInverse.copy(c.matrixWorld).invert();
    U.uShadeM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
  }
  // draw everything that has a `shadow` material
  draw(gl, scene) {
    const { was, hidden } = this;
    // Hidden shots keep their materials. Reuse two flat stacks for the
    // meshes in this shot, instead of a pair of objects per mesh per frame.
    scene.traverseVisible((o) => {
      if (!o.isMesh) return;
      if (o.userData.shadow) {
        was.push(o, o.material);
        o.material = o.userData.shadow;
      } else {
        hidden.push(o);
        o.visible = false;
      }
    });
    gl.setRenderTarget(this.rt);
    gl.clear();
    gl.render(scene, this.cam);
    for (let i = 0; i < was.length; i += 2) was[i].material = was[i + 1];
    for (const o of hidden) o.visible = true;
    was.length = hidden.length = 0;
  }
}

// a material lit by the stall
export const lit = (vertex, fragment, uniforms = {}, more = {}) =>
  new T.ShaderMaterial({
    uniforms: { ...U, ...uniforms },
    vertexShader: vertex,
    fragmentShader: LIGHT + fragment,
    ...more,
  });
