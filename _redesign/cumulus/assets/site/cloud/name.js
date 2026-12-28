/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name: two words of real cloud, one far off and one near, walked through ray by ray. Everything else in this sky is made of sheets (sheets.js).
import { EDGE, LIT, VIEW } from './shape.js';

/** Where the cloud of a word is; everything in the word's own units and then made larger. */
const WORD = `
uniform sampler3D shape; uniform vec3 place[2], size, half_; uniform float grow[2], skirt[2]; // skirt: how far each word's bank goes on below its block
/** How far from the smooth cloud of word w; \`at\` is the same place in the block, \`rag\` how far down the wind. */
float smoothly(int w, vec3 p, out vec3 at, out float rag){
  vec3 a = (p - place[w]) / grow[w], c = clamp(a, half_, size - half_); if (a.y < c.y) a.y = min(c.y, a.y + skirt[w]); at = c / size; at.z = (at.z + float(w)) * .5;
  vec2 s = texture(shape, at).rg; rag = s.g; return (s.r + distance(a, c)) * grow[w];
}`;

/** How much cloud lies between a place and the sun, and how much of the sky it sees; one slice of the block at a time. */
const LIGHT = `
${WORD}${EDGE}
uniform vec3 sun; uniform float layer, deep; uniform vec2 wide_; out vec4 o;
void main(){
  int w = layer >= deep * .5 ? 1 : 0; vec3 u = vec3(gl_FragCoord.xy / wide_, (mod(layer, deep * .5) + .5) / (deep * .5)), at; float rag, soft, g = grow[w];
  vec3 p = u * size * g + place[w]; float sum = 0., last = 0.;
  for (int i = 0; i < 20; i++) {
    float a = pow((float(i) + .5) / 20., 1.8) * 3. * g, b = pow((float(i) + 1.) / 20., 1.8) * 3. * g; vec3 q = p + sun * a; float d = smoothly(w, q, at, rag);
    if (i < 13) d -= coarse(q, soft, 1.); sum += smoothstep(-.01, .05, -d) * (b - last); last = b;
  }
  float open = 0.;
  for (int i = 0; i < 7; i++) {
    float t = float(i) * 1.0472 + .4, e = i == 6 ? 1.57 : (i & 1) == 1 ? .1 : .68; vec3 v = vec3(cos(t) * cos(e), sin(e), sin(t) * cos(e)) * g; float d = 0.;
    d += smoothstep(-.012, .07, -smoothly(w, p + v * .035, at, rag)) * .06; d += smoothstep(-.012, .07, -smoothly(w, p + v * .1, at, rag)) * .1;
    d += smoothstep(-.012, .07, -smoothly(w, p + v * .24, at, rag)) * .2; open += exp(-d * 11.);
  }
  o = vec4(sum, open / 7., 0., 1.);
}`;

/** One small picture of both words: the near one in the first layer, the far one in the second. */
const MARCH = `
${WORD}${EDGE}${VIEW}${LIT}
uniform sampler3D light; uniform sampler2D blue, wind; uniform vec2 full, small, offset; uniform float ratio, spin; uniform vec3 sun, haze, deep_; uniform float misty[2]; uniform vec2 fog; uniform vec4 melt; // melt: where the foot of each word is gone, and where it is whole
layout(location = 0) out vec4 near_; layout(location = 1) out vec4 far_;
#ifdef COUNT
layout(location = 2) out vec4 reads_;
#endif
int steps = 0, lit = 0; float thinned = 0.; // by the wind

vec4 word(int w, vec3 rd, float jit){
  vec3 lo = place[w] - vec3(0., skirt[w] * grow[w], 0.), a = (lo - eye) / rd, b = (place[w] + size * grow[w] - eye) / rd, n = min(a, b), x = max(a, b), at, L = vec3(0.);
  float t = max(max(n.x, n.y), max(n.z, 0.)), t1 = min(x.x, min(x.y, x.z)), T = 1., mu = dot(rd, sun), rag, soft, g = grow[w], gr = grain; if (t >= t1) return vec4(0., 0., 0., 1.);
  float pixel = lens.x * 2. * ratio / full.x;
  for (int i = 0; i < STEPS; i++) {
    if (t > t1 || T < .02) break; steps++;
    vec3 p = eye + rd * t; float d = smoothly(w, p, at, rag);
    if (d > .07 * gr) { t += max(d - .05 * gr, .012); continue; }
    vec2 m = w == 0 ? melt.xy : melt.zw; float firm = p.y > m.y + .6 ? 1. : smoothstep(m.x, m.y, p.y + (texture(billow, p * .3).a - .5) * 1.2); if (firm < .02) { t += .06; continue; }
    float high = (p.y - place[w].y) / (size.y * g), calm = smoothstep(.12, .6, high), c = coarse(p, soft, mix(.5, 1.25, calm)); d -= c - (1. - firm) * .12;
    // down the wind it is torn: soft, thin, full of holes
    float torn = rag > .55 && calm > 0. ? smoothstep(.55, 1., rag) * smoothstep(.3, .62, texture(billow, p * .37 / gr + .2).a) * calm : 0.; soft = max(soft * .7, torn);
    if (d > .03 * gr) { t += max(d - .014 * gr, .01); continue; }
    float f = fine(p, soft) * mix(.6, 1.2, calm); d -= f; float rho = dense(d, soft) * mix(1., .45, torn) * firm;
    if (thinned > .01) rho *= 1. - thinned * smoothstep(-.3, .1, dot(texture(billow, p * .9 / gr).rgb, vec3(.33)) - .85 + thinned * .3); if (rho < .004) { t += clamp(d * .8, .007, .03); continue; }
    lit++;
    float step_ = mix(.011, .045, smoothstep(0., .1 * gr, -d)) * (.65 + .7 * jit); jit = fract(jit + .618034);
    vec2 l = texture(light, at).rg; vec3 q = p + sun * .035 * gr, qt; float e, s2; e = smoothly(w, q, qt, rag) - coarse(q, s2, 1.); float tau = l.r + dense(e, s2) * .03 * gr;
    float skin = smoothstep(-.036, .016, (c + f * .8) / gr);
    vec3 S = sunny(tau * thick, mu) * mix(.62, 1.05, skin) + (above * l.g + below * (1. - .5 * l.g)) * mix(.5, 1.06, skin);
    // Warm light reflected from the sunlit cloud bank onto the lower row.
    if (w == 0) S = mix(deep_, S, smoothstep(fog.x, fog.y, p.y));
    else S += below * (1.7 + .8 * l.g);
    float k = exp(-thick * rho * step_); L += T * S * (1. - k); T *= k; t += step_;
  }
  if (T < .03) { L /= 1. - T; T = 0.; }
  return vec4(mix(L, haze * (1. - T), misty[w]), T);
}
void main(){
  vec2 px = floor(gl_FragCoord.xy) * ratio + offset; vec2 uv = (px + .5) / full; vec4 blown = texture(wind, uv); vec3 rd = ray(uv - blown.xy * .5); thinned = blown.z; float jit = fract(texelFetch(blue, ivec2(gl_FragCoord.xy) & 63, 0).r + spin * .618034);
  near_ = word(1, rd, jit); far_ = near_.a > .01 ? word(0, rd, jit) : vec4(0., 0., 0., 1.);
#ifdef COUNT
  reads_ = vec4(steps, lit, 0., 1.);
#endif
}`;

/**
 * The small picture goes into the big one: each time to other pixels of it, until all have been drawn.
 * Pixels that are not new come from the last picture, moved to where the word is now, and never stray far from what the new ones say.
 */
const CARRY = `
uniform sampler2D freshA, freshB, oldA, oldB; uniform vec2 full, offset; uniform float ratio, begun; uniform vec3 eye, was; uniform vec4 lens, lensWas; uniform float planes[2];
layout(location = 0) out vec4 a; layout(location = 1) out vec4 b;
vec4 one(sampler2D fresh, sampler2D old, float z){
  ivec2 px = ivec2(gl_FragCoord.xy); int r = int(ratio); vec2 uv = gl_FragCoord.xy / full, n = uv * 2. - 1.;
  vec3 at = eye + vec3(n.x * lens.x, n.y * lens.y + lens.z, -1.) * (eye.z - z); vec3 d = at - was; vec2 before = (vec2(d.x, d.y + d.z * lensWas.z) / -d.z / lensWas.xy) * .5 + .5;
  vec2 one_ = ratio / full, sm = (gl_FragCoord.xy - offset - .5 + ratio * .5) / ratio * one_; bool mine = px.x % r == int(offset.x) && px.y % r == int(offset.y);
  vec4 c = texture(fresh, sm), l = c, h = c; if (begun < .5 || any(lessThan(before, vec2(0.))) || any(greaterThan(before, vec2(1.)))) return c;
  for (int i = 0; i < 4; i++) { vec4 q = texture(fresh, sm + (vec2(i & 1, i >> 1) * 2. - 1.) * one_ * .8); l = min(l, q); h = max(h, q); }
  vec4 o = texture(old, before), wide_ = (h - l) * .35 + .01; return mix(clamp(o, l - wide_, h + wide_), mine ? texelFetch(fresh, px / r, 0) : c, mine ? .7 : .06);
}
void main(){ a = one(freshA, oldA, planes[1]); b = one(freshB, oldB, planes[0]); }`;

const LIGHTS = 6; // slices of the light block in one go, while the visitor waits

export class Name {
  /** made: what bake.js says of the words. */
  constructor(g, billow, blue, made) {
    this.g = g;
    this.billow = billow;
    this.blue = blue;
    this.reshape(made);
    this.pLight = g.program(LIGHT, { BUMP: '1.' });
    this.flags = { BUMP: '1.', STEPS: 72 };
    this.pMarch = g.program(MARCH, this.flags);
    this.pCarry = g.program(CARRY);
    this.k = 0;
  }

  reshape(made) {
    const g = this.g;
    this.shape?.free();
    this.light?.free();
    this.min = made.min;
    this.size = made.size;
    this.shape = g.block(...made.n, { kind: 'RG16F', data: made.d });
    // The grid is copied into the volume. Its CPU copy can be over 40 MB.
    made.d = null;
    this.half = made.n.map((v, i) => (0.5 * made.size[i]) / (i === 2 ? v / 2 : v));
    this.room = [made.n[0] >> 1, made.n[1] >> 1, (made.n[2] >> 2) * 2];
    this.light = g.block(...this.room, { kind: 'RG16F' });
    this.lit = 0; // slices done
  }

  /** where: [{ at: [x, y, z] of the middle of its foot, grow }] for the far word and the near one. */
  stand(where) {
    this.place = where.flatMap(({ at, grow }) => at.map((v, i) => v + this.min[i] * grow));
    this.grow = where.map((w) => w.grow);
    this.skirt = where.map((w) => w.skirt ?? 0);
    this.planes = where.map((w) => w.at[2]);
  }

  get source() {
    return MARCH;
  }

  get common() {
    const { shape, billow, place, grow, skirt, size, half } = this;
    return { shape, billow, place, grow, skirt, size, half_: half };
  }

  /** A few slices of the light block; true when it is done. */
  shine(sun, grain, slices = LIGHTS) {
    const [w, h, deep] = this.room;
    for (let i = 0; i < slices && this.lit < deep; i++, this.lit++) {
      this.pLight.set({ ...this.common, sun, grain, layer: this.lit, deep, wide_: [w, h] });
      this.g.draw(this.light, { slice: this.lit });
    }
    return this.done;
  }

  get done() {
    return this.lit >= this.room[2];
  }

  release() {
    if (!this.fresh) return;
    for (const t of [this.fresh, ...(this.kept ?? [])].flat()) t.free();
    this.kept = this.fresh = this.cam = this.full = null;
  }

  resize(full, ratio) {
    if (this.full?.[0] === full[0] && this.full[1] === full[1] && this.ratio === ratio) return;
    this.release();
    this.full = full;
    this.ratio = ratio;
    this.small = full.map((v) => Math.ceil(v / ratio));
    const two = (size, linear) => [0, 1].map(() => this.g.flat(...size, { linear }));
    this.fresh = two(this.small, true);
    // A still gets all its samples directly. No history images or
    // sixteen full-size copies just to assemble the finished pair.
    if (ratio > 1) this.kept = [two(full, true), two(full, true)];
    this.k = 0;
  }

  /** One picture of the letters. look: light and air; cam: { eye, lens }. */
  march(cam, look) {
    const { ratio, full, small, k } = this;
    const q = (k * 7) % (ratio * ratio);
    const offset = [q % ratio, Math.floor(q / ratio)];
    this.pMarch.set({
      ...this.common,
      ...look,
      ...cam,
      light: this.light,
      blue: this.blue,
      full,
      small,
      offset,
      ratio,
      spin: k % 64,
    });
    this.g.draw(this.fresh);
    if (ratio === 1) return;
    const was = this.cam ?? cam;
    const [old, next] = this.kept;
    const [freshA, freshB] = this.fresh;
    this.pCarry.set({
      ...{
        freshA,
        freshB,
        oldA: old[0],
        oldB: old[1],
        full,
        offset,
        ratio,
        begun: k ? 1 : 0,
      },
      ...{ eye: cam.eye, lens: cam.lens, was: was.eye, lensWas: was.lens, planes: this.planes },
    });
    this.g.draw(next);
    this.kept = [next, old];
    this.cam = { eye: [...cam.eye], lens: [...cam.lens] };
    this.k++;
  }

  /** [the near word, the far word] */
  get now() {
    return this.kept?.[0] ?? this.fresh;
  }
}
