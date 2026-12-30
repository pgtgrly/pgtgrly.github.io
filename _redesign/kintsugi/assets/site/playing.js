/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The apps, played with small things of glaze and gold on a piece of the plate: letters are tiles from the kiln, the army
// is of coloured clay, the ball is a drop of gold that breaks beads of glass, and what is poured is ground pigment. The toys
// bring the rules. Each thing is one square here, and the shader makes it round, lights it, and lays its shadow on the glaze.
import { toyFor } from './toys/toy.js';
import { HAND, GUEST } from './toys/fall.js';
import { RUNNER, COIN } from './toys/crowd.js';
import { BALL, TRAIL, PADDLE, CRYSTAL } from './toys/rim.js';
import { NUMBERS } from './toys/play.js';
import { font } from './faces.js';
import { FRAG, AROUND, DONE } from './glsl.js';
import { METAL } from './gold.js';

const TILE = 0,
  BEAD = 1,
  MAN = 2,
  PIECE = 3,
  PANEL = 4,
  GEM = 5,
  RING = 6,
  BIRD = 7,
  LINE = 8,
  ARC = 9,
  GRAIN = 10;
const MOST = 270,
  CELLS = 8, // letters or signs, side by side
  CELL = 96;
const AWAY = 59.6;

const VERTEX = `#version 300 es
precision highp float;
in vec2 at;
in vec4 a, b, c; // x, y (px), half size, turn | what, letter, life, who | how much wider, half of an arc
uniform vec4 rows[4];
uniform vec3 mid, right, up;
uniform float px;
out vec2 q;
out vec2 spot;
out vec3 p;
flat out vec4 what;
flat out vec4 more;
void main() {
  float room = b.x == 6.0 || b.x == 9.0 || b.x == 8.0 ? 1.12 : 1.55;
  vec2 v = at * vec2(room + c.x - 1.0, room);
  q = v;
  vec2 s = a.xy + mat2(cos(a.w), sin(a.w), -sin(a.w), cos(a.w)) * v * a.z;
  spot = s;
  p = mid + (right * s.x + up * s.y) * px;
  what = b;
  more = vec4(c.xy, a.z, a.w);
  vec4 r = vec4(p, 1.0);
  gl_Position = vec4(dot(rows[0], r), dot(rows[1], r), dot(rows[2], r), dot(rows[3], r));
}`;
const FRAGMENT = `${FRAG}
in vec2 q;
in vec2 spot;
in vec3 p;
flat in vec4 what;
flat in vec4 more; // how much wider, half of an arc, half size in px, turn
out vec4 o;
uniform vec3 eye, card, right, up, front;
uniform sampler2D tile, signs;
uniform float time;
uniform vec2 stage;
${AROUND}
${METAL}
${DONE}
float box(vec2 v, vec2 b, float r) { vec2 d = abs(v) - b + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
float rod(vec2 v, vec2 a, vec2 b) { vec2 e = b - a, w = v - a; return length(w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0)); }
vec2 upright(vec2 v) { float c = cos(more.w), s = sin(more.w); return mat2(c, -s, s, c) * v; }
void main() {
  float is = what.x, edge = 1.2 / more.z, d = 9.0, low = 0.0;
  vec3 n = vec3(0.0, 0.0, 1.0), body = vec3(0.88, 0.88, 0.85), own = vec3(0.0);
  float gloss = 1.0, gold = 0.0, deep = 0.16;
  vec2 fall = upright(vec2(0.10, -0.2)), v = q;
  float shadow = 0.0;
  if (is < 0.5 || is == 4.0) {
    // a tile: a slab with a round edge, its side seen from a little above
    vec2 half1 = is < 0.5 ? vec2(0.93) : vec2(more.x, 0.94);
    float r = is < 0.5 ? 0.26 : 0.18;
    d = box(v, half1, r);
    vec2 down = upright(vec2(0.0, -0.17));
    low = min(d, min(box(v - down, half1, r), box(v - down * 0.5, half1, r)));
    vec2 g = vec2(box(v + vec2(0.01, 0.0), half1, r) - d, box(v + vec2(0.0, 0.01), half1, r) - d) * 100.0;
    n = normalize(vec3(g * smoothstep(-0.24, 0.0, d) * 1.1, 1.0));
    vec2 s = v / 1.7 + 0.5;
    if (is == 4.0) s = v / vec2(1.7, 1.55) + 0.5;
    float ink = s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0 ? texture(signs, vec2((what.y + s.x) / ${CELLS.toFixed(1)}, s.y)).r : 0.0;
    float t = texture(tile, v * 0.16 + what.w * 0.13).g;
    vec3 clear = is < 0.5 ? vec3(0.9, 0.9, 0.87) : what.w > 0.5 ? vec3(0.03, 0.24, 0.23) : vec3(0.5, 0.11, 0.03);
    if (is < 0.5) body = clear * exp(-ink * (0.75 + 0.6 * t) * vec3(4.6, 2.9, 0.75));
    else body = mix(clear * (0.8 + 0.5 * t), vec3(0.95, 0.93, 0.86), ink);
    // a line round the edge, and gold in it when the word is due
    float line = smoothstep(0.035, 0.0, abs(d + 0.13) - 0.02);
    body *= is < 0.5 ? exp(-line * (1.0 - min(1.0, what.z * 1.6)) * vec3(2.6, 1.6, 0.4)) : vec3(1.0);
    gold = is < 0.5 ? line * min(1.0, what.z * 1.6) : line * 0.9;
    own = vec3(1.0, 0.5, 0.12) * max(0.0, what.z) * (is < 0.5 ? 0.18 : 0.6) * smoothstep(-0.5, 0.0, d);
    if (d > 0.0) { body = is < 0.5 ? vec3(0.62, 0.6, 0.56) : clear * 0.4; n = normalize(vec3(upright(vec2(0.0, -0.9)), 0.5)); gloss = 0.5; }
    shadow = smoothstep(0.34, -0.1, box(v - fall * 1.6, half1, r));
  } else if (is == 1.0 || is == 3.0 || is == 10.0) {
    // a bead, a coin, a grain
    float l = length(v);
    d = low = l - 1.0;
    n = is == 3.0 ? normalize(vec3(v * smoothstep(0.55, 0.95, l) + 0.35 * v * step(l, 0.6), 1.0)) : vec3(v, sqrt(max(0.0, 1.0 - l * l)));
    gold = is == 10.0 ? 0.0 : 1.0;
    if (is == 10.0) body = what.y < 1.5 ? vec3(0.02, 0.09, 0.42) : what.y < 2.5 ? vec3(0.6, 0.12, 0.02) : what.y < 3.5 ? vec3(0.02, 0.27, 0.25) : vec3(0.78, 0.45, 0.1);
    shadow = smoothstep(1.25, 0.5, length(v - fall * 2.0));
  } else if (is == 2.0) {
    float go = sin(time * 13.0 + what.w * 2.1);
    float head = length(v - vec2(0.0, 0.58)) - 0.36, trunk = rod(v, vec2(0.0, 0.05), vec2(0.0, -0.25)) - 0.35;
    float legs = min(rod(v, vec2(-0.16, -0.4), vec2(-0.2 + 0.3 * go, -0.88)), rod(v, vec2(0.16, -0.4), vec2(0.2 - 0.3 * go, -0.88))) - 0.14;
    float arms = min(rod(v, vec2(-0.3, 0.1), vec2(-0.6, -0.14 - 0.25 * go)), rod(v, vec2(0.3, 0.1), vec2(0.6, -0.14 + 0.25 * go))) - 0.12;
    d = low = min(min(head, trunk), min(legs, arms));
    n = head < 0.0 ? vec3((v - vec2(0.0, 0.58)) / 0.36, 0.0) : vec3(clamp(v.x / 0.36, -1.0, 1.0), clamp((v.y + 0.1) / 0.9, -0.7, 0.7), 0.0);
    n = normalize(vec3(n.xy, sqrt(max(0.05, 1.0 - dot(n.xy, n.xy)))));
    float w = mod(what.w, 3.0);
    body = head < 0.0 ? vec3(0.88, 0.85, 0.78) : w < 0.5 ? vec3(0.02, 0.09, 0.42) : w < 1.5 ? vec3(0.8, 0.2, 0.03) : vec3(0.03, 0.32, 0.3);
    if (head < 0.0 && min(length(v - vec2(-0.12, 0.56)), length(v - vec2(0.12, 0.56))) < 0.075) body = vec3(0.02);
    shadow = 0.8 * smoothstep(0.5, 0.0, length((v - vec2(0.1, -0.95)) * vec2(0.9, 2.2)) - 0.3);
  } else if (is == 5.0) {
    // glass, cut with six sides
    float a = atan(v.y, v.x), s = floor(a / 1.0472 + 0.5) * 1.0472, l = length(v);
    float out1 = l * cos(a - s);
    d = low = out1 - 0.84;
    n = out1 > 0.46 ? normalize(vec3(cos(s) * 0.75, sin(s) * 0.75, 0.75)) : vec3(0.0, 0.0, 1.0);
    vec3 glass = mod(what.w, 3.0) < 0.5 ? vec3(0.02, 0.12, 0.62) : mod(what.w, 3.0) < 1.5 ? vec3(0.03, 0.42, 0.36) : vec3(0.85, 0.3, 0.03);
    body = glass * (0.7 + 0.5 * (n.x * 0.4 + n.y));
    own = glass * smoothstep(0.7, -0.5, v.y + v.x * 0.3) * 0.7 * card;
    // struck once: a crack, and it is mended at once
    float crack = abs(v.y - 0.5 * v.x - (texture(tile, vec2(v.x * 0.2, what.w * 0.1)).r - 0.5) * 1.6);
    gold = step(what.z, 0.9) * smoothstep(0.09, 0.05, crack);
    shadow = smoothstep(1.1, 0.6, length(v - fall * 1.6));
  } else if (is == 6.0) {
    d = low = abs(length(v) - 0.8) - 0.11;
    n = normalize(vec3(normalize(v) * (length(v) - 0.8) / 0.11, 0.6));
    gold = 1.0;
    shadow = 0.5 * smoothstep(0.2, 0.0, abs(length(v - fall * 0.8) - 0.8) - 0.05);
  } else if (is == 7.0) {
    // whoever comes with an app: a bird that can't fly, in black glaze
    vec2 w = abs(v);
    float coat = length((v - vec2(0.0, -0.08)) * vec2(1.0, 0.72)) - 0.62, wing = rod(vec2(w.x, v.y), vec2(0.55, 0.15), vec2(0.8, -0.35)) - 0.13;
    float feet = length((vec2(w.x, v.y) - vec2(0.27, -0.94)) * vec2(0.8, 1.8)) - 0.2;
    d = low = min(min(coat, wing), feet);
    n = normalize(vec3(v.x / 0.75, v.y / 1.1, 0.7));
    float belly = length((v - vec2(0.0, -0.32)) * vec2(1.0, 0.8)) - 0.4, face = min(length(vec2(w.x - 0.2, v.y - 0.32)) - 0.22, belly);
    body = min(coat, wing) > 0.0 ? vec3(0.9, 0.35, 0.03) : face < 0.0 ? vec3(0.92, 0.9, 0.85) : vec3(0.015, 0.03, 0.09);
    if (length(vec2(w.x - 0.2, v.y - 0.34)) < 0.085) body = vec3(0.01);
    if (abs(v.x) < 0.16 - (0.2 - v.y) * 0.9 && v.y < 0.2 && v.y > 0.02) body = vec3(0.9, 0.35, 0.03);
    shadow = 0.7 * smoothstep(0.5, 0.0, length((v - vec2(0.12, -1.0)) * vec2(0.8, 2.2)) - 0.4);
  } else if (is == 8.0) {
    // a circle from the brush, on the glaze
    float l = length(v), t = texture(tile, vec2(atan(v.y, v.x) * 0.8, l * 0.6)).g;
    d = low = abs(l - 1.0) - 0.012 - 0.012 * t;
    body = vec3(0.9) * exp(-(0.6 + 0.8 * t) * vec3(4.0, 2.5, 0.6));
    gloss = 0.2;
  } else {
    // the crescent of gold that catches the ball
    float a = atan(v.y, v.x), l = length(v), far = abs(atan(sin(a), cos(a)));
    float w = 0.045 * sqrt(max(0.0, 1.0 - pow(far / more.y, 4.0)));
    d = low = max(abs(l - 0.965) - w, far - more.y);
    n = normalize(vec3(normalize(v) * (l - 0.965) / 0.05, 0.6));
    gold = 1.0;
    shadow = 0.6 * smoothstep(0.03, -0.03, max(abs(length(v - vec2(0.02, -0.03)) - 0.965) - w, far - more.y));
  }
  float a = smoothstep(edge, -edge, low);
  shadow *= 0.36 * smoothstep(1.55, 1.3, max(abs(q.x) - more.x + 1.0, abs(q.y)));
  if (what.x == 1.0 || what.x == 5.0 || what.x == 6.0) { a *= min(1.0, what.z * 1.5); shadow *= what.z; }
  // nothing goes over the words above and below
  float on = smoothstep(stage.y + 4.0, stage.y - 10.0, abs(spot.y));
  a *= on;
  shadow *= on;
  if (a + shadow < 0.004) discard;
  // out of its own turn and into the room
  vec2 t = mat2(cos(more.w), sin(more.w), -sin(more.w), cos(more.w)) * n.xy;
  vec3 N = normalize(right * t.x + up * t.y - front * n.z), to = normalize(p - eye), m = reflect(to, N);
  vec3 key = normalize(right * -0.45 + up * 0.75 - front * 0.75);
  float lit = max(0.0, dot(N, key));
  vec3 c = body * card * (0.42 + 0.72 * lit);
  float f = gloss * (0.045 + 0.955 * pow(1.0 - clamp(dot(N, -to), 0.0, 1.0), 5.0));
  c += (room(p, m, 1.5) * 0.4 + sky(0.5) * 0.1) * f * 2.0 + card * 1.6 * gloss * pow(max(0.0, dot(m, key)), 60.0) * 0.5;
  vec3 au = GOLD * card * (0.16 + 0.55 * lit) + min(metal(p, N, to, 0.22), vec3(1.4)) * 0.5 + card * vec3(1.0, 0.85, 0.5) * pow(max(0.0, dot(m, key)), 18.0) * 0.9;
  c = mix(c, au, gold) + own;
  o = vec4(film(c) * a, a + shadow * (1.0 - a));
}`;
// the heap: what lies there, one dot for each grain
const HEAP = `${FRAG}
in vec2 q;
in vec3 p;
flat in vec4 what;
flat in vec4 more;
out vec4 o;
uniform vec3 card;
uniform sampler2D tile, heap;
uniform vec2 cells;
${DONE}
vec3 of(float k) { return k < 1.5 ? vec3(0.02, 0.09, 0.45) : k < 2.5 ? vec3(0.62, 0.12, 0.02) : k < 3.5 ? vec3(0.02, 0.28, 0.26) : vec3(0.8, 0.47, 0.11); }
void main() {
  vec2 v = vec2(q.x / more.x, -q.y) * 0.5 + 0.5, s = v * cells;
  // ground by hand: no two grains are as large, so the colours run into each other
  s += (vec2(texture(tile, s * 0.23).g, texture(tile, s * 0.27 + 0.5).g) - 0.5) * vec2(5.0, 2.6) + (texture(tile, s * 0.045).rg - 0.5) * vec2(6.0, 1.0);
  vec2 i = floor(s), f = fract(s);
  if (v.x < 0.0 || v.x > 1.0 || v.y < 0.0 || v.y > 1.0) discard;
  float a = 0.0;
  vec3 c = vec3(0.0);
  for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) {
    vec2 at = i + step(0.5, f) - 1.0 + vec2(x, y);
    float k = floor(texelFetch(heap, ivec2(clamp(at, vec2(0.0), cells - 1.0)), 0).r * 255.0 + 0.5);
    vec2 r = s - at - 0.5;
    float w = max(0.0, 1.0 - abs(r.x)) * max(0.0, 1.0 - abs(r.y)) * step(0.5, k);
    a += w;
    c += of(k) * w;
  }
  float g = texture(tile, s * 0.31).g, g2 = texture(tile, s * 0.043).r;
  float in1 = smoothstep(0.42, 0.56, a + (g - 0.5) * 0.3);
  c = c / max(a, 1e-3) * card * (0.45 + 1.0 * g) * (0.8 + 0.4 * g2) + step(0.72, g) * 0.12 * card;
  float skin = smoothstep(0.95, 0.5, a);
  c *= 1.0 + 0.5 * skin;
  // it lies in a tray that was drawn with one stroke of the brush
  vec2 half1 = vec2(more.x, 1.0) * more.z, r2 = abs(q * more.z) - half1 + 14.0;
  float edge = length(max(r2, 0.0)) + min(max(r2.x, r2.y), 0.0) - 14.0;
  in1 *= smoothstep(-2.0, -3.4, edge);
  float line = smoothstep(1.1, 0.4, abs(edge + 1.6 + (g2 - 0.5) * 1.4)) * smoothstep(-0.15, -0.75, q.y) * 0.9;
  o = vec4(mix(film(c) * in1, vec3(0.09, 0.2, 0.6), line), max(in1, line));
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
    heap = kit.texture(false, gl.NEAREST);
  const sheet = document.createElement('canvas');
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
      let size = CELL * 0.98;
      pen.font = font(size, 400);
      size *= Math.min(1, (CELL * 0.86) / pen.measureText(text).width);
      pen.font = font(size, 400);
      const m = pen.measureText(text);
      pen.fillText(
        text,
        (i + 0.5) * CELL,
        CELL / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
      );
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
      put(x, y, r * h, 0, LINE);
      put(x, y, r * h, -toy.paddle.angle, ARC, 0, 1, 0, 1, toy.paddle.half);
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
        if (is === HAND) put(x, y, r, 0, RING, 0, life);
        else if (is === GUEST) put(x, y, r * 1.05, turn, BIRD);
        else put(x, y, r * 0.98, turn, TILE, is, life, who);
      } else if (name === 'crowd') {
        if (is === RUNNER) put(x, y, r, turn, MAN, 0, 1, who);
        else if (is === COIN) put(x, y, r, 0, PIECE);
        else {
          const g = toy.gates.find((q) => q.who === who);
          if (g) put(x, y, r, 0, PANEL, toy.gates.indexOf(g), life, g.good ? 1 : 0, (g.wide * w) / 2 / r);
        }
      } else if (name === 'rim') {
        if (is === BALL) put(x, y, r, 0, BEAD);
        else if (is === TRAIL) put(x, y, r * 0.8, 0, BEAD, 0, life * 0.4);
        else if (is !== PADDLE) put(x, y, r * (is === CRYSTAL ? 1.2 : 1), turn, GEM, 0, is === CRYSTAL ? life : 0.95 + life * 0.05, who); // prettier-ignore
      } else put(x, y, Math.max(1.2, r), 0, GRAIN, is);
    }
  }
  return {
    get box() {
      return [w, h];
    },
    fit(wide, high) {
      if (Math.abs(wide - w) < 0.5 && Math.abs(high - h) < 0.5) return;
      [w, h] = [wide, high];
      toy?.fit([w, h]);
    },
    change(app) {
      toy = app ? toyFor(app, { room: [w, h], level: level === 'full' ? 'full' : 'light', seed: 11 }) : null;
    },
    settle: () => toy?.settle(),
    tap: (x, y) => toy?.tap(x, y),
    step(dt, progress, speed) {
      if (!toy) return;
      toy.go(progress, speed);
      toy.step(dt);
      for (const e of toy.events) said(e.what, toy.name);
    },
    // on the piece of the plate, in the middle of a box on the page
    draw({ x, y, W, H, eye, v }) {
      if (!toy) return;
      gather();
      if (toy.name === 'fall') write(toy.letters);
      else if (toy.name === 'crowd') write(toy.gates.map((g) => g.text));
      const all1 = {
        ...v,
        mid: eye.place((x / W) * 2 - 1, 1 - (y / H) * 2, AWAY),
        right: eye.right,
        up: eye.up,
        front: eye.front,
        px: (2 * eye.high * AWAY) / H,
        signs,
        stage: [w / 2, h / 2],
      };
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(all);
      gl.bindBuffer(gl.ARRAY_BUFFER, store);
      if (toy.name === 'grains') {
        const { field, cols, rows } = toy;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, heap);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        if (held !== cols * 4096 + rows) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, cols, rows, 0, gl.RED, gl.UNSIGNED_BYTE, field);
        else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RED, gl.UNSIGNED_BYTE, field);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
        held = cols * 4096 + rows;
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array([0, 0, h / 2, 0, 0, 0, 0, 0, w / h, 0, 0, 0]));
        kit.use(sand, { ...all1, heap, cells: [cols, rows] });
        gl.bindVertexArray(all);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1);
      } // prettier-ignore
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, many * 12));
      kit.use(look, all1);
      gl.bindVertexArray(all);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, many);
      gl.disable(gl.BLEND);
    },
  };
}
