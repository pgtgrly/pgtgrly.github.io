/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The inks. A sheet of marbled ink is a list of drops in the order in which they fell. Each one pushes the rest aside by its
// own size and mixes with nothing, so what is seen at a place is found by going back: drop by drop, the last one first.
// While they fall the card works that out for every dot. Afterwards the finished sheet is kept as a picture that repeats.
import { HEAD } from './stage/card.js';

export const WIDE = 1.6; // how far one sheet reaches before it repeats
const CELLS = 24, // the sheet in squares, each with the drops that matter there
  MOST = 32,
  REACH = 3.4; // times its own size: so far a drop pushes
export const FALLS = 3.3; // seconds until the last one has fallen

// colours as they are poured, in light and not in dots
const pour = (h) => [16, 8, 0].map((k) => (((h >> k) & 255) / 255) ** 2.2);
export const INKS = {
  // madder, lapis, turquoise, saffron, ivory, rose, leaf, night
  feast: [0xc3241b, 0x173f96, 0x0f9aa0, 0xf4a51c, 0xfff0d2, 0xf0705f, 0x2f8a55, 0x0d1c44],
  garden: [0xf7ead0, 0x86dccb, 0x2fb3b0, 0xf9bd48, 0xfff6e4, 0xf58a80, 0x74c468, 0x1d6c88],
  dusk: [0x7a1f56, 0x1b2f8f, 0x1aa0b5, 0xf2a33a, 0xffe6cf, 0xe8606a, 0x3b2a86, 0x101a4a],
};
Object.keys(INKS).forEach((k) => (INKS[k] = INKS[k].map(pour)));

function rain(seed, groups) {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647,
    drops = [];
  const all = groups.reduce((n, g) => n + g[0], 0);
  for (const [many, small, large, colours] of groups)
    for (let i = 0; i < many; i++) {
      // the best of a few places: the one that is furthest from the last ones
      let at,
        best = -1;
      for (let k = 0; k < 7; k++) {
        const p = [rnd() * WIDE, rnd() * WIDE];
        const far = drops
          .slice(-14)
          .reduce((m, d) => Math.min(m, Math.hypot(...p.map((v, n) => near(v - d[n])))), 9);
        if (far > best) [best, at] = [far, p];
      }
      const n = drops.length / all;
      // slow at first, then it pours
      drops.push([
        ...at,
        small + (large - small) * rnd() ** 1.6,
        colours[Math.floor(rnd() * colours.length)],
        FALLS * n ** 0.62,
      ]);
    }
  return drops;
}
const near = (d) => d - Math.round(d / WIDE) * WIDE;

const SHEETS = {
  feast: [31, [[9, 0.13, 0.2, [0, 1, 0, 2]], [16, 0.08, 0.14, [1, 2, 0, 7]], [26, 0.05, 0.1, [3, 0, 1, 2, 5]], [40, 0.04, 0.085, [1, 0, 2, 7, 6]], [60, 0.025, 0.06, [4, 3, 0, 1, 2, 5]], [90, 0.02, 0.05, [0, 1, 2, 3, 7]], [110, 0.008, 0.024, [4, 3, 4, 5]]]],
  garden: [77, [[8, 0.14, 0.2, [0, 1, 2]], [18, 0.08, 0.13, [0, 4, 1, 2]], [40, 0.05, 0.1, [0, 1, 4, 2, 7]], [70, 0.03, 0.07, [1, 0, 2, 5, 4]], [110, 0.014, 0.04, [4, 0, 3, 1, 7]]]],
  dusk: [53, [[9, 0.13, 0.2, [1, 7, 6]], [18, 0.08, 0.14, [0, 1, 7, 6]], [34, 0.05, 0.1, [2, 5, 0, 1]], [60, 0.03, 0.07, [1, 7, 3, 0, 6]], [90, 0.018, 0.045, [4, 2, 3, 1, 5]], [110, 0.007, 0.02, [4, 3, 4]]]],
}; // prettier-ignore

// for every square the drops that can be felt in it, the last one first
function* lists(drops) {
  const out = new Float32Array(CELLS * CELLS * MOST * 4),
    step = WIDE / CELLS;
  for (let j = 0; j < CELLS; j++) {
    if (j % 4 === 0) yield;
    for (let i = 0; i < CELLS; i++) {
      const spots = [];
      for (const a of [0, 0.5, 1]) for (const b of [0, 0.5, 1]) spots.push([(i + a) * step, (j + b) * step]);
      let k = 0;
      for (let n = drops.length - 1; n >= 0 && k < MOST; n--) {
        const [x, y, r, colour, t] = drops[n],
          reach = REACH * r + 0.2;
        if (Math.abs(near((i + 0.5) * step - x)) > reach || Math.abs(near((j + 0.5) * step - y)) > reach)
          continue;
        let felt = false;
        for (const p of spots) {
          const a = near(p[0] - x),
            b = near(p[1] - y),
            l = Math.hypot(a, b);
          if (l < REACH * r + step * 0.36) felt = true;
          if (l < 1e-6) continue;
          const w = 1 - ease((l / r - 1.6) / (REACH - 1.6)),
            q = Math.sqrt(Math.max(0, 1 - ((r * r) / (l * l)) * w));
          if (l > r) [p[0], p[1]] = [x + a * q, y + b * q];
        }
        if (felt) out.set([x, y, r, colour + t / 16], ((j * CELLS + i) * MOST + k++) * 4);
      }
    }
  }
  return out;
}
const ease = (k) => ((k = Math.min(1, Math.max(0, k))), k * k * (3 - 2 * k));

// `now`: seconds since the first one fell. Gives the colour and 1, or nothing where there is only water. In a drop the colour
// gathers at the edge
export const FALLING = `
uniform highp sampler2D drops;
uniform vec3 inks[8];
vec4 falling(vec2 q, float now) {
  const float W = ${WIDE.toFixed(2)};
  vec2 cell = floor(fract(q / W) * ${CELLS}.0);
  int row = int(cell.y * ${CELLS}.0 + cell.x);
  for (int i = 0; i < ${MOST}; i++) {
    vec4 d = texelFetch(drops, ivec2(i, row), 0);
    if (d.z <= 0.0) break;
    float age = now - fract(d.w) * 16.0;
    if (age <= 0.0) continue;
    // a drop opens at once and comes to rest slowly
    float k = 1.0 - exp(-age * 7.0), r = d.z * k;
    vec2 a = q - d.xy;
    a -= W * floor(a / W + 0.5);
    float l = length(a);
    if (l < r) {
      float e = l / r;
      return vec4(inks[int(d.w)] * (1.1 - 0.32 * e * e * e), 1.0);
    }
    q = d.xy + a * sqrt(max(0.0, 1.0 - r * r / (l * l) * (1.0 - smoothstep(1.6, ${REACH.toFixed(1)}, l / r))));
  }
  return vec4(0.0);
}`;
const BAKE = `${HEAD}${FALLING}
uniform float dot1;
void main() {
  vec4 c = vec4(0);
  for (int i = 0; i < 4; i++) {
    c += falling((v + (vec2(i & 1, i >> 1) - 0.5) * 0.5 * dot1) * ${WIDE.toFixed(2)}, 99.0);
  }
  o = vec4(sqrt(c.rgb / 4.0), c.a / 4.0);
}`;

export function inks(kit, { dots }) {
  const { gl } = kit,
    bake = kit.program(BAKE),
    any = gl.getExtension('EXT_texture_filter_anisotropic');
  const sheets = {};
  for (const name in SHEETS)
    sheets[name] = { drops: kit.texture(false, gl.NEAREST), inks: INKS[name].flat(), t: kit.texture(true) };
  return {
    ...sheets,
    // the lists of one sheet, and its picture in strips
    *make(name) {
      const s = sheets[name],
        out = yield* lists(rain(...SHEETS[name]));
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, s.drops);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, MOST, CELLS * CELLS, 0, gl.RGBA, gl.FLOAT, out);
      yield;
      gl.bindTexture(gl.TEXTURE_2D, s.t);
      gl.texStorage2D(gl.TEXTURE_2D, Math.log2(dots) + 1, gl.RGBA8, dots, dots);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      if (any) gl.texParameterf(gl.TEXTURE_2D, any.TEXTURE_MAX_ANISOTROPY_EXT, dots > 1024 ? 8 : 4);
      const f = gl.createFramebuffer(),
        strip = 128;
      for (let y = 0; y < dots; y += strip) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        if (!y) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.t, 0);
        gl.viewport(0, 0, dots, dots);
        gl.disable(gl.BLEND);
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(0, y, dots, strip);
        kit.use(bake, { drops: s.drops, inks: s.inks, dot1: 1 / dots });
        kit.fill();
        gl.disable(gl.SCISSOR_TEST);
        yield;
      }
      gl.deleteFramebuffer(f);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, s.t);
      gl.generateMipmap(gl.TEXTURE_2D);
      s.made = true;
    },
  };
}
