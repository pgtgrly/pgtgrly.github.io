/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two hard wing cases of the big one. Closed and seen from close by they are two long green hills with a valley between
// them. Here is their form, and what is worked into it: rows of pits, ribs, and the name, which stands a little out of the
// ground and is smooth where the ground is rough.
//
// Its own measure: x across, y up, the head at -z and the tail at +z. s goes from 0 at the shoulder to 1 at the tail,
// t from 0 at the seam to 1 at the outer edge.
import { sin, cos, PI, abs, max, min } from './paintbox.js';
import { grid } from './forms.js';

export const FRONT = -4.2, // where the cases begin
  LONG = 11.6,
  WIDE = 4.7,
  HIGH = 2.9;
const NU = 34,
  NV = 56,
  BEND = PI * 0.53, // how far they reach round the body
  THICK = 0.2;

const wide = (s) =>
  WIDE * (s < 0.44 ? 1 - 0.15 * ((0.44 - s) / 0.44) ** 2.2 : max(0, 1 - ((s - 0.44) / 0.56) ** 3.1) ** 0.52);
const high = (s) =>
  HIGH * (s < 0.4 ? 1 - 0.2 * ((0.4 - s) / 0.4) ** 2 : max(0, 1 - ((s - 0.4) / 0.6) ** 2.8) ** 0.5);
// each of the two has a back of its own, so that a valley lies between them
const swell = (s, t) =>
  0.62 * sin(PI * min(1, s * 1.05 + 0.14)) * (0.5 - 0.5 * cos(2 * PI * min(1, t * 1.4))) -
  0.34 * Math.exp(-((t / 0.1) ** 2));
export function skin(s, t) {
  const a = t * BEND,
    c = cos(a),
    w = wide(s),
    h = high(s);
  return [
    w * sin(a) ** 0.95 + 0.012,
    h * Math.sign(c) * abs(c) ** 0.84 + swell(s, t) * (h / HIGH),
    FRONT + s * LONG,
  ];
}
// the ground under a place, for whoever walks there: [y, slope to x, slope to z]
export function ground(x, z) {
  const s = min(0.98, max(0.01, (z - FRONT) / LONG)),
    half = abs(x);
  let a = 0,
    b = 1;
  for (let k = 0; k < 18; k++) {
    const m = (a + b) / 2;
    if (skin(s, m)[0] < half) a = m;
    else b = m;
  }
  return skin(s, a)[1];
}

// how far it is over the skin: across from the seam, and along from the shoulder
const across = [],
  along = [];
{
  let l = 0;
  for (let j = 0; j <= NV; j++) {
    const s = at1(j),
      line = [0];
    let from = skin(s, 0);
    for (let i = 1; i <= NU; i++) {
      const q = skin(s, i / NU);
      line.push(line.at(-1) + Math.hypot(q[0] - from[0], q[1] - from[1]));
      from = q;
    }
    across.push(line);
    if (j) {
      const p = skin(s, 0.25),
        q = skin(at1(j - 1), 0.25);
      l += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    }
    along.push(l);
  }
}
function at1(j) {
  return min(0.997, max(0.0, (j / NV) ** 0.94));
}
export const LENGTH = along.at(-1);

// The right one (side 1) or the left one (side -1): its upper skin, and its lower one with the edge between them
export function wingCase(side) {
  const put = ([x, y, z]) => [x * side, y, z];
  const top = grid(NU, NV, (u, v) => put(skin(at1(Math.round(v * NV)), u)), {
    flip: side > 0,
    skin: (u, v) => [0.5 + side * u * 0.499, v],
  });
  // on the inside: the same form, a little smaller, and round over the edge
  const inner = grid(
    NU + 4,
    NV,
    (u, v) => {
      const s = at1(Math.round(v * NV)),
        k = Math.round(u * (NU + 4));
      if (k === 0) return put(skin(s, 0));
      if (k === NU + 4) return put(skin(s, 1));
      const t = max(0, min(1, (k - 2) / NU)),
        [x, y, z] = skin(s, t),
        m = 1 - THICK / WIDE;
      return put([
        x * m + (k < 3 ? 0.05 : 0),
        y - THICK * (k === 1 ? 0.55 : 1),
        FRONT + (z - FRONT) * 0.985 + 0.05,
      ]);
    },
    { flip: side < 0, skin: (u, v) => [u * 6, v * 9] },
  );
  return { top, inner };
}

/* ---- the relief ---- */
const VERT = `#version 300 es
precision highp float;
in vec4 at; // place on the sheet, and on the skin: across and along
in vec3 more; // across to the outer edge there, side, t
out vec2 far;
out vec3 has;
void main() { far = at.zw; has = more; gl_Position = vec4(at.xy * 2. - 1., 0., 1.); }`;
const RELIEF = `#version 300 es
precision highp float;
in vec2 far;
in vec3 has;
out vec4 o;
uniform sampler2D letters;
uniform vec4 box; // where the name lies: middle and size
const float ROWS = 11.;
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float word(vec2 a) {
  vec2 m = (a - box.xy) / box.zw + .5;
  vec2 e = min(m, 1. - m);
  return min(e.x, e.y) < .004 ? -.5 : texture(letters, m).r - .5;
}
float light = 1.;
float height(vec2 a) {
  float t = abs(a.x) / has.x, each = has.x / ROWS, side = has.y;
  float d = word(a), free = smoothstep(-.03, -.16, d);
  // ribs, and between them a row of pits
  float k = t * ROWS - .5, id = floor(k + .5), r = k - id;
  float h = .050 * (1. - cos(6.28318 * r)) * .5;
  float wide = min(.105, each * .30), step1 = .33 + .05 * h1(vec2(id, side));
  float y = a.y / step1 + h1(vec2(id, side + 5.)) * 3., n = floor(y);
  vec2 j = h2(vec2(id * 3. + side, n)) - .5;
  vec2 q = vec2(r * each + j.x * .05, (fract(y) - .5 + j.y * .22) * step1);
  float big = wide * (.8 + .5 * h1(vec2(n, id)));
  float p = 1. - smoothstep(big * .35, big, length(q * vec2(1., .86)));
  // small ones all over the ribs
  vec2 c = a * 5.2, i = floor(c), f = fract(c);
  float small = 0.;
  for (int x = -1; x < 2; x++) for (int z = -1; z < 2; z++) {
    vec2 o1 = vec2(x, z), g = h2(i + o1);
    small = max(small, (1. - smoothstep(.10, .24 + .10 * g.x, length(f - o1 - g))) * step(.35, g.y));
  }
  small *= smoothstep(.12, .3, abs(r));
  h -= (p * .115 + small * .030) * free;
  light = 1. - (p * .62 + small * .25) * free;
  // the seam has a raised lip, and the outer edge a rim
  h += .07 * smoothstep(.20, .10, abs(a.x)) - .05 * smoothstep(.10, .0, abs(a.x));
  h += .09 * smoothstep(.93, .955, t) - .06 * smoothstep(.90, .93, t) * smoothstep(.955, .93, t);
  // the name: a moat, a slope, and a top that is slightly round
  float up = smoothstep(-.015, .085, d);
  h -= .055 * smoothstep(-.12, -.03, d) * smoothstep(.02, -.03, d);
  light *= 1. - .5 * smoothstep(-.16, -.02, d) * smoothstep(.05, -.02, d);
  h = mix(h, .15 + .05 * smoothstep(.06, .30, d), up);
  return h;
}
void main() {
  float e = .011, h = height(far), l = light;
  vec2 s = vec2(height(far + vec2(e, 0.)) - height(far - vec2(e, 0.)), height(far + vec2(0., e)) - height(far - vec2(0., e))) / (2. * e);
  float d = word(far);
  o = vec4(clamp(s / 3.2 + .5, 0., 1.), smoothstep(-.02, .035, d), l);
}`;

export function relief(kit, sheet) {
  const { gl } = kit,
    program = kit.program(RELIEF, VERT, ['at', 'more']);
  let mesh = null;
  function net() {
    // both of them side by side: the seam in the middle of the sheet
    const data = [],
      index = [];
    for (const side of [-1, 1])
      for (let j = 0; j <= NV; j++)
        for (let i = 0; i <= NU; i++) {
          const t = i / NU,
            edge = j === 0 ? -0.01 : j === NV ? 1.01 : j / NV;
          data.push(
            0.5 + side * t * 0.5,
            edge,
            side * across[j][i],
            along[j],
            max(0.5, across[j][NU]),
            side,
            t,
          );
        }
    for (const k of [0, 1])
      for (let j = 0; j < NV; j++)
        for (let i = 0; i < NU; i++) {
          const a = k * (NU + 1) * (NV + 1) + j * (NU + 1) + i,
            b = a + NU + 1;
          index.push(a, a + 1, b, a + 1, b + 1, b);
        }
    const box = gl.createVertexArray();
    gl.bindVertexArray(box);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { box, n: index.length };
  }
  return function* (size, letters, box) {
    mesh ??= net();
    const t = sheet(null, size, size, false),
      f = gl.createFramebuffer(),
      strips = 8;
    gl.enable(gl.SCISSOR_TEST);
    for (let i = 0; i < strips; i++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.viewport(0, 0, size, size);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, (size * i) / strips, size, size / strips);
      kit.use(program, { letters, box });
      gl.bindVertexArray(mesh.box);
      gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_SHORT, 0);
      gl.bindVertexArray(null);
      gl.disable(gl.SCISSOR_TEST);
      yield;
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.deleteFramebuffer(f);
    return t;
  };
}
