/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Flat things that always face you: grass, leaves, dust, sparks, birds, and eyes. All of them are one draw, from the far ones
// to the near ones. What is painted once lies in one picture of four by four fields (`FIELD`). The nearest are out of
// focus: their field is read from a smaller copy.
//
//   const c = cards(glass);   yield* c.paint();
//   c.put(FIELD.grass, LIT, x, y, z, w, h, [r, g, b, a], { sway, turn, blur, own });    then c.draw(dark, eye)
import { SCENE, SKY, LIGHT } from './glsl.js';
import { random, sin, cos, PI, TAU, min, max, place, oval, brush } from './paintbox.js';

export const FIELD = {
  grass: 0,
  seeds: 1,
  tuft: 2,
  reed: 3,
  dust: 4,
  glow: 5,
  eye: 6,
  drop: 7,
  up: 8,
  down: 9,
  spray: 10,
  thorn: 11,
  moth: 12,
  fluff: 13,
  pair: 14,
  owl: 15,
};
export const STANDS = 0, // with its foot on the ground, moved by the wind
  AIRY = 1, // dust: thin, and as bright as the light in it
  BURNS = 2, // only adds
  FLIES = 3;
const SIDE = 1024,
  CELL = SIDE / 4,
  NUMBERS = 16;

const VERTEX = `#version 300 es
${SCENE}
${SKY}
in vec2 at;
in vec4 where, size4, tint, more; // x y z and width; height, field, kind, sway; colour; turn, blur, own light, seed
out vec2 uv;
out vec4 C, air;
out vec3 day, tip;
flat out vec3 K;
void main() {
  int kind = int(size4.z + 0.5);
  vec2 q = at;
  float cs = cos(more.x), sn = sin(more.x);
  vec3 ax = vec3(cam0.x, 0.0, cam0.z), p;
  ax = normalize(ax);
  if (kind == ${STANDS}) {
    float blow = size4.w * (sin(eye.w * 1.3 + where.x * 0.35 + where.z * 0.21) + 0.5 * sin(eye.w * 2.9 + more.w * 6.0));
    p = where.xyz + ax * ((q.x - 0.5) * where.w * cs + q.y * q.y * (blow + sn * size4.x)) + vec3(0.0, q.y * size4.x, 0.0);
  } else {
    vec3 up = normalize(cam1.xyz);
    vec3 r = normalize(cam0.xyz);
    vec2 e = (q - 0.5) * vec2(where.w, size4.x);
    e = vec2(e.x * cs - e.y * sn, e.x * sn + e.y * cs);
    p = where.xyz + r * e.x + up * e.y;
  }
  gl_Position = seen(p);
  float field = size4.y;
  uv = (vec2(mod(field, 4.0), floor(field / 4.0)) + vec2(more.w < 0.0 ? 1.0 - q.x : q.x, 1.0 - q.y) * 0.984 + 0.008) / 4.0;
  C = tint;
  K = vec3(size4.z, more.y, more.z);
  vec3 v = normalize(eye.xyz - p);
  float back = max(0.0, -dot(v, sun.xyz)), here = lampAt.w > 0.0 ? 0.0 : lit(kind == ${STANDS} ? p + vec3(0.0, 0.15, 0.0) : where.xyz);
  float mooned = moon.w * (lampAt.w > 0.0 ? 0.5 : here);
  day = above.rgb * 0.5 + beyond.rgb * 0.35 + mooned * vec3(0.16, 0.24, 0.4);
  tip = sunlight.rgb * here * (0.12 + 0.9 * back * back) + mooned * vec3(0.1, 0.16, 0.27);
  if (lampAt.w > 0.0) {
    float b = beam(p) * lit(p + vec3(0.0, 0.2, 0.0));
    day += lampInk.rgb * b * 0.35;
    tip += lampInk.rgb * b * 0.45;
  }
  float t = torchOn(p);
  day += vec3(1.0, 0.86, 0.62) * t * 0.5;
  tip += vec3(1.0, 0.86, 0.62) * t * 0.4;
  vec3 d = p - eye.xyz;
  float l = length(d);
  float f = 1.0 - exp(-l * air0.w * exp(-max(0.0, min(p.y, eye.y)) * 0.05));
  air = vec4(hazeAt(d / l) * (0.6 + 0.4 * here), f);
  if (kind == ${STANDS}) {
    float dark = mix(beyond.w, 1.0, smoothstep(1.0, 11.0, l));
    day *= dark;
    tip *= mix(0.55 + 0.45 * dark, 1.0, 0.3);
  }
}`;
const FRAGMENT = `#version 300 es
${SCENE}
${LIGHT}
uniform sampler2D atlas;
in vec2 uv;
in vec4 C, air;
in vec3 day, tip;
flat in vec3 K; // kind, blur, own light
out vec4 o;
void main() {
  vec4 t = K.y > 0.0 ? textureLod(atlas, uv, K.y) : texture(atlas, uv);
  float a = t.a * C.a;
  if (a < 0.004) discard;
  vec3 ink = t.rgb / max(t.a, 0.004);
  if (K.x > 1.5 && K.x < 2.5) {
    vec3 c = C.rgb * (ink + ink * ink * ink * 0.8) * a;
    o = vec4(pow(c / (1.0 + c * 0.25), vec3(0.75)), 0.0);
    return;
  }
  float rise = 1.0 - fract(uv.y * 4.0);
  vec3 c = C.rgb * ink * ink;
  if (K.x < 0.5) c = c * day * (0.35 + 0.65 * rise) + c * tip * (0.15 + 1.5 * rise * rise);
  else c = c * (day + tip * (K.x < 1.5 ? 0.85 : 0.35));
  c += C.rgb * K.z;
  c = mix(c, air.rgb, air.a * (K.x > 0.5 && K.x < 1.5 ? 0.5 : 1.0));
  o = vec4(finish(c, gl_FragCoord.xy) * a, a);
}`;

/* ---- what is painted ---- */
function blade(c, x, y, h, lean, w, light) {
  c.fillStyle = light;
  c.beginPath();
  c.moveTo(x - w, y);
  c.quadraticCurveTo(x - w * 0.6 + lean * 0.25, y - h * 0.6, x + lean, y - h);
  c.quadraticCurveTo(x + w * 0.9 + lean * 0.3, y - h * 0.55, x + w, y);
  c.fill();
}
const grey = (v) => `rgb(${v},${v},${v})`;
function grass(n, tall, wide, seeds, seed) {
  return (c) => {
    const r = random(seed);
    for (let i = 0; i < n; i++) {
      const k = i / n,
        x = 128 + (r() - 0.5) * wide,
        h = tall * (0.45 + 0.55 * r()) * (1 - abs2((x - 128) / 150)),
        lean = (r() - 0.5) * 74 + (x - 128) * 0.3;
      blade(c, x, 256, h, lean, 1.1 + r() * 1.9, grey(Math.round(110 + 145 * k * (0.5 + 0.5 * r()))));
      if (seeds && r() < seeds) {
        // the head that nods
        const X = x + lean,
          Y = 256 - h,
          s = lean > 0 ? 1 : -1;
        c.strokeStyle = grey(235);
        c.lineWidth = 1;
        for (let j = 0; j < 9; j++) {
          const a = j / 9;
          oval(c, X + s * (a * 11 + 1) , Y + a * a * 13 - 5 + (j % 2) * 2.4, 3, 1.5, grey(Math.round(200 + 55 * r())), s * (0.6 + a)); // prettier-ignore
        }
      }
    }
  };
}
const abs2 = (v) => v * v * 0.8;
function dust(c) {
  const r = random(5);
  c.globalAlpha = 0.09;
  for (let i = 0; i < 90; i++) {
    const a = r() * TAU,
      d = r() ** 0.7 * 72,
      x = 128 + cos(a) * d,
      y = 128 + sin(a) * d * 0.8,
      q = 22 + r() * 34;
    const g = c.createRadialGradient(x, y, 0, x, y, q);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.5, 'rgba(255,255,255,.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(x - q, y - q, q * 2, q * 2);
  }
}
const glow =
  (...stops) =>
  (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 126);
    for (const [at, a] of stops) g.addColorStop(at, `rgba(255,255,255,${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  };
function bird(c, wing) {
  c.fillStyle = grey(210);
  c.strokeStyle = grey(210);
  brush(
    c,
    'M58 132Q92 118 132 122Q160 120 176 128L204 130L178 137Q150 146 118 140Q86 140 52 146Z',
    grey(200),
  );
  for (const s of [1, 0.75])
    place(c, 126, 126, 0, 1, () => {
      c.scale(1, wing * s);
      brush(c, 'M-22 0Q-30 -52 -66 -96Q-30 -84 -4 -58Q18 -34 20 0Z', grey(s === 1 ? 255 : 165));
    });
}
const PAINT = [
  [FIELD.grass, grass(74, 232, 176, 0, 3)],
  [FIELD.seeds, grass(46, 244, 190, 0.75, 8)],
  [FIELD.tuft, grass(110, 170, 210, 0.12, 21)],
  [
    FIELD.reed,
    (c) => {
      const r = random(9);
      for (let i = 0; i < 26; i++) {
        const x = 40 + r() * 176,
          h = 130 + r() * 115,
          lean = (r() - 0.5) * 46;
        blade(c, x, 256, h, lean, 2 + r() * 2.4, grey(Math.round(120 + r() * 110)));
        if (r() < 0.4) oval(c, x + lean * 0.92, 256 - h + 12, 4.6, 17, grey(150), lean * 0.008);
      }
    },
  ],
  [FIELD.dust, dust],
  [FIELD.glow, glow([0, 1], [0.12, 0.62], [0.32, 0.2], [0.62, 0.05], [1, 0])],
  // an eye that sends light back: a clear edge, brighter in its middle, and a little of it round about
  [
    FIELD.eye,
    (c) => {
      glow([0, 0.75], [0.36, 0.34], [0.55, 0.1], [1, 0])(c);
      const g = c.createRadialGradient(118, 116, 0, 128, 128, 52);
      for (const [at, v] of [[0, 255], [0.5, 240], [0.84, 205], [1, 170]]) g.addColorStop(at, grey(v)); // prettier-ignore
      oval(c, 128, 128, 50, 50, g);
    },
  ],
  [FIELD.drop, (c) => oval(c, 128, 128, 44, 88, grey(240))],
  [FIELD.up, (c) => bird(c, 1)],
  [FIELD.down, (c) => bird(c, -0.62)],
  [
    FIELD.spray,
    (c) => {
      // the flat green shelves of a thorn tree
      const r = random(31);
      for (let i = 0; i < 640; i++) {
        const k = r(),
          x = 128 + (r() - 0.5) * 236 * (1 - k * 0.35),
          y = 128 + (r() - 0.5) * 92 * (1 - Math.abs(x - 128) / 150);
        oval(c, x, y, 2 + r() * 5, 1.4 + r() * 2.6, grey(Math.round(90 + 165 * r())), r() * PI);
      }
    },
  ],
  [
    FIELD.thorn,
    (c) => {
      const r = random(14);
      c.lineCap = 'round';
      const twig = (x, y, a, l, w) => {
        const X = x + cos(a) * l,
          Y = y + sin(a) * l;
        c.strokeStyle = grey(Math.round(130 + r() * 90));
        c.lineWidth = w;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(X, Y);
        c.stroke();
        for (let i = 1; i < 6; i++) {
          const k = i / 6,
            s = i % 2 ? 1 : -1;
          c.lineWidth = 1.4;
          c.beginPath();
          c.moveTo(x + (X - x) * k, y + (Y - y) * k);
          c.lineTo(x + (X - x) * k + cos(a + s * 1.2) * 13, y + (Y - y) * k + sin(a + s * 1.2) * 13);
          c.stroke();
        }
        if (l > 26) for (const s of [-1, 1]) twig(x + (X - x) * 0.72, y + (Y - y) * 0.72, a + s * (0.5 + r() * 0.5), l * 0.62, w * 0.65); // prettier-ignore
      };
      for (let i = 0; i < 9; i++) twig(128 + (r() - 0.5) * 60, 236, -PI / 2 + (i - 4) * 0.3, 92, 5);
    },
  ],
  [
    FIELD.moth,
    (c) => {
      for (const s of [-1, 1])
        place(c, 128, 128, 0, 1, () => {
          c.scale(s, 1);
          brush(c, 'M4 0Q34 -64 92 -58Q98 -14 40 8Q84 34 56 62Q18 62 4 14Z', grey(235));
          oval(c, 56, -32, 11, 9, grey(120));
        });
      oval(c, 128, 130, 7, 26, grey(170));
    },
  ],
  // the small ones that sleep up on the letters. Their eyes are put on them later
  [
    FIELD.fluff,
    (c) => {
      const fur = (x, y, rx, ry, v, seed) => {
        const r = random(seed);
        oval(c, x, y, rx, ry, grey(v));
        c.lineWidth = 2.2;
        for (let i = 0; i < 90; i++) {
          const a = (i / 90) * TAU + r() * 0.1,
            k = 0.9 + r() * 0.16;
          c.strokeStyle = grey(Math.round(v * (0.75 + 0.45 * r())));
          c.beginPath();
          c.moveTo(x + cos(a) * rx * 0.82, y + sin(a) * ry * 0.82);
          c.lineTo(x + cos(a + 0.06) * rx * k * 1.08, y + sin(a + 0.06) * ry * k * 1.08);
          c.stroke();
        }
      };
      c.lineCap = 'round';
      c.strokeStyle = grey(120);
      c.lineWidth = 13;
      c.beginPath();
      c.moveTo(164, 214);
      c.bezierCurveTo(232, 236, 236, 160, 208, 136);
      c.stroke();
      fur(128, 184, 58, 60, 165, 1);
      for (const s of [-1, 1]) {
        fur(128 + s * 52, 58, 25, 33, 150, 3 + s);
        oval(c, 128 + s * 52, 61, 14, 21, grey(230));
      }
      fur(128, 96, 56, 48, 205, 5);
      for (const s of [-1, 1]) {
        oval(c, 128 + s * 23, 94, 21, 22, grey(70));
        oval(c, 128 + s * 26, 238, 17, 9, grey(200));
        oval(c, 128 + s * 20, 176, 9, 22, grey(200), s * 0.4);
      }
      oval(c, 128, 117, 7, 5, grey(40));
    },
  ],
  // two of them at once, for those who are far away
  [
    FIELD.pair,
    (c) => {
      for (const s of [-1, 1]) {
        const x = 128 + s * 62,
          g = c.createRadialGradient(x, 128, 0, x, 128, 64);
        for (const [at, a] of [[0, 0.9], [0.5, 0.42], [0.72, 0.1], [1, 0]]) g.addColorStop(at, `rgba(255,255,255,${a})`); // prettier-ignore
        c.fillStyle = g;
        c.fillRect(x - 64, 60, 128, 136);
        oval(c, x, 128, 34, 34, grey(250));
      }
    },
  ],
  [
    FIELD.owl,
    (c) => {
      const r = random(8);
      brush(
        c,
        'M70 92Q60 30 82 26Q100 42 128 42Q156 42 174 26Q196 30 186 92Q206 150 184 204Q160 240 128 240Q96 240 72 204Q50 150 70 92Z',
        grey(150),
      );
      for (let i = 0; i < 110; i++) {
        const y = 118 + r() * 104,
          x = 128 + (r() - 0.5) * 96;
        c.strokeStyle = grey(Math.round(100 + r() * 130));
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(x - 4, y);
        c.lineTo(x, y + 7);
        c.lineTo(x + 4, y);
        c.stroke();
      }
      for (const s of [-1, 1]) {
        brush(
          c,
          `M${128 + s * 62} 112Q${128 + s * 78} 170 ${128 + s * 46} 222Q${128 + s * 40} 160 ${128 + s * 62} 112Z`,
          grey(95),
        );
        oval(c, 128 + s * 27, 84, 31, 32, grey(225));
        oval(c, 128 + s * 26, 86, 20, 21, grey(70));
      }
      brush(c, 'M121 98L135 98L128 116Z', grey(240));
      oval(c, 112, 240, 10, 6, grey(210));
      oval(c, 144, 240, 10, 6, grey(210));
    },
  ],
];

export function cards(glass, most) {
  const { gl } = glass,
    program = glass.program(FRAGMENT, VERTEX, ['at', 'where', 'size4', 'tint', 'more']),
    atlas = gl.createTexture(),
    raw = new Float32Array(most * NUMBERS),
    sorted = new Float32Array(most * NUMBERS),
    deep = new Float32Array(most),
    chain = new Int32Array(most),
    head = new Int32Array(512),
    vao = gl.createVertexArray(),
    mesh = gl.createBuffer(),
    data = gl.createBuffer();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, atlas);
  gl.texStorage2D(gl.TEXTURE_2D, 7, gl.RGBA8, SIDE, SIDE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, mesh);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, data);
  gl.bufferData(gl.ARRAY_BUFFER, raw.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 1; i < 5; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, NUMBERS * 4, (i - 1) * 16);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);
  let n = 0;
  const own = {};

  return {
    *paint() {
      const sheet = document.createElement('canvas');
      for (const [i, draw] of PAINT) {
        sheet.width = sheet.height = CELL;
        const c = sheet.getContext('2d');
        c.lineJoin = c.lineCap = 'round';
        draw(c);
        // what stands in the ground has no edge there
        if ([FIELD.grass, FIELD.seeds, FIELD.tuft, FIELD.reed].includes(i)) {
          const g = c.createLinearGradient(0, 200, 0, 256);
          g.addColorStop(0, 'rgba(0,0,0,0)');
          g.addColorStop(1, '#000');
          c.globalCompositeOperation = 'destination-out';
          c.fillStyle = g;
          c.fillRect(0, 200, 256, 56);
        }
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, atlas);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, (i % 4) * CELL, Math.floor(i / 4) * CELL, gl.RGBA, gl.UNSIGNED_BYTE, sheet); // prettier-ignore
        yield;
      }
      gl.bindTexture(gl.TEXTURE_2D, atlas);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      sheet.width = sheet.height = 1;
    },
    begin() {
      n = 0;
    },
    get n() {
      return n;
    },
    put(field, kind, x, y, z, w, h, tint, o = own) {
      if (n >= most) return;
      const k = n++ * NUMBERS;
      raw[k] = x;
      raw[k + 1] = y;
      raw[k + 2] = z;
      raw[k + 3] = w;
      raw[k + 4] = h;
      raw[k + 5] = field;
      raw[k + 6] = kind;
      raw[k + 7] = o.sway ?? 0;
      raw[k + 8] = tint[0];
      raw[k + 9] = tint[1];
      raw[k + 10] = tint[2];
      raw[k + 11] = tint[3] ?? 1;
      raw[k + 12] = o.turn ?? 0;
      raw[k + 13] = o.blur ?? 0;
      raw[k + 14] = o.own ?? 0;
      raw[k + 15] = o.seed ?? 0;
    },
    draw(dark, eye) {
      if (!n) return;
      // from the far ones to the near ones: into 512 drawers by distance, then drawer by drawer
      const [a, b, c, d] = eye.rows[3];
      head.fill(-1);
      const last = head.length - 1;
      for (let i = 0; i < n; i++) {
        const k = i * NUMBERS;
        deep[i] = a * raw[k] + b * raw[k + 1] + c * raw[k + 2] + d;
        const bin = max(0, min(last, Math.floor(Math.log2(1 + max(0, deep[i])) * 66)));
        chain[i] = head[bin];
        head[bin] = i;
      }
      let m = 0;
      for (let bin = last; bin >= 0; bin--)
        for (let i = head[bin]; i >= 0; i = chain[i])
          sorted.set(raw.subarray(i * NUMBERS, (i + 1) * NUMBERS), m++ * NUMBERS);
      gl.bindBuffer(gl.ARRAY_BUFFER, data);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, sorted, 0, n * NUMBERS);
      glass.use(program, { dark, atlas });
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(vao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      gl.bindVertexArray(null);
      gl.enable(gl.CULL_FACE);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    },
  };
}
