/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The film: what is painted keeps its real light, however bright, and beside it how blurred the lens sees that place. Out of
// focus things spread, bright things glow, edges are smoothed, and at the very end it becomes the picture for the screen. Only at
// the full level. The light one paints straight onto the page.
import { HEAD } from './stage/card.js';
import { DONE } from './glsl.js';

const HALVE = `${HEAD}
uniform sampler2D from;
uniform vec2 dot1;
void main() {
  vec4 a = texture(from, v + dot1 * vec2(-0.5, -0.5)), b = texture(from, v + dot1 * vec2(0.5, -0.5)), c = texture(from, v + dot1 * vec2(-0.5, 0.5)), d = texture(from, v + dot1 * vec2(0.5, 0.5));
  o = vec4(min((a.rgb + b.rgb + c.rgb + d.rgb) * 0.25, vec3(30.0)), min(min(a.a, b.a), min(c.a, d.a)));
}`;
// Every point is spread over a disc. Looked at from the other side: from which discs around does this point get light?
const SPREAD = `${HEAD}
uniform sampler2D from;
uniform vec2 wide; // the width and height of the picture, in heights
uniform float most, dot1;
void main() {
  vec4 here = texture(from, v);
  vec3 sum = here.rgb;
  float all = 1.0, turn = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.283;
  float reach = dot1, own = abs(here.a);
  for (int i = 0; i < 40; i++) {
    float far = sqrt((float(i) + 0.5) / 40.0) * most, a = float(i) * 2.39996 + turn * 0.2;
    vec4 c = texture(from, v + vec2(cos(a), sin(a)) * far / wide);
    float s = abs(c.a);
    // what lies further back doesn't bleed over what is sharp in front of it
    if (c.a > here.a) s = min(s, own * 1.6);
    float w = smoothstep(far - reach * 2.0, far + reach * 0.5, s);
    sum += mix(sum / all, c.rgb, w);
    all += 1.0;
  }
  o = vec4(sum / all, own);
}`;
const DOWN = `${HEAD}
uniform sampler2D from;
uniform vec2 dot1;
uniform float first;
vec3 at(vec2 q) {
  vec3 c = min(texture(from, v + q * dot1).rgb, vec3(40.0));
  if (first < 0.5) return c;
  float k = max(c.r, max(c.g, c.b));
  return c * smoothstep(0.7, 2.2, k) / (1.0 + k * 0.1);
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
uniform sampler2D from, soft, glow, broad;
uniform vec2 size;
uniform float much, time;
${DONE}
vec4 at(vec2 q) { return texture(from, v + q / size); }
float bright1(vec3 c) { c = c / (1.0 + c); return dot(c, vec3(0.3, 0.59, 0.11)); }
void main() {
  vec4 m = at(vec2(0.0));
  vec3 c = m.rgb;
  // stairs along an edge: look along it and take what is there
  vec3 nw = at(vec2(-0.5, 0.5)).rgb, ne = at(vec2(0.5, 0.5)).rgb, sw = at(vec2(-0.5, -0.5)).rgb, se = at(vec2(0.5, -0.5)).rgb;
  float a = bright1(nw), b = bright1(ne), d = bright1(sw), e = bright1(se), k = bright1(c);
  float low = min(k, min(min(a, b), min(d, e))), high = max(k, max(max(a, b), max(d, e)));
  if (high - low > 0.05 * max(0.4, high)) {
    vec2 way = vec2(-((a + b) - (d + e)), (a + d) - (b + e));
    way = clamp(way / (min(abs(way.x), abs(way.y)) + max((a + b + d + e) * 0.03, 0.008)), -6.0, 6.0);
    vec3 two = 0.5 * (at(way * -0.167).rgb + at(way * 0.167).rgb), four = two * 0.5 + 0.25 * (at(way * -0.5).rgb + at(way * 0.5).rgb);
    float f = bright1(four);
    c = f < low || f > high ? two : four;
  }
  vec4 s = texture(soft, v);
  c = mix(c, s.rgb, smoothstep(0.7, 2.4, max(abs(m.a), s.a * 0.9) * size.y));
  c += texture(glow, v).rgb * much + texture(broad, v).rgb * much * 0.6;
  // the corners fall off a little, as behind a lens
  vec2 q = v - 0.5;
  c *= 1.0 - 0.5 * dot(q, q);
  c = film(c);
  float n = fract(sin(dot(gl_FragCoord.xy + fract(time) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  o = vec4(c + n * (0.008 + 0.014 * (1.0 - c)), 1.0);
}`;

export function film(kit) {
  const { gl } = kit,
    LEVELS = 6;
  const halve = kit.program(HALVE),
    spread = kit.program(SPREAD),
    down = kit.program(DOWN),
    up = kit.program(UP),
    last = kit.program(LAST);
  // colour with room for what is brighter than white, and with `deep` which thing is in front
  function sheet(old, w, h, deep) {
    if (old && old.w === w && old.h === h) return old;
    const s = old ?? { t: kit.texture(), f: gl.createFramebuffer(), d: deep && gl.createRenderbuffer() };
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, s.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, s.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.t, 0);
    if (s.d) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, s.d);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, s.d);
    }
    return Object.assign(s, { w, h });
  }
  const steps = [];
  const f = {
    size(w, h) {
      f.main = sheet(f.main, w, h, true);
      f.half = sheet(f.half, Math.ceil(w / 2), Math.ceil(h / 2), false);
      f.soft = sheet(f.soft, Math.ceil(w / 2), Math.ceil(h / 2), false);
      let a = w,
        b = h;
      for (let i = 0; i < LEVELS; i++) {
        a = Math.max(2, Math.ceil(a / 2));
        b = Math.max(2, Math.ceil(b / 2));
        steps[i] = sheet(steps[i], a, b, false);
      }
    },
    show({ much, time, open }) {
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      const { main, half, soft } = f;
      kit.onto(half);
      kit.use(halve, { from: main, dot1: [1 / main.w, 1 / main.h] });
      kit.fill();
      kit.onto(soft);
      kit.use(spread, {
        from: half,
        wide: [main.w / main.h, 1],
        most: Math.min(0.034, open * 1.6),
        dot1: 1 / half.h,
      });
      kit.fill();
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
      kit.onto(null);
      kit.use(last, {
        from: main,
        soft,
        glow: steps[0],
        broad: steps[3],
        size: [main.w, main.h],
        much,
        time,
      });
      kit.fill();
    },
  };
  return f;
}
