/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the water remembers: rings, wakes, and foam that was beaten up. A small picture of the part of the river that is in
// sight, in which each dot is a little spring. It lies on the river and not on the window: when the page moves, it moves on by
// whole dots. Everything in it drifts with the stream.
//
//   const t = tracing(kit, full);
//   t.size(wide, long)                   units of the river that it covers
//   t.poke(x, z, r, push, foam)          something touches the water there
//   t.step(mid, dt, drift)               mid: z in the middle; drift: how fast the stream runs, units a second
//   t.values()                           { trace, traced }
import { HEAD } from './glsl.js';
import { min, max } from './paintbox.js';

const { round } = Math;

const POKES = 10;
const STEP = `${HEAD}
in vec2 v;
out vec4 o;                 // how high, how fast it rises, foam
uniform sampler2D was;
uniform vec2 moved, one;    // how far the picture has moved on and the stream has carried it, one dot
uniform vec2 whole;         // how large it is, in units
uniform vec4 pokes[${POKES}];
uniform float froth[${POKES}], still;
void main() {
  vec2 q = v + moved;
  vec4 c = texture(was, q);
  if (min(q.x, q.y) < 0.0 || max(q.x, q.y) > 1.0) c = vec4(0);
  float a = texture(was, q + vec2(one.x, 0)).r + texture(was, q - vec2(one.x, 0)).r + texture(was, q + vec2(0, one.y)).r + texture(was, q - vec2(0, one.y)).r;
  float b = texture(was, q + one).r + texture(was, q - one).r + texture(was, q + vec2(one.x, -one.y)).r + texture(was, q - vec2(one.x, -one.y)).r;
  float bend = (a * 4.0 + b) / 20.0 - c.r;
  float up = (c.g + bend * 0.92) * mix(0.972, 0.988, still), high = (c.r + up) * 0.995;
  float foam = c.b * mix(0.972, 0.95, still);
  for (int i = 0; i < ${POKES}; i++) {
    vec4 p = pokes[i];
    if (p.z <= 0.0) continue;
    vec2 d = (v - p.xy) * whole / p.z;
    float l = dot(d, d), m = exp(-l * 1.4);
    high += p.w * m * (1.0 - l * 0.7);
    foam += froth[i] * m;
  }
  // nothing comes back from the edge of the picture
  vec2 e = smoothstep(vec2(0), vec2(0.05), v) * smoothstep(vec2(0), vec2(0.05), 1.0 - v);
  o = vec4(vec3(high, up, min(foam, 1.6)) * mix(0.8, 1.0, e.x * e.y), 1);
}`;

export function tracing(kit, full) {
  const { gl } = kit,
    can = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  const program = kit.program(STEP);
  const pokes = new Float32Array(POKES * 4),
    froth = new Float32Array(POKES);
  let two = null,
    wide = 1,
    long = 1,
    w = 1,
    h = 1,
    at = null,
    n = 0,
    rest = 0,
    carried = 0;
  const target = () => {
    const t = kit.texture(false, gl.LINEAR);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    const good = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { t, f, w, h, good };
  };
  const none = kit.texture(false, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  return {
    size(a, b) {
      if (!can) return;
      for (const t of two ?? []) (gl.deleteTexture(t.t), gl.deleteFramebuffer(t.f));
      const dots = full ? 210000 : 62000,
        each = Math.sqrt((a * b) / dots);
      w = round(a / each);
      h = round(b / each);
      [wide, long] = [w * each, h * each];
      two = [target(), target()];
      if (!two.every((t) => t.good)) two = null;
      at = null;
    },
    poke(x, z, r, push, foam = 0) {
      if (!two || at === null || n >= POKES) return;
      pokes.set([(x + wide / 2) / wide, z, max(r, (long / h) * 1.5), push], n * 4);
      froth[n++] = foam;
    },
    // forget everything
    clear() {
      at = null;
    },
    step(mid, dt, drift, still) {
      if (!two) return;
      const dot = long / h;
      if (at === null || Math.abs(mid - at) > long) {
        for (const t of two) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, t.f);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
        }
        at = round(mid / dot) * dot;
        n = 0;
      }
      rest = min(rest + dt * 60, 3);
      carried += drift * dt;
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      for (; rest >= 1; rest--) {
        const to = round(mid / dot) * dot,
          flown = round(carried / dot) * dot;
        carried -= flown;
        for (let i = 0; i < n; i++) pokes[i * 4 + 1] = (pokes[i * 4 + 1] - to + long / 2) / long;
        kit.onto(two[1]);
        // a dot that is here now lay further up the stream before
        kit.use(program, { was: two[0].t, moved: [0, (to - at + flown) / long], one: [1 / w, 1 / h], whole: [wide, long], pokes, froth, still }); // prettier-ignore
        kit.fill();
        two.reverse();
        at = to;
        pokes.fill(0);
        froth.fill(0);
        n = 0;
      }
    },
    values: () => ({ trace: two ? two[0].t : none, traced: [0, at ?? 0, two ? 1 / wide : 0, two ? 1 / long : 0], pace: [1 / w, 1 / h] }), // prettier-ignore
  };
}
