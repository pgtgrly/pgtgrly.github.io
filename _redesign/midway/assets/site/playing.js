/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The apps, played with what a fair has at hand, on the counter that hangs under the sign of the studio: letters are coconuts,
// the army are visitors who run through striped gates, the ball is a hot lamp among glass prizes, and what is poured is
// coloured sugar. The toys bring the rules. Each thing is one square here, and the shader makes it round and lights it.
import { toyFor } from './toys/toy.js';
import { HAND, GUEST } from './toys/fall.js';
import { RUNNER, COIN } from './toys/crowd.js';
import { BALL, TRAIL, PADDLE, CRYSTAL } from './toys/rim.js';
import { NUMBERS } from './toys/play.js';
import { font } from './faces.js';
import { FRAG, DONE } from './glsl.js';

const NUT = 0,
  LAMP = 1,
  MAN = 2,
  PIECE = 3,
  GATE = 4,
  PRIZE = 5,
  HOOP = 6,
  BIRD = 7,
  WIRE = 8,
  SHELL = 9,
  GRAIN = 10;
const MOST = 270,
  CELLS = 8, // letters or signs, side by side
  CELL = 96;

const VERTEX = `#version 300 es
precision highp float;
in vec2 at;
in vec4 a, b, c; // x, y (px), half size, turn | what, letter, life, who | how much wider, half of an arc
uniform vec2 window1, middle; // the middle of the counter in the window, px
uniform vec3 swing;
out vec2 q;
out vec2 spot;
flat out vec4 what;
flat out vec4 more;
void main() {
  float room = b.x == 6.0 || b.x == 9.0 || b.x == 8.0 ? 1.14 : 1.6;
  vec2 v = at * vec2(room + c.x - 1.0, room);
  q = v;
  vec2 s = a.xy + mat2(cos(a.w), sin(a.w), -sin(a.w), cos(a.w)) * v * a.z;
  spot = s;
  what = b;
  more = vec4(c.xy, a.z, a.w);
  vec2 r = s - swing.yz;
  float e = sin(swing.x), f = cos(swing.x);
  r = vec2(r.x * f - r.y * e, r.x * e + r.y * f) + swing.yz;
  vec2 p = middle + vec2(r.x, -r.y);
  gl_Position = vec4(p.x / window1.x * 2.0 - 1.0, 1.0 - p.y / window1.y * 2.0, -1.0, 1.0);
}`;
const INKS = `vec3 ink(float k) { k = mod(k, 5.0); return k < 0.5 ? vec3(0.62, 0.04, 0.05) : k < 1.5 ? vec3(0.04, 0.12, 0.5) : k < 2.5 ? vec3(0.85, 0.42, 0.05) : k < 3.5 ? vec3(0.03, 0.3, 0.28) : vec3(0.4, 0.06, 0.3); }`;
const FRAGMENT = `${FRAG}
in vec2 q;
in vec2 spot;
flat in vec4 what;
flat in vec4 more; // how much wider, half of an arc, half size in px, turn
out vec4 o;
uniform vec3 card;
uniform sampler2D tile, signs;
uniform float time;
uniform vec2 stage;
${DONE}
${INKS}
float box(vec2 v, vec2 b, float r) { vec2 d = abs(v) - b + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
float rod(vec2 v, vec2 a, vec2 b) { vec2 e = b - a, w = v - a; return length(w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0)); }
vec2 upright(vec2 v) { float c = cos(more.w), s = sin(more.w); return mat2(c, -s, s, c) * v; }
float sign1(vec2 s) { return s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0 ? texture(signs, vec2((what.y + s.x) / ${CELLS.toFixed(1)}, s.y)).r : 0.0; }
const vec3 GILT = vec3(1.0, 0.6, 0.19);
void main() {
  float is = what.x, edge = 1.2 / more.z, d = 9.0;
  vec3 n = vec3(0.0, 0.0, 1.0), body = vec3(0.8), own = vec3(0.0);
  float gloss = 0.5, metal = 0.0, shadow = 0.0;
  vec2 fall = upright(vec2(0.1, -0.22)), v = q;
  if (is < 0.5) {
    // half a coconut: husk with hair on it, white flesh, and the letter burnt into that
    float l = length(v), a = atan(v.y, v.x), hair = texture(tile, vec2(a * 0.8 + what.w * 0.17, l * 0.12)).g;
    d = l - 0.97 - 0.05 * (hair - 0.5);
    float flesh = smoothstep(0.835, 0.8, l + 0.02 * (hair - 0.5));
    vec3 husk = mix(vec3(0.075, 0.03, 0.014), vec3(0.32, 0.16, 0.07), smoothstep(0.3, 0.75, hair));
    float t = texture(tile, v * 0.21 + what.w * 0.13).r;
    float letter = sign1(v / 1.5 + 0.5);
    vec3 white = mix(vec3(0.8, 0.72, 0.57), vec3(0.62, 0.47, 0.3), smoothstep(0.55, 0.82, l) * 0.8) * (0.86 + 0.3 * t);
    body = mix(husk, mix(white, vec3(0.1, 0.022, 0.012), letter), flesh);
    n = normalize(vec3(v * (flesh > 0.5 ? 0.34 * smoothstep(0.4, 0.8, l) * -1.0 : 1.1), 0.8));
    gloss = 0.25 * flesh;
    // a ring of gold when the word is due
    float due = min(1.0, what.z * 1.6), line = smoothstep(0.05, 0.02, abs(l - 0.88));
    metal = line * due;
    own = GILT * max(0.0, what.z) * (0.5 * line + 0.12 * flesh);
    shadow = smoothstep(1.3, 0.55, length(v - fall * 2.2));
  } else if (is == 4.0) {
    // a gate of striped canvas between gold posts, its number on a board
    vec2 half1 = vec2(more.x, 0.98);
    d = box(v, half1, 0.12);
    float stripe = step(0.5, fract((v.x + v.y * 0.25) * 1.35)), wave = sin(v.x * 9.0 + time * 2.0) * 0.5 + 0.5;
    vec3 colour = what.w > 0.5 ? vec3(0.03, 0.33, 0.31) : vec3(0.62, 0.04, 0.04);
    body = mix(colour, mix(colour, vec3(0.8, 0.62, 0.38), 0.55), stripe) * (0.78 + 0.3 * wave);
    float board = box(v, vec2(0.86, 0.72), 0.2), letter = sign1(v / vec2(1.6, 1.45) + 0.5);
    body = mix(body, mix(colour * 0.32, vec3(0.95, 0.86, 0.66), letter), smoothstep(edge, -edge, board));
    metal = max(smoothstep(0.07, 0.04, abs(board)), smoothstep(-0.14, -0.1, d));
    own = colour * 0.5 * max(0.0, what.z) + GILT * metal * 0.15;
    shadow = 0.8 * smoothstep(0.4, -0.1, box(v - fall * 1.5, half1, 0.2));
  } else if (is == 1.0) {
    // a hot lamp
    float l = length(v);
    d = l - 1.0;
    body = vec3(1.0);
    own = mix(vec3(1.0, 0.45, 0.12), vec3(1.0, 0.92, 0.7), smoothstep(1.0, 0.2, l)) * 2.4;
  } else if (is == 3.0 || is == 10.0) {
    float l = length(v);
    d = l - 1.0;
    n = is == 3.0 ? normalize(vec3(v * smoothstep(0.55, 0.95, l) + 0.35 * v * step(l, 0.6), 1.0)) : vec3(v, sqrt(max(0.0, 1.0 - l * l)));
    metal = is == 3.0 ? 1.0 : 0.0;
    if (is == 10.0) body = ink(what.y - 1.0) * 1.3 + 0.05;
    shadow = smoothstep(1.25, 0.5, length(v - fall * 2.0));
  } else if (is == 2.0) {
    // a visitor who runs: coat, legs, and a hat
    float go = sin(time * 13.0 + what.w * 2.1);
    vec2 h = v - vec2(0.0, 0.42);
    float head = length(h) - 0.27, trunk = rod(v, vec2(0.0, 0.0), vec2(0.0, -0.32)) - 0.31;
    float legs = min(rod(v, vec2(-0.14, -0.42), vec2(-0.18 + 0.32 * go, -0.9)), rod(v, vec2(0.14, -0.42), vec2(0.18 - 0.32 * go, -0.9))) - 0.12;
    float arms = min(rod(v, vec2(-0.27, 0.05), vec2(-0.55, -0.16 - 0.25 * go)), rod(v, vec2(0.27, 0.05), vec2(0.55, -0.16 + 0.25 * go))) - 0.11;
    float brim = box(h - vec2(0.0, 0.17), vec2(0.4, 0.045), 0.04), crown = box(h - vec2(0.0, 0.33), vec2(0.23, 0.17), 0.06), hat = min(brim, crown);
    d = min(min(min(head, trunk), min(legs, arms)), hat);
    n = head < 0.0 ? vec3(h / 0.27, 0.0) : vec3(clamp(v.x / 0.34, -1.0, 1.0), clamp((v.y + 0.1) / 0.9, -0.7, 0.7), 0.0);
    n = normalize(vec3(n.xy, sqrt(max(0.05, 1.0 - dot(n.xy, n.xy)))));
    body = hat < edge ? (h.y < 0.27 && h.y > 0.2 ? ink(what.w + 1.0) : vec3(0.72, 0.56, 0.32)) : head < 0.0 ? vec3(0.62, 0.36, 0.23) : min(trunk, arms) < 0.0 ? ink(what.w) : vec3(0.05, 0.04, 0.06);
    if (hat > 0.0 && min(length(h - vec2(-0.1, 0.02)), length(h - vec2(0.1, 0.02))) < 0.045) body = vec3(0.02);
    shadow = 0.8 * smoothstep(0.5, 0.0, length((v - vec2(0.1, -0.95)) * vec2(0.9, 2.2)) - 0.3);
  } else if (is == 5.0) {
    // prizes of pressed glass, like stars with eight blunt points
    float a = atan(v.y, v.x), l = length(v), r = 0.86 + 0.07 * cos(a * 8.0);
    d = l - r;
    float cut = cos(a * 8.0) * 0.5 + 0.5;
    n = normalize(vec3(v * (0.5 + 0.8 * smoothstep(0.35, 0.9, l)) + 0.25 * vec2(cos(a), sin(a)) * cut, 0.75));
    vec3 glass = ink(what.w);
    body = glass * (0.6 + 0.6 * cut * smoothstep(0.2, 0.6, l));
    own = (glass + 0.02) * (0.5 + 0.9 * smoothstep(0.7, -0.6, v.y + v.x * 0.3)) * card * mix(0.5, 1.0, cut);
    gloss = 1.0;
    // struck once it has a white star in it
    float crack = min(abs(v.y - 0.6 * v.x), min(abs(v.x + 0.35 * v.y), abs(v.y + 1.4 * v.x)));
    own += step(what.z, 0.9) * smoothstep(0.06, 0.02, crack) * smoothstep(0.9, 0.2, l) * 0.8;
    shadow = smoothstep(1.1, 0.6, length(v - fall * 1.6));
  } else if (is == 6.0) {
    // a hoop, thrown over what is taken
    d = abs(length(v) - 0.86) - 0.09;
    n = normalize(vec3(normalize(v) * (length(v) - 0.86) / 0.09, 0.6));
    body = mix(vec3(0.75, 0.05, 0.05), vec3(0.85, 0.7, 0.45), step(0.5, fract(atan(v.y, v.x) * 1.91)));
    gloss = 1.0;
    shadow = 0.5 * smoothstep(0.2, 0.0, abs(length(v - fall * 0.8) - 0.86) - 0.05);
  } else if (is == 7.0) {
    // whoever comes with an app: a bird that can't fly, dressed for the fair
    vec2 w = vec2(abs(v.x), v.y);
    float coat = length((v - vec2(0.0, -0.14)) * vec2(1.0, 0.74)) - 0.58, wing = rod(w, vec2(0.5, 0.1), vec2(0.78, -0.3)) - 0.12;
    float feet = length((w - vec2(0.25, -0.92)) * vec2(0.8, 1.8)) - 0.19;
    float hat = min(box(v - vec2(0.06, 0.64), vec2(0.46, 0.045), 0.04), box(v - vec2(0.06, 0.82), vec2(0.28, 0.17), 0.05));
    d = min(min(min(coat, wing), feet), hat);
    n = normalize(vec3(v.x / 0.75, v.y / 1.1, 0.7));
    float belly = length((v - vec2(0.0, -0.36)) * vec2(1.0, 0.8)) - 0.37, face = min(length(w - vec2(0.18, 0.28)) - 0.2, belly);
    body = min(coat, wing) > 0.0 ? vec3(0.85, 0.33, 0.03) : face < 0.0 ? vec3(0.85, 0.8, 0.7) : vec3(0.012, 0.02, 0.05);
    if (length(w - vec2(0.18, 0.3)) < 0.075) body = vec3(0.01);
    if (abs(v.x) < 0.14 - (0.18 - v.y) * 0.9 && v.y < 0.18 && v.y > 0.02) body = vec3(0.9, 0.35, 0.03);
    if (length((w - vec2(0.13, -0.18)) * vec2(1.0, 1.6)) < 0.11) body = vec3(0.6, 0.03, 0.04);
    if (hat < edge) body = v.y > 0.68 && v.y < 0.76 ? vec3(0.6, 0.03, 0.04) : vec3(0.8, 0.62, 0.33);
    gloss = 0.8;
    shadow = 0.7 * smoothstep(0.5, 0.0, length((v - vec2(0.12, -1.0)) * vec2(0.8, 2.2)) - 0.4);
  } else if (is == 8.0) {
    // the big wheel, small: a wire with lamps on it, and spokes
    float l = length(v), a = atan(v.y, v.x), wire = abs(l - 1.0) - 0.007;
    float g = (floor(a / 6.2832 * 30.0) + 0.5) / 30.0 * 6.2832, lamp = length(v - vec2(cos(g), sin(g))) - 0.018;
    float spoke = max(abs(sin(a * 6.0 + time * 0.12)) * l * 0.166 - 0.0022, abs(l - 0.56) - 0.42);
    d = min(min(wire, lamp), spoke);
    body = vec3(0.55, 0.3, 0.12) * (d == spoke ? 0.35 : 1.0);
    own = lamp < 0.03 ? vec3(1.0, 0.62, 0.25) * (smoothstep(0.004, -0.01, lamp) * 2.2 + 0.2) * (0.6 + 0.4 * sin(g * 15.0 - time * 5.0)) : vec3(0.0);
  } else {
    // the shell of a cabin that catches it
    float a = atan(v.y, v.x), l = length(v), far = abs(atan(sin(a), cos(a)));
    float w = 0.05 * sqrt(max(0.0, 1.0 - pow(far / more.y, 4.0)));
    d = max(abs(l - 0.965) - w, far - more.y);
    n = normalize(vec3(normalize(v) * (l - 0.965) / 0.05, 0.6));
    metal = step(abs(l - 0.965), w * 0.45);
    body = vec3(0.6, 0.04, 0.04);
    gloss = 1.0;
    shadow = 0.6 * smoothstep(0.03, -0.03, max(abs(length(v - vec2(0.02, -0.03)) - 0.965) - w, far - more.y));
  }
  float a = smoothstep(edge, -edge, d);
  shadow *= 0.5 * smoothstep(1.6, 1.35, max(abs(q.x) - more.x + 1.0, abs(q.y)));
  float gone = is == 1.0 || is == 5.0 || is == 6.0 ? min(1.0, what.z * 1.5) : 1.0;
  a *= gone;
  shadow *= gone;
  // nothing goes over the words above and below
  float on = smoothstep(stage.y + 4.0, stage.y - 10.0, abs(spot.y)) * smoothstep(stage.x + 8.0, stage.x - 2.0, abs(spot.x));
  a *= on;
  shadow *= on;
  // round a hot lamp the air glows
  float halo = is == 1.0 ? exp(-max(0.0, d) * 3.2) * smoothstep(1.55, 0.9, length(q)) * gone * on : 0.0;
  if (a + shadow + halo < 0.004) discard;
  // out of its own turn: lamps hang in a row over the counter
  vec2 t = mat2(cos(more.w), sin(more.w), -sin(more.w), cos(more.w)) * n.xy;
  vec3 N = normalize(vec3(t, n.z)), key = normalize(vec3(-0.35, 0.8, 0.65)), m = reflect(vec3(0.0, 0.0, -1.0), N);
  float lit = max(0.0, dot(N, key)), row = smoothstep(0.35, 0.9, m.y) * (0.5 + 0.5 * sin(m.x * 26.0 + 1.0));
  vec3 warm = vec3(1.1, 0.86, 0.62) * card;
  vec3 c = body * warm * (0.38 + 0.85 * lit) + warm * gloss * (0.1 * row + 0.7 * pow(max(0.0, dot(m, key)), 40.0));
  vec3 au = GILT * warm * (0.18 + 0.7 * lit + 0.7 * row) + warm * vec3(1.0, 0.8, 0.45) * pow(max(0.0, dot(m, key)), 14.0) * 0.8;
  c = mix(c, au, metal) + own;
  o = vec4(film(c) * a + vec3(1.0, 0.5, 0.16) * halo * 0.6 * (1.0 - a), a + shadow * (1.0 - a));
}`;
// the heap of sugar: what lies there, one dot for each grain
const HEAP = `${FRAG}
in vec2 q;
flat in vec4 what;
flat in vec4 more;
out vec4 o;
uniform vec3 card;
uniform sampler2D tile, heap;
uniform vec2 cells;
${DONE}
${INKS}
void main() {
  vec2 v = vec2(q.x / more.x, -q.y) * 0.5 + 0.5, s = v * cells;
  if (v.x < 0.0 || v.x > 1.0 || v.y < 0.0 || v.y > 1.0) discard;
  // crystals are never as large as each other, so the colours run together
  s += (vec2(texture(tile, s * 0.21).g, texture(tile, s * 0.26 + 0.4).g) - 0.5) * vec2(4.4, 2.4) + (texture(tile, s * 0.05).rg - 0.5) * vec2(5.0, 1.0);
  vec2 f = fract(s), base = floor(s) + step(0.5, f) - 1.0;
  float a = 0.0;
  vec3 c = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec2 at = base + vec2(i & 1, i >> 1);
    float k = floor(texelFetch(heap, ivec2(clamp(at, vec2(0.0), cells - 1.0)), 0).r * 255.0 + 0.5);
    vec2 r = 1.0 - abs(s - at - 0.5);
    float w = max(0.0, r.x) * max(0.0, r.y) * step(0.5, k);
    a += w;
    c += (ink(k - 1.0) * 1.25 + 0.06) * w;
  }
  float g = texture(tile, s * 0.33).g, spark = step(0.83, texture(tile, s * 0.41).a) * step(0.55, g);
  float in1 = smoothstep(0.42, 0.56, a + (g - 0.5) * 0.3);
  c = c / max(a, 1e-3) * card * (0.5 + 0.95 * g) + spark * 0.5 * card;
  c *= 1.0 + 0.7 * smoothstep(0.95, 0.5, a);
  // it lies in a shallow tray with a rim of gold
  vec2 half1 = vec2(more.x, 1.0) * more.z, r2 = abs(q * more.z) - half1 + 14.0;
  float edge = length(max(r2, 0.0)) + min(max(r2.x, r2.y), 0.0) - 14.0;
  in1 *= smoothstep(-2.0, -3.4, edge);
  float line = smoothstep(1.4, 0.6, abs(edge + 1.8)) * smoothstep(-0.1, -0.75, q.y);
  o = vec4(mix(film(c) * in1, vec3(0.95, 0.66, 0.3), line), max(in1, line));
}`;

export function playing(kit, { level, said }) {
  const { gl } = kit,
    look = kit.program(FRAGMENT, VERTEX, ['at', 'a', 'b', 'c']),
    sand = kit.program(HEAP, VERTEX, ['at', 'a', 'b', 'c']);
  const all = gl.createVertexArray(),
    data = new Float32Array(MOST * 12),
    store = gl.createBuffer();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, store);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 1; i < 4; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, (i - 1) * 16);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);
  const signs = kit.texture(),
    heap = kit.texture(false, gl.NEAREST),
    sheet = document.createElement('canvas');
  Object.assign(sheet, { width: CELLS * CELL, height: CELL });
  const pen = sheet.getContext('2d');
  let toy = null,
    w = 1,
    h = 1,
    many = 0,
    written = [],
    held = 0;

  function write(list) {
    if (list.join() === written.join()) return;
    written = list;
    pen.fillStyle = '#000';
    pen.fillRect(0, 0, sheet.width, CELL);
    pen.fillStyle = '#fff';
    pen.textAlign = 'center';
    pen.textBaseline = 'alphabetic';
    list.forEach((text, i) => {
      let size = CELL * 1.02;
      pen.font = font(size, 900);
      size *= Math.min(1, (CELL * 0.88) / pen.measureText(text).width);
      pen.font = font(size, 900);
      const m = pen.measureText(text);
      pen.fillText(text, (i + 0.5) * CELL, CELL / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); // prettier-ignore
    });
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, signs);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }
  const put = (x, y, size, turn, what, letter = 0, life = 1, who = 0, wider = 1, half = 0) => {
    if (many >= MOST || size <= 0) return;
    data.set(
      [(x - 0.5) * w, (0.5 - y) * h, size, turn, what, letter, life, who, wider, half, 0, 0],
      many++ * 12,
    );
  };
  function gather() {
    many = 0;
    const { name, bodies: b } = toy;
    if (name === 'rim') {
      const { x, y, r } = toy.ring;
      put(x, y, r * h, 0, WIRE);
      put(x, y, r * h, -toy.paddle.angle, SHELL, 0, 1, 0, 1, toy.paddle.half);
    }
    for (let i = 0; i < b.length; i += NUMBERS) {
      const x = b[i],
        y = b[i + 1],
        turn = -b[i + 2],
        r = (b[i + 3] * h) / 2,
        is = Math.round(b[i + 4]),
        life = b[i + 5],
        who = toy.who[i / NUMBERS];
      if (name === 'fall') {
        if (is === HAND) put(x, y, r, 0, HOOP, 0, life);
        else if (is === GUEST) put(x, y, r * 1.05, turn, BIRD);
        else put(x, y, r, turn, NUT, is, life, who);
      } else if (name === 'crowd') {
        if (is === RUNNER) put(x, y, r * 1.12, turn, MAN, 0, 1, who);
        else if (is === COIN) put(x, y, r, 0, PIECE);
        else {
          const g = toy.gates.find((q) => q.who === who);
          if (g) put(x, y, r, 0, GATE, toy.gates.indexOf(g), life, g.good ? 1 : 0, (g.wide * w) / 2 / r);
        }
      } else if (name === 'rim') {
        if (is === BALL) put(x, y, r, 0, LAMP);
        else if (is === TRAIL) put(x, y, r * 0.8, 0, LAMP, 0, life * 0.4);
        else if (is !== PADDLE) put(x, y, r * (is === CRYSTAL ? 1.2 : 1), turn, PRIZE, 0, is === CRYSTAL ? life : 0.95 + life * 0.05, who); // prettier-ignore
      } else put(x, y, Math.max(1.2, r), 0, GRAIN, is);
    }
  }
  return {
    fit(wide, high) {
      if (Math.abs(wide - w) < 0.5 && Math.abs(high - h) < 0.5) return;
      [w, h] = [wide, high];
      toy?.fit([w, h]);
    },
    change(app) {
      toy = app ? toyFor(app, { room: [w, h], level: level === 'full' ? 'full' : 'light', seed: 23 }) : null;
    },
    settle: () => toy?.settle(),
    tap: (x, y) => toy?.tap(x, y),
    step(dt, progress, speed) {
      if (!toy) return;
      toy.go(progress, speed);
      toy.step(dt);
      for (const e of toy.events) said(e.what, toy.name);
    },
    // x, y: the middle of the counter in the window. swing: how the board hangs that it stands on, seen from there
    draw({ x, y, W, H, swing, v }) {
      if (!toy) return;
      gather();
      if (toy.name === 'fall') write(toy.letters);
      else if (toy.name === 'crowd') write(toy.gates.map((g) => g.text));
      const every = { ...v, window1: [W, H], middle: [x, y], swing, signs, stage: [w / 2, h / 2] };
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(all);
      gl.bindBuffer(gl.ARRAY_BUFFER, store);
      if (toy.name === 'grains') {
        const { field, cols, rows } = toy;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, heap);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        if (held !== cols * 4096 + rows)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, cols, rows, 0, gl.RED, gl.UNSIGNED_BYTE, field); // prettier-ignore
        else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RED, gl.UNSIGNED_BYTE, field);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
        held = cols * 4096 + rows;
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array([0, 0, h / 2, 0, 0, 0, 0, 0, w / h, 0, 0, 0]));
        kit.use(sand, { ...every, heap, cells: [cols, rows] });
        gl.bindVertexArray(all);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1);
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, many * 12));
      kit.use(look, every);
      gl.bindVertexArray(all);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, many);
    },
  };
}
