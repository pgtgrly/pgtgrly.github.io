/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lamp for a weak phone. The scene is made of sheets (sheets.js), and the light is worked out right where each of them is
// painted, so the picture is painted once and nothing is sent to the card. Two lights: one that is steered and the one that
// belongs to the place. Both throw shadows. What glows has its glow painted around it.
//
//   const l = lantern(kit);
//   const s = sheets(kit, { light: l });
//   l.size(W, H);
//   … s.put(…) everything …
//   l.light(s, [steered, place], mood);       each [x, y, how strong, how wide it is itself] or null; `mood` as in lamp.js
//   kit.onto(null); s.draw(W, H);
//
// It costs one small picture of what is in the way (a sixth of the window's width), a roll of 256 by 64 dots that is gone
// over eight times, and for each dot of the window two looks at the roll.
import { ADD, SOFTEN, UNROLL } from './shaders.js';

const FEW = 5, // the picture that light is stopped in is this many times smaller than the window
  ANGLES = 256,
  PASSES = 6,
  STEPS = 2 ** PASSES;

const GLSL = `
uniform sampler2D way;
uniform vec2 size, spot[2];
uniform vec3 dim, light;
uniform vec2 power, far;
uniform float reach, haze, shade, rich;
vec3 shine(vec3 c, vec2 p, float front) {
  float sum = 0.0, air = 0.0;
  for (int n = 0; n < 2; n++) {
    if (power[n] <= 0.0) continue;
    vec2 d = p - spot[n];
    float l = length(d), f = max(0.0, 1.0 - l / far[n]);
    if (f <= 0.0) continue;
    // weaker with every step away
    f *= f;
    float t = (1.0 - shade * textureLod(way, vec2(atan(-d.y, d.x) / 6.2831853, max(0.0, l - front) / reach), 0.0)[n]) * f * power[n];
    sum += t;
    air += t * f;
  }
  // the more light there is already, the less one more makes of it
  c *= dim + (1.0 - exp(-light * sum)) * 1.2;
  c += light * air * haze * (front > 0.0 ? 0.35 : 1.0) * (1.0 - 0.6 * c); // there is little air before what stands in front
  float most = max(c.r, max(c.g, c.b));
  if (most > 1.0) c = mix(c / most, vec3(1.0), min(1.0, (most - 1.0) * 0.55));
  c = mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, rich);
  // the corners go towards violet, as in lamp.js, and what is bright there stays bright
  vec2 q = p / size - 0.5;
  return c * mix(vec3(1.0), vec3(0.62, 0.5, 0.82), dot(q, q) * 0.9 * (1.0 - 0.7 * min(1.0, most)));
}`;

export function lantern(kit) {
  const { gl, use, onto, fill } = kit,
    unroll = kit.program(UNROLL),
    add = kit.program(ADD),
    soften = kit.program(SOFTEN),
    rolls = [0, 1].map(() => kit.target(ANGLES, STEPS, { round: true }));
  let W = 1,
    H = 1,
    small = null;
  const values = {
    way: rolls[1 - (PASSES % 2)],
    size: [1, 1],
    spot: [0, 0, 0, 0],
    power: [0, 0],
    far: [1, 1],
    reach: 1,
    haze: 0,
    shade: 1,
    rich: 1.1,
    dim: [1, 1, 1],
    light: [1, 1, 1],
  };
  return {
    glsl: GLSL,
    values,
    size(w, h) {
      [W, H] = [w, h];
      small = kit.target(Math.ceil(w / FEW), Math.ceil(h / FEW), { reuse: small });
    },
    light(sheets, [a, b], mood, e = 1) {
      const lights = [a ?? [W / 2, H / 2, 0], b ?? [W / 2, H / 2, 0]],
        reach = Math.hypot(W, H);
      onto(small);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      sheets.draw(W, H, { solid: true });
      gl.disable(gl.BLEND);
      onto(rolls[0]);
      use(unroll, {
        picture: small,
        size: [W, H],
        spot: [...lights.flatMap(([x, y]) => [x, H - y]), -1e6, -1e6],
        reach,
        thick: mood.thick * e,
        slice: 1 / STEPS,
        bare: [lights[0][3] ?? 0, lights[1][3] ?? 0, 0],
      });
      fill();
      for (let i = 0; i < PASSES; i++) {
        onto(rolls[1 - (i % 2)]);
        use(add, { picture: rolls[i % 2], hop: 2 ** i / STEPS });
        fill();
      }
      onto(rolls[1 - (PASSES % 2)]);
      use(soften, { picture: rolls[PASSES % 2], wide: mood.soft ?? 0.012 });
      fill();
      Object.assign(values, {
        size: [W, H],
        spot: lights.flatMap(([x, y]) => [x, y]),
        power: lights.map((l) => l[2]),
        far: [mood.far * reach, mood.far * reach * 1.4],
        reach,
        haze: mood.haze,
        shade: mood.shade ?? 1,
        rich: mood.rich ?? 1.1,
        dim: mood.dim,
        light: mood.light,
      });
    },
  };
}
