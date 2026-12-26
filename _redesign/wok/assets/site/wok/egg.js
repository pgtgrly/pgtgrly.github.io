/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The omelette in the pan: poured into smoking oil, puffing at the rim, drawn into curds by the chopsticks.
import * as T from '../kit/three.min.js';
import { rng } from '../kit/shape.js';
import { VEG, onion } from './bits.js';
import { BLISTER, Cloth } from './cloth.js';
import { lit } from './light.js';
import { WOK } from './pan.js';

const WIDE = 11.6; // half the egg's width at most, in centimetres
const BALL = (WOK.rim ** 2 + WOK.deep ** 2) / (2 * WOK.deep);
export const POOL = -6.05; // how high the oil stands

const SHAPE = /* glsl */ `${BLISTER}
const float WIDE = ${WIDE.toFixed(2)}, BALL = ${BALL.toFixed(3)}, MID = ${(BALL - WOK.deep).toFixed(3)}, POOL = ${POOL.toFixed(2)};
const vec2 ALONG = vec2(.9766, -.2149), ACROSS = vec2(.2149, .9766);
uniform float uPour, uDone, uFold, uBoil;
float edge_(float a){ vec2 c = vec2(cos(a), sin(a)); return WIDE * mix(.24, 1., uPour) * (.86 + .07 * sin(a * 2. + 1.) + .045 * sin(a * 3. + .4) + .10 * (vn(vec3(c * 2.6, 3.)) - .5) + .05 * (vn(vec3(c * 9., 7.)) - .5)); }
float floor_(vec2 p){ return MID - sqrt(max(BALL * BALL - dot(p, p), 1.)); }
Egg egg(vec2 p){
  Egg e; float a = atan(p.y, p.x), l = length(p), s = l / edge_(a), inner = smoothstep(.93, .60, s), n1 = fbm(vec3(p * .24, 2.)), n2 = fbm(vec3(p * .62, 5.)), x = dot(p, ALONG), y = dot(p, ACROSS);
  // the rim sets first, the middle last
  float firm = clamp(uDone * 2.1 - (1. - smoothstep(.30, .95, s)) * 1.05 + (n2 - .5) * .5, 0., 1.);
  // the chopsticks come across: behind them the egg lies in curds, in front of them it is still a sheet, and it piles up where they are
  float at_ = mix(-1.25, 1.35, uFold) * WIDE, been = smoothstep(1.6, -1.2, x - at_ + (n1 - .5) * 3.) * inner, wave = exp(-pow((x - at_) / 2.3, 2.)) * inner * smoothstep(0., .12, uFold) * smoothstep(1., .8, uFold);
  vec3 big = curds(vec2(x * .34, y * .20) + n1 * .5), small = curds(vec2(x * .95 + y * .12, y * .70) + 7.); float lump = big.x * 1.25 + small.x * .34, crease = max(smoothstep(.24, .0, big.y), smoothstep(.36, .0, small.y) * .6);
  float h = .26 * smoothstep(1., .72, s) + (.10 + .42 * uDone) * smoothstep(1., .2, s) * (.6 + .8 * n1);
  h += been * (lump * .92 - crease * .16) + wave * (.17 + .55 * big.x * (.4 + .8 * vn(vec3(y * .5, 4., uBoil * .1))) + .22 * small.x);
  h += (1. - been) * inner * firm * (vn(vec3(p * .9, 14.)) - .5) * .35 + firm * (vn(vec3(p * 2.6, 15.)) - .5) * .10;
  // blisters where the oil boils under it, most of them near the rim
  float rim = smoothstep(.55, .84, s), skirt = smoothstep(.84, .92, s); vec3 b1 = blister(p + 3., 1.3, mix(.05, .62, rim) * (1. - skirt), 1., uBoil * .5), b2 = blister(p * 1.02, .58, mix(.12, .85, rim), 2., uBoil * .8), b3 = blister(p, .25, mix(.05, .9, rim), 3., uBoil);
  h += firm * (b1.x * .62 + b2.x * .55 * (1. - .4 * skirt) + b3.x * .6) * (1. - been * .7);
  // the skirt: a thin brown lace, lifted here and there by the oil
  h = mix(h, .05 + firm * (b2.x * .38 + b3.x * .5 + .30 * smoothstep(.45, .85, vn(vec3(cos(a) * 3.2, sin(a) * 3.2, 1.))) * smoothstep(.88, 1., s)), skirt * firm);
  h *= 1. - .6 * (1. - firm) * smoothstep(.9, 1., s); vec2 q = p + ALONG * (been * big.x * .55 - wave * .7);
  e.at = vec3(q.x, max(floor_(q) + .10, POOL - .12 * (1. - s)) + max(h, 0.), q.y);
  float holes = vn(vec3(p * 3.6, 60.)) * .55 + vn(vec3(p * 8.5, 61.)) * .45;
  e.brown = firm * clamp(skirt * (.42 + .75 * vn(vec3(p * 2.2, 30.)) + .35 * b3.z) + rim * smoothstep(.52, .72, fbm(vec3(p * 1.1, 20.))) * .45 + rim * max(b1.z, b2.z) * .50 + been * smoothstep(.62, .78, fbm(vec3(p * .7, 21.))) * .42, 0., 1.);
  e.wet = clamp((1. - firm) + been * crease * 1.1 * (1.25 - uDone * .35) + inner * smoothstep(.34, .60, vn(vec3(p * .36, 40.))) * .85, 0., 1.) * (1. - e.brown);
  e.white = smoothstep(.50, .64, fbm(vec3(x * .42, y * 1.15, 50.) + (n1 - .5) * 2.2)); e.thin = clamp(.14 + .62 * skirt + .22 * rim * max(b1.z, b2.z), 0., 1.);
  if (s > 1. + .05 * (holes - .5) || holes > mix(1.3, .53, smoothstep(.86, 1., s) * firm)) e.thin = 2.;
  return e;
}`;

// something small set down on the egg: it takes its height and its slope from the cloth
const SEATED = /* glsl */ `
uniform sampler2D uAt, uBend; uniform float uSown; attribute vec4 aSeat; attribute vec3 color; varying vec3 vP, vN, vC; varying float vI;
void main(){
  vec3 at = texture2D(uAt, aSeat.xy).xyz, up = normalize(mix(texture2D(uBend, aSeat.xy).xyz, vec3(sin(aSeat.z * 3.), 1., cos(aSeat.z * 5.)), .35)); vec3 x = normalize(cross(up, vec3(cos(aSeat.z), .1, sin(aSeat.z)))), z = cross(x, up); mat3 m = mat3(x, up, z);
  float high = (1. - smoothstep(0., 1., uSown * 1.8 - fract(aSeat.z * 7.7) * .8)) * 22.; vP = at + m * position * aSeat.w + up * .10 + vec3(0., high * high * .05, 0.); vN = m * normal; vC = color; vI = aSeat.z * 9.; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
}`;

const pool = /* glsl */ `
uniform vec3 uEye; varying vec3 vP, vN;
void main(){
  vec3 v = normalize(uEye - vP); float r = length(vP.xz), t = uTime * 1.2; vec3 q = vec3(vP.xz * 1.3, t);
  vec3 n = normalize(vec3((vn(q) - .5) * .14 + (vn(q * 3.7 + 9.) - .5) * .16, 1., (vn(q + 30.) - .5) * .14 + (vn(q * 3.7 + 50.) - .5) * .16));
  float fr = .035 + .965 * pow(1. - max(dot(n, v), 0.), 5.); vec3 to = reflect(-v, n); float deep = clamp(vP.y - (${(BALL - WOK.deep).toFixed(3)} - sqrt(${(BALL * BALL).toFixed(2)} - r * r)), 0., 3.);
  vec3 c = mix(vec3(.045, .030, .020), vec3(.20, .072, .010), smoothstep(0., .8, deep)) * (.35 + 1.1 * lamp(vP, n)); c += uFireCol * vec3(.05, .05, .03) * smoothstep(0., .5, deep);
  gl_FragColor = vec4(c + room(to, .05) * fr * 1.5, 1.);
}`;

// each bubble swells, goes, and comes again a little further on
const RISE = /* glsl */ `
attribute vec4 aBub; uniform float uTime, uPour, uDone; varying vec3 vP, vN; varying float vI;
void main(){
  float life = fract(uTime * (.35 + .5 * fract(aBub.w * 7.3)) + aBub.w), grown = smoothstep(0., .5, life) * (1. - smoothstep(.94, 1., life)) * smoothstep(.0, .25, uDone + aBub.w * .1);
  float d = aBub.y * mix(.24, 1., uPour) + aBub.z * .0; vec3 at = vec3(cos(aBub.x) * d, ${(POOL + 0.01).toFixed(2)}, sin(aBub.x) * d); vN = normal; vP = at + position * vec3(1., .85, 1.) * aBub.z * grown; vI = aBub.w; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
}`;
const bubble = /* glsl */ `
uniform vec3 uEye; varying vec3 vP, vN; varying float vI;
void main(){
  vec3 v = normalize(uEye - vP), n = normalize(vN); float nv = max(dot(n, v), 0.), rim = pow(1. - nv, 2.2), fr = .04 + .96 * pow(1. - nv, 4.); vec3 c = room(reflect(-v, n), .03) * (fr + .02) + room(normalize(reflect(-v, -n) + vec3(0., .4, 0.)), .05) * .045;
  vec3 h = normalize(uKey + v); c += uKeyCol * pow(max(dot(n, h), 0.), 500.) * 3.; c += vec3(1., .62, .20) * rim * .42 + vec3(1., .66, .27) * lamp(vP, uKey) * uKeyCol * (.05 + .22 * rim * max(dot(n, uKey) * .5 + .5, 0.));
  gl_FragColor = vec4(c, .16 + .54 * rim);
}`;

// the shader's noise, worked out here too
const part = (v) => v - Math.floor(v);
function hash(x, y, z) {
  [x, y, z] = [part(x * 0.1031), part(y * 0.103), part(z * 0.0973)];
  const d = x * (y + 33.33) + y * (z + 33.33) + z * (x + 33.33);
  return part((x + y + 2 * d) * (z + d));
}
function soft(x, y, z) {
  const i = [x, y, z].map(Math.floor),
    f = [x - i[0], y - i[1], z - i[2]].map((v) => v * v * (3 - 2 * v));
  let sum = 0;
  for (let c = 0; c < 8; c++) {
    const o = [c & 1, (c >> 1) & 1, c >> 2];
    sum += hash(i[0] + o[0], i[1] + o[1], i[2] + o[2]) * o.reduce((w, v, k) => w * (v ? f[k] : 1 - f[k]), 1);
  }
  return sum;
}
// where the edge of the whole omelette is in this direction: the same sum as in the shader
export function edge(a) {
  const c = Math.cos(a),
    s = Math.sin(a);
  return (
    WIDE *
    (0.86 +
      0.07 * Math.sin(a * 2 + 1) +
      0.045 * Math.sin(a * 3 + 0.4) +
      0.1 * (soft(c * 2.6, s * 2.6, 3) - 0.5) +
      0.05 * (soft(c * 9, s * 9, 7) - 0.5))
  );
}

export class Omelette {
  constructor(eye) {
    this.own = { uPour: { value: 1 }, uDone: { value: 1 }, uFold: { value: 1 }, uBoil: { value: 0 } };
    this.sown = { value: 1 };
    this.cloth = new Cloth(eye, SHAPE, this.own, { wide: WIDE * 1.02, fine: 0.3 });
    this.group = new T.Group();
    const flat =
        'varying vec3 vP, vN; void main(){ vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vN = vec3(0., 1., 0.); gl_Position = projectionMatrix * viewMatrix * p; }',
      oil = new T.Mesh(
        new T.CircleGeometry(Math.sqrt(BALL ** 2 - (BALL - WOK.deep - POOL) ** 2), 120).rotateX(-Math.PI / 2),
        lit(flat, pool, { uEye: eye }),
      );
    oil.position.y = POOL;
    this.group.add(this.cloth.mesh, oil);
    this.foam(eye);
    this.sprinkle(eye);
  }
  // rings of spring onion that lie on the egg and ride with it
  sprinkle(eye) {
    const g = new T.InstancedBufferGeometry(),
      from = onion(),
      r = rng(31),
      n = 24,
      seat = new Float32Array(n * 4);
    g.index = from.index;
    for (const k of ['position', 'normal', 'color']) g.setAttribute(k, from.attributes[k]);
    for (let i = 0; i < n; i++) {
      const a = r() * 6.2832,
        d = 0.1 + 0.6 * Math.sqrt(r());
      seat.set(
        [0.5 + (Math.cos(a) * d) / 2.04, 0.5 + (Math.sin(a) * d) / 2.04, r() * 6.28, 0.6 + r() * 0.4],
        i * 4,
      );
    }
    g.setAttribute('aSeat', new T.InstancedBufferAttribute(seat, 4));
    g.instanceCount = n;
    const u = { ...this.cloth.maps, uSown: this.sown },
      m = new T.Mesh(g, lit(SEATED, VEG, { ...u, uEye: eye }, { side: T.DoubleSide }));
    m.frustumCulled = false;
    m.userData.shadow = new T.ShaderMaterial({
      uniforms: u,
      vertexShader: SEATED,
      fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }',
      side: T.DoubleSide,
    });
    this.group.add(m);
  }
  // small bubbles crowding round the edge, where water meets the oil
  foam(eye) {
    const r = rng(77),
      n = 2200,
      dome = new T.SphereGeometry(1, 12, 6, 0, 6.2832, 0, 1.75),
      g = new T.InstancedBufferGeometry(),
      bub = new Float32Array(n * 4);
    g.index = dome.index;
    for (const k of ['position', 'normal']) g.setAttribute(k, dome.attributes[k]);
    for (let i = 0; i < n; i++) {
      const a = r() * 6.2832,
        crowd = 0.5 + 0.5 * Math.sin(a * 5 + Math.sin(a * 3) * 2),
        away = (r() ** 2.4 * 2.2 - 0.25) * (0.35 + crowd);
      bub.set([a, edge(a) + away, (0.045 + 0.2 * r() ** 3.2) * (away < 0.4 ? 1.2 : 0.8), r()], i * 4);
    }
    g.setAttribute('aBub', new T.InstancedBufferAttribute(bub, 4));
    g.instanceCount = n;
    const m = new T.Mesh(
      g,
      lit(
        RISE,
        bubble,
        { uEye: eye, uPour: this.own.uPour, uDone: this.own.uDone },
        { transparent: true, depthWrite: false },
      ),
    );
    m.frustumCulled = false;
    m.renderOrder = 2;
    this.group.add(m);
  }
  // all from 0 to 1. boil: a slow clock for the blisters
  cook(gl, { pour, done, fold, sown, boil }) {
    this.sown.value = sown;
    this.cloth.cook(gl, { uPour: pour, uDone: done, uFold: fold, uBoil: boil });
  }
}
