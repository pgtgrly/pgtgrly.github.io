/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Clouds that change while we watch: puffs, drawn as round heaps into a small picture of heights, which then gets a cloud's edge, its light and its shadows.
import { VIEW } from './cloud/shape.js';
import { FILM, MIST, WIND, SHADE } from './film.js';

export const NUMBERS = 8; // for each puff: x, y, size, how far towards us, how much of it is there, heat, darkness, how flat
const WIDE = 256; // puffs in one row of the list
const MOST = 1024;
const SMALLER = 2; // the picture of heights is this much smaller than the window
const BUDS = 8; // smaller puffs that each one grows on its skin
const LEAST_BUD = '.055'; // units: anything smaller has none
const ROOM = 0.35; // units round a group that its edge may need

const PUFF_AT = `
uniform sampler2D puffs; uniform vec4 spot; ${VIEW}
out vec2 at; flat out vec4 a, b;
float own(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
void main(){
  int i = gl_InstanceID / ${BUDS + 1}, k = gl_InstanceID % ${BUDS + 1}; a = texelFetch(puffs, ivec2(i % ${WIDE}, i / ${WIDE} * 2), 0); b = texelFetch(puffs, ivec2(i % ${WIDE}, i / ${WIDE} * 2 + 1), 0);
  if (k > 0) {
    // a bud: a smaller puff on the skin of this one, most of them above and in front
    float n = float(i * ${BUDS + 1} + k), turn = own(n) * 6.2832, c = mix(-.15, .95, own(n + .31)), s = sqrt(1. - c * c), r = a.z;
    a = vec4(a.xy + vec2(cos(turn), sin(turn) * b.w + .12) * s * r * .78, r * mix(.3, .56, own(n + .67)), a.w + c * r * .72); if (b.z > 0. || b.y > 1. || r < ${LEAST_BUD}) b.x = 0.;
  }
  at = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec2 p = spot.xy + (a.xy + at * a.z * vec2(1., b.w)) * spot.w; float d = eye.z - spot.z;
  gl_Position = b.x * a.z > 0. ? vec4((p.x - eye.x) / d / lens.x, ((p.y - eye.y) / d - lens.z) / lens.y, 0., 1.) : vec4(3., 3., 0., 1.);
}`;
const PUFF = `
in vec2 at; flat in vec4 a, b; out vec4 o;
void main(){ float l = dot(at, at); if (l > 1.) discard; float up = sqrt(1. - l); o = vec4(max(.02, .6 + a.w + a.z * 1.15 * (1. - l)), pow(up, 1.4) * b.x, b.y * (1. - l), b.z * smoothstep(0., .5, 1. - l)); }`;

const GROUP_AT = `
uniform vec4 spot, box; ${VIEW}
void main(){ vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1), p = spot.xy + mix(box.xy, box.zw, c) * spot.w; float d = eye.z - spot.z; gl_Position = vec4((p.x - eye.x) / d / lens.x, ((p.y - eye.y) / d - lens.z) / lens.y, 0., 1.); }`;
const GROUP = `
uniform sampler2D plate; uniform sampler3D billow; uniform vec4 spot; uniform float seen, kind, lumps, lit, flash, bright; uniform vec3 sun, moon, glow; ${VIEW}${FILM}${MIST}${WIND}${SHADE}
out vec4 o; float dist; vec4 w;
vec2 place(vec2 q){ return ((spot.xy + q * spot.w - eye.xy) / dist - vec2(0., lens.z)) / lens.xy * .5 + .5; }
/** Heights with their domes: x how high, y how solid, z heat, w how dark. */
vec4 field(vec2 q, out float dome){
  vec3 a = texture(billow, vec3(q * .8 * lumps, kind)).rgb - .85; dome = dot(a, vec3(.55, .42, .26));
  vec4 p = texture(plate, place(q + a.yx * .09 / lumps)); p.r += dome * .24 / lumps * smoothstep(0., .3, p.g); p.g += dome * .95 * smoothstep(0., .25, p.g) * (1.15 - p.g); return p;
}
void main(){
  dist = eye.z - spot.z; vec2 uv = gl_FragCoord.xy / full; w = blown(uv, dist); vec2 n = uv * 2. - 1. - w.xy, q = (eye.xy + (vec2(n.x * lens.x, n.y * lens.y + lens.z)) * dist - spot.xy) / spot.w;
  float k, k1, k2; vec4 f = field(q, k); float a = smoothstep(.05, .5, f.g) * seen; a *= left(w, k); if (a < .004) discard;
  float e = .034 / lumps; vec2 fine_ = vec2(f.r - field(q + vec2(e, 0.), k1).r, f.r - field(q + vec2(0., e), k2).r) / e, broad = vec2(texture(plate, place(q - vec2(.13, 0.))).r - texture(plate, place(q + vec2(.13, 0.))).r, texture(plate, place(q - vec2(0., .13))).r - texture(plate, place(q + vec2(0., .13))).r) / .26;
  vec3 nm = normalize(vec3(fine_ * .62 + broad * .75, 1.1));
  float dark = 0.; for (int i = 1; i < 4; i++) { float t = .055 * float(i * i); dark += smoothstep(-.03, .4, texture(plate, place(q + moon.xy * t)).r - f.r - moon.z * t) * .55; }
  float rim = 1. - nm.z, turned = dot(nm.xy, normalize(sun.xy)), thin = exp(-f.g * 5.5); vec4 s;
  s.r = 1.2 * rim * max(0., turned * .8 + .2) + .6 * thin; s.g = 1.05 * pow(smoothstep(-.3, 1., dot(nm, moon)), 1.5) * exp(-dark * 1.5) + .16 * thin; s.b = .5 * rim * rim + .4 * thin; s.a = (.2 + .8 * smoothstep(-.8, .9, nm.y)) * exp(-dark * .6);
  s *= 1. + clamp(k, -.4, .2) * 1.1; float shut = 1. - .95 * clamp(f.a, 0., 1.); vec3 c = shade(s, lit, flash) * bright * shut;
  c += glow * min(f.b, 1.) * (.45 + .7 * nm.z) * shut + mix(glow, vec3(1.7, 1.25, .8) * dot(glow, vec3(.6)), .75) * max(0., f.b - 1.) * 2.;
  c = mix(c, far(uv.x * 2. - 1.), 1. - exp(-pow(dist * haze, 1.15))); o = vec4(film(c) * a, a);
}`;

export class Vapour {
  constructor(g, billow) {
    this.g = g;
    this.billow = billow;
    this.list = new Float32Array(MOST * NUMBERS);
    const rows = (MOST / WIDE) * 2;
    this.rows = Array.from({ length: 2 }, () =>
      g.flat(WIDE, rows, { kind: 'RGBA32F', data: new Float32Array(WIDE * rows * 4), linear: false }),
    );
    this.pPuff = g.program(PUFF, {}, PUFF_AT);
    this.pGroup = g.program(GROUP, {}, GROUP_AT);
    this.turn = 0;
  }

  resize(full) {
    this.plate?.free();
    this.plate = this.g.flat(...full.map((v) => Math.ceil(v / SMALLER)));
  }

  /**
   * One group. puffs: { list, count }, eight numbers each (NUMBERS). at, grow: as for any sheet.
   * lumps: how small its domes are; bright: against the clouds around it; glow: the colour of its heat; seen: 0 to 1.
   */
  draw(
    air,
    {
      puffs,
      at,
      grow = 1,
      seen = 1,
      seed = 0.2,
      lumps = 1,
      glow = [0.5, 0.2, 0.05],
      lit = 1,
      flash = 0,
      bright = 1.35,
    },
  ) {
    const { list, count } = puffs;
    if (!count || seen <= 0 || air.eye[2] - at[2] < 0.8) return;
    const { g } = this;
    const box = [9, 9, -9, -9];
    const rows = Math.ceil(count / WIDE);
    // each puff is two places in the list, one above the other
    for (let i = 0; i < count; i++) {
      const from = i * NUMBERS;
      const to = (Math.floor(i / WIDE) * 2 * WIDE + (i % WIDE)) * 4;
      for (let k = 0; k < 4; k++) {
        this.list[to + k] = list[from + k];
        this.list[to + WIDE * 4 + k] = list[from + 4 + k];
      }
      if (list[from + 4] <= 0) continue;
      const [x, y, r] = [list[from], list[from + 1], list[from + 2] + ROOM];
      box[0] = Math.min(box[0], x - r);
      box[1] = Math.min(box[1], y - r);
      box[2] = Math.max(box[2], x + r);
      box[3] = Math.max(box[3], y + r);
    }
    if (box[0] > box[2]) return;
    const puffList = this.rows[(this.turn = 1 - this.turn)];
    puffList.fill(this.list.subarray(0, WIDE * rows * 2 * 4), rows * 2);
    const spot = [...at, grow];
    this.pPuff.set({ ...air, puffs: puffList, spot });
    g.draw(this.plate, { quads: count * (BUDS + 1), most: true });
    this.pGroup.set({
      ...air,
      plate: this.plate,
      billow: this.billow,
      spot,
      box,
      seen,
      kind: seed,
      lumps,
      glow,
      lit,
      flash,
      bright,
    });
    g.draw(null, { quads: 1, over: true });
  }
}
