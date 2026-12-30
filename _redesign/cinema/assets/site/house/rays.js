/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name on its way through the smoke, seen from the stage: every letter leaves a long shaft behind it, and all of them come
// from the lens. Worked out once, when the house is built. After that it is one picture.
import { HEAD } from '../stage/card.js';
import { NOISE, give } from './glsl.js';

// how large the sheet is, seen from the lens in its middle: the letters are the upper part of it
export const ROOM = { high: 1.1, name: [0.0, 0.43, 0.68] }; // the middle of the name and half its width, in halves of the sheet
const BAKE = `${HEAD}
uniform sampler2D name;
uniform vec4 box; // the name: middle and half its size, from -1 to 1
float at(vec2 p, float lod) {
  vec2 q = (p - box.xy) / box.zw;
  float out1 = length(max(abs(q) - 1.0, 0.0));
  float k = lod < 0.5 ? step(out1, 0.0) : max(0.0, 1.0 - out1 * 2.6);
  return textureLod(name, clamp(q, -1.0, 1.0) * 0.5 + 0.5, lod).r * k * k; // what is blurred ends softly
}
void main() {
  vec2 p = v * 2.0 - 1.0;
  float sharp = at(p, 0.0), shaft = 0.0, sum = 0.0;
  // between here and the lens, and what lies behind the letters: light comes out of them towards you
  for (int i = 0; i < 90; i++) {
    float t = (float(i) + 0.5) / 90.0, k = 1.0 - 0.62 * t, w = exp(-2.6 * t);
    shaft += at(p * k, 1.0 + 2.0 * t) * w;
    sum += w;
  }
  float glow = at(p, 4.0) * 0.6 + at(p, 5.6) * 0.5;
  o = vec4(sharp, shaft / sum, glow, 1.0);
}`;
const VERTEX = `#version 300 es
precision highp float;
in vec2 at;
uniform vec4 where; // middle and half its size, in halves of the window
out vec2 v;
void main() { v = at * 0.5 + 0.5; gl_Position = vec4(where.xy + at * where.zw, 0.0, 1.0); }`;
const draw = (fine) => `${HEAD}
uniform sampler2D baked;
uniform vec4 much; // how bright, the time, how sharp, and how wide the sheet is for its height
uniform vec3 ink, dye;
${NOISE}
${give(fine)}
void main() {
  vec3 c = texture(baked, v).rgb;
  vec2 p = (v * 2.0 - 1.0) * vec2(much.w, 1.0);
  float a = atan(p.x, p.y), r = length(p);
  float smoke = mist(p * 3.0 + vec2(much.y * 0.2, -much.y * 0.13)) * 0.7 + mist(p * 7.0 - much.y * 0.21) * 0.45;
  float dust = 0.72 + 0.4 * mist(vec2(a * 14.0, r * 1.2 - much.y * 0.12));
  float star = exp(-r * r * 260.0) * 2.6 + 0.011 / (r * r * 7.0 + 0.01) * smoothstep(1.0, 0.2, r);
  vec3 light = ink * (c.r * much.z * (0.8 + 0.3 * smoke) + c.b * 0.22) + mix(ink, dye, 0.6) * c.g * 1.9 * smoke * dust + mix(ink, dye, 0.2) * star;
  light *= much.x * smoothstep(1.0, 0.72, max(abs(v.x * 2.0 - 1.0), abs(v.y * 2.0 - 1.0)));
  vec4 q = give(light, 1.0);
  o = vec4(q.rgb, 0.0);
}`;
export function rays(kit, fine) {
  const { gl } = kit,
    bake = kit.program(BAKE),
    show = kit.program(draw(fine), VERTEX);
  let sheet = null,
    shape = 0;
  return {
    make(name, wide) {
      const w = fine ? 1400 : 720;
      sheet = kit.target(w, w, { reuse: sheet ?? undefined });
      shape = wide;
      const half = ROOM.name[2];
      kit.onto(sheet);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      kit.use(bake, { name: name.t, box: [ROOM.name[0], ROOM.name[1], half, half * wide * name.high] });
      kit.fill();
    },
    get shape() {
      return shape;
    },
    draw(where, values) {
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, fine ? gl.ONE : gl.ONE_MINUS_SRC_COLOR);
      kit.use(show, { baked: sheet.t, where, ...values });
      kit.fill();
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
    },
  };
}
