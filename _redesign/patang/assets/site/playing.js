/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The apps, played on a sheet of cotton with what lies about on a roof this week: letters are small kites, an army is all the
// children of the street running through the washing, the ball is a bead of glass on the wheel of a reel, and what is poured is
// the coloured powder that strings are rubbed with. The toys bring the rules. Each thing is one square here, and the shader
// cuts it out, lights it, and lays its shadow on the cotton.
import { toyFor } from './toys/toy.js';
import { HAND, GUEST } from './toys/fall.js';
import { RUNNER, COIN } from './toys/crowd.js';
import { BALL, TRAIL, PADDLE, CRYSTAL } from './toys/rim.js';
import { NUMBERS } from './toys/play.js';
import { font } from './faces.js';

const KITE = 0,
  BEAD = 1,
  CHILD = 2,
  SEED = 3,
  GATE = 4,
  GLASS = 5,
  RING = 6,
  BIRD = 7,
  WHEEL = 8,
  CATCH = 9,
  POWDER = 10;
const MOST = 270,
  CELLS = 8, // letters or signs, side by side
  CELL = 96;

const VERTEX = `#version 300 es
precision highp float;
in vec2 at;
in vec4 a, b, c; // x, y (px), half size, turn | what, letter, life, who | how much wider, half of an arc
uniform vec4 stage; // its middle and half its size, in px of the window
uniform vec2 room;
out vec2 q, spot;
flat out vec4 what, more;
void main() {
  float wide = b.x == 6.0 || b.x == 9.0 || b.x == 8.0 ? 1.12 : 1.6;
  vec2 v = at * vec2(wide + c.x - 1.0, wide);
  q = v;
  vec2 s = a.xy + mat2(cos(a.w), sin(a.w), -sin(a.w), cos(a.w)) * v * a.z;
  spot = s;
  what = b;
  more = vec4(c.xy, a.z, a.w);
  vec2 p = stage.xy + vec2(s.x, -s.y);
  gl_Position = vec4(p.x / room.x * 2.0 - 1.0, 1.0 - p.y / room.y * 2.0, 0.0, 1.0);
}`;
const FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 q, spot;
flat in vec4 what, more; // more: how much wider, half of an arc, half size in px, turn
out vec4 o;
uniform vec4 stage;
uniform sampler2D tile, signs;
uniform float time, px;
float box(vec2 v, vec2 b, float r) { vec2 d = abs(v) - b + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
float rod(vec2 v, vec2 a, vec2 b) { vec2 e = b - a, w = v - a; return length(w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0)); }
vec2 upright(vec2 v) { float c = cos(more.w), s = sin(more.w); return mat2(c, -s, s, c) * v; }
vec3 ink(float k) {
  k = mod(k, 6.0);
  return k < 0.5 ? vec3(0.83, 0.09, 0.27) : k < 1.5 ? vec3(0.95, 0.52, 0.05) : k < 2.5 ? vec3(0.02, 0.47, 0.45) : k < 3.5 ? vec3(0.17, 0.22, 0.62) : k < 4.5 ? vec3(0.62, 0.10, 0.44) : vec3(0.24, 0.50, 0.13);
}
float sign1(vec2 s) { return s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0 ? texture(signs, vec2((what.y + s.x) / ${CELLS.toFixed(1)}, s.y)).r : 0.0; }
void main() {
  float is = what.x, edge = 0.75 / (more.z * px), d = 9.0, shadow = 0.0, t = texture(tile, q * 0.23 + what.w * 0.17).g;
  vec3 c = vec3(0.9);
  vec2 fall = upright(vec2(0.10, -0.24)), v = q, sun = upright(vec2(0.6, 0.8));
  if (is < 0.5) {
    // a letter on a kite: tissue in two colours, two canes, a thread round the edge, a short tail
    float r = 1.30, k = abs(v.x) + abs(v.y);
    float tail = max(abs(v.x) - (-1.12 - v.y) * 0.5, max(-1.52 - v.y, v.y + 1.12));
    d = min(k - r, tail);
    c = ink(what.w);
    c = mix(c, mix(c, vec3(1.0, 0.93, 0.75), 0.24), step(0.0, v.y));
    c = mix(c, vec3(1.0, 0.86, 0.50), smoothstep(0.05, -0.02, abs(k - r + 0.13) - 0.035));
    c *= 0.86 + 0.28 * t + 0.10 * dot(v, sun);
    float bow = abs(v.y - 0.98 + 0.78 * v.x * v.x);
    c = mix(c, vec3(0.35, 0.16, 0.05), smoothstep(edge, -edge, min(abs(v.x), bow) - 0.022) * 0.55);
    float mark = sign1(v / 1.44 + 0.5);
    c = mix(c, vec3(1.0, 0.985, 0.92), smoothstep(0.35, 0.65, mark));
    c += vec3(1.0, 0.75, 0.30) * max(0.0, what.z) * 0.30;
    if (tail < k - r) c = ink(what.w + 1.0) * (0.8 + 0.3 * step(0.5, fract(v.x * 8.0)));
    vec2 w = v - fall * 1.5;
    shadow = smoothstep(0.28, -0.12, abs(w.x) + abs(w.y) - r);
  } else if (is == 1.0 || is == 3.0) {
    // a bead of glass, or a sweet of sesame
    float l = length(v);
    d = l - 1.0;
    if (is == 3.0) c = mix(vec3(0.80, 0.50, 0.16), vec3(1.0, 0.88, 0.62), step(0.55, texture(tile, v * 0.55).a)) * (0.7 + 0.4 * dot(v, sun) + 0.2);
    else {
      c = mix(vec3(0.86, 0.10, 0.36), vec3(1.0, 0.60, 0.70), smoothstep(0.9, -0.9, dot(v, sun)) * 0.9);
      c = mix(c, vec3(1.0), smoothstep(0.32, 0.14, length(v - sun * 0.42)) * 0.95);
      c *= 1.0 - 0.35 * smoothstep(0.7, 1.0, l);
    }
    shadow = smoothstep(1.25, 0.5, length(v - fall * 2.0));
  } else if (is == 10.0) {
    d = length(v) - 1.0;
    c = ink(what.y - 1.0) * (0.8 + 0.5 * dot(v, sun));
  } else if (is == 2.0) {
    float go = sin(time * 13.0 + what.w * 2.1), h = v.y + 0.06 * abs(go);
    vec2 u = vec2(v.x, h);
    float head = length(u - vec2(0.0, 0.56)) - 0.32, hair = max(length(u - vec2(0.0, 0.62)) - 0.36, 0.5 - h);
    float shirt = max(abs(u.x) - 0.26 - 0.12 * (0.3 - h), abs(h + 0.10) - 0.36);
    float legs = min(rod(u, vec2(-0.13, -0.4), vec2(-0.2 + 0.32 * go, -0.94)), rod(u, vec2(0.13, -0.4), vec2(0.2 - 0.32 * go, -0.94))) - 0.10;
    float arms = min(rod(u, vec2(-0.26, 0.14), vec2(-0.56, 0.50 + 0.2 * go)), rod(u, vec2(0.26, 0.14), vec2(0.58, -0.05 + 0.25 * go))) - 0.085;
    d = min(min(min(head, hair), shirt), min(legs, arms));
    c = hair < 0.0 ? vec3(0.10, 0.05, 0.05) : head < 0.0 ? vec3(0.55, 0.30, 0.17) : shirt < 0.0 ? ink(what.w) * (0.85 + 0.3 * t) : legs < arms ? vec3(0.95, 0.90, 0.80) : vec3(0.50, 0.27, 0.15);
    c *= 0.88 + 0.22 * dot(normalize(u + 0.001), vec2(0.6, 0.8));
    shadow = 0.8 * smoothstep(0.5, 0.0, length((v - vec2(0.1, -0.98)) * vec2(0.9, 2.4)) - 0.3);
  } else if (is == 4.0) {
    // a sheet on a line that they run through
    vec2 half1 = vec2(more.x, 0.94);
    v.y += 0.05 * sin(v.x * 3.0 + time * 2.0 + what.w * 3.0) * (0.9 - v.y) * 0.5;
    d = box(v, half1, 0.04);
    c = what.w > 0.5 ? vec3(0.03, 0.43, 0.41) : vec3(0.78, 0.10, 0.20);
    c = mix(c, vec3(1.0, 0.86, 0.52), smoothstep(edge, -edge, abs(d + 0.16) - 0.03));
    c *= 0.9 + 0.1 * sin(v.x * 7.0 + time * 1.5) + 0.12 * (t - 0.5);
    c = mix(c, vec3(1.0, 0.98, 0.92), smoothstep(0.35, 0.65, sign1(q / 1.75 + 0.5)));
    c += max(0.0, what.z) * vec3(0.35, 0.25, 0.10);
    float line = abs(q.y - 0.96) - 0.035;
    if (d > 0.0 && line < 0.0) { d = line; c = vec3(0.45, 0.32, 0.18); }
    shadow = smoothstep(0.3, -0.1, box(q - fall * 1.2, half1, 0.1));
  } else if (is == 5.0) {
    // a glass bead, cut with six sides
    float a = atan(v.y, v.x), s = floor(a / 1.0472 + 0.5) * 1.0472, out1 = length(v) * cos(a - s);
    d = out1 - 0.86;
    vec3 glass = ink(what.w + 1.0);
    c = glass * (out1 > 0.46 ? 0.85 + 0.4 * dot(vec2(cos(s), sin(s)), sun) : 1.12);
    c = mix(c, vec3(1.0), smoothstep(0.16, 0.06, length(v - sun * 0.34)) * 0.8);
    c = mix(c, vec3(1.0, 0.97, 0.9), step(what.z, 0.9) * smoothstep(0.07, 0.03, abs(v.y - 0.5 * v.x - (texture(tile, vec2(v.x * 0.2, what.w * 0.1)).r - 0.5) * 1.6)));
    shadow = smoothstep(1.1, 0.6, length(v - fall * 1.6));
  } else if (is == 6.0) {
    d = abs(length(v) - 0.8) - 0.08;
    c = vec3(0.86, 0.10, 0.34);
  } else if (is == 7.0) {
    // whoever comes with an app: a bird that can't fly, among so many things that can
    vec2 w = abs(v);
    float coat = length((v - vec2(0.0, -0.08)) * vec2(1.0, 0.72)) - 0.62, wing = rod(vec2(w.x, v.y), vec2(0.55, 0.15), vec2(0.8, -0.35)) - 0.13;
    float feet = length((vec2(w.x, v.y) - vec2(0.27, -0.94)) * vec2(0.8, 1.8)) - 0.2;
    d = min(min(coat, wing), feet);
    float belly = length((v - vec2(0.0, -0.32)) * vec2(1.0, 0.8)) - 0.4, face = min(length(vec2(w.x - 0.2, v.y - 0.32)) - 0.22, belly);
    c = min(coat, wing) > 0.0 ? vec3(0.95, 0.52, 0.05) : face < 0.0 ? vec3(0.99, 0.96, 0.88) : vec3(0.10, 0.13, 0.33);
    c *= 0.9 + 0.2 * dot(v, sun);
    if (length(vec2(w.x - 0.2, v.y - 0.34)) < 0.085) c = vec3(0.05);
    if (abs(v.x) < 0.16 - (0.2 - v.y) * 0.9 && v.y < 0.2 && v.y > 0.02) c = vec3(0.95, 0.52, 0.05);
    shadow = 0.7 * smoothstep(0.5, 0.0, length((v - vec2(0.12, -1.0)) * vec2(0.8, 2.2)) - 0.4);
  } else if (is == 8.0) {
    // the wheel of the reel, seen from its side: wood, turned, with a line of gold
    float l = length(v), a = atan(v.y, v.x);
    d = abs(l - 1.0) - 0.030;
    c = vec3(0.62, 0.32, 0.14) * (0.8 + 0.5 * texture(tile, vec2(a * 0.8, l * 0.6)).g);
    c = mix(c, vec3(0.98, 0.76, 0.32), smoothstep(edge, -edge, abs(l - 1.0) - 0.006));
    shadow = 0.6 * smoothstep(0.05, 0.0, abs(length(v - fall * 0.10) - 1.0) - 0.02);
  } else {
    // what catches the ball: a piece of the rim with string wound round it
    float a = atan(v.y, v.x), l = length(v), far = abs(a), w = 0.058 * sqrt(max(0.0, 1.0 - pow(far / more.y, 4.0)));
    d = max(abs(l - 0.955) - w, far - more.y);
    c = vec3(0.90, 0.10, 0.36) * (0.72 + 0.4 * step(0.5, fract(a * 40.0))) * (1.0 + 2.5 * (l - 0.955));
    shadow = 0.6 * smoothstep(0.03, -0.03, max(abs(length(v - vec2(0.02, -0.03)) - 0.955) - w, far - more.y));
  }
  float a = smoothstep(edge, -edge, d);
  shadow *= 0.30 * smoothstep(1.6, 1.3, max(abs(q.x) - more.x + 1.0, abs(q.y)));
  if (is == 1.0 || is == 5.0 || is == 6.0) { a *= min(1.0, what.z * 1.5); shadow *= what.z; }
  // nothing goes over the words above and below
  float on = smoothstep(stage.w + 4.0, stage.w - 10.0, abs(spot.y));
  a *= on;
  shadow *= on;
  if (a + shadow < 0.004) discard;
  o = vec4(clamp(c, 0.0, 1.0) * a + vec3(0.06, 0.16, 0.24) * shadow * (1.0 - a), a + shadow * (1.0 - a));
}`;
// the heap: what lies there, one dot for each grain
const HEAP = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 q;
flat in vec4 what, more;
out vec4 o;
uniform sampler2D tile, heap;
uniform vec2 cells;
vec3 of(float k) { return k < 1.5 ? vec3(0.84, 0.08, 0.30) : k < 2.5 ? vec3(0.97, 0.62, 0.05) : k < 3.5 ? vec3(0.02, 0.48, 0.46) : vec3(0.27, 0.22, 0.62); }
void main() {
  vec2 v = vec2(q.x / more.x, -q.y) * 0.5 + 0.5, s = v * cells;
  // ground by hand: no two grains are as large, so the colours run into each other
  s += (vec2(texture(tile, s * 0.23).g, texture(tile, s * 0.27 + 0.5).g) - 0.5) * vec2(5.0, 2.6) + (texture(tile, s * 0.045).rg - 0.5) * vec2(6.0, 1.0);
  if (v.x < 0.0 || v.x > 1.0 || v.y < 0.0 || v.y > 1.0) discard;
  vec2 i = floor(s);
  float a = 0.0;
  vec3 c = vec3(0.0);
  for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) {
    vec2 at = i + step(0.5, fract(s)) - 1.0 + vec2(x, y);
    float k = floor(texelFetch(heap, ivec2(clamp(at, vec2(0.0), cells - 1.0)), 0).r * 255.0 + 0.5);
    vec2 r = s - at - 0.5;
    float w = max(0.0, 1.0 - abs(r.x)) * max(0.0, 1.0 - abs(r.y)) * step(0.5, k);
    a += w;
    c += of(k) * w;
  }
  float g = texture(tile, s * 0.31).g, g2 = texture(tile, s * 0.043).r;
  float in1 = smoothstep(0.42, 0.56, a + (g - 0.5) * 0.3);
  c = c / max(a, 1e-3) * (0.62 + 0.7 * g) * (0.85 + 0.3 * g2) + step(0.72, g) * 0.14;
  c *= 1.0 + 0.35 * smoothstep(0.95, 0.5, a);
  // it lies in a tray that is drawn on the cloth
  vec2 half1 = vec2(more.x, 1.0) * more.z, r2 = abs(q * more.z) - half1 + 14.0;
  float edge = length(max(r2, 0.0)) + min(max(r2.x, r2.y), 0.0) - 14.0;
  in1 *= smoothstep(-2.0, -3.4, edge);
  float line = smoothstep(1.4, 0.5, abs(edge + 1.8)) * smoothstep(-0.15, -0.75, q.y);
  o = vec4(mix(c * in1, vec3(0.06, 0.28, 0.44), line), max(in1, line));
}`;

export function playing(kit, { level, said }) {
  const { gl } = kit,
    names = ['at', 'a', 'b', 'c'],
    look = kit.program(FRAGMENT, VERTEX, names),
    sand = kit.program(HEAP, VERTEX, names);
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
      let size = CELL * 0.98;
      pen.font = font(size);
      size *= Math.min(1, (CELL * 0.86) / pen.measureText(text).width);
      pen.font = font(size);
      const m = pen.measureText(text);
      pen.fillText(text, (i + 0.5) * CELL, CELL / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    }); // prettier-ignore
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, signs);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }
  const put = (x, y, size, turn, what, letter = 0, life = 1, who = 0, wider = 1, half = 0) => {
    if (many >= MOST || size <= 0) return;
    data.set([(x - 0.5) * w, (0.5 - y) * h, size, turn, what, letter, life, who, wider, half, 0, 0], many++ * 12);
  }; // prettier-ignore
  function gather() {
    many = 0;
    const { name, bodies: b } = toy;
    if (name === 'rim') {
      const { x, y, r } = toy.ring;
      put(x, y, r * h, 0, WHEEL);
      put(x, y, r * h, -toy.paddle.angle, CATCH, 0, 1, 0, 1, toy.paddle.half);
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
        else put(x, y, r * 0.86, turn, KITE, is, life, who);
      } else if (name === 'crowd') {
        if (is === RUNNER) put(x, y, r * 1.15, turn, CHILD, 0, 1, who);
        else if (is === COIN) put(x, y, r, 0, SEED);
        else {
          const g = toy.gates.find((q) => q.who === who);
          if (g) put(x, y, r, 0, GATE, toy.gates.indexOf(g), life, g.good ? 1 : 0, (g.wide * w) / 2 / r);
        }
      } else if (name === 'rim') {
        if (is === BALL) put(x, y, r, 0, BEAD);
        else if (is === TRAIL) put(x, y, r * 0.8, 0, BEAD, 0, life * 0.4);
        else if (is !== PADDLE) put(x, y, r * (is === CRYSTAL ? 1.2 : 1), turn, GLASS, 0, is === CRYSTAL ? life : 0.95 + life * 0.05, who);
      } else put(x, y, Math.max(1.2, r), 0, POWDER, is);
    }
  } // prettier-ignore
  return {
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
    // in the middle of a box on the page
    draw({ x, y, W, H, px, tile, time }) {
      if (!toy) return;
      gather();
      if (toy.name === 'fall') write(toy.letters);
      else if (toy.name === 'crowd') write(toy.gates.map((g) => g.text));
      const v = { tile, time, px, signs, stage: [x, y, w / 2, h / 2], room: [W, H] };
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
        kit.use(sand, { ...v, heap, cells: [cols, rows] });
        gl.bindVertexArray(all);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1);
      } // prettier-ignore
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, many * 12));
      kit.use(look, v);
      gl.bindVertexArray(all);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, many);
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
    },
  };
}
