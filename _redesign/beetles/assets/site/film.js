/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Only at the full level: the light is kept as bright as it is, on a sheet of its own. What is not in focus becomes round
// and soft, what is very bright glows, and the last step makes the picture for the screen out of it.
//
//   const f = film(kit);  f.size(w, h);  f.onto();  …draw…  f.show({ lens, focus, open, time, mood, dots });
//   f.plain = true: the device is too slow for it after all. Then only the last step is left
import { HEAD } from './stage/card.js';
import { FINISH } from './light.js';

// half as large, and in its fourth number how far out of focus each dot is: below 0 it is too near, above 0 too far away
const HALVE = `${HEAD}
uniform sampler2D from;
uniform highp sampler2D deep;
uniform vec4 focus; // how far away, how much that is behind it blurs, how much what is before it, the near end of what is seen
uniform vec2 dot1;
void main() {
  vec3 c = vec3(0.);
  float nearest = 1.;
  for (int i = 0; i < 4; i++) {
    vec2 q = v + (vec2(i & 1, i >> 1) - .5) * dot1;
    vec3 a = min(texture(from, q).rgb, vec3(30.));
    c += a;
    nearest = min(nearest, texture(deep, q).r);
  }
  float far = 2.0016 * focus.w / (1.0016 - (nearest * 2. - 1.)), k = 1. - focus.x / far;
  o = vec4(c / 4., clamp(k > 0. ? max(0., k - .2) * focus.y : min(0., k + .2) * focus.z, -1., 1.));
}`;
// each dot is spread over a disc
const SPREAD = `${HEAD}
uniform sampler2D from;
uniform vec2 dot1;
uniform float wide;
void main() {
  vec4 own = texture(from, v);
  vec3 c = own.rgb;
  float all = 1., cover = abs(own.a), r, begin = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) * 6.283;
  for (int i = 0; i < 34; i++) {
    float a = begin + float(i) * 2.39996;
    r = sqrt((float(i) + .5) / 34.);
    vec4 s = texture(from, v + vec2(cos(a), sin(a)) * r * wide * dot1);
    // what lies behind a sharp thing doesn't run over it
    float k = s.a > own.a && own.a > -.05 ? min(abs(s.a), abs(own.a) * 1.6 + .02) : abs(s.a);
    float w = smoothstep(r - .12, r + .06, k) * (1. + dot(s.rgb, vec3(.12)));
    c += s.rgb * w;
    all += w;
    cover = max(cover, w > .3 && s.a < 0. ? min(1., -s.a * 1.2) : 0.);
  }
  o = vec4(c / all, cover);
}`;
const DOWN = `${HEAD}
uniform sampler2D from;
uniform vec2 dot1;
uniform float first;
vec3 at(vec2 q) {
  vec3 c = min(texture(from, v + q * dot1).rgb, vec3(30.));
  float l = max(c.r, max(c.g, c.b));
  return first > .5 ? c * smoothstep(1.5, 5., l) / (1. + l * .06) : c;
}
void main() {
  vec3 c = at(vec2(0)) * .125;
  c += (at(vec2(-2, 2)) + at(vec2(2, 2)) + at(vec2(-2, -2)) + at(vec2(2, -2))) * .03125;
  c += (at(vec2(0, 2)) + at(vec2(-2, 0)) + at(vec2(2, 0)) + at(vec2(0, -2))) * .0625;
  c += (at(vec2(-1, 1)) + at(vec2(1, 1)) + at(vec2(-1, -1)) + at(vec2(1, -1))) * .125;
  o = vec4(c, 1.);
}`;
const UP = `${HEAD}
uniform sampler2D from;
uniform vec2 dot1;
uniform float much;
void main() {
  vec3 c = texture(from, v).rgb * 4.;
  for (int i = -1; i < 2; i += 2) {
    c += (texture(from, v + vec2(i, 0) * dot1).rgb + texture(from, v + vec2(0, i) * dot1).rgb) * 2.;
    c += texture(from, v + vec2(i, i) * dot1).rgb + texture(from, v + vec2(i, -i) * dot1).rgb;
  }
  o = vec4(c / 16. * much, 1.);
}`;
const LAST = `${HEAD}
uniform sampler2D from, soft, glow, wide;
uniform float much, time;
${FINISH}
void main() {
  vec2 e = v - .5;
  vec4 b = texture(soft, v);
  vec3 c = texture(from, v).rgb;
  // a lens bends red a little less than blue, towards the corners
  vec2 off = e * dot(e, e) * .010 * much;
  c.r = texture(from, v - off).r;
  c.b = texture(from, v + off).b;
  c = mix(c, b.rgb, smoothstep(.04, .26, b.a) * much);
  c += (texture(glow, v).rgb * .34 + texture(wide, v).rgb * .30) * much;
  c = toned(c);
  c *= mix(vec3(1.), vec3(.30, .30, .42), dot(e, e) * mood.y);
  float n = fract(sin(dot(gl_FragCoord.xy + fract(time) * 61., vec2(12.9898, 78.233))) * 43758.5453) - .5;
  o = vec4(c + n * (.010 + .016 * (1. - c)), 1.);
}`;

export function film(kit) {
  const { gl } = kit,
    LEVELS = 5,
    program = Object.fromEntries(Object.entries({ HALVE, SPREAD, DOWN, UP, LAST }).map(([k, text]) => [k, kit.program(text)])), // prettier-ignore
    most = Math.max(0, ...(gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES) ?? [])),
    many = Math.min(4, most),
    main = { t: kit.texture(), d: kit.texture(false, gl.NEAREST), f: gl.createFramebuffer(), w: 0, h: 0 },
    // painted with several samples in each dot, then brought down to one
    raw = { f: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer() },
    black = kit.texture();
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  const sheet = (old, w, h) => {
    const s = old ?? { t: kit.texture(), f: gl.createFramebuffer() };
    if (s.w === w && s.h === h) return s;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, s.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, s.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.t, 0);
    return Object.assign(s, { w, h });
  };
  const steps = [];
  let half, soft;
  const pass = (p, to, values) => {
    kit.onto(to);
    kit.use(p, values);
    kit.fill();
  };
  const f = {
    plain: false,
    size(w, h) {
      if (main.w === w && main.h === h) return;
      Object.assign(main, { w, h });
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, main.t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.bindTexture(gl.TEXTURE_2D, main.d);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); // prettier-ignore
      gl.bindFramebuffer(gl.FRAMEBUFFER, main.f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, main.t, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, main.d, 0);
      if (many > 1) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, raw.f);
        for (const [b, kind, where] of [
          [raw.c, gl.RGBA16F, gl.COLOR_ATTACHMENT0],
          [raw.d, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT],
        ]) {
          gl.bindRenderbuffer(gl.RENDERBUFFER, b);
          gl.renderbufferStorageMultisample(gl.RENDERBUFFER, f.plain ? Math.min(2, many) : many, kind, w, h);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, where, gl.RENDERBUFFER, b);
        }
      }
      half = sheet(half, Math.ceil(w / 2), Math.ceil(h / 2));
      soft = sheet(soft, half.w, half.h);
      let a = half.w,
        b = half.h;
      for (let i = 0; i < LEVELS; i++) {
        a = Math.max(2, Math.ceil(a / 2));
        b = Math.max(2, Math.ceil(b / 2));
        steps[i] = sheet(steps[i], a, b);
      }
    },
    onto(w = main.w, h = main.h) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, many > 1 ? raw.f : main.f);
      gl.viewport(0, 0, w, h);
    },
    show({ lens, focus: [far, behind, before], mood, dots, veil, time }) {
      if (many > 1) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, raw.f);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, main.f);
        gl.blitFramebuffer(0, 0, main.w, main.h, 0, 0, main.w, main.h, gl.COLOR_BUFFER_BIT | (f.plain ? 0 : gl.DEPTH_BUFFER_BIT), gl.NEAREST); // prettier-ignore
      }
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      const one = (q) => [1 / q.w, 1 / q.h];
      if (!f.plain) {
        pass(program.HALVE, half, { from: main, deep: main.d, focus: [far, behind, before, lens[2]], dot1: one(main) }); // prettier-ignore
        pass(program.SPREAD, soft, { from: half, dot1: one(half), wide: half.h / 58 });
        let from = main;
        steps.forEach((to, i) => {
          pass(program.DOWN, to, { from, dot1: one(from).map((v) => v * (i ? 1 : 2)), first: i ? 0 : 1 });
          from = to;
        });
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        for (let i = LEVELS - 1; i > 0; i--)
          pass(program.UP, steps[i - 1], { from: steps[i], dot1: one(steps[i]), much: 0.8 });
        gl.disable(gl.BLEND);
      }
      const no = f.plain ? black : null;
      pass(program.LAST, null, { from: main, soft: no ?? soft, glow: no ?? steps[0], wide: no ?? steps[3], much: f.plain ? 0 : 1, mood, dots, veil, time }); // prettier-ignore
    },
  };
  return f;
}
