/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Only at the full level. The picture is first painted with its real light, however bright, and with clean edges. What is brighter
// than white then glows into the smoke around it, and at the very end it becomes a picture for the screen.
import { HEAD } from '../stage/card.js';
import { FILM } from './glsl.js';

const DOWN = `${HEAD}
uniform sampler2D from;
uniform vec2 dot1;
uniform float first;
vec3 at(vec2 q) {
  vec3 c = min(texture(from, v + q * dot1).rgb, vec3(24.0));
  // from the first step on only what is really bright counts
  if (first > 0.5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(1.0, 4.0, l) / (1.0 + l * 0.1); }
  return c;
}
void main() {
  vec3 c = at(vec2(0)) * 0.125;
  c += (at(vec2(-2, 2)) + at(vec2(2, 2)) + at(vec2(-2, -2)) + at(vec2(2, -2))) * 0.03125;
  c += (at(vec2(0, 2)) + at(vec2(-2, 0)) + at(vec2(2, 0)) + at(vec2(0, -2))) * 0.0625;
  c += (at(vec2(-1, 1)) + at(vec2(1, 1)) + at(vec2(-1, -1)) + at(vec2(1, -1))) * 0.125;
  o = vec4(c, 1.0);
}`;
const UP = `${HEAD}
uniform sampler2D from;
uniform vec2 dot1;
uniform float much;
void main() {
  vec3 c = texture(from, v).rgb * 4.0;
  for (int i = -1; i < 2; i += 2) {
    c += (texture(from, v + vec2(i, 0) * dot1).rgb + texture(from, v + vec2(0, i) * dot1).rgb) * 2.0;
    c += texture(from, v + vec2(i, i) * dot1).rgb + texture(from, v + vec2(i, -i) * dot1).rgb;
  }
  o = vec4(c / 16.0 * much, 1.0);
}`;
const LAST = `${HEAD}
uniform sampler2D from, glow, wide;
uniform float much, time;
${FILM}
void main() {
  vec3 c = texture(from, v).rgb;
  c += texture(glow, v).rgb * much + texture(wide, v).rgb * much * 0.8;
  vec2 q = v - 0.5;
  c *= 1.0 - 0.55 * dot(q, q); // the corners fall off a little, as behind a lens
  c = film1(c);
  float n = fract(sin(dot(gl_FragCoord.xy + fract(time) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  o = vec4(c + n * 0.014, 1.0);
}`;
const LEVELS = 6,
  SAMPLES = 4;

// can this card do it at all?
export const canLook = (gl) => !!gl.getExtension('EXT_color_buffer_float');
export function look(kit) {
  const { gl } = kit,
    down = kit.program(DOWN),
    up = kit.program(UP),
    last = kit.program(LAST);
  const most = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)?.[0] ?? 0,
    n = Math.min(SAMPLES, most);
  const many = { f: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer() };
  let main = null,
    W = 0,
    H = 0;
  const steps = [];
  function sheet(old, w, h) {
    if (old && old.w === w && old.h === h) return old;
    const s = old ?? { t: kit.texture(), f: gl.createFramebuffer() };
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, s.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, s.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.t, 0);
    return Object.assign(s, { w, h });
  }
  function size(w, h) {
    if (W === w && H === h) return;
    [W, H] = [w, h];
    main = sheet(main, w, h);
    let a = w,
      b = h;
    for (let i = 0; i < LEVELS; i++) {
      a = Math.max(2, Math.ceil(a / 2));
      b = Math.max(2, Math.ceil(b / 2));
      steps[i] = sheet(steps[i], a, b);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, many.f);
    gl.bindRenderbuffer(gl.RENDERBUFFER, many.c);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA16F, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, many.c);
    gl.bindRenderbuffer(gl.RENDERBUFFER, many.d);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, many.d);
  }
  return {
    begin(w, h) {
      size(w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, many.f);
    },
    end(much, time) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, many.f);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, main.f);
      gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      let from = main;
      steps.forEach((to, i) => {
        kit.onto(to);
        kit.use(down, { from, dot1: [1 / from.w, 1 / from.h], first: i ? 0 : 1 });
        kit.fill();
        from = to;
      });
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      for (let i = LEVELS - 1; i > 0; i--) {
        kit.onto(steps[i - 1]);
        kit.use(up, { from: steps[i], dot1: [1 / steps[i].w, 1 / steps[i].h], much: 0.85 });
        kit.fill();
      }
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, W, H);
      kit.use(last, { from: main, glow: steps[0], wide: steps[3], much, time });
      kit.fill();
    },
    putAway() {
      gl.deleteFramebuffer(many.f);
      gl.deleteRenderbuffer(many.c);
      gl.deleteRenderbuffer(many.d);
      for (const q of [main, ...steps]) if (q) (gl.deleteFramebuffer(q.f), gl.deleteTexture(q.t));
    },
  };
}
