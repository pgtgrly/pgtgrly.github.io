/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the strands look like: tubes made in the vertex shader, glossy, a little see-through, with sauce running along them.
// Also keeps the block of numbers that says how crowded the space is, so that light can be lost inside a bundle.
import * as T from '../kit/three.min.js';
import { CROWD, U, lit } from './light.js';

const ALONG = 72; // pieces along a strand
const ROUND = 7; // points across the half that faces us

const PLACE = /* glsl */ `
uniform sampler2D uAt; uniform float uLinks;
vec4 link(float i){ return texelFetch(uAt, ivec2(int(clamp(i, 0., uLinks - 1.)), gl_InstanceID), 0); }
// a smooth curve through the links, and its direction
void along(float t, out vec4 p, out vec3 dir){
  float x = t * (uLinks - 1.), i = min(floor(x), uLinks - 2.), f = x - i; vec4 a = link(i - 1.), b = link(i), c = link(i + 1.), d = link(i + 2.);
  if (i < .5) a.xyz = 2. * b.xyz - c.xyz; if (i > uLinks - 2.5) d.xyz = 2. * c.xyz - b.xyz;
  vec3 A = -.5 * a.xyz + 1.5 * b.xyz - 1.5 * c.xyz + .5 * d.xyz, B = a.xyz - 2.5 * b.xyz + 2. * c.xyz - .5 * d.xyz, C = .5 * (c.xyz - a.xyz);
  p = vec4(((A * f + B) * f + C) * f + b.xyz, mix(b.w, c.w, f)); dir = normalize((3. * A * f + 2. * B) * f + C + vec3(1e-5, 0., 0.));
}
`;
const vertex = /* glsl */ `
precision highp float; precision highp sampler2D;
${PLACE}
uniform vec3 uEye; uniform float uFlat; // uFlat: 1 when the eye is a lamp, far away, and uEye is a direction
varying vec3 vP, vN, vT; varying vec3 vS;
void main(){
  float t = position.x, a = position.y * 1.5708; vec4 p; vec3 dir; along(t, p, dir);
  vec3 to = normalize(mix(uEye - p.xyz, uEye, uFlat)), side = normalize(cross(dir, to)), up = cross(side, dir);
  float seed = float(gl_InstanceID), tip = smoothstep(0., .008, t) * smoothstep(1., .992, t);
  // no two are rolled quite the same, and none is even all the way
  float r = p.w * (1. + .10 * sin(t * 23. + seed * 1.7) + .07 * sin(t * 61. + seed * 4.1)) * mix(.72, 1., tip);
  vec3 n = side * sin(a) + up * cos(a); vP = p.xyz + n * r; vN = n; vT = dir; vS = vec3(t, a, seed);
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
}`;
const fragment = /* glsl */ `
uniform vec3 uEye; varying vec3 vP, vN, vT, vS; uniform float uSauce;
void main(){
  vec3 v = normalize(uEye - vP), t = normalize(vT), n = normalize(vN); n = normalize(n - t * dot(n, t));
  float s = vS.z, run = vS.x * 34. + s * 7.3;
  // the skin: faint ridges along it from the pulling, and a few flat places
  float ridge = vn(vec3(run * .30, vS.y * 4. + s, s)) - .5, dent = vn(vec3(run * .22, vS.y * 1.4, s * 3.1)) - .5; vec3 side = cross(t, n);
  n = normalize(n + side * (ridge * .22 + dent * .34) + t * (vn(vec3(run * .9, vS.y, s + 9.)) - .5) * .06);
  float oil = smoothstep(.18, .5, vn(vec3(vP * vec3(.55, .8, .55) + s * .05))), film = fbm(vP * .40 + vec3(0., s * .012, 0.)) + .10 * (vn(vec3(run * .9, s, 4.)) - .5), sauce = uSauce * smoothstep(.475, .525, film);
  float thick = smoothstep(.50, .62, film); // it stands thickest in the middle of a patch and thins to amber at the edge
  // sauce hangs on the underside, in beads
  sauce *= mix(.60, 1., smoothstep(.5, -.6, n.y + .5 * (vn(vec3(run * .55, s, 1.)) - .5)));
  n = normalize(mix(n, normalize(normalize(vN) + side * dent * .20), sauce)); // it fills the ridges, so its skin is smooth
  vec3 dough = mix(vec3(.90, .58, .17), vec3(.97, .74, .33), vn(vec3(s * 3.3, run * .10, 0.))); dough *= .90 + .16 * vn(vec3(run * 5., vS.y * 7., s));
  dough = mix(dough, mix(vec3(.46, .125, .014), vec3(.105, .018, .003), thick), sauce * .92);
  Food f = Food(dough, mix(vec3(1., .56, .13), vec3(.62, .13, .015), sauce), mix(.75, 1., oil) + .75 * sauce, mix(mix(.27, .125, oil), .055, sauce), mix(.85, .55, sauce));
  gl_FragColor = vec4(cook(f, vP, n, v, 1.), 1.);
}`;

export class Noodles {
  constructor(strands) {
    this.strands = strands;
    const { most, links } = strands;
    this.tex = new T.DataTexture(strands.at, links, most, T.RGBAFormat, T.FloatType);
    this.tex.minFilter = this.tex.magFilter = T.NearestFilter;
    this.tex.needsUpdate = true;
    const g = new T.InstancedBufferGeometry(),
      pos = [],
      idx = [],
      w = ROUND + 1;
    for (let i = 0; i <= ALONG; i++)
      for (let j = 0; j <= ROUND; j++) pos.push(i / ALONG, (j / ROUND) * 2 - 1, 0);
    for (let i = 0; i < ALONG; i++)
      for (let j = 0; j < ROUND; j++) {
        const a = i * w + j;
        idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
      }
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    this.eye = { value: new T.Vector3() };
    const own = { uAt: { value: this.tex }, uLinks: { value: links }, uSauce: { value: 0.9 } };
    this.sauce = own.uSauce;
    this.mesh = new T.Mesh(
      g,
      lit(vertex, fragment, { ...own, uEye: this.eye, uFlat: { value: 0 } }, { side: T.DoubleSide }),
    );
    this.mesh.userData.shadow = new T.ShaderMaterial({
      uniforms: { ...own, uEye: U.uKey, uFlat: { value: 1 } },
      vertexShader: vertex,
      fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }',
      side: T.DoubleSide,
    });
    this.mesh.frustumCulled = false;
    const { w: cw, h, d } = CROWD;
    this.fill = new Float32Array(cw * h * d);
    this.soft = new Float32Array(cw * h * d);
    this.bytes = new Uint8Array(cw * h * d);
    this.block = new T.Data3DTexture(this.bytes, cw, h, d);
    this.block.format = T.RedFormat;
    this.block.type = T.UnsignedByteType;
    this.block.minFilter = this.block.magFilter = T.LinearFilter;
    this.block.unpackAlignment = 1;
    U.uCrowd.value = this.block;
  }
  // nobody here: nothing stands in the light
  clear() {
    if (!this.full) return;
    this.full = false;
    this.bytes.fill(0);
    this.block.needsUpdate = true;
  }
  // send the strands to the card. crowd: count again how full the space is
  send(eye, crowd = true) {
    this.eye.value.copy(eye);
    this.mesh.geometry.instanceCount = this.strands.count;
    this.tex.needsUpdate = true;
    if (crowd) this.count();
  }
  count() {
    const { fill, soft, bytes, strands: s } = this,
      { w, h, d, cell, x: X, y: Y, z: Z } = CROWD,
      n = s.count * s.links;
    fill.fill(0);
    for (let k = 0; k < n; k++) {
      const i = k * 4,
        r = s.at[i + 3],
        x = (s.at[i] - X) / cell - 0.5,
        y = (s.at[i + 1] - Y) / cell - 0.5,
        z = (s.at[i + 2] - Z) / cell - 0.5,
        a = Math.floor(x),
        b = Math.floor(y),
        c = Math.floor(z);
      if (a < 0 || b < 0 || c < 0 || a > w - 2 || b > h - 2 || c > d - 2) continue;
      const u = x - a,
        v = y - b,
        q = z - c,
        m = (3.14 * r * r * s.rest[(k / s.links) | 0]) / (cell * cell * cell),
        o = (c * h + b) * w + a;
      for (let e = 0; e < 8; e++)
        fill[o + (e & 1) + (e & 2 ? w : 0) + (e & 4 ? w * h : 0)] +=
          m * (e & 1 ? u : 1 - u) * (e & 2 ? v : 1 - v) * (e & 4 ? q : 1 - q);
    }
    // a little softer in every direction
    const blur = (from, to, step) => {
      for (let i = step; i < fill.length - step; i++)
        to[i] = from[i] * 0.5 + (from[i - step] + from[i + step]) * 0.25;
    };
    blur(fill, soft, 1);
    blur(soft, fill, w);
    blur(fill, soft, w * h);
    for (let i = 0; i < soft.length; i++) bytes[i] = Math.min(255, soft[i] * 255);
    this.block.needsUpdate = true;
    this.full = true;
  }
}
