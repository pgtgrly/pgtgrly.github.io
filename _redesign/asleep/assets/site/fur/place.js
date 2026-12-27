/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where it sleeps: the sky, the meadow, a house for scale, and the small things that live on it.
import { Program, WHOLE, frame } from './gl.js';
import { Solid, MESH_VS, STUFF, LIGHT, DREAM } from './coat.js';
import { LID } from './beast.js';
import { blocks } from './blocks.js';
export const HOUSE = [35.6, 0, 13.4];
export class Place {
  constructor() {
    this.crew = [];
    this.tiles = [];
    this.p = new Program(MESH_VS, SOLID, STUFF);
    this.s = new Program(MESH_VS, 'void main(){}', STUFF);
    this.sky = new Program(WHOLE, SKY);
    this.eye = new Program(BALL_VS, BALL_FS, ['aP']);
    this.ball = (() => {
      const P = [],
        I = [],
        a = 40,
        b = 26;
      for (let j = 0; j <= b; j++)
        for (let i = 0; i <= a; i++) {
          const u = (i / a) * 6.28319,
            v = (j / b) * 3.14159;
          P.push(Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u));
          if (i && j) {
            const q = j * (a + 1) + i;
            I.push(q - a - 2, q - 1, q, q - a - 2, q, q - a - 1);
          }
        }
      const z = new Uint8Array((P.length / 3) * 4);
      return new Solid({
        pos: new Float32Array(P),
        ex: new Int8Array(z.length),
        col: z,
        prt: z,
        idx: new Uint32Array(I),
      });
    })();
  }
  receive({ meshes, word }) {
    for (const [key, data] of Object.entries(meshes)) {
      const mesh = new Solid(data);
      if (key.startsWith('tile')) this.tiles[Number(key.slice(4))] = mesh;
      else if (key === 'dog') this.crew[0] = mesh;
      else if (key === 'robot') this.crew[1] = mesh;
      else this[key] = mesh;
    }
    if (word) this.printed = word;
  }
  letters(word) {
    if (!this.bomb || !word || this.printed === word) return;
    this.printed = word;
    for (const old of this.tiles) old?.free();
    this.tiles = blocks(word).map((data) => data && new Solid(data));
  }
  item(mesh, M, u = {}) {
    if (!mesh) return;
    this.p.set({ uM: M, uTint: [1, 1, 1, 0], uFlap: 0, ...u });
    mesh.draw();
  }
}
const I4 = frame([0, 0, 0]);
export { I4 };

const SOLID = `in vec3 vW, vN; in vec4 vC; flat in float vM; out vec4 oC; uniform float uT, uWindow, uOwn, uBare; uniform vec4 uTint; uniform sampler2D uGrain; ${LIGHT}${DREAM}
void main(){ vec3 N = normalize(vN), V = normalize(uEye - vW), C = vC.rgb * vC.rgb; int m = int(vM + .5); if (uOwn < .5 && m == 1 && dot(N, V) < 0. && vN.y > .99) N = -N; float ao = vC.a, nl = dot(N, uSun), sh = seen(vW + N * .06, .05); vec3 sky = mix(uLowC, uSkyC, N.y * .5 + .5); vec3 c;
  if (uOwn > .5 && m < 2) { C *= mix(vec3(.36, .27, .22), vec3(.82, .72, .64), max(uBare, smoothstep(.22, .55, C.b / max(C.r, .01)))); vec3 d = dream(vW); c = C * (uSunC * max(0., nl) * sh * mix(.25, .8, uBare) + sky * ao * mix(.35, .9, uBare)) + d * 1.35; oC = vec4(air(c, vW), 1.); return; }
  C = mix(C, uTint.rgb, uTint.a); if (m == 4) { oC = vec4(air(C * mix(.25, 5., uWindow), vW), 1.); return; }
  if (m == 5) { vec4 g = texture(uGrain, vW.xz * .09), g2 = texture(uGrain, vW.xz * .021 + .3); C *= .72 + .46 * g.g + .4 * (g2.r - .5); C = mix(C, C * vec3(1.35, 1.12, .6), smoothstep(.45, .75, g2.b)); N = normalize(N + vec3(g.r - .5, 0., g.b - .5) * .8); nl = dot(N, uSun); }
  if (m == 7) { vec3 q = vW * 1.15, b = abs(N); vec4 g = b.y > max(b.x, b.z) ? texture(uGrain, q.xz) : b.x > b.z ? texture(uGrain, q.zy) : texture(uGrain, q.xy), g2 = b.y > max(b.x, b.z) ? texture(uGrain, q.xz * 2.9) : b.x > b.z ? texture(uGrain, q.zy * 2.9) : texture(uGrain, q.xy * 2.9); float l = g.a * .55 + g2.a * .45; if (dot(N, V) < .42 && l < .52 - dot(N, V) * .5) discard; N = normalize(N + (vec3(g2.r, g2.g, g2.b) - .5) * 1.9 + (g.rgb - .5) * 1.2); nl = dot(N, uSun); C *= .45 + 1.15 * l; ao *= .45 + .95 * l; c = C; }
  float w = m == 2 ? .15 : .28; c = C * (uSunC * clamp((nl + w) / (1. + w), 0., 1.) * mix(sh, 1., m == 5 ? 0. : .0) + sky * ao + lamp(vW, N) * ao); vec3 H = normalize(V + uSun); float fr = pow(1. - max(0., dot(N, V)), 5.);
  if (m == 3) { vec3 R = reflect(-V, N); c += (uSunC * pow(max(0., dot(N, H)), 220.) * 3. * sh + mix(uLowC, uSkyC * 1.6, smoothstep(-.2, .5, R.y)) * (.05 + .9 * fr)); }
  if (m == 6) { vec4 g = texture(uGrain, vW.xy * 2.3 + vW.z), g2 = texture(uGrain, vW.xy * 5.1 + vW.z * 1.7); vec3 Q = normalize(N + (g.rgb - .5) * .28 + (g2.gbr - .5) * .5); c = C * (uSunC * clamp((nl + .4) / 1.4, 0., 1.) * mix(sh, 1., .25) + sky * ao * 1.1); c += C * uSunC * vec3(.22, .05, .03) * pow(1. - abs(dot(N, V)), 1.5); c += uSunC * (pow(max(0., dot(Q, H)), 70.) * .5 + pow(max(0., dot(Q, H)), 14.) * .06) * sh + mix(uLowC, uSkyC * 1.5, smoothstep(-.1, .5, reflect(-V, Q).y)) * (.05 + .5 * fr); }
  if (m == 2) { vec4 g = texture(uGrain, vW.xy * 1.6); vec3 Q = normalize(N + (g.rgb - .5) * .9); c *= .75 + .5 * g.g; c += uSunC * pow(max(0., dot(Q, H)), 46.) * .55 * sh + uSkyC * pow(1. - max(0., dot(Q, V)), 3.) * .30; }
  oC = vec4(air(c, vW), 1.); }`;
// the sky it sleeps under
const SKY = `in vec2 vU; out vec4 oC; uniform vec3 uX, uY, uZ, uSun, uSunC, uTop, uMid, uHor, uMoon; uniform vec4 uCam; uniform float uT, uStars, uCloud; uniform sampler2D uGrain;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){ vec2 s = vU * 2. - 1.; vec3 d = normalize(uX * s.x * uCam.x + uY * (s.y * uCam.y) + uZ); float e = d.y, k = 1. - exp(-max(e, 0.) * 3.4); vec3 c = mix(uHor, uMid, smoothstep(0., .5, k)); c = mix(c, uTop, smoothstep(.4, 1., k)); float g = max(0., dot(d, normalize(vec3(uSun.x, max(.02, uSun.y * .4), uSun.z)))); c += uSunC * (pow(g, 8.) * .10 + pow(g, 90.) * .28);
  float o = 1. / (max(e, 0.) + .10); vec2 p = d.xz * o; vec2 dr = vec2(uT * .0016, 0.); float a = texture(uGrain, p * .035 + dr).r * .6 + texture(uGrain, p * .09 + dr * 2.).g * .28 + texture(uGrain, p * .23 + dr * 3.).b * .12, b = texture(uGrain, p * .035 + dr - uSun.xz * .02).r * .6 + texture(uGrain, p * .09 + dr * 2. - uSun.xz * .02).g * .28; float cov = smoothstep(.68 - uCloud * .22, .92 - uCloud * .2, a) * smoothstep(.0, .16, e); c = mix(c, mix(mix(uMid, uHor, .4) * .8, uHor + uSunC * .30, clamp((a * .88 - b) * 6. + .5, 0., 1.)), cov * .85);
  if (uStars > 0.) { vec2 q = vec2(atan(d.x, -d.z) * 60., d.y * 95.), i = floor(q); float r = h(i); vec2 f = fract(q) - .5 - (vec2(h(i + 5.), h(i + 9.)) - .5) * .7; if (r > .80) c += vec3(.85, .92, 1.) * uStars * smoothstep(.09, 0., length(f)) * (r - .8) * 9. * (1. - cov) * smoothstep(.02, .2, e) * (.75 + .25 * sin(uT * 2. + r * 90.)); if (uMoon.y > -1.) { vec3 M = normalize(uMoon); float t = acos(clamp(dot(d, M), -1., 1.)); vec2 mq = vec2(dot(d, normalize(cross(vec3(0., 1., 0.), M))), d.y - M.y) / .045; float disc = smoothstep(.0465, .0445, t); c = mix(c, vec3(.60, .585, .52) * (1.12 - .62 * smoothstep(.38, .68, texture(uGrain, mq * .085 + .4).r) - .16 * texture(uGrain, mq * .3).g) * mix(1., .8, dot(mq, mq)), disc * smoothstep(.62, .95, uStars)); c += vec3(.5, .56, .7) * exp(-t * 9.) * .28 * smoothstep(.55, .95, uStars); } }
  for (int i = 0; i < 3; i++) { float f = float(i), az = atan(d.x, -d.z), hh = .022 + .034 * (2. - f) + (texture(uGrain, vec2(az * (.30 + f * .13) + f * .3, .2 + f * .3)).r - .5) * (.16 - f * .03) + (texture(uGrain, vec2(az * (1.1 + f * .6), .7 + f * .2)).g - .5) * (.030 + f * .006) + (texture(uGrain, vec2(az * (7. + f * 5.), .1 + f * .2)).b - .5) * (.002 + .006 * f); c = mix(c, mix(uHor * .92 + uMid * .12, uMid * .26 + vec3(.0, .012, .0), .26 + f * .25) * mix(.86, 1.06, smoothstep(hh - .07, hh, e)), smoothstep(hh + .002, hh - .002, e)); } oC = vec4(c, 1.); }`;
// the eye: a ball with a clear front, an iris set back inside it, and a slit that opens and closes with the light
const BALL_VS = `in vec3 aP; out vec3 vN, vW; uniform mat4 uVP; uniform vec4 uAt; void main(){ vN = aP; vW = uAt.xyz + aP * uAt.w; gl_Position = uVP * vec4(vW, 1.); }`;
const BALL_FS = `in vec3 vN, vW; out vec4 oC; uniform vec3 uLook, uUpE; uniform float uPupil, uLidA, uT; uniform sampler2D uGrain; ${LIGHT}
void main(){ vec3 N = normalize(vN), V = normalize(uEye - vW), F = normalize(uLook), S = normalize(cross(uUpE, F)), U = cross(F, S); vec3 R = refract(-V, N, .75); float b = dot(N, F); vec3 c;
  float depth = .80, t = (depth - dot(N, F)) / min(-.05, dot(R, F)); vec3 q = N + R * max(t, 0.); vec2 p = vec2(dot(q, S), dot(q, U)); float r = length(p), an = atan(p.y, p.x); float fib = texture(uGrain, vec2(an * 1.6, r * .35)).g * .55 + texture(uGrain, vec2(an * 4.5, r * .9 + .3)).b * .45; vec3 iris = mix(vec3(.95, .62, .10), vec3(.42, .58, .16), smoothstep(.16, .62, r + (fib - .5) * .25)); iris *= .35 + 1.15 * fib; iris = mix(iris, vec3(.10, .07, .02), smoothstep(.56, .70, r)); iris += vec3(.9, .6, .15) * smoothstep(.26, .10, r) * .35;
  float slit = length(vec2(p.x / max(.02, uPupil * (1. - .25 * p.y * p.y)), p.y / .60)) - 1.; float pu = smoothstep(.10, -.02, slit * max(.12, uPupil)); iris = mix(iris, vec3(.003, .003, .006), pu); float rim = smoothstep(.74, .66, r) * smoothstep(.45, .62, b); vec3 white = vec3(.78, .60, .42) * (.6 + .3 * fib); c = mix(white * .5, iris, rim);
  float shade = smoothstep(-.2, .5, dot(N, uSun)), top = smoothstep(uLidA - .02, uLidA - .42, asin(clamp(dot(N, U), -1., 1.))); vec3 caus = uSunC * pow(max(0., dot(normalize(vec3(p.x, p.y, .5).x * S + p.y * U + F * .6), -uSun) + 1.), 2.) * .18; c *= (uSunC * (.35 + .45 * shade) + uSkyC * .75 + caus) * mix(.18, 1., top); vec3 H = normalize(V + uSun), Q = reflect(-V, N); float fr = .035 + .75 * pow(1. - max(0., dot(N, V)), 5.); vec3 sky = mix(uLowC * .5, uSkyC * 2.2, smoothstep(-.05, .30, Q.y + .05 * texture(uGrain, Q.xz * .3).r)); c += sky * fr * mix(.4, 1., top) + sky * .07 * smoothstep(.1, .5, Q.y) * top; c += uSunC * (smoothstep(.9965, .9985, dot(N, H)) * 5. + pow(max(0., dot(N, H)), 60.) * .10); oC = vec4(air(c, vW), 1.); }`;
export const eyes = (P, u, o) => {
  P.eye.use(u);
  for (const [i, L] of LID.entries()) {
    if (o.far && i) continue;
    P.eye.set({ uAt: [...L.c, L.r], uLook: o.look[i], uUpE: L.v, uPupil: o.pupil, uLidA: o.lid });
    P.ball.draw();
  }
};
