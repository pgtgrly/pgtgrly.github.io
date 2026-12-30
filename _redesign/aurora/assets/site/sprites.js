/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// All that is small and soft: stars, sparks, snow that is thrown up, bubbles, paw prints, shadows on the ground. One picture
// with a few shapes in it, and one draw for as many as there are.
//
//   s.face([x, y, z], size, { shape, hue, alpha, add, tall, turn })     looks at the eye
//   s.flat([x, y, z], [u], [v], { … })                                  lies in the place, spanned by two half axes
export const DOT = 0, // soft
  PUFF = 1, // loose snow
  SPARK = 2, // a hot middle and a halo
  RAY = 3, // long and thin, with soft ends
  PRINT = 4, // a paw
  RING = 5,
  FLAKE = 6,
  DROP = 7; // a bubble
const SHAPES = 8,
  CELL = 56,
  SIZE = 16;

const VERTEX = `#version 300 es
precision highp float;
in vec2 at;
in vec4 where, across, along, hue; // place and shape, half axis and alpha, the other and how much it adds, colour and twinkle
uniform vec4 rows[4];
uniform vec3 right, up;
uniform float clock;
uniform float fade; // how much of distant ones is lost in the air
out vec2 uv;
out vec4 tint;
flat out float adds;
void main() {
  vec3 a = across.xyz, b = along.xyz;
  if (dot(b, b) < 1e-12) {
    float s = sin(a.z), c = cos(a.z);
    b = (up * c - right * s) * a.x * a.y;
    a = (right * c + up * s) * a.x;
  }
  vec4 p = vec4(where.xyz + a * at.x + b * at.y, 1.0);
  float d = dot(rows[3], p);
  float seen = across.w * exp(-fade * max(0.0, d));
  if (hue.w > 0.0) seen *= 0.62 + 0.38 * sin(clock * (0.7 + 2.6 * fract(hue.w * 7.13)) + hue.w * 40.0);
  tint = vec4(hue.rgb, seen);
  adds = along.w;
  uv = vec2((where.w + 0.5 + at.x * 0.48) / ${SHAPES}.0, 0.5 - at.y * 0.48);
  gl_Position = vec4(dot(rows[0], p), dot(rows[1], p), dot(rows[2], p), d);
}`;
const PAINT = `#version 300 es
precision mediump float;
uniform sampler2D shapes;
in vec2 uv;
in vec4 tint;
flat in float adds;
out vec4 o;
void main() {
  vec2 t = texture(shapes, uv).rg;
  float a = t.r * tint.a;
  o = vec4((tint.rgb + t.g * adds * (1.0 - tint.rgb) * 0.9) * a, a * (1.0 - adds));
}`;

// red is how much there is of it, green how white hot
function picture(kit) {
  const { gl } = kit,
    w = CELL * SHAPES,
    out = new Uint8Array(w * CELL * 4),
    { max, min, hypot, abs, exp, sin, atan2 } = Math;
  const smooth = (a, b, x) => {
    const t = min(1, max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const lump = (x, y, seed) =>
    0.5 + 0.25 * sin(x * 9 + seed + 3 * sin(y * 7)) + 0.25 * sin(y * 11 - seed + 2 * sin(x * 8 + 1));
  const draw = [
    (x, y, d) => [exp(-d * d * 4.2) * smooth(1, 0.75, d), 0],
    (x, y, d) => [
      smooth(1, 0.15, d + 0.34 * lump(x, y, 2) - 0.1) * (0.55 + 0.45 * lump(x * 1.7, y * 1.7, 5)),
      0,
    ],
    (x, y, d) => [min(1, exp(-d * d * 60) + 0.32 * exp(-d * 5.2)) * smooth(1, 0.7, d), exp(-d * d * 90)],
    (x, y) => [exp(-x * x * 26) * smooth(1, 0.1, abs(y)), exp(-x * x * 160) * smooth(0.8, 0, abs(y))],
    (x, y) => {
      const toe = (a, b, r) => smooth(r, r * 0.55, hypot((x - a) * 1.15, y - b));
      const pad = smooth(0.44, 0.26, hypot(x * 0.95, (y + 0.34) * 1.25));
      return [
        max(pad, toe(-0.5, 0.2, 0.25), toe(-0.19, 0.56, 0.25), toe(0.19, 0.56, 0.25), toe(0.5, 0.2, 0.25)),
        0,
      ];
    },
    (x, y, d) => [exp(-((d - 0.8) ** 2) * 190), 0],
    (x, y, d) => {
      const a = atan2(y, x),
        arm = abs(sin(a * 3)) * d;
      return [min(1, smooth(0.13, 0.03, arm) + smooth(0.2, 0.08, d)) * smooth(1, 0.8, d), 0];
    },
    (x, y, d) => [
      min(
        1,
        0.55 * exp(-((d - 0.82) ** 2) * 160) +
          smooth(0.24, 0.05, hypot(x + 0.35, y - 0.38)) +
          0.08 * smooth(0.85, 0.7, d),
      ),
      smooth(0.2, 0.05, hypot(x + 0.35, y - 0.38)),
    ],
  ];
  draw.forEach((f, k) => {
    for (let j = 0; j < CELL; j++)
      for (let i = 0; i < CELL; i++) {
        const x = ((i + 0.5) / CELL) * 2 - 1,
          y = 1 - ((j + 0.5) / CELL) * 2;
        const [a, b] = f(x, y, hypot(x, y)),
          o = (j * w + k * CELL + i) * 4;
        out[o] = 255 * min(1, max(0, a));
        out[o + 1] = 255 * min(1, max(0, b));
        out[o + 3] = 255;
      }
  });
  const t = kit.texture();
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, 3);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, CELL, 0, gl.RGBA, gl.UNSIGNED_BYTE, out);
  gl.generateMipmap(gl.TEXTURE_2D);
  return t;
}

export function sprites(kit) {
  const { gl } = kit,
    program = kit.program(PAINT, VERTEX, ['at', 'where', 'across', 'along', 'hue']),
    shapes = picture(kit),
    corners = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const NONE = {};
  return {
    // room for `most` of them. `still` ones are sent once and stay
    list(most) {
      const data = new Float32Array(most * SIZE),
        buffer = gl.createBuffer(),
        vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, corners);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
      for (let i = 0; i < 4; i++) {
        gl.enableVertexAttribArray(i + 1);
        gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, SIZE * 4, i * 16);
        gl.vertexAttribDivisor(i + 1, 1);
      }
      gl.bindVertexArray(null);
      let n = 0,
        sent = -1;
      const put = (
        at,
        a,
        b,
        c,
        d,
        e,
        g,
        { shape = DOT, hue = [1, 1, 1], alpha = 1, add = 0, twinkle = 0 },
      ) => {
        if (n >= most) return;
        const o = n++ * SIZE;
        data[o] = at[0];
        data[o + 1] = at[1];
        data[o + 2] = at[2];
        data[o + 3] = shape;
        data[o + 4] = a;
        data[o + 5] = b;
        data[o + 6] = c;
        data[o + 7] = alpha;
        data[o + 8] = d;
        data[o + 9] = e;
        data[o + 10] = g;
        data[o + 11] = add;
        data[o + 12] = hue[0];
        data[o + 13] = hue[1];
        data[o + 14] = hue[2];
        data[o + 15] = twinkle;
      };
      return {
        get n() {
          return n;
        },
        clear() {
          n = 0;
          sent = -1;
        },
        face: (at, size, how = NONE) => put(at, size, how.tall ?? 1, how.turn ?? 0, 0, 0, 0, how),
        flat: (at, u, v, how = NONE) => put(at, u[0], u[1], u[2], v[0], v[1], v[2], how),
        draw(eye, { clock = 0, fade = 0 } = NONE) {
          if (!n) return;
          // never one alone: a single one looks like a pass over the whole window to whoever counts them
          const many = Math.min(most, Math.max(2, n));
          if (many > n) data.fill(0, n * SIZE, many * SIZE);
          kit.use(program, { rows: eye.rows4, right: eye.right, up: eye.up, clock, fade, shapes });
          gl.bindVertexArray(vao);
          if (sent !== n) {
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, many * SIZE);
            sent = n;
          }
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          gl.enable(gl.DEPTH_TEST);
          gl.depthMask(false);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, many);
          gl.depthMask(true);
          gl.disable(gl.BLEND);
          gl.bindVertexArray(null);
        },
      };
    },
  };
}
