/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Egg as a cloth. Two pictures the size of the sheet say where every part of it is and how done it is. Both are worked out
// from a few numbers (how much is poured, how set, how far folded), so it can cook and it can un-cook.
import * as T from '../kit/three.min.js';
import { NOISE, lit } from './light.js';
import { Pass, target } from './pass.js';

const SIZE = 512, // of the pictures
  GRID = 340; // of the cloth

const VERTEX = /* glsl */ `
uniform sampler2D uAt, uBend; varying vec3 vP, vN; varying vec2 vU; varying float vCav;
void main(){ vec4 p = modelMatrix * vec4(texture2D(uAt, uv).xyz, 1.), b = texture2D(uBend, uv); vP = p.xyz; vN = b.xyz; vCav = b.w; vU = uv; gl_Position = projectionMatrix * viewMatrix * p; }`;

// what a place on the sheet can be: x brown, y raw and wet, z white of egg, w thin (over 1: a hole)
const FRAGMENT = /* glsl */ `
uniform vec3 uEye; uniform sampler2D uSkin; uniform float uWide, uFine; varying vec3 vP, vN; varying vec2 vU; varying float vCav;
SAUCE_HEAD
void main(){
  vec4 k = texture2D(uSkin, vU); if (k.w > 1.02) discard; float brown = max(k.x, 0.), wet = k.y; vec2 q = (vU * 2. - 1.) * uWide;
  vec3 v = normalize(uEye - vP), n = normalize(vN); if (dot(n, v) < 0.) n = -n;
  // pores and tiny bubbles in what has set; what is raw is as smooth as paint
  vec3 g = vec3(vn(vec3(q * 7.5, 1.)), vn(vec3(q * 7.5, 2.)), vn(vec3(q * 7.5, 3.))) + .8 * vec3(vn(vec3(q * 19., 4.)), vn(vec3(q * 19., 5.)), vn(vec3(q * 19., 6.))) - .9; float pore = smoothstep(.70, .82, vn(vec3(q * 9., 9.))) * (1. - wet);
  n = normalize(n + g * mix(.40 * uFine, .035, wet)); pore *= uFine;
  vec3 yolk = mix(vec3(.93, .60, .16), vec3(.95, .72, .32), fbm(vec3(q * .9, 7.))), c = mix(yolk, vec3(.97, .91, .77), k.z * .85 * (1. - brown)); c *= 1. - .22 * pore;
  c = mix(c, mix(vec3(.93, .43, .018), vec3(.96, .84, .58), k.z * .8), wet * .85); // raw: deep yolk, with the white still running through it
  c = mix(c, vec3(.74, .37, .070), smoothstep(.08, .45, brown) * .95); c = mix(c, vec3(.30, .095, .020), smoothstep(.45, 1.0, brown + .3 * (vn(vec3(q * 6., 8.)) - .5)));
  Food f = Food(c, mix(vec3(1., .54, .10), vec3(.85, .28, .035), brown), mix(.50, 1.15, max(wet, smoothstep(.2, .6, brown) * .7)), mix(mix(.40, .24, smoothstep(.2, .7, brown)), .045, wet), min(k.w, 1.));
  SAUCE_BODY
  gl_FragColor = vec4(cook(f, vP, n, v, vCav), 1.);
}`;

export class Cloth {
  // shape: GLSL with `Egg egg(vec2 p)`, p in centimetres on the flat sheet. own: its uniforms. wide: half the sheet
  constructor(eye, shape, own, { wide, sauce = null, fine = 1 } = {}) {
    const HEAD = `${NOISE}\nstruct Egg { vec3 at; float brown, wet, white, thin; };\n${shape}\nvec2 place(vec2 uv){ return (uv * 2. - 1.) * ${wide.toFixed(3)}; }\n`;
    this.own = own;
    this.at = target(SIZE, SIZE, { type: T.FloatType });
    this.skin = target(SIZE, SIZE);
    this.bend = target(SIZE, SIZE);
    this.where = new Pass(HEAD + 'void main(){ gl_FragColor = vec4(egg(place(uv_)).at, 1.); }', own);
    this.done = new Pass(
      HEAD + 'void main(){ Egg e = egg(place(uv_)); gl_FragColor = vec4(e.brown, e.wet, e.white, e.thin); }',
      own,
    );
    // which way each place faces, and how deep in a fold it is
    this.face = new Pass(
      /* glsl */ `uniform sampler2D uAt; const float P = 1. / ${SIZE}.;
      void main(){
        vec3 l = texture2D(uAt, uv_ - vec2(P, 0.)).xyz, r = texture2D(uAt, uv_ + vec2(P, 0.)).xyz, d = texture2D(uAt, uv_ - vec2(0., P)).xyz, u = texture2D(uAt, uv_ + vec2(0., P)).xyz, me = texture2D(uAt, uv_).xyz; vec3 n = normalize(cross(u - d, r - l)); if (n.y < 0. && abs(n.y) > .98) n = -n;
        float occ = 0.; for (int i = 0; i < 24; i++) { float a = float(i) * 2.4, s = sqrt((float(i) + .5) / 24.) * 1.7; vec3 o = texture2D(uAt, uv_ + vec2(cos(a), sin(a)) * s * P * 14.).xyz - me; float len = length(o) + .05; occ += max(dot(o / len, vec3(0., 1., 0.)) - .10, 0.) / (1. + len * .35); }
        gl_FragColor = vec4(n, exp(-occ / 24. * 7.5)); }`,
      { uAt: { value: this.at.texture } },
    );
    const maps = {
      uAt: { value: this.at.texture },
      uBend: { value: this.bend.texture },
      uSkin: { value: this.skin.texture },
    };
    this.maps = maps;
    this.mesh = new T.Mesh(
      new T.PlaneGeometry(2, 2, GRID, GRID),
      lit(
        VERTEX,
        FRAGMENT.replace('SAUCE_HEAD', sauce?.head ?? '').replace('SAUCE_BODY', sauce?.body ?? ''),
        { ...own, ...maps, uEye: eye, uWide: { value: wide }, uFine: { value: fine } },
        { side: T.DoubleSide },
      ),
    );
    this.mesh.userData.shadow = new T.ShaderMaterial({
      uniforms: maps,
      vertexShader: VERTEX,
      fragmentShader:
        'uniform sampler2D uSkin; varying vec2 vU; void main(){ if (texture2D(uSkin, vU).w > 1.02) discard; gl_FragColor = vec4(1.); }',
      side: T.DoubleSide,
    });
    this.mesh.frustumCulled = false;
  }
  cook(gl, set) {
    for (const k in set) this.own[k].value = set[k];
    this.where.draw(gl, this.at);
    this.done.draw(gl, this.skin);
    this.face.draw(gl, this.bend);
  }
}

// a heap of round blisters over a place. x: height, y: which one, z: how near its middle
export const BLISTER = /* glsl */ `
vec3 blister(vec2 p, float cell, float some, float seed, float alive){
  vec2 i = floor(p / cell), f = p / cell - i; vec3 best = vec3(0.);
  for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) {
    vec2 o = vec2(a, b); vec3 r = h3(vec3(i + o, seed)); if (r.z > some) continue; float k = fract(r.z * 37.7), R = (.16 + .34 * k) * (.72 + .28 * sin(alive * (1.4 + 2. * k) + r.x * 6.3)), d = length(o + .2 + .6 * r.xy - f) / R;
    if (d < 1.) { float h = sqrt(1. - d * d) * R * cell; if (h > best.x) best = vec3(h, fract(r.x * 91.7), 1. - d); }
  }
  return best;
}
// soft curds, pressed together. x: height, y: how far from a crease, z: which
vec3 curds(vec2 q){
  q += vec2(vn(vec3(q * 1.1, 1.)), vn(vec3(q * 1.1, 2.))) * .9 - .45; vec2 i = floor(q), f = q - i; float a = 9., b = 9., id = 0.;
  for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) { vec2 o = vec2(x, y); vec3 r = h3(vec3(i + o, 31.)); vec2 g = o + .5 + .42 * (r.xy * 2. - 1.) - f; float d = length(g * vec2(1., .85 + .4 * r.z)); if (d < a) { b = a; a = d; id = r.z; } else b = min(b, d); }
  // at a crease both sides must be equally high, or the cloth tears there
  return vec3(sqrt(max(1. - a * a * .84, 0.)) * mix(.80, .62 + .6 * id, smoothstep(0., .34, b - a)), b - a, id);
}
`;
