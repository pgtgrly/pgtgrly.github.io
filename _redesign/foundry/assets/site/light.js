/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light of the iron. Everything that glows is drawn once more, small and seen straight from the front, and blurred.
// `begin` is where to draw it, `spread` does the rest: three strengths of blur, and the direction in which it gets brighter.
// Together that is under 0.1 million dots.
import { HEAD } from './stage/card.js';

const HALVE = `${HEAD}
uniform sampler2D from;
uniform vec2 dot1;
void main() {
  o = (texture(from, v + dot1 * vec2(-1, -1)) + texture(from, v + dot1 * vec2(1, -1)) + texture(from, v + dot1 * vec2(-1, 1)) + texture(from, v + dot1 * vec2(1, 1))) * 0.25;
}`;
// a soft roof over three by three dots. `more` is another picture that is added to it
const ROOF = `${HEAD}
uniform sampler2D from, more;
uniform vec2 dot1;
uniform float much, plus;
void main() {
  vec4 c = texture(from, v) * 4.0;
  for (float i = -1.0; i < 2.0; i += 2.0) {
    c += (texture(from, v + vec2(i, 0) * dot1) + texture(from, v + vec2(0, i) * dot1)) * 2.0;
    c += texture(from, v + vec2(i, i) * dot1) + texture(from, v + vec2(i, -i) * dot1);
  }
  o = c / 16.0 * much + texture(more, v) * plus;
}`;
const WAY = `${HEAD}
uniform sampler2D mid, wide;
uniform vec2 dot1;
uniform float half1;
vec2 up(sampler2D s, vec2 d) {
  const vec3 y = vec3(0.5, 0.4, 0.1);
  float a = dot(texture(s, v - vec2(d.x, 0)).rgb, y), b = dot(texture(s, v + vec2(d.x, 0)).rgb, y);
  float c = dot(texture(s, v - vec2(0, d.y)).rgb, y), e = dot(texture(s, v + vec2(0, d.y)).rgb, y);
  vec2 g = vec2(b - a, e - c) / (a + b + c + e + 1e-3) * 2.0;
  return g / (1.0 + length(g) * 0.35);
}
void main() {
  o = vec4(up(mid, dot1 * 2.0), up(wide, dot1 * 5.0)) * (half1 > 0.5 ? 0.5 : 1.0) + (half1 > 0.5 ? 0.5 : 0.0);
}`;

export function light(kit, { wide = 96 }) {
  const { gl } = kit,
    deep = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  gl.getExtension('OES_texture_float_linear');
  const [halve, roof, way] = [HALVE, ROOF, WAY].map((f) => kit.program(f));
  const kind = deep ? gl.RGBA16F : gl.RGBA8,
    room = deep ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
  function sheet(old, w, h) {
    if (old?.w === w && old.h === h) return old;
    const s = old ?? { t: kit.texture(), f: gl.createFramebuffer() };
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, s.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, kind, w, h, 0, gl.RGBA, room, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, s.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.t, 0);
    return Object.assign(s, { w, h });
  }
  const s = {};
  const l = {
    deep, // without it 1 stands for 8 times white
    size(W, H) {
      // half a window more on each side: iron that just left still shines in
      l.over = [W * 0.3, H * 0.3];
      const w = wide,
        h = Math.round((w * (H + 2 * l.over[1])) / (W + 2 * l.over[0]) / 8) * 8;
      s.first = sheet(s.first, w, h);
      for (const [name, by] of [
        ['a', 2],
        ['b', 4],
        ['c', 8],
        ['d', 16],
        ['tight', 2],
        ['mid', 4],
        ['e', 8],
        ['wide', 4],
        ['way', 4],
        ['f', 4],
        ['room', 16],
      ])
        // prettier-ignore
        s[name] = sheet(s[name], Math.max(3, Math.ceil(w / by)), Math.max(3, Math.ceil(h / by)));
      l.view = [w, h];
      l.W = W + 2 * l.over[0];
      l.H = H + 2 * l.over[1];
    },
    // the window's left lower corner in the world. Gives the rows of a camera without distance
    begin(x, y) {
      l.area = [x - l.over[0], y - l.over[1], 1 / l.W, 1 / l.H];
      kit.onto(s.first);
      gl.disable(gl.DEPTH_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return [2 / l.W, 0, 0, -1 - 2 * l.area[0] / l.W, 0, 2 / l.H, 0, -1 - 2 * l.area[1] / l.H, 0, 0, 0, 0, 0, 0, 0, 1]; // prettier-ignore
    },
    spread() {
      gl.disable(gl.BLEND);
      const go = (p, to, from, more) => {
        kit.onto(to);
        kit.use(p, { from, dot1: [1 / from.w, 1 / from.h], ...more });
        kit.fill();
      };
      const none = { more: s.first, much: 1, plus: 0 };
      go(halve, s.a, s.first);
      go(halve, s.b, s.a);
      go(halve, s.c, s.b);
      go(halve, s.d, s.c);
      go(roof, s.tight, s.a, none);
      go(roof, s.f, s.b, none);
      go(roof, s.mid, s.f, { more: s.b, much: 0.75, plus: 0.25 });
      go(roof, s.e, s.d, { more: s.c, much: 0.72, plus: 0.28 });
      go(roof, s.wide, s.e, none);
      go(roof, s.room, s.d, none);
      kit.onto(s.way);
      kit.use(way, { mid: s.mid, wide: s.wide, dot1: [1 / s.wide.w, 1 / s.wide.h], half1: deep ? 0 : 1 });
      kit.fill();
      return { tight: s.tight, mid: s.mid, wide: s.wide, way: s.way, room: s.room, area: l.area };
    },
  };
  return l;
}
