/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Between two shots, lumps of clay are pressed flat against the glass in front of the lens until there is nothing else to see.
// Behind them the set is changed. If the next set is not ready yet, they go on being kneaded.
import * as T from '../kit/three.min.js';
import { pass } from './skin.js';
import { light } from './stuff.js';

const LUMPS = 26;
const FRAG = `uniform sampler2D a, skin; uniform vec4 lump[${LUMPS}]; uniform vec3 tone[3]; uniform float aspect, beat, glow, most;
float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y) - .5; }
// how thick the clay is here, and which lump it belongs to
float thick(vec2 p, out float who, out float seam) {
  float best = -9., next = -9.; who = 0.; vec2 q = p + .05 * vec2(n(p * 3.1 + beat), n(p * 3.1 + 7. + beat)) + .012 * vec2(n(p * 17. + beat * 3.), n(p * 17. - beat));
  for (int i = 0; i < ${LUMPS}; i++) { vec4 l = lump[i]; if (l.z <= .001) continue; vec2 d = q - l.xy; float s = sin(l.w), c = cos(l.w); d = mat2(c, s, -s, c) * d * vec2(1., 1.25); float k = l.z - length(d); if (k > best) { next = best; best = k; who = float(i); } else next = max(next, k); }
  seam = best - next; return best;
}
float high(vec2 p) { float w, s, k = thick(p, w, s); return .055 * (1. - exp(-max(k, 0.) * 26.)) - .02 * exp(-s * 48.) * step(0., k) + .012 * n(p * 5. + w * 3.); }
void main() {
  vec2 p = (vUv - .5) * vec2(aspect, 1.); vec3 c = texture(a, vUv).rgb; float who, seam, k = thick(p, who, seam);
  // its shadow falls on the picture first
  float w2, s2, sh = thick(p + vec2(-.03, .035), w2, s2); c *= 1. - .8 * smoothstep(-.05, .035, sh);
  if (k > -.004) {
    float e = .0035, z = high(p); vec3 N = normalize(vec3(z - high(p + vec2(e, 0.)), z - high(p + vec2(0., e)), e * 1.15));
    vec2 o = vec2(sin(who * 7.1), cos(who * 3.7)) * 3., q = p * (.95 + .2 * sin(who)); float t = who * 2.3 + beat * .013; q = mat2(cos(t), sin(t), -sin(t), cos(t)) * q; vec4 s = texture(skin, q * 1.25 + o + beat * .017), s1 = texture(skin, q * .7 - o);
    float touched = .5 + .9 * smoothstep(-.15, .2, n(p * 2.6 + who)); N = normalize(N + vec3(-(s.xy - .5) * 1.5 * touched - (s1.xy - .5) * .5, 0.));
    vec3 base = tone[int(mod(who, 3.))]; float m = n(vec2(p.x * 3. + n(p * 4.) * 2., p.y * 19. + n(p * 2.) * 6.) + who); base = mix(base, tone[int(mod(who + 1., 3.))], .5 * smoothstep(.2, .34, m)) * (.86 + .5 * (s.z - .5)) * (.9 + .4 * n(p * 6. + who * 5.));
    vec3 l = normalize(vec3(-.62, .5, .58)), v = vec3(0., 0., 1.), hh = normalize(l + v), r2 = normalize(vec3(.8, .25, .3)); float d = dot(N, l); vec3 wrap = vec3(.24, .1, .05), dif = max(vec3(d) + wrap, 0.) / (1. + wrap);
    float edge = smoothstep(-.004, .012, k), gap = mix(.35, 1., smoothstep(0., .03, seam)); vec3 q3 = base * (dif * vec3(1.55, 1.2, .86) + .16 * vec3(.55, .7, 1.) * max(dot(N, r2), 0.) * 2. + vec3(.16, .13, .12)) * gap + vec3(1., .86, .7) * (.05 * pow(max(dot(N, hh), 0.), 14.) + .05 * pow(max(dot(N, hh), 0.), 60.)) * gap; c = mix(c, q3 * glow, edge);
  }
  o = vec4(c, 1.);
}`;

export class Wipe {
  constructor() {
    this.p = pass(FRAG, {
      a: { value: null },
      skin: light.skin,
      lump: { value: Array.from({ length: LUMPS }, () => new T.Vector4()) },
      tone: { value: [0, 1, 2].map(() => new T.Color()) },
      aspect: { value: 1 },
      beat: { value: 0 },
      glow: { value: 1 },
      most: { value: 1 },
    });
    this.k = 0; // 0: nothing on the glass. 1: covered
  }
  // three colours of clay. k: how much of the way to them the kneading gets in one pose
  dress(tones, k) {
    tones.forEach((t, i) => this.p.u.tone.value[i].lerp(new T.Color(t), k));
  }
  // k: how covered. way: 1 the lumps come from the left, -1 from the right
  set(k, way, beat, aspect) {
    this.k = k;
    const { u } = this.p,
      columns = 6;
    u.beat.value = beat % 97;
    u.aspect.value = aspect;
    for (let i = 0; i < LUMPS; i++) {
      const c = i % columns,
        r = Math.floor(i / columns),
        j = Math.sin(i * 12.9898) * 43758.5453,
        a = j - Math.floor(j),
        j2 = Math.sin(i * 78.233 + 2) * 12543.21,
        b = j2 - Math.floor(j2),
        x = ((c + 0.5 + (r % 2 ? 0.25 : -0.25) + (a - 0.5) * 0.5) / columns - 0.5) * (aspect + 0.12),
        y = ((r + 0.5 + (b - 0.5) * 0.5) / Math.ceil(LUMPS / columns) - 0.5) * 1.12,
        late = 0.62 * (way > 0 ? x / aspect + 0.5 : 0.5 - x / aspect) + 0.12 * a,
        t = Math.max(0, Math.min(1, (k * 1.45 - late) / 0.55)),
        full = 0.2 + 0.2 * Math.max(aspect / columns, 0.2) + 0.11 * b + (aspect > 1 ? 0.03 : 0);
      u.lump.value[i].set(
        x,
        y,
        full * (1 - (1 - t) ** 2) * (1 + (t > 0 && t < 1 ? 0 : 0.03 * Math.sin(beat * 1.9 + i))),
        i * 1.3 + beat * 0.02,
      );
    }
  }
  run(gl, tex, to) {
    this.p.u.a.value = tex;
    this.p.run(gl, to);
  }
}
