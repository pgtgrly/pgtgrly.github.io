/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The apps, played on a shield with what lies about in an armourer's tent: letters are small shields, the army wears helmets and
// carries its numbers on banners, the ball is of brass and breaks jewels, and what is poured is the coloured sand of the lists.
// The toys bring the rules. Each thing is one square here, and the shader makes it round, lights it, and lays its shadow down.
import { toyFor } from './toys/toy.js';
import { HAND, GUEST } from './toys/fall.js';
import { RUNNER, COIN } from './toys/crowd.js';
import { BALL, TRAIL, PADDLE, CRYSTAL } from './toys/rim.js';
import { NUMBERS } from './toys/play.js';
import { font } from './faces.js';
import { FRAG, DONE } from './glsl.js';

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

const VERTEX = `#version 300 es
precision highp float;
in vec2 at;
in vec4 a, b, c; // x, y (px), half size, turn | what, letter, life, who | how much wider, half of an arc
uniform vec2 mid, screen; // px, y down
out vec2 q;
out vec2 spot;
flat out vec4 what;
flat out vec4 more;
void main() {
  float room = b.x == 6.0 || b.x == 9.0 || b.x == 8.0 ? 1.12 : 1.55;
  vec2 v = at * vec2(room + c.x - 1.0, room);
  q = v;
  spot = a.xy + mat2(cos(a.w), sin(a.w), -sin(a.w), cos(a.w)) * v * a.z;
  what = b;
  more = vec4(c.xy, a.z, a.w);
  vec2 p = (mid + vec2(spot.x, -spot.y)) / screen;
  gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
}`;
const FRAGMENT = `${FRAG}
in vec2 q;
in vec2 spot;
flat in vec4 what;
flat in vec4 more; // how much wider, half of an arc, half size in px, turn
out vec4 o;
uniform vec3 glow, skyLow;
uniform sampler2D air, signs;
uniform float time;
uniform vec2 stage;
${DONE}
float box(vec2 v, vec2 b, float r) { vec2 d = abs(v) - b + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
float rod(vec2 v, vec2 a, vec2 b) { vec2 e = b - a, w = v - a; return length(w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0)); }
vec2 upright(vec2 v) { float c = cos(more.w), s = sin(more.w); return mat2(c, -s, s, c) * v; }
// straight above, round into a point below
float shield(vec2 v) {
  vec2 w = vec2(abs(v.x), v.y - 0.12);
  float top = box(v - vec2(0.0, 0.42), vec2(0.88, 0.48), 0.12), low = length(vec2(w.x + 0.62, w.y)) - 1.5;
  return v.y > 0.12 ? top : max(low, w.x - 0.88);
}
vec3 dye(float k) { k = mod(floor(k + 0.5), 4.0); return k < 0.5 ? vec3(0.62, 0.04, 0.05) : k < 1.5 ? vec3(0.04, 0.13, 0.42) : k < 2.5 ? vec3(0.04, 0.27, 0.14) : vec3(0.78, 0.42, 0.05); }
void main() {
  float is = what.x, edge = 1.2 / more.z, d = 9.0;
  vec3 n = vec3(0.0, 0.0, 1.0), body = vec3(0.8, 0.62, 0.4), own = vec3(0.0);
  float metal = 0.0, gloss = 0.3, shadow = 0.0;
  vec2 fall = upright(vec2(0.12, -0.2)), v = q;
  if (is < 0.5) {
    // a letter on a shield
    d = shield(v);
    vec2 g = vec2(shield(v + vec2(0.01, 0.0)) - d, shield(v + vec2(0.0, 0.01)) - d) * 100.0;
    n = normalize(vec3(g * smoothstep(-0.12, 0.0, d) * 1.2 + vec2(v.x * 0.45, v.y * 0.1), 1.0));
    vec2 s = (v - vec2(0.0, 0.08)) / 1.36 + 0.5;
    float ink = s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0 ? texture(signs, vec2((what.y + s.x) / ${CELLS.toFixed(1)}, s.y)).r : 0.0;
    float t = texture(air, vec2(v.x * 0.5, v.y * 0.05) + what.w * 0.13).g, due = min(1.0, what.z * 1.6);
    vec3 paint = mix(vec3(0.93, 0.82, 0.6), vec3(1.0, 0.74, 0.24), due) * (0.86 + 0.28 * t);
    body = mix(paint, vec3(0.1, 0.03, 0.03), ink);
    body = mix(body, dye(what.w), smoothstep(-0.2, -0.17, d));
    metal = smoothstep(-0.1, -0.07, d);
    body = mix(body, vec3(0.9, 0.6, 0.22), metal);
    own = vec3(1.0, 0.55, 0.12) * due * 0.16;
    shadow = smoothstep(0.3, -0.1, shield(v - fall * 1.5));
  } else if (is == 4.0) {
    // a number on a banner, on its two poles
    d = box(v, vec2(more.x, 0.9), 0.06);
    float cut = v.y + 0.62 + 0.24 * abs(fract(v.x * 1.4) * 2.0 - 1.0);
    d = max(d, -cut);
    float w = v.x * 5.0 + time * 1.7;
    n = normalize(vec3(cos(w) * 0.3, 0.1, 1.0));
    vec2 s = (v - vec2(0.0, 0.14)) / vec2(1.6, 1.4) + 0.5;
    float ink = s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0 ? texture(signs, vec2((what.y + s.x) / ${CELLS.toFixed(1)}, s.y)).r : 0.0;
    body = mix(what.w > 0.5 ? vec3(0.04, 0.24, 0.13) : vec3(0.52, 0.04, 0.05), vec3(0.97, 0.88, 0.66), ink);
    body = mix(body, vec3(0.9, 0.58, 0.16), smoothstep(-0.12, -0.1, d) * (1.0 - ink));
    float pole = max(abs(abs(v.x) - more.x - 0.02) - 0.07, abs(v.y) - 1.2);
    if (pole < 0.0) { body = vec3(0.4, 0.22, 0.1); n = normalize(vec3((abs(v.x) - more.x - 0.02) * sign(v.x) * 12.0, 0.0, 1.0)); }
    d = min(d, pole);
    own = body * max(0.0, what.z) * 0.5;
    shadow = 0.8 * smoothstep(0.34, -0.1, box(v - fall * 1.6, vec2(more.x, 0.9), 0.1));
  } else if (is == 1.0 || is == 3.0 || is == 10.0) {
    float l = length(v);
    d = l - 1.0;
    n = is == 3.0 ? normalize(vec3(v * smoothstep(0.55, 0.95, l) + 0.35 * v * step(l, 0.6), 1.0)) : vec3(v, sqrt(max(0.0, 1.0 - l * l)));
    metal = is == 10.0 ? 0.0 : 1.0;
    body = is == 10.0 ? dye(what.y - 1.0) * 1.3 + 0.03 : vec3(1.0, 0.64, 0.2);
    shadow = smoothstep(1.25, 0.5, length(v - fall * 2.0));
  } else if (is == 2.0) {
    // a very small knight
    float go = sin(time * 13.0 + what.w * 2.1);
    float head = length((v - vec2(0.0, 0.52)) * vec2(1.0, 0.86)) - 0.36, coat = max(abs(v.x) - 0.28 - (0.2 - v.y) * 0.16, abs(v.y + 0.1) - 0.36);
    float legs = min(rod(v, vec2(-0.16, -0.4), vec2(-0.2 + 0.3 * go, -0.88)), rod(v, vec2(0.16, -0.4), vec2(0.2 - 0.3 * go, -0.88))) - 0.14;
    float plume = rod(v, vec2(0.0, 0.92), vec2(-0.3, 0.98 + 0.08 * go)) - 0.13;
    d = min(min(head, coat), min(legs, plume));
    n = head < 0.0 ? vec3((v - vec2(0.0, 0.52)) / 0.4, 0.0) : vec3(clamp(v.x / 0.36, -1.0, 1.0), 0.0, 0.0);
    n = normalize(vec3(n.xy, sqrt(max(0.05, 1.0 - dot(n.xy, n.xy)))));
    body = dye(what.w);
    if (head < 0.0) { metal = 1.0; body = vec3(0.72, 0.74, 0.8); if (abs(v.y - 0.56) < 0.055 && abs(v.x) < 0.26) { metal = 0.0; body = vec3(0.02); } }
    else if (coat < 0.0 && abs(v.x) < 0.07) body = vec3(0.95, 0.8, 0.5);
    else if (coat > 0.0 && plume > 0.0) { metal = 1.0; body = vec3(0.6, 0.62, 0.68); }
    shadow = 0.8 * smoothstep(0.5, 0.0, length((v - vec2(0.1, -0.95)) * vec2(0.9, 2.2)) - 0.3);
  } else if (is == 5.0) {
    // a jewel, cut with six sides, in a setting
    float a = atan(v.y, v.x), s = floor(a / 1.0472 + 0.5) * 1.0472, l = length(v), out1 = l * cos(a - s);
    d = out1 - 0.9;
    n = out1 > 0.46 ? normalize(vec3(cos(s) * 0.75, sin(s) * 0.75, 0.75)) : vec3(0.0, 0.0, 1.0);
    vec3 glass = dye(what.w) * 1.3;
    body = glass * (0.7 + 0.5 * (n.x * 0.4 + n.y));
    own = glass * smoothstep(0.7, -0.5, v.y + v.x * 0.3) * 0.7 * glow;
    gloss = 1.0;
    if (out1 > 0.78) { metal = 1.0; body = vec3(1.0, 0.66, 0.24); }
    float crack = abs(v.y - 0.5 * v.x - (texture(air, vec2(v.x * 0.2, what.w * 0.1)).r - 0.5) * 1.6);
    own += step(what.z, 0.9) * smoothstep(0.09, 0.05, crack) * 0.8;
    shadow = smoothstep(1.1, 0.6, length(v - fall * 1.6));
  } else if (is == 6.0) {
    d = abs(length(v) - 0.8) - 0.11;
    n = normalize(vec3(normalize(v) * (length(v) - 0.8) / 0.11, 0.6));
    metal = 1.0;
    body = vec3(1.0, 0.64, 0.2);
    shadow = 0.5 * smoothstep(0.2, 0.0, abs(length(v - fall * 0.8) - 0.8) - 0.05);
  } else if (is == 7.0) {
    // whoever comes with an app: a bird that can't fly, with a helmet on
    vec2 w = abs(v);
    float coat = length((v - vec2(0.0, -0.08)) * vec2(1.0, 0.72)) - 0.62, wing = rod(vec2(w.x, v.y), vec2(0.55, 0.15), vec2(0.8, -0.35)) - 0.13;
    float feet = length((vec2(w.x, v.y) - vec2(0.27, -0.94)) * vec2(0.8, 1.8)) - 0.2, hat = max(length((v - vec2(0.0, 0.5)) * vec2(1.0, 1.05)) - 0.56, 0.5 - v.y);
    d = min(min(coat, hat), min(wing, feet));
    n = normalize(vec3(v.x / 0.75, v.y / 1.1, 0.7));
    float belly = length((v - vec2(0.0, -0.32)) * vec2(1.0, 0.8)) - 0.4, face = min(length(vec2(w.x - 0.2, v.y - 0.32)) - 0.22, belly);
    body = min(coat, wing) > 0.0 ? vec3(0.9, 0.35, 0.03) : face < 0.0 ? vec3(0.92, 0.9, 0.85) : vec3(0.015, 0.03, 0.09);
    if (length(vec2(w.x - 0.2, v.y - 0.34)) < 0.085) body = vec3(0.01);
    if (abs(v.x) < 0.16 - (0.2 - v.y) * 0.9 && v.y < 0.2 && v.y > 0.02) body = vec3(0.9, 0.35, 0.03);
    if (hat < 0.0) { metal = 1.0; body = vec3(0.72, 0.74, 0.8); }
    shadow = 0.7 * smoothstep(0.5, 0.0, length((v - vec2(0.12, -1.0)) * vec2(0.8, 2.2)) - 0.4);
  } else if (is == 8.0) {
    // an iron hoop, let into the wood
    float l = length(v);
    d = abs(l - 1.0) - 0.022;
    body = vec3(0.2, 0.14, 0.12) * (0.7 + 0.6 * texture(air, v).g);
  } else {
    // the piece of a round shield that catches the ball
    float a = atan(v.y, v.x), l = length(v), far = abs(atan(sin(a), cos(a)));
    float w = 0.05 * sqrt(max(0.0, 1.0 - pow(far / more.y, 6.0)));
    d = max(abs(l - 0.965) - w, far - more.y);
    n = normalize(vec3(normalize(v) * (l - 0.965) / 0.05, 0.6));
    metal = 1.0;
    body = vec3(0.86, 0.87, 0.92);
    shadow = 0.6 * smoothstep(0.03, -0.03, max(abs(length(v - vec2(0.02, -0.03)) - 0.965) - w, far - more.y));
  }
  float a = smoothstep(edge, -edge, d);
  shadow *= 0.42 * smoothstep(1.55, 1.3, max(abs(q.x) - more.x + 1.0, abs(q.y)));
  if (is == 1.0 || is == 5.0 || is == 6.0) { a *= min(1.0, what.z * 1.5); shadow *= what.z; }
  // nothing goes over the words above and below
  float on = smoothstep(stage.y + 4.0, stage.y - 10.0, abs(spot.y));
  a *= on;
  shadow *= on;
  if (a + shadow < 0.004) discard;
  vec3 N = normalize(vec3(mat2(cos(more.w), sin(more.w), -sin(more.w), cos(more.w)) * n.xy, n.z)), key = normalize(vec3(-0.4, 0.62, 0.8));
  float lit = max(0.0, dot(N, key)), s = pow(lit, 26.0);
  vec3 c = body * (glow * (0.4 + 0.75 * lit) + skyLow * 0.1) + glow * gloss * s * 0.35;
  vec3 m = body * (glow * (0.1 + 0.62 * lit * lit + 1.7 * s) + skyLow * 0.14 * smoothstep(-0.2, 0.6, -N.y));
  c = mix(c, m, metal) + own;
  o = vec4(film(c) * a, a + shadow * (1.0 - a));
}`;
// the heap: what lies there, one dot for each grain
const HEAP = `${FRAG}
in vec2 q;
flat in vec4 what;
flat in vec4 more;
out vec4 o;
uniform vec3 glow;
uniform sampler2D air, heap;
uniform vec2 cells;
${DONE}
vec3 of(float k) { return k < 1.5 ? vec3(0.66, 0.06, 0.06) : k < 2.5 ? vec3(0.05, 0.16, 0.5) : k < 3.5 ? vec3(0.05, 0.33, 0.17) : vec3(0.88, 0.52, 0.1); }
void main() {
  vec2 v = vec2(q.x / more.x, -q.y) * 0.5 + 0.5, s = v * cells;
  if (v.x < 0.0 || v.x > 1.0 || v.y < 0.0 || v.y > 1.0) discard;
  s += (vec2(texture(air, s * 0.23).g, texture(air, s * 0.27 + 0.5).g) - 0.5) * vec2(5.0, 2.6);
  vec2 i = floor(s), f = fract(s);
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
  float g = texture(air, s * 0.31).g, in1 = smoothstep(0.42, 0.56, a + (g - 0.5) * 0.3);
  c = c / max(a, 1e-3) * glow * (0.5 + 0.9 * g) * (1.0 + 0.5 * smoothstep(0.95, 0.5, a));
  // in a tray of wood with brass at its edge
  vec2 half1 = vec2(more.x, 1.0) * more.z, r2 = abs(q * more.z) - half1 + 14.0;
  float edge = length(max(r2, 0.0)) + min(max(r2.x, r2.y), 0.0) - 14.0, line = smoothstep(3.4, 2.4, abs(edge + 3.5));
  in1 *= smoothstep(-6.0, -7.4, edge);
  vec3 tray = vec3(0.34, 0.17, 0.07) * glow * (0.35 + 0.3 * texture(air, vec2(v.x * 0.3, v.y * 4.0)).g) * (0.6 + 0.4 * v.y);
  float in2 = smoothstep(0.0, -1.2, edge);
  c = mix(mix(tray, c, in1), vec3(0.9, 0.58, 0.2) * glow * (0.35 + 0.5 * step(q.y, 0.0)), line);
  o = vec4(film(c) * in2, in2);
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
      pen.font = font(size, 700);
      size *= Math.min(1, (CELL * 0.86) / pen.measureText(text).width);
      pen.font = font(size, 700);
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
    // on its shield, in the middle of a box on the page
    draw({ x, y, W, H, v }) {
      if (!toy) return;
      gather();
      if (toy.name === 'fall') write(toy.letters);
      else if (toy.name === 'crowd') write(toy.gates.map((g) => g.text));
      const all1 = {
        ...v,
        mid: [x, y],
        screen: [W, H],
        signs,
        stage: [w / 2, h / 2],
      };
      gl.enable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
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
      gl.enable(gl.DEPTH_TEST);
    },
  };
}
