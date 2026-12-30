/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// All the others. Everybody has let theirs go tonight, and in each of them something else goes round: a ship, a fish, a
// rocket. The far ones are a dot of light, the near ones have hoops, a mouth with a flame in it, and a shadow that turns.
import { quads } from './stage/swarm.js';
import { random, sin } from './paintbox.js';
import { outline, round } from './knife.js';

const CELL = 64,
  KINDS = 8;
// what goes round in them, each in a box of 64 by 64
const SHAPES = [
  // a ship under sail
  (c, p) => {
    p([[8, 44, 1], [56, 44, 1], [48, 56], [16, 56]]);
    p([[30, 8, 1], [30, 41, 1], [10, 41, 1]]);
    p([[34, 14, 1], [52, 41, 1], [34, 41, 1]]);
  },
  // a fish
  (c, p) => {
    p([[6, 32], [22, 18], [42, 22], [50, 32], [42, 42], [22, 46]]);
    p([[46, 32, 1], [60, 20, 1], [56, 32], [60, 44, 1]]);
    p([[24, 18], [34, 8, 1], [38, 22]]);
  },
  // a globe with snow in it
  (c, p) => {
    c.fill(round(32, 26, 20));
    p([[14, 46, 1], [50, 46, 1], [54, 58, 1], [10, 58, 1]]);
    c.globalCompositeOperation = 'destination-out';
    for (const [x, y] of [[24, 18], [36, 14], [42, 26], [28, 30], [20, 28]]) c.fill(round(x, y, 2.4)); // prettier-ignore
    c.globalCompositeOperation = 'source-over';
  },
  // a rocket
  (c, p) => {
    p([[32, 4, 1], [42, 22], [42, 44, 1], [22, 44, 1], [22, 22]]);
    p([[22, 32, 1], [12, 50, 1], [22, 46, 1]]);
    p([[42, 32, 1], [52, 50, 1], [42, 46, 1]]);
    p([[27, 46, 1], [37, 46, 1], [32, 61, 1]]);
  },
  // a jellyfish
  (c, p) => {
    p([[10, 30, 1], [16, 12], [32, 6], [48, 12], [54, 30, 1], [32, 34]]);
    for (const x of [16, 26, 36, 46]) p([[x, 32], [x + 5, 44], [x, 58, 1], [x + 1, 44], [x - 3, 33]]);
  },
  // a kite
  (c, p) => {
    p([[36, 4, 1], [54, 24, 1], [32, 46, 1], [18, 20, 1]]);
    p([[32, 46], [22, 54], [12, 48], [8, 60, 1], [16, 53], [26, 57]]);
  },
  // a plant in its pot
  (c, p) => {
    p([[20, 44, 1], [44, 44, 1], [40, 60, 1], [24, 60, 1]]);
    p([[32, 46], [28, 28], [12, 14, 1], [16, 32]]);
    p([[32, 46], [34, 24], [44, 6, 1], [42, 30]]);
    p([[34, 44], [44, 34], [58, 30, 1], [48, 42]]);
  },
  // a train
  (c, p) => {
    p([[6, 28, 1], [38, 28, 1], [38, 12, 1], [56, 12, 1], [56, 48, 1], [6, 48, 1]]);
    p([[12, 28, 1], [10, 12, 1], [22, 12, 1], [20, 28, 1]]);
    for (const x of [15, 31, 47]) c.fill(round(x, 52, 7));
  },
]; // prettier-ignore

// the ones right beside yours at the end: place, size, and what goes round in it
const NEXT = [
  [-2.3, 0.78, 0.4, 0.5, 0],
  [2.35, 1.0, -0.4, 0.5, 3],
  [2.05, -0.55, 1.1, 0.36, 1],
  [-2.15, -0.75, -1.2, 0.46, 4],
  [-3.6, 0.1, -2.6, 0.5, 7],
  [3.9, 0.35, -3.2, 0.52, 5],
  [-6.6, 1.0, -1, 0.62, 2],
  [6.4, -0.1, -1.4, 0.6, 6],
]; // prettier-ignore

const PUT = `#version 300 es
precision highp float;
in vec2 at;
in vec4 where, how; // its place and size; what goes round in it, a seed, its colour, how fast it rises
uniform vec4 rows[4];
uniform vec4 mine; // the box of your own lantern in the window: what is behind it is hidden
uniform vec4 name; // and that of the name on the clouds: they stay out of it
uniform vec3 now; // the time, how many of them are there already, a px
out vec2 p;
flat out vec4 h;
flat out float far;
void main() {
  vec4 c = vec4(where.xyz, 1.0);
  c.y += now.x * how.w;
  c.y = mod(c.y + 24.0, 74.0) - 24.0;
  c.x += sin(now.x * 0.21 + how.y * 6.0) * 0.5;
  vec4 o = vec4(dot(rows[0], c), dot(rows[1], c), dot(rows[2], c), dot(rows[3], c));
  vec2 n = o.xy / o.w, d = max(abs(n - mine.xy) - mine.zw, 0.0);
  float size = where.w * smoothstep(how.y * 0.7, how.y * 0.7 + 0.3, now.y);
  if (o.w > 3.0) size *= smoothstep(0.0, 0.05, length(d));
  size *= smoothstep(0.0, 0.07, length(max(abs(n - name.xy) - name.zw, 0.0)));
  // the far ones never get smaller than a dot
  float px = max(size * length(rows[1].xyz) / o.w, now.z * step(0.001, size));
  far = px / now.z;
  vec2 k = vec2(length(rows[0].xyz) / length(rows[1].xyz), 1.0) * px * vec2(1.9, 2.3);
  p = at * vec2(1.9, 2.3);
  h = how;
  gl_Position = o.w > 0.4 ? vec4(o.xy + at * k * o.w, o.z, o.w) : vec4(2.0, 2.0, 2.0, 1.0);
}`;
const LAMP = `#version 300 es
precision highp float;
in vec2 p;
flat in vec4 h;
flat in float far;
uniform sampler2D shapes;
uniform vec3 now;
out vec4 o;
void main() {
  // a barrel, a little wider above its middle, with a bright mouth below
  float w = 0.74 - 0.16 * p.y * p.y + 0.05 * p.y, y = abs(p.y);
  float inside = smoothstep(0.03, -0.03, max(abs(p.x) - w, y - 1.0));
  vec3 dye = mix(vec3(1.0, 0.42, 0.1), h.z < 0.33 ? vec3(1.0, 0.2, 0.1) : h.z < 0.6 ? vec3(1.0, 0.6, 0.2) : vec3(0.98, 0.3, 0.3), 0.7);
  float lit = 0.5 + 0.75 * exp(-(p.y + 0.55) * (p.y + 0.55) * 2.2);
  vec3 c = dye * lit + vec3(0.5, 0.36, 0.12) * exp(-dot(p - vec2(0.0, -0.6), p - vec2(0.0, -0.6)) * 5.0);
  float x = p.x / max(w, 0.1);
  if (far > 5.0) {
    c *= 1.0 - 0.3 * x * x;
    c *= 1.0 - 0.28 * smoothstep(0.72, 0.95, abs(fract(p.y * 4.0) - 0.5) * 2.0);
    // what is on its wheel comes round, and is only there for a part of the way
    float a = asin(clamp(x, -0.999, 0.999)), turn = fract((a / 6.2832) + now.x * 0.045 * (0.7 + fract(h.y * 7.0)) + h.y) * 2.6 - 0.8;
    vec2 q = vec2(1.0 - turn, 0.5 - p.y * 0.62 + 0.03);
    if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0)
      c *= 1.0 - 0.72 * texture(shapes, vec2((floor(h.x) + 0.04 + 0.92 * q.x) / ${KINDS}.0, q.y)).a;
    c = mix(c, vec3(0.2, 0.03, 0.04), smoothstep(0.9, 0.93, y) * 0.8);
  }
  float r = length(p * vec2(1.0, 0.8)), glow = exp(-r * r * 1.5) * smoothstep(1.9, 1.0, r) * 0.42;
  o = vec4(c * inside + dye * glow * (1.0 - inside), inside);
}`;

export function sky(kit, how) {
  const { gl } = kit,
    program = kit.program(LAMP, PUT, ['at', 'where', 'how']),
    most = how === 'full' ? 9000 : 420,
    q = quads(gl, { most, parts: [4, 4] }),
    few = quads(gl, { most: 14, parts: [4, 4] }),
    r = random(77);
  let shapes,
    sent = false;
  const list = NEXT.map(([x, y, z, size, kind], i) => [
    x,
    y,
    z,
    size,
    kind,
    0.05 + i * 0.13,
    (i * 0.37) % 1,
    0,
  ]);
  for (let i = NEXT.length; i < most; i++) {
    // most of them come up from the town in a long bend, and a few have come near
    const k = i / most,
      near = i < (how === 'full' ? 46 : 26),
      deep = near ? 3 + 17 * r() : 18 + 150 * k ** 0.8,
      bend = near
        ? (r() - 0.5) * 2.1 * deep
        : 34 * sin(deep * 0.033 + 0.6) + (r() - 0.5) * (12 + deep * 0.75) * (0.4 + r());
    const y = near ? (r() - 0.55) * deep * 1.3 : -22 + 70 * r();
    if (near && Math.abs(bend) < 1.9 && deep < 9) continue;
    list.push([
      bend,
      y,
      -deep + 2,
      near ? 0.36 + 0.2 * r() : 0.5 + 0.45 * r(),
      Math.floor(r() * KINDS),
      r(),
      r(),
      0.1 + 0.22 * r(),
    ]);
  }
  list.sort((a, b) => a[2] - b[2]);
  const NEW = 14; // that a finger has let go: they rise from where it was
  const fresh = [];
  return {
    // one more, from the place where that ray is a few steps away
    rise(eye, ray) {
      const far = 3.4 + 2 * r();
      const l = Math.hypot(...ray);
      fresh.push({ at: eye.at.map((v, i) => v + (ray[i] / l) * far), size: 0.2 + 0.06 * r(), kind: fresh.length % KINDS, seed: r(), age: 0, dye: r() }); // prettier-ignore
      if (fresh.length > NEW) fresh.shift();
    },
    step(dt) {
      for (const f of fresh) {
        f.age += dt;
        f.at[1] += dt * 0.16 * Math.min(1, f.age);
        f.at[2] -= dt * 0.24;
      }
    },
    // the shapes are painted once
    make() {
      const canvas = document.createElement('canvas');
      canvas.width = CELL * KINDS;
      canvas.height = CELL;
      const c = canvas.getContext('2d');
      SHAPES.forEach((draw, i) => {
        c.setTransform(1, 0, 0, 1, i * CELL, 0);
        draw(c, (points) => c.fill(outline(points)));
      });
      shapes = { t: kit.texture(), w: 1, h: 1 };
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      canvas.width = canvas.height = 1;
      list.forEach((line, i) => q.data.set(line, i * q.stride));
    },
    draw(eye, W, H, t, there, mine, name) {
      if (there <= 0) return;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      kit.use(program, { rows: eye.rows.flat(), mine, name, now: [t, there, 2.6 / H], shapes });
      q.draw(list.length, sent);
      sent = true;
      if (!fresh.length) return void gl.disable(gl.BLEND);
      // they have not been told the time, so that they go their own way
      fresh.forEach((f, i) => few.data.set([...f.at, f.size * Math.min(1, f.age * 5 + 0.1), f.kind, 0, f.dye, 0], i * few.stride)); // prettier-ignore
      kit.use(program, { mine: [0, 0, 0, 0], name, now: [t, 1, 2.6 / H] });
      few.draw(fresh.length);
      gl.disable(gl.BLEND);
    },
  };
}
