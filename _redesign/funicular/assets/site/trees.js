/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The forest: one picture with four firs, and a small sheet for each tree, from the far ones to the near ones in one draw.
// The picture holds no colours. Red is how much light a bough gets from the left, green from the right, and blue is where
// snow lies. So the same trees stand there at dawn, at noon and at night.
import { BACK, GORGE, lineX, TUNNEL } from './rail.js';
import { MAP } from './land.js';
import { AIR, LIT } from './light.js';
import { abs, random, ease, clip } from './paintbox.js';

const MANY = { full: 5200, light: 1500, still: 1500 };
const KINDS = 4,
  W = 128,
  H = 256;

const VERTEX = `#version 300 es
precision highp float;
in vec2 at;
in vec4 where, kind;
uniform vec4 rows[4];
uniform vec3 right;
uniform vec4 sway;
uniform sampler2D seen;
${LIT}
out vec2 uv;
out vec3 p;
flat out vec4 how;
flat out float warm;
${MAP}
void main() {
  float bend = sin(sway.x * (1.1 + kind.z) + where.x * .31 + where.z * .17) * .035 * at.y * at.y * sway.y;
  p = where.xyz + vec3(right.x, 0., right.z) * ((at.x - .5) * where.w * .5 * kind.y + bend * where.w) + vec3(0., at.y * where.w, 0.);
  uv = vec2((floor(kind.x) + (kind.y > 0. ? at.x : at.x)) / ${KINDS}., 1. - at.y);
  vec3 base = where.xyz + vec3(0., where.w * .5, 0.);
  vec4 s = textureLod(seen, mapped(where.xz), 0.);
  warm = s.a * lamps;
  how = vec4(see(s.rg) * edge(base, kind.w), kind.z, kind.y, smoothstep(snowline - 26., snowline + 4., where.y + kind.w * 14.));
  vec4 q = vec4(p, 1.);
  gl_Position = vec4(dot(rows[0], q), dot(rows[1], q), dot(rows[2], q), dot(rows[3], q));
}`;
const PAINT = `#version 300 es
precision highp float;
in vec2 uv;
in vec3 p;
flat in vec4 how;
flat in float warm;
out vec4 o;
uniform sampler2D firs;
${LIT}${AIR}
void main() {
  vec4 t = texture(firs, uv);
  if (t.a < .02) discard;
  vec3 m = t.rgb / t.a;
  if (how.z < 0.) m.rg = m.gr;
  float side = mix(m.r, m.g, sun.w), lit = side * how.x;
  vec3 dye = mix(mix(vec3(.18, .38, .37), vec3(.28, .47, .38), how.y), vec3(.93, .95, .94), smoothstep(1. - how.w * .85, 1.05 - how.w * .85, m.b) * step(.01, how.w));
  vec3 c = dye * (shade * (.62 + .5 * max(m.r, m.g)) + sunlight * lit * 1.05 + WARM * warm * (.4 + .6 * m.r));
  o = vec4(veil(air(c, p), p), 1.) * t.a;
}`;

// one fir, 128 by 256, its foot in the middle below
function fir(c, seed, tiers, wide, slim) {
  const r = random(seed);
  const ink = (left, right, snow = 0) => `rgb(${left * 255} ${right * 255} ${snow * 255})`;
  c.fillStyle = ink(0.35, 0.3);
  c.fillRect(-4, -26, 8, 26);
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1),
      y = -18 - (1 - (1 - t) ** 1.25) * 196,
      span = (1 - t) ** slim * wide + 5,
      high = 30 + 22 * (1 - t);
    for (const side of [-1, 1]) {
      const edge = [];
      const n = 5;
      for (let k = 0; k <= n; k++) {
        const q = k / n;
        edge.push([
          side * span * q * (0.94 + 0.12 * r()),
          y + (q < 1 ? 5 + 9 * q * q + (k % 2 ? 7 : 0) * (0.6 + 0.7 * r()) : 4 + 6 * r()),
        ]);
      }
      const shape = () => {
        c.beginPath();
        c.moveTo(0, y - high);
        c.quadraticCurveTo(side * span * 0.3, y - high * 0.42, ...edge.at(-1));
        for (const p of edge.slice(0, -1).reverse()) c.lineTo(...p);
        c.closePath();
      };
      const left = side < 0;
      shape();
      c.fillStyle = left ? ink(0.94, 0.1) : ink(0.1, 0.94);
      c.fill();
      // the needles under the tier above are in the dark
      c.save();
      shape();
      c.clip();
      c.fillStyle = left ? ink(0.36, 0) : ink(0, 0.36);
      c.beginPath();
      c.moveTo(0, y - high - 4);
      for (let k = 0; k <= 5; k++)
        c.lineTo(side * span * 0.17 * k, y - high * (0.62 - 0.1 * k) + (k % 2 ? 7 : -1) + 3 * r());
      c.lineTo(side * span * 0.8, y - high);
      c.fill();
      c.beginPath();
      c.moveTo(0, y + 14);
      for (let k = 0; k < 4; k++) c.lineTo(side * span * (0.1 + 0.2 * k), y + (k % 2 ? 3 : -6) - 2 * r());
      c.lineTo(side * span * 0.7, y + 16);
      c.fill();
      c.restore();
      // snow lies on the outer half of a bough
      c.save();
      shape();
      c.clip();
      c.fillStyle = left ? ink(1, 0.3, 1) : ink(0.3, 1, 1);
      c.beginPath();
      c.moveTo(side * span * 0.16, y - high * 0.72);
      c.quadraticCurveTo(side * span * 0.42, y - high * 0.5, side * span * 1.02, y + 3);
      c.lineTo(side * span * 1.02, y + 12);
      for (let k = 4; k >= 0; k--)
        c.lineTo(
          side * span * (0.2 + 0.19 * k),
          y - high * 0.34 + k * high * 0.075 + (k % 2 ? 6 : -1) * (0.6 + r()),
        );
      c.closePath();
      c.fill();
      c.restore();
    }
  }
}
export function painted() {
  const sheet = Object.assign(document.createElement('canvas'), { width: W * KINDS, height: H }),
    c = sheet.getContext('2d');
  [
    [11, 8, 46, 0.86],
    [25, 7, 54, 0.8],
    [38, 9, 38, 0.92],
    [57, 6, 44, 0.74],
  ].forEach((how, i) => {
    c.save();
    c.beginPath();
    c.rect(i * W + 2, 0, W - 4, H);
    c.clip();
    c.translate(W * (i + 0.5), H - 3);
    fir(c, ...how);
    c.restore();
  });
  return sheet;
}

export function trees(kit, now, land) {
  const { gl } = kit,
    paint = kit.program(PAINT, VERTEX, ['at', 'where', 'kind']),
    firs = kit.texture();
  let all,
    n = 0;
  function plant() {
    const r = random(4711),
      list = [];
    const reach = 2.35;
    for (let k = 0; k < MANY[now] * 6 && list.length < MANY[now]; k++) {
      const z = 118 - 258 * r(),
        t = -z / BACK,
        q = (r() * 2 - 1) * reach,
        off = 12 * Math.sinh(q),
        x = lineX(z) + off;
      const [y, sx, sz] = land.at(x, z);
      const steep = Math.hypot(sx, sz),
        clump = 0.5 + 0.5 * Math.sin(x * 0.11 + Math.sin(z * 0.07) * 2.4) * Math.cos(z * 0.09 + x * 0.03);
      const wide = 5.2 + 6.4 * Math.exp(-(((t - 0.5) / 0.11) ** 2));
      if (abs(off) < wide && t > -0.12) continue;
      if (t > GORGE.from - 0.02 && t < GORGE.to + 0.02 && abs(off) < 9) continue;
      if (z > 2 && z < 66 && abs(x + 2 - z * 0.24) < 9 + z * 0.1) continue;
      if (t > TUNNEL.from - 0.03 && t < TUNNEL.to + 0.03 && abs(off) < 12) continue;
      if (steep > 1.55 || y < -9) continue;
      const line = 76 + 14 * (clump - 0.5);
      const chance = ease((line - y) / 16) * clip(0.25 + clump * 1.1) * (steep > 1.1 ? 0.5 : 1);
      if (r() > chance) continue;
      const big =
        (4.2 + 4.4 * r() ** 1.6) * (1 - 0.42 * clip((y - 40) / 40)) * (1 + 0.5 * clip((abs(off) - 26) / 60));
      list.push([x, y - 0.35, z, big, Math.floor(r() * KINDS), r() < 0.5 ? -1 : 1, r(), r()]);
    }
    // a card paints them in this order, and whatever is in front comes last
    list.sort((a, b) => a[2] - b[2]);
    n = list.length;
    all = gl.createVertexArray();
    gl.bindVertexArray(all);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list.flat()), gl.STATIC_DRAW);
    for (const i of [1, 2]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
    return list;
  }
  function print() {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, firs);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, painted());
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  }
  return {
    print,
    plant,
    draw(values) {
      kit.use(paint, { ...values, firs, seen: land.pictures.seen });
      gl.bindVertexArray(all);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(null);
    },
  };
}
