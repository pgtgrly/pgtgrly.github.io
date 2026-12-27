/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is drawn anew for every picture: the sky, the sheets of cloud in front of it with the light of the hour, and the words of the name between them.
import { VIEW } from './cloud/shape.js';
import { BRIGHT } from './cloud/sheet.js';
import { FILM, MIST, WIND, SHADE } from './film.js';

const SKY = `
uniform sampler2D skyA, skyB; uniform float between, stars, time; uniform vec3 sun, floor_; ${VIEW}${FILM}
out vec4 o;
vec2 place(vec3 d){
  float turn = atan(d.x, -d.z) - atan(sun.x, -sun.z); turn = turn > 3.14159 ? turn - 6.28318 : turn < -3.14159 ? turn + 6.28318 : turn; turn /= 3.14159;
  return vec2(sign(turn) * sqrt(abs(turn)), sign(d.y) * sqrt(abs(d.y))) * .5 + .5;
}
float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
vec3 night(vec3 d){
  vec3 sum = vec3(0.);
  for (int i = 0; i < 2; i++) {
    float many = i == 0 ? 90. : 210.; vec3 p = d * many, c = floor(p); float h = hash(c + float(i) * 7.); if (h < .955) continue;
    vec3 at = c + .25 + .5 * vec3(hash(c + 3.), hash(c + 5.), hash(c + 9.)); float near = length(cross(at / many, d)) * full.x / (2. * lens.x), big = pow((h - .955) / .045, 5.) * (i == 0 ? 1. : .35) + .06;
    float glint = .82 + .18 * sin(time * (1.5 + 4. * hash(c + 11.)) + h * 900.);
    sum += mix(vec3(1., .78, .6), vec3(.7, .83, 1.), hash(c + 21.)) * big * glint * exp(-near * near * .9);
  }
  return sum;
}
void main(){
  vec3 d = ray(gl_FragCoord.xy / full); vec2 at = place(d); vec3 c = mix(texture(skyA, at).rgb, texture(skyB, at).rgb, between);
  if (stars > 0.) c += night(d) * stars * smoothstep(-.02, .22, d.y);
  if (d.y < 0.) c = mix(c, floor_, smoothstep(0., -.3, d.y));
  o = vec4(film(c), 1.);
}`;

const SHEET_AT = `
uniform vec4 spot, frame; uniform vec4 span; uniform float wide_, stir; ${VIEW} // stir: how far the wind may have moved what is in it
out vec2 ndc;
void main(){
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1); float d = eye.z - spot.z; vec2 lo = spot.xy + span.xy * spot.w, hi = spot.xy + span.zw * spot.w, p = mix(lo, hi, c);
  ndc = vec2((p.x - eye.x) / d / lens.x, ((p.y - eye.y) / d - lens.z) / lens.y); if (wide_ > .5) ndc.x = c.x * 2. - 1.; ndc = clamp(ndc + (c * 2. - 1.) * stir, -1.02, 1.02); gl_Position = vec4(ndc, 0., 1.);
}`;

const SHEET = `
in vec2 ndc; out vec4 o; uniform sampler2D lights, form; uniform sampler3D billow; uniform vec4 spot, frame; uniform vec2 deep; uniform float lean, wrapped, crisp, seen, lit, slide, flash; uniform vec3 key;
#ifdef TWO
uniform sampler2D lights2, form2; uniform vec4 frame2; uniform float lean2, turn; // the same cloud from higher up, and how much of it we see
#endif
uniform vec3 glow; uniform vec4 lamp; uniform vec2 astray; ${VIEW}${FILM}${MIST}${WIND}${SHADE}GLORY_
/** Where on the photograph we look, once its own depth has been allowed for: uv, how solid, and at what depth. */
vec4 find(sampler2D form, vec4 frame, float lean, vec2 e, vec2 m, float d){
  float se = sin(lean), ce = cos(lean), z = deep.x + deep.y * .5; vec2 uv, p, f;
  for (int i = 0; i < 2; i++) { p = e + m * (d - z); uv = vec2(p.x + slide - frame.x, p.y * ce - z * se - frame.y) / frame.zw; f = texture(form, uv).rg; z = deep.x + deep.y * f.g; }
  float side = wrapped > .5 ? 1. : smoothstep(0., .04, uv.x) * smoothstep(1., .96, uv.x); return vec4(uv, f.r * side * smoothstep(0., .03, uv.y) * step(uv.y, .998), z);
}
vec4 taken(sampler2D lights, vec4 at){ vec4 s = texture(lights, at.xy); s *= s; s.rgb *= ${BRIGHT.toFixed(2)}; return s / max(at.z, .02); }
void main(){
  vec4 w = blown(gl_FragCoord.xy / full, eye.z - spot.z); w.z *= 1. - wrapped; vec2 n = ndc - w.xy, m = vec2(n.x * lens.x, n.y * lens.y + lens.z), e = (eye.xy - spot.xy) / spot.w; float d = (eye.z - spot.z) / spot.w;
  // the deck is only pushed about, without holes: there is nothing to see below it
  // small clouds in a row, each a little out of its place
  if (astray.x > 0.) { float c = floor((e.x + m.x * d + slide) / astray.y); e -= (fract(sin(vec2(c * 12.99 + spot.z, c * 78.2 - spot.z)) * 43758.5453) - .5) * vec2(.4, 1.) * astray.x; }
  vec4 at = find(form, frame, lean, e, m, d);
#ifdef TWO
  vec4 at2 = find(form2, frame2, lean2, e, m, d); float solid = mix(at.z, at2.z, turn), z = mix(at.w, at2.w, turn);
#else
  float solid = at.z, z = at.w;
#endif
  if (solid < .004) discard; vec2 p = e + m * (d - z);
  // what was photographed small gets its small domes back when it is seen from close by
  vec4 b = texture(billow, vec3(p.x + slide, p.y, z * .6) * BUMPS); float k = dot(b.rgb - .85, vec3(.5, .9, 1.1)), edge = 4. * solid * (1. - solid);
  float a = clamp((solid - .5) * (1. + crisp * edge) + .5 + k * crisp * edge * 1.4, 0., 1.) * seen; a *= left(w, k); if (a < .004) discard;
  vec4 s = taken(lights, at);
#ifdef TWO
  s = mix(s, taken(lights2, at2), turn * at2.z / max(solid, .02));
#endif
  s *= 1. + k * crisp * .35;
  vec3 c = shade(s, lit, flash) + key * s.g;
  if (lamp.w > 0.) { vec2 q = (p - lamp.xy) / lamp.z; c += glow * lamp.w * exp(-dot(q, q)) * (.25 + s.a + 1.2 * s.b); }
  c = glory(c, vec3(eye.xy + m * (eye.z - spot.z - z * spot.w), spot.z + z * spot.w));
  float fade = 1. - exp(-pow((eye.z - spot.z) * haze, 1.15)); c = mix(c, far(ndc.x), fade);
  o = vec4(film(c) * a, a);
}`;

const WORD = `
uniform sampler2D word; uniform float seen; ${VIEW}${FILM}${WIND}
out vec4 o;
void main(){ vec4 c = texelFetch(word, ivec2(gl_FragCoord.xy), 0); float a = 1. - c.a; if (a < .004) discard; o = vec4(film(c.rgb / a) * a, a) * seen; }`;

/** The colours of a glory round the shadow of whoever looks, and the shadow of the name in the middle of it. */
const GLORY = `
uniform sampler2D dark; uniform vec3 moon; uniform vec4 shadow; uniform float ring; // shadow: where its middle falls, and half its width
vec3 glory(vec3 c, vec3 p){
  if (ring <= 0.) return c; vec3 to = normalize(p - eye); float a = acos(clamp(dot(to, -moon), -1., 1.)) * 57.3; vec3 bow = vec3(0.);
  for (int i = 1; i < 4; i++) { float r = 5.2 * float(i) - .4; vec3 q = (vec3(a) - r - vec3(.95, .05, -.95)) / (.78 + .16 * float(i)); bow += exp(-q * q) / float(i * i) * 1.5; }
  c *= 1. + ring * (bow * .9 + .22 * exp(-a * a * .03));
  vec3 g = p - moon * ((p.y - shadow.y) / moon.y); vec2 uv = vec2(g.x - shadow.x, g.z - shadow.z) / shadow.w; uv.y /= 2.6; float s = texture(dark, uv * .5 + .5).r * step(max(abs(uv.x), abs(uv.y)), 1.);
  return c * (1. - .84 * s * min(1., ring));
}`;

const DARK = [0, 0, 0];

const NEAR = 0.15; // parts of a sheet that come closer than this to the eye are not seen
const MARGIN = 0.3; // units: what the small domes add to a cloud, and the pointer's wind
/** A line of a photograph, `own` units up in it, as an eye `up` above its foot sees it from `far` away: from how low to how high, since every depth in it stands a little higher or lower. */
export function rise(own, { deep, lean }, up, far) {
  const at = [deep[0], deep[0] + deep[1]].map((z) => {
    const y = (own + z * Math.sin(lean)) / Math.cos(lean);
    return up + (y - up) / Math.max(NEAR, 1 - z / far);
  });
  return [Math.min(...at), Math.max(...at)];
}
/** The part of the window that a cloud takes: [left, low, right, high], in units from its foot, for an eye that is `off` to the side of it, `up` above it and `far` away. */
function spanOf(sheets, off, up, far, astray) {
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  const grow = (x, y) => {
    box[0] = Math.min(box[0], x);
    box[1] = Math.min(box[1], y);
    box[2] = Math.max(box[2], x);
    box[3] = Math.max(box[3], y);
  };
  for (const s of sheets) {
    for (const [z, low, high, left, right] of s.hull) {
      const k = 1 / Math.max(NEAR, 1 - z / far);
      grow(off + (left - off) * k, up + (low - up) * k);
      grow(off + (right - off) * k, up + (high - up) * k);
    }
    if (s.grounded) box[1] = Math.min(box[1], rise(s.frame[1], s, up, far)[0]);
  }
  const more = MARGIN + astray * 0.5;
  return box.map((v, i) => (i < 2 ? v - more : v + more));
}

export class Painter {
  constructor(g, billow) {
    this.g = g;
    this.billow = billow;
    this.sky = g.program(SKY);
    const source = SHEET.replace('GLORY_', GLORY);
    this.one = g.program(source, { BUMPS: '1.9' }, SHEET_AT);
    this.two = g.program(source, { BUMPS: '1.9', TWO: 1 }, SHEET_AT);
    this.word = g.program(WORD);
  }

  /** air: everything about the hour and the place, by the names the programs use. */
  begin(air) {
    this.air = {
      ...air,
      billow: this.billow,
      floor_: air.above.map((v, i) => v * 0.8 + air.beams[0][i] * 0.1 + air.beams[1][i] * 0.1),
      beams: air.beams.flat(),
      mist: air.mist.flat(),
    };
    this.reads = 0;
    this.drawn = 0;
    this.sky.set(this.air);
    this.g.draw(null);
  }

  /**
   * One sheet of cloud, or two photographs of it from different heights: `two` { sheet, turn }. at: [x, y, z] of its foot, grow: how large. seen: 0 to 1. slide: how far a stretch has been pushed along.
   * lit: how much of the first sun it gets. key: a light on it alone, from where the moon is. over: how steeply we look at the highest place that something nearer hides. clear: how much less haze there is in front of it, 0 to 1. lamp: { at: [x, y], wide, strong, glow } a light inside.
   */
  cloud(
    sheet,
    {
      at,
      grow = 1,
      seen = 1,
      slide = 0,
      lit = 1,
      lamp = null,
      flash = 0,
      astray = [0, 1],
      key = DARK,
      clear = 0,
      two = null,
      over = -Infinity,
    },
  ) {
    const { full, lens, eye } = this.air;
    const near = (eye[2] - at[2]) / grow;
    if (near < 0.6 || seen <= 0 || !sheet.done || (two && !two.sheet.done)) return;
    const up = (eye[1] - at[1]) / grow;
    const span = spanOf(two ? [sheet, two.sheet] : [sheet], (eye[0] - at[0]) / grow, up, near, astray[0]);
    span[1] = Math.max(span[1], up + over * near);
    if (span[1] >= span[3]) return;
    const texel = ((sheet.frame[2] / sheet.lights.w) * full[0]) / (2 * lens[0] * near);
    const p = two ? this.two : this.one;
    if (two)
      p.set({
        lights2: two.sheet.lights,
        form2: two.sheet.form,
        frame2: two.sheet.frame,
        lean2: two.sheet.lean,
        turn: two.turn,
      });
    p.set({
      ...this.air,
      expose: at[2] < 1.3 ? this.air.bankExposure : this.air.nameExposure,
      lights: sheet.lights,
      form: sheet.form,
      spot: [...at, grow],
      frame: sheet.frame,
      span,
      deep: sheet.deep,
      lean: sheet.lean,
      wide_: sheet.wrap ? 1 : 0,
      wrapped: sheet.wrap ? 1 : 0,
      crisp: Math.max(0.15, Math.min(2.2, Math.log2(texel) * 0.9 + 0.3)),
      ...{ seen, slide, lit, flash, astray, key },
      haze: this.air.haze * (1 - clear),
      lamp: lamp ? [...lamp.at, lamp.wide, lamp.strong] : [0, 0, 1, 0],
      glow: lamp?.glow ?? DARK,
    });
    this.g.draw(null, { quads: 1, over: true });
    this.drawn++;
  }

  /** One word of the name. */
  letters(word, seen = 1) {
    this.word.set({ ...this.air, expose: this.air.nameExposure, word, seen });
    this.g.draw(null, { over: true });
  }
}
