/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Inside the crack: two walls of broken clay that fit each other, as high as a gorge, and a river of gold between them that
// rises until it stands level with the glaze. The light comes through the clay from above, and up from the gold.
import { FRAG, VERT, AROUND, NOISE, out } from './glsl.js';
import { dish } from './glsl.js';
import { TILT } from './plate.js';
import { GLAZING } from './porcelain.js';
import { METAL } from './gold.js';
import { lying, FLAT } from './pieces.js';
import { turned } from './eye.js';
import { hypot, max, min, sin, cos } from './paintbox.js';

export const DEEP = 17; // from the glaze down, deeper than the plate is thick: nobody has ever measured it from inside
const WALL = `
uniform sampler2D tile;
uniform float open, lips;
const float LIP = 0.13;
// s: along the crack, t: from the glaze over the lip and down. x: to the side, y: down
vec2 broken(float s, float t, float side) {
  float y = max(0.0, (t - LIP) / (1.0 - LIP));
  y = y * (0.35 + 0.65 * y) * ${DEEP.toFixed(1)};
  float a = min(1.0, y * 0.8), out1 = max(0.0, 1.0 - t / LIP);
  // porcelain breaks in shallow bowls with sharp ridges between them
  float bowl = abs(textureLod(tile, vec2(s * 0.017 + y * 0.004, y * 0.026 + 0.1), 3.4).r - 0.5), small = abs(textureLod(tile, vec2(s * 0.047 + 0.3, y * 0.071 - s * 0.01), 3.0).g - 0.5);
  float x = (bowl * 13.0 - 1.5 + small * 4.2 - 0.6) * a;
  return vec2(side * (open * 0.5 + out1 * lips + y * 0.03) + x * min(1.0, open * 0.6), y);
}
`;
const VERTEX = `${VERT}
in vec4 at, more; // x, z of the middle, the way across | s, t, side, how high the glaze is
${WALL}
out vec3 p;
out vec3 n;
out vec4 how;
vec3 place(float s, float t) {
  vec2 q = broken(s, t, more.z);
  // the way along: across turned by a quarter
  vec2 on = vec2(-at.w, at.z) * (s - more.x);
  return vec3(at.x + at.z * q.x + on.x, more.w + 0.04 * step(t, LIP) - q.y, at.y + at.w * q.x + on.y);
}
void main() {
  p = place(more.x, more.y);
  vec3 a = place(more.x + 0.25, more.y) - p, b = place(more.x, more.y + 0.012) - p;
  n = normalize(cross(b, a) * more.z + vec3(0.0, 1e-5, 0.0));
  how = vec4(more.w - p.y, more.x, more.z, more.y);
  gl_Position = seen(p);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 p;
in vec3 n;
in vec4 how; // depth, along, side
out vec4 o;
uniform float level, time, clear;
uniform vec4 flat1; // from the room back to the plate: turn and middle
uniform vec2 apart; // how far the half on one side has moved away, on the plate
uniform float deepCol;
${AROUND}
${GLAZING(fine)}
${NOISE}
${METAL}
${out(fine)}
void main() {
  vec2 r = p.xz - flat1.zw;
  // the crack ends where the plate ends
  if (dot(r, r) > 1e4) discard;
  vec3 d = normalize(p - eye), N = normalize(n);
  float deep = max(0.0, how.x), high = p.y - level;
  vec2 s = vec2(how.y, p.y);
  vec3 g = texture(tile, s * 0.09).rgb, g2 = texture(tile, s * 0.41).rgb;
  vec3 bump = vec3(g.r - 0.5, g.g - 0.5, g2.g - 0.5) * 1.1 + vec3(g2.g - 0.5, g2.r - 0.5, g.r - 0.5) * 0.7;
  ${fine ? 'vec3 g3 = texture(tile, s * 1.9).rgb - 0.5;\n  bump += g3 * 0.6 + (texture(tile, s * 7.3).rgb - 0.5) * 0.5;' : ''}
  float glaze = smoothstep(0.62, 0.5, deep);
  N = normalize(N + bump * (1.0 - glaze) * vec3(0.5, 0.8, 0.5));
  // white clay, sugar where it broke
  vec3 body = vec3(0.95, 0.94, 0.92) * (0.6 + 0.75 * g.g);
  // from above, through the clay and down the gap
  vec3 l = lamp - p;
  float k = 90000.0 / dot(l, l);
  vec3 day = lampCol * k * (0.3 + 0.7 * max(0.0, dot(N, normalize(l)))) + vec3(0.46, 0.6, 0.8) * sky(0.6).b * 0.5;
  float down = exp(-deep * 0.13);
  vec3 light = mix(day, vec3(dot(day, vec3(0.333))), 0.6) * down * (0.3 + 1.25 * max(0.0, N.y * 0.6 + 0.4));
  // through it: what is left of the light is warm
  light += (lampCol * k * 0.4 + vec3(0.36, 0.36, 0.35)) * exp(-deep * vec3(0.08, 0.14, 0.24)) * 0.5;
  // up from the gold, with the glitter of its waves
  vec2 q = vec2(how.y * 0.05 + time * 0.012, p.y * 0.06 - time * 0.016);
  float net = 1.0 - abs(texture(tile, q).r + texture(tile, q * 1.7 + vec2(0.3, time * 0.013)).r - 1.0) * 5.0;
  float up = 1.0 / (1.0 + max(0.0, high) * 0.45 + high * high * 0.09);
  light += vec3(1.0, 0.52, 0.13) * 0.62 * deepCol * up * (0.62 + 0.35 * max(0.0, 0.6 - N.y) + 0.95 * pow(max(0.0, net), 3.0) * exp(-max(0.0, high) * 0.13));
  vec3 c = body * light;
  // grains that catch the light
  vec2 cell = floor(s * 24.0), in1 = fract(s * 24.0) - 0.3 - 0.4 * hash2(cell);
  c += step(0.985, hash1(cell)) * smoothstep(0.3, 0.12, length(in1)) * light * 0.9 * (1.0 - glaze);
  // it broke like glass, in bowls, and has a soft shine in them
  vec3 bent = reflect(d, normalize(n + bump * 0.12));
  c += (room(p, bent, 4.0) * vec3(0.95, 1.0, 1.1) + sky(0.3) * smoothstep(0.1, 0.9, bent.y) * 0.5) * (0.04 + 0.3 * pow5(1.0 - max(0.0, dot(n, -d)))) * (0.4 + 0.6 * down) * (1.0 - glaze);
  // the skin of glaze on top, and what is painted on it
  if (glaze > 0.0) {
    vec2 rest = vec2(dot(r, vec2(-flat1.x, flat1.y)), dot(r, vec2(flat1.y, flat1.x))) - apart * how.z;
    vec3 paintedOn = vec3(0.86, 0.87, 0.85) * through(cobalt(rest, texture(paint, rest * 0.005 + 0.5).r, texture(tile, rest * 0.06).gr));
    vec3 m = reflect(d, N);
    float f = 0.045 + 0.955 * pow5(1.0 - clamp(dot(N, -d), 0.0, 1.0));
    // the same light as on the plate beside it
    vec3 top = paintedOn * (lampCol * k * max(0.0, dot(N, normalize(l))) + sky(0.35) * 0.42 * smoothstep(-0.35, 1.0, dot(N, vec3(0.0, 0.2, 0.98))) + room(p, N, 7.0) * 1.1 + bounce * (0.55 - 0.45 * N.y)) * (1.0 - f) + (room(p, m, 1.0) + lampSeen(p, m, 0.012)) * f;
    c = mix(c, top, glaze);
  }
  // where the gold touches the wall it climbs a little
  float wet = smoothstep(0.34, 0.1, high + (g.r - 0.5) * 0.9);
  if (wet > 0.0) c = mix(c, metal(p, normalize(N + vec3(0.0, 0.8, 0.0)), d, 0.2) + vec3(0.42, 0.24, 0.07) * deepCol * 0.2, wet);
  o = give(c, 1.0);
}`;
const FLOW = `${VERT}
in vec4 at, more;
uniform float level, open, swell, rise;
out vec3 p;
out vec4 how;
void main() {
  float wide = open * 0.5 + 3.0 * smoothstep(0.0, 2.0, open - 1.4);
  vec2 q = at.xy + at.zw * more.y * wide;
  float bulge = swell * (1.0 - more.y * more.y);
  // seen from above it lies in the clay of the rim as well, which stands far higher than the middle
  float y = min(level, more.w + 0.06);
  p = vec3(q.x, mix(y, max(y, more.w - 2.6), rise) + bulge, q.y);
  how = vec4(more.x, more.y * wide, at.zw);
  gl_Position = seen(p);
}`;
const RIVER = (fine) => `${FRAG}
in vec3 p;
in vec4 how; // along, aside, the way across
out vec4 o;
uniform vec3 eye;
uniform float deepCol;
uniform sampler2D tile;
uniform float time, open, top, swell, rise;
uniform vec4 splash; // x, z, seconds since, how hard
uniform vec4 flat1;
${AROUND}
${METAL}
${out(fine)}
void main() {
  if (length(p.xz - flat1.zw) > 99.0) discard;
  vec3 d = normalize(p - eye);
  float far = length(p - eye);
  // it is thick: slow folds, drawn out along the way
  vec2 s = vec2(how.x * 0.022 - time * 0.02, how.y * 0.05);
  s += (texture(tile, s * 0.7 + 0.37).rg - 0.5) * vec2(0.10, 0.05);
  vec2 a = textureLod(tile, s, 2.0).rg - 0.5, b = textureLod(tile, s * vec2(2.3, 2.0) + vec2(-time * 0.013, 0.4), 1.6).rg - 0.5;
  vec2 w = a * 1.15 + b * 0.5;
  // rings, where a finger or a drop met it
  vec2 r = p.xz - splash.xy;
  float away = length(r), ring = sin(away * 2.6 - splash.z * 9.0) * exp(-away * 0.16 - splash.z * 1.3) * smoothstep(splash.z * 7.0 + 1.0, splash.z * 7.0 - 1.0, away) * splash.w;
  w += vec2(dot(r, vec2(-how.w, how.z)), dot(r, how.zw)) / max(away, 0.3) * ring * 0.9;
  vec2 along = vec2(-how.w, how.z), flow = along * w.x + how.zw * (w.y + swell * how.y * 0.9);
  vec3 N = normalize(vec3(flow.x, 1.0, flow.y));
  vec3 m = reflect(d, N);
  m.y = abs(m.y) + 0.02;
  // what it mirrors: the wall on that side, as high as the line of sight meets it, or what is over the gap
  float side = dot(m.xz, how.zw), half1 = open * 0.5, way = (half1 - sign(side) * how.y) / max(abs(side), 1e-3);
  float high = max(0.0, m.y * way), deep = top - p.y - high;
  vec3 l = lamp - p;
  float k = 90000.0 / dot(l, l);
  float g = texture(tile, vec2(how.x * 0.03 + m.x * way * 0.03, high * 0.09)).g;
  vec3 wall = vec3(0.93, 0.89, 0.82) * (0.35 + 1.3 * g) * ((lampCol * k + vec3(0.46, 0.6, 0.8) * sky(0.6).b * 0.45) * exp(-max(0.0, deep) * vec3(0.13, 0.15, 0.18)) + vec3(1.0, 0.62, 0.26) * deepCol * 0.22 / (1.0 + high * high * 0.09));
  vec3 mirrored = mix(wall, room(p, m, 2.0) + lampSeen(p, m, 0.1), smoothstep(0.0, 1.5, -deep));
  float f = pow(1.0 - clamp(dot(N, -d), 0.0, 1.0), 5.0);
  mirrored = mix(mirrored, vec3(dot(mirrored, vec3(0.3, 0.55, 0.15))), 0.8);
  // rich where it is dark, pale only where it is dazzling
  // from above there is only a dark ceiling to mirror, and it must be gold all the same
  float y = mirrored.g / (1.0 + 0.4 * mirrored.g) + rise * (0.3 + 0.5 * w.y);
  vec3 c = mix(vec3(0.62, 0.2, 0.02), vec3(1.0, 0.54, 0.1), smoothstep(0.0, 0.5, y)) * (0.12 + 1.15 * y) + vec3(1.0, 0.78, 0.4) * smoothstep(0.5, 1.2, y) * y * 0.4;
  // and it is warm by itself where it is deep
  c += vec3(1.0, 0.5, 0.1) * deepCol * (0.01 + 0.04 * smoothstep(0.2, -0.5, w.x));
  o = give(c, 1.0);
}`;

// the line of the crack, without its sharpest corners, in even steps, where the plate lies on the floor
export function course(fault, every) {
  const { at, q } = lying(0, FLAT);
  let line = fault;
  for (let k = 0; k < 3; k++)
    line = [line[0], ...line.slice(1).flatMap((b, i) => { const a = line[i]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; }), line.at(-1)]; // prettier-ignore
  const places = line.map(([x, y]) => turned(q, [x, y, dish(hypot(x, y))[0]]).map((v, i) => v + at[i]));
  const out = [];
  let left = 0,
    s = 0;
  for (let i = 1; i < places.length; i++) {
    const a = places[i - 1],
      b = places[i],
      long = hypot(b[0] - a[0], b[2] - a[2]);
    while (left < long) {
      const t = left / long;
      out.push({ s, at: a.map((v, j) => v + (b[j] - v) * t) });
      left += every;
      s += every;
    }
    left -= long;
  }
  out.forEach((p, i) => {
    const a = out[max(0, i - 3)].at,
      b = out[min(out.length - 1, i + 3)].at,
      l = hypot(b[0] - a[0], b[2] - a[2]);
    p.on = [(b[0] - a[0]) / l, (b[2] - a[2]) / l];
    p.across = [p.on[1], -p.on[0]];
  });
  const all = {
    line: out,
    long: s,
    // where the eye can be: s along, x aside, and which way the crack goes there
    place(s, x = 0) {
      const f = min(out.length - 1.001, max(0, s / every)),
        i = Math.floor(f),
        t = f - i,
        a = out[i],
        b = out[i + 1];
      const across = [0, 1].map((j) => a.across[j] * (1 - t) + b.across[j] * t);
      return { at: a.at.map((v, j) => v * (1 - t) + b.at[j] * t + (j === 1 ? 0 : across[j ? 1 : 0] * x)), on: [-across[1], across[0]], across }; // prettier-ignore
    },
  };
  return all;
}

export function gorge(kit, { fine, fault }) {
  const { gl } = kit,
    EVERY = fine ? 0.7 : 1.6,
    DOWN = fine ? 44 : 16,
    ACROSS = fine ? 12 : 6;
  const wall = kit.program(FRAGMENT(fine), VERTEX, ['at', 'more']),
    river = kit.program(RIVER(fine), FLOW, ['at', 'more']);
  const way = course(fault, EVERY);
  // which way the half on the first side goes when the plate comes apart, see pieces.js
  const { across } = way.line[Math.floor(way.line.length / 2)],
    aside = [-sin(TILT), cos(TILT)],
    flip =
      (-cos(FLAT) * across[0] + sin(FLAT) * across[1]) * aside[0] +
        (sin(FLAT) * across[0] + cos(FLAT) * across[1]) * aside[1] <
      0
        ? -1
        : 1;
  const mesh = (columns) => {
    const data = [],
      index = [],
      n = columns.length;
    way.line.forEach((p, i) => {
      columns.forEach(([t, side], j) => {
        data.push(p.at[0], p.at[2], ...p.across, p.s, t, side, p.at[1]);
        if (i && j && columns[j - 1][1] === side) {
          const q = i * n + j;
          index.push(q - n - 1, q - n, q - 1, q - 1, q - n, q);
        }
      });
    });
    const all = gl.createVertexArray();
    gl.bindVertexArray(all);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(index), gl.STATIC_DRAW);
    for (let i = 0; i < 2; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
    }
    gl.bindVertexArray(null);
    return { all, many: index.length };
  };
  const steps = (k, a, b) => Array.from({ length: k + 1 }, (_, i) => a + ((b - a) * i) / k);
  const walls = mesh([-1, 1].flatMap((side) => steps(DOWN, 0, 1).map((t) => [t, side]))),
    flow = mesh(steps(ACROSS, -1, 1).map((t) => [t, 0]));
  const paint = (program, m, v) => {
    kit.use(program, v);
    gl.bindVertexArray(m.all);
    gl.drawElements(gl.TRIANGLES, m.many, gl.UNSIGNED_INT, 0);
  };
  return {
    way,
    // far: how far each half has moved away, more than the crack is open
    apart: (far) => aside.map((v) => v * flip * far),
    walls: (v) => paint(wall, walls, v),
    river: (v) => paint(river, flow, v),
  };
}
