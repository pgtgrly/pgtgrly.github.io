/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The film: what is painted keeps its real light, however bright. A lens looks at it that is sharp at one distance only, as
// close to small things it is, bright things glow, and at the very end it becomes the picture for the screen. Only at the full
// level. The light one paints straight onto the page.
import { HEAD } from './stage/card.js';
import { DONE } from './glsl.js';

const LENS = `
uniform float near, far, focus, open; // open: how large a point becomes that is endlessly far away, of the picture's height
float away(float d) { return 2.0 * near * far / (far + near - (d * 2.0 - 1.0) * (far - near)); }
// how blurred: below 0 in front of what is sharp
float blur(float z) { return clamp((z - focus) / z, -2.2, 1.0) * open; }
`;
const HALVE = `${HEAD}
uniform sampler2D from, deep;
uniform vec2 dot1;
${LENS}
void main() {
  vec4 z = vec4(texture(deep, v + dot1 * vec2(-0.5, -0.5)).r, texture(deep, v + dot1 * vec2(0.5, -0.5)).r, texture(deep, v + dot1 * vec2(-0.5, 0.5)).r, texture(deep, v + dot1 * vec2(0.5, 0.5)).r);
  float d = min(min(z.x, z.y), min(z.z, z.w));
  o = vec4(min(texture(from, v).rgb, vec3(30.0)), blur(away(d)));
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
  for (int i = 0; i < TAPS; i++) {
    float far = sqrt((float(i) + 0.5) / float(TAPS)) * most, a = float(i) * 2.39996 + turn * 0.2;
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
uniform sampler2D from, deep, soft, glow, broad;
uniform vec2 size;
uniform float much, time;
${LENS}
${DONE}
void main() {
  vec3 c = texture(from, v).rgb;
  vec4 s = texture(soft, v);
  float b = max(abs(blur(away(texture(deep, v).r))), s.a * 0.9) * size.y;
  c = mix(c, s.rgb, smoothstep(0.7, 2.4, b));
  c += texture(glow, v).rgb * much + texture(broad, v).rgb * much * 0.6;
  // the corners fall off a little, as behind a lens
  vec2 q = v - 0.5;
  c *= 1.0 - 0.55 * dot(q, q);
  c = film(c);
  float n = fract(sin(dot(gl_FragCoord.xy + fract(time) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  o = vec4(c + n * (0.01 + 0.016 * (1.0 - c)), 1.0);
}`;

export function film(kit) {
  const { gl } = kit,
    LEVELS = 6;
  const halve = kit.program(HALVE),
    spread = kit.program(SPREAD.replaceAll('TAPS', '42')),
    down = kit.program(DOWN),
    up = kit.program(UP),
    last = kit.program(LAST);
  // colour with room for what is brighter than white, and with `deep` how far away it is
  function sheet(old, w, h, deep) {
    if (old && old.w === w && old.h === h) return old;
    const s = old ?? {
      t: kit.texture(),
      f: gl.createFramebuffer(),
      d: deep && kit.texture(false, gl.NEAREST),
    };
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, s.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, s.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.t, 0);
    if (s.d) {
      gl.bindTexture(gl.TEXTURE_2D, s.d);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.DEPTH_COMPONENT24,
        w,
        h,
        0,
        gl.DEPTH_COMPONENT,
        gl.UNSIGNED_INT,
        null,
      );
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, s.d, 0);
    }
    return Object.assign(s, { w, h });
  }
  const steps = [];
  const f = {
    size(w, h) {
      f.main = sheet(f.main, w, h, true);
      f.under = sheet(f.under, Math.ceil(w / 2), Math.ceil(h / 2), true);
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
    // what the lamp sees: how far it gets before something is in the way
    shade(size = 1024) {
      if (f.dark) return f.dark;
      const t = kit.texture(false, gl.NEAREST),
        fb = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.DEPTH_COMPONENT24,
        size,
        size,
        0,
        gl.DEPTH_COMPONENT,
        gl.UNSIGNED_INT,
        null,
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0);
      gl.drawBuffers([gl.NONE]);
      return (f.dark = { t, f: fb, w: size, h: size });
    },
    show({ much, time, lens }) {
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      const { main, half, soft } = f,
        wide = [main.w / main.h, 1];
      kit.onto(half);
      kit.use(halve, { from: main, deep: main.d, dot1: [1 / main.w, 1 / main.h], ...lens });
      kit.fill();
      kit.onto(soft);
      kit.use(spread, { from: half, wide, most: Math.min(0.034, lens.open * 1.5), dot1: 1 / half.h });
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
        deep: main.d,
        soft,
        glow: steps[0],
        broad: steps[3],
        size: [main.w, main.h],
        much,
        time,
        ...lens,
      });
      kit.fill();
    },
  };
  return f;
}
