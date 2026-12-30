/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The map of everything that is missing from the wall: the letters of the name and the holes that fingers have made. It
// knows how far each place is from the edge of a cut, so an edge stays sharp from near by, and a cut can only grow.
//
//   const c = cuts(kit, how);
//   c.name(rows, place)     once the page is laid out: place(row, x, y) says where on the wall a dot of a letter is
//   c.tear(a, y, r)         a finger has gone through at that place. It opens within a fifth of a second
//   c.step(dt); c.map
import { quads } from './stage/swarm.js';
import { FOOT, HEAD, REACH, TAU } from './size.js';
import { write } from './hand.js';

const MOST = 600, // pieces of stroke in one go
  OPENS = 0.2; // seconds
const f = (x) => (Number.isInteger(x) ? x + '.0' : x.toFixed(6));
const PUT = `#version 300 es
precision highp float;
in vec2 at;
in vec4 ends, how; // from, to; half as wide there and there, 1 for a hole and 0 for the name, its shape
out vec2 p;
flat out vec4 e, h;
void main() {
  float r = max(how.x, how.y) * 1.5 + ${f(REACH)};
  vec2 lo = min(ends.xy, ends.zw) - r, hi = max(ends.xy, ends.zw) + r;
  p = mix(lo, hi, at * 0.5 + 0.5);
  e = ends;
  h = how;
  gl_Position = vec4(p.x / ${f(TAU / 2)}, (p.y - ${f(FOOT)}) / ${f((HEAD - FOOT) / 2)} - 1.0, 0.0, 1.0);
}`;
const CUT = `#version 300 es
precision highp float;
in vec2 p;
flat in vec4 e, h;
out vec4 o;
void main() {
  vec2 l = e.zw - e.xy, d = p - e.xy;
  float t = clamp(dot(d, l) / max(1e-6, dot(l, l)), 0.0, 1.0), r = mix(h.x, h.y, t);
  d -= l * t;
  if (h.z > 0.5) {
    float a = atan(d.y, d.x);
    r *= 1.0 + 0.13 * sin(a * 3.0 + h.w) + 0.1 * sin(a * 5.0 + h.w * 2.3) + 0.06 * sin(a * 11.0 + h.w * 5.1);
  }
  float far = 0.5 + (r - length(d)) / ${f(REACH * 2)};
  o = h.z > 0.5 ? vec4(far, 0.0, 0.0, 0.0) : vec4(0.0, far, 0.0, 0.0);
}`;

export function cuts(kit, how) {
  const { gl } = kit,
    program = kit.program(CUT, PUT, ['at', 'ends', 'how']),
    q = quads(gl, { most: MOST, parts: [4, 4] }),
    size = how === 'full' ? [2560, 1024] : [1536, 640];
  const map = kit.target(...size, { round: true }),
    holes = []; // [a, y, r, seed, seconds since]
  let letters = [];

  function add(list, wipe) {
    kit.onto(map);
    if (wipe) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX);
    gl.blendFunc(gl.ONE, gl.ONE);
    kit.use(program, {});
    for (let i = 0; i < list.length; i += MOST) {
      const some = list.slice(i, i + MOST);
      some.forEach((line, k) => q.data.set(line, k * q.stride));
      q.draw(some.length);
    }
    gl.blendEquation(gl.FUNC_ADD);
    gl.disable(gl.BLEND);
  }
  // a hole near the back seam lies on both ends of the map
  const both = ([a, y, r, seed]) =>
    (Math.abs(a) > Math.PI - r * 2 ? [a, a - Math.sign(a) * TAU] : [a]).map((x) => [
      x,
      y,
      x,
      y,
      r,
      r,
      1,
      seed,
    ]);
  return {
    map,
    holes,
    name(rows, place) {
      letters = rows.flatMap((row, i) => {
        const { strokes } = write(row);
        return strokes.flatMap((s) =>
          s.slice(1).map((b, k) => {
            const a = s[k],
              [ax, ay, z] = place(i, a[0], a[1]),
              [bx, by] = place(i, b[0], b[1]);
            return [ax, ay, bx, by, a[2] * z, b[2] * z, 0, 0];
          }),
        );
      });
      add([...letters, ...holes.flatMap(both)], true);
    },
    tear(a, y, r, seed = holes.length * 2.4 + 1) {
      const hole = [a, y, r, seed];
      hole.age = 0;
      holes.push(hole);
      return hole;
    },
    step(dt) {
      const now = holes.filter((h) => h.age < OPENS);
      if (!now.length) return;
      add(
        now.flatMap((h) => {
          h.age += dt;
          const t = Math.min(1, h.age / OPENS);
          return both([h[0], h[1], h[2] * (1 - (1 - t) ** 3), h[3]]);
        }),
      );
    },
    // one that grows by itself: call it again with a larger r
    grow: (hole, r) => {
      hole[2] = r;
      add(both(hole));
    },
  };
}
