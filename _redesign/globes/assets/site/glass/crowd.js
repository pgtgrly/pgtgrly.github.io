/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Many globes at once. Their tiny, lit interiors share a single sheet;
// the glass in front of it, with its mirror of the room, is worked out for every globe in every frame.
import * as T from '../kit/three.min.js';
import { MIRROR, ROOM, WATER } from './optics.js';
import { light } from './mini.js';

const vertexShader = `attribute vec4 at, own; uniform vec2 uGrid; uniform vec3 uAway; varying vec3 vP; varying vec4 vC; varying vec4 vOwn; varying vec2 vCell; varying vec3 vF, vR, vU; varying float vT; varying vec2 vPz;
void main(){
  vPz = vec2(projectionMatrix[2][2], projectionMatrix[3][2]); vec3 c = (modelMatrix * vec4(at.xyz, 1.)).xyz; float R = at.w * (1. + .1 * own.w); vec3 to = c - cameraPosition; float D = max(length(to), R * 1.05); vF = to / D; vR = normalize(cross(vF, vec3(0., 1., 0.))); vU = cross(vR, vF);
  float s = R * D / sqrt(D * D - R * R) * 1.06; vP = c + (vR * position.x + vU * position.y) * s; vC = vec4(c, R); vOwn = own; vT = R / sqrt(D * D - R * R);
  float n = own.x; vCell = vec2(mod(n, uGrid.x), floor(n / uGrid.x)); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
}`;
// own: which square, how lit, whether its square is painted yet, how recently it was tapped
const fragmentShader = `varying vec3 vP; varying vec4 vC, vOwn; varying vec2 vCell; varying vec3 vF, vR, vU; varying float vT; varying vec2 vPz; uniform sampler2D uSheet; uniform vec2 uGrid; uniform vec3 uAway; uniform float uDark, uTime; ${ROOM}${MIRROR}
void main(){
  vec3 d = normalize(vP - cameraPosition), E = cameraPosition - vC.xyz; float R = vC.w, b = dot(E, d), q = sqrt(max(0., dot(E, E) - b * b)); float a = clamp((R - q) / max(fwidth(q), 1e-5) + .5, 0., 1.); if (a <= 0.) discard;
  float h = max(0., R * R - q * q); float z = -dot(d * (-b - sqrt(h)), vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])); gl_FragDepth = clamp((-vPz.x * z + vPz.y) / z * .5 + .5, 0., 1.);
  vec3 n = normalize(E + d * (-b - sqrt(h))); float c = -dot(n, d), k = mirror(c);
  vec2 u = vec2(dot(d, vR), dot(d, vU)) / dot(d, vF) / vT * .5;
  vec2 cell = (vCell + .5 + clamp(u * .97, -.47, .47)) / uGrid;
  vec2 e = min(fwidth(cell) * .25, .014 / uGrid);
  vec3 pic = (texture2D(uSheet, cell + e).rgb + texture2D(uSheet, cell - e).rgb + texture2D(uSheet, cell + vec2(e.x, -e.y)).rgb + texture2D(uSheet, cell + vec2(-e.x, e.y)).rgb) * .25;
  pic *= pic * pic * 6.; // the archive stores the cube root of linear light
  // In distant glass, the occasional flurry needs no extra scene or map.
  float gust = max(vOwn.w, smoothstep(.97, 1., sin(vOwn.x * 61.4 + uTime * .47)));
  if (gust > .01) {
    vec2 grain = u * 8. + vec2(.15 * sin(uTime + u.y * 12.), uTime * .83);
    vec2 corner = floor(grain);
    float phase = fract(dot(corner, vec2(.382, .721)) + vOwn.x * .71);
    float flake = length(fract(grain) - vec2(.25 + phase * .5, .5));
    pic += vec3(1., .86, .66) * gust * phase * (1. - smoothstep(.02, .125, flake));
  }
  // still empty: only water, and the room upside down in it
  vec3 r = refract(d, n, 1. / ${WATER}); vec3 p = n * R, g = p - r * 2. * dot(p, r); vec3 m = -g / R; vec3 o = refract(r, m, ${WATER}); if (dot(o, o) < .01) o = reflect(r, m);
  vec3 clear = room(vP - uAway, o, .5) * .8; vec3 col = mix(clear + vec3(.34, .17, .041) * (1. - smoothstep(.07, .46, length(u))), pic, vOwn.z);
  col += vec3(1.5, .72, .26) * vOwn.y * (.05 + .5 * pow(max(0., -n.y), 2.)) + vec3(.5, .4, .25) * vOwn.w * .12;
  float rim = pow(1. - clamp(c, 0., 1.), 3.); col *= 1. - clamp(k * .8 + rim * .55, 0., 1.);
  col += room(vP - uAway, reflect(d, n), 0.) * k + room(vP - uAway, reflect(r, m), 1.) * .035;
  gl_FragColor = vec4(col * uDark, a);
}`;

export class Crowd {
  // globes: [{ x, y, z, r, tile }]. The store and the wall share a sheet.
  constructor({ globes, sheet, away = [0, 0, 0] }) {
    this.n = globes.length;
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.at = new T.InstancedBufferAttribute(
      new Float32Array(globes.flatMap((o) => [o.x, o.y, o.z, o.r])),
      4,
    );
    this.own = new T.InstancedBufferAttribute(
      new Float32Array(globes.flatMap((o) => [o.tile, o.lit ?? 0, 0, 0])),
      4,
    );
    g.setAttribute('at', this.at);
    g.setAttribute('own', this.own);
    g.instanceCount = this.n;
    this.sheet = sheet;
    this.u = {
      ...light,
      uSheet: { value: this.sheet.texture },
      uGrid: { value: this.sheet.grid },
      uAway: { value: new T.Vector3(...away) },
      uDark: { value: 1 },
    };
    this.mesh = new T.Mesh(
      g,
      new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms: this.u, alphaToCoverage: true }),
    );
    this.mesh.frustumCulled = false;
  }
  painted() {
    const a = this.own.array;
    for (let i = 2; i < a.length; i += 4) a[i] = 1;
    this.own.needsUpdate = true;
  }
  // i: which globe; k: 1 lit, 2 painted, 3 recently tapped
  set(i, k, v) {
    if (this.own.array[i * 4 + k] === v) return;
    this.own.array[i * 4 + k] = v;
    this.own.needsUpdate = true;
  }
  get(i, k) {
    return this.own.array[i * 4 + k];
  }
  // the globe a ray meets first
  hit(ray, reach = 1.15) {
    const a = this.at.array;
    let [best, at] = [1e9, -1];
    const { origin: o, direction: d } = ray;
    for (let i = 0; i < this.n; i++) {
      const [x, y, z, r] = [a[i * 4] - o.x, a[i * 4 + 1] - o.y, a[i * 4 + 2] - o.z, a[i * 4 + 3] * reach];
      const t = x * d.x + y * d.y + z * d.z;
      if (t > 0 && t < best && x * x + y * y + z * z - t * t < r * r) [best, at] = [t, i];
    }
    return at;
  }
}
