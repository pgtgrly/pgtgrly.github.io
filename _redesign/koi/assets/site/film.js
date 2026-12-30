/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The film: what is painted keeps its real light, however bright, and has soft edges. From it comes the glow round lamps and
// glitter, and at the very end the picture for the screen. Only at the full level: the light one paints straight onto the page.
import { HEAD } from './stage/card.js';
import { FINISH } from './glsl.js';

const DOWN = `${HEAD}
uniform sampler2D from;
uniform vec2 dot1;
uniform float first;
vec3 at(vec2 q) {
  vec3 c = min(texture(from, v + q * dot1).rgb, vec3(40.0));
  return first > 0.5 ? c / (1.0 + max(c.r, max(c.g, c.b)) * 0.12) : c;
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
uniform sampler2D from, glow;
uniform float much;
${FINISH}
void main() {
  o = vec4(finish(mix(texture(from, v).rgb, texture(glow, v).rgb, much)), 1.0);
}`;
const LEVELS = 6;

export function film(kit) {
  const { gl } = kit;
  if (!gl.getExtension('EXT_color_buffer_float')) return null;
  const many = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)?.[0] ?? 0,
    down = kit.program(DOWN),
    up = kit.program(UP),
    last = kit.program(LAST),
    raw = { f: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer(), w: 0, h: 0 },
    steps = [];
  let main;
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
    if (raw.w === w && raw.h === h) return;
    Object.assign(raw, { w, h });
    gl.bindFramebuffer(gl.FRAMEBUFFER, raw.f);
    for (const [r, kind, place] of [
      [raw.c, gl.RGBA16F, gl.COLOR_ATTACHMENT0],
      [raw.d, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT],
    ]) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, r);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(4, many), kind, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, place, gl.RENDERBUFFER, r);
    }
    main = sheet(main, w, h);
    for (let i = 0; i < LEVELS; i++) {
      [w, h] = [w, h].map((x) => Math.max(2, Math.ceil(x / 2)));
      steps[i] = sheet(steps[i], w, h);
    }
  }
  return {
    // from here on everything is painted onto the film
    start() {
      size(gl.canvas.width, gl.canvas.height);
      kit.onto(raw);
    },
    show(values, much) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, raw.f);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, main.f);
      gl.blitFramebuffer(0, 0, raw.w, raw.h, 0, 0, raw.w, raw.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, raw.f);
      gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.disable(gl.CULL_FACE);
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
        kit.use(up, { from: steps[i], dot1: [1 / steps[i].w, 1 / steps[i].h], much: 0.8 });
        kit.fill();
      }
      gl.disable(gl.BLEND);
      kit.onto(null);
      kit.use(last, { ...values, from: main, glow: steps[0], much });
      kit.fill();
    },
  };
}
