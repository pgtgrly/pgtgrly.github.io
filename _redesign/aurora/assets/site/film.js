/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two sheets to draw on before the picture is on the page. The mirror is what the fjord shows of the sky, at every level. The
// film is only for strong cards: edges are smooth on it, and whatever burns brightly glows into the night around it.
import { HEAD } from './stage/card.js';
import { AIR } from './lamps.js';

const STEPS = 6;
const DOWN = `${HEAD}
uniform sampler2D from;
uniform vec2 dot1;
uniform float first;
vec3 at(float x, float y) {
  vec3 c = texture(from, v + vec2(x, y) * dot1).rgb;
  return first > 0.5 ? c * smoothstep(0.34, 0.95, max(c.r, max(c.g, c.b))) : c;
}
void main() {
  vec3 c = at(0.0, 0.0) * 0.25;
  c += (at(-1.0, -1.0) + at(1.0, -1.0) + at(-1.0, 1.0) + at(1.0, 1.0)) * 0.125;
  c += (at(-2.0, 0.0) + at(2.0, 0.0) + at(0.0, -2.0) + at(0.0, 2.0)) * 0.0625;
  o = vec4(c, 1.0);
}`;
const UP = `${HEAD}
uniform sampler2D from;
uniform vec2 dot1;
uniform float much;
void main() {
  vec3 c = texture(from, v).rgb * 4.0;
  for (int i = -1; i < 2; i += 2) {
    float k = float(i);
    c += (texture(from, v + vec2(k, 0.0) * dot1).rgb + texture(from, v + vec2(0.0, k) * dot1).rgb) * 2.0;
    c += texture(from, v + vec2(k, k) * dot1).rgb + texture(from, v + vec2(k, -k) * dot1).rgb;
  }
  o = vec4(c / 16.0 * much, 1.0);
}`;
const LAST = `${HEAD}
uniform sampler2D from, glow, wide;
uniform float time, much;
${AIR}
void main() {
  vec3 c = texture(from, v).rgb, g = texture(glow, v).rgb, w = texture(wide, v).rgb;
  c += (g * 0.42 + w * 0.5) * (1.0 - 0.6 * c) * much * (1.0 - 0.8 * hush());
  vec2 q = v - 0.5;
  c *= 1.04 - 0.42 * dot(q, q);
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.28);
  float n = fract(sin(dot(gl_FragCoord.xy + fract(time) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  o = vec4(c + n * (0.006 + 0.016 * (1.0 - c)), 1.0);
}`;

function deep(gl, w, h, many) {
  const d = gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER, d);
  gl.renderbufferStorageMultisample(gl.RENDERBUFFER, many, gl.DEPTH_COMPONENT24, w, h);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
  return d;
}

export function mirror(kit) {
  const { gl } = kit;
  let sheet, d;
  return {
    size(w, h) {
      if (sheet?.w === w && sheet?.h === h) return;
      sheet = kit.target(w, h, { reuse: sheet });
      gl.bindFramebuffer(gl.FRAMEBUFFER, sheet.f);
      if (d) gl.deleteRenderbuffer(d);
      d = deep(gl, w, h, 0);
    },
    get sheet() {
      return sheet;
    },
  };
}

export function film(kit) {
  const { gl } = kit,
    down = kit.program(DOWN),
    up = kit.program(UP),
    last = kit.program(LAST);
  const f = gl.createFramebuffer(),
    steps = [];
  let sheet, plain, colour, d;
  return {
    size(w, h) {
      if (plain?.w === w && plain?.h === h) return;
      const many = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      if (colour) gl.deleteRenderbuffer(colour);
      if (d) gl.deleteRenderbuffer(d);
      colour = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, colour);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, many, gl.RGBA8, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colour);
      d = deep(gl, w, h, many);
      sheet = { f, w, h };
      plain = kit.target(w, h, { reuse: plain });
      for (let i = 0; i < STEPS; i++)
        steps[i] = kit.target(
          Math.max(2, Math.ceil(w / 2 ** (i + 1))),
          Math.max(2, Math.ceil(h / 2 ** (i + 1))),
          {
            reuse: steps[i],
          },
        );
    },
    get sheet() {
      return sheet;
    },
    // `much`: how strongly it glows. `light` knows where words lie
    show(time, much, light) {
      const { w, h } = plain;
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, plain.f);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      let from = plain;
      steps.forEach((to, i) => {
        kit.onto(to);
        kit.use(down, { from, dot1: [1 / from.w, 1 / from.h], first: i ? 0 : 1 });
        kit.fill();
        from = to;
      });
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      for (let i = STEPS - 1; i > 0; i--) {
        kit.onto(steps[i - 1]);
        kit.use(up, { from: steps[i], dot1: [1 / steps[i].w, 1 / steps[i].h], much: 0.8 });
        kit.fill();
      }
      gl.disable(gl.BLEND);
      kit.onto(null);
      kit.use(last, { ...light, from: plain, glow: steps[0], wide: steps[3], time, much });
      kit.fill();
    },
  };
}
