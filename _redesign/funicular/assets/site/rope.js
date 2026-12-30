/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rope, from one car up over the wheel and down to the other. It hangs a little between its rollers, and when it goes
// tight a wave runs along it. Far away it is drawn thicker than it is, like the lines on a map, and so is the track.
import { along, beside, LONG } from './rail.js';
import { hypot, max, min, mix, sin, PI } from './paintbox.js';

const SPANS = 56,
  RUNGS = 46,
  SIZE = 32;

export function rope(gl) {
  const most = (SPANS * 2 + SPANS * 2 + RUNGS) * 6,
    all = new ArrayBuffer(most * SIZE),
    floats = new Float32Array(all),
    bytes = new Int8Array(all),
    whole = new Uint8Array(all),
    vao = gl.createVertexArray(),
    buffer = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, all.byteLength, gl.DYNAMIC_DRAW);
  [
    [3, gl.FLOAT, false, 0],
    [3, gl.FLOAT, false, 12],
    [4, gl.BYTE, true, 24],
    [4, gl.UNSIGNED_BYTE, true, 28],
  ].forEach(([size, kind, unit, from], i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, kind, unit, SIZE, from);
  });
  gl.bindVertexArray(null);
  let n = 0;
  function corner(p, m, dye, gloss, glow) {
    const f = (n * SIZE) / 4,
      b = n * SIZE + 24;
    floats[f] = p[0];
    floats[f + 1] = p[1];
    floats[f + 2] = p[2];
    floats[f + 3] = floats[f + 4] = 0.5;
    floats[f + 5] = 0;
    bytes[b] = m[0] * 127;
    bytes[b + 1] = m[1] * 127;
    bytes[b + 2] = m[2] * 127;
    bytes[b + 3] = gloss * 127;
    whole[b + 4] = dye >> 16;
    whole[b + 5] = (dye >> 8) & 255;
    whole[b + 6] = dye & 255;
    whole[b + 7] = glow * 255;
    n++;
  }
  const quad = (a, b, c, d, m, dye, gloss = 0, glow = 0) => {
    for (const p of [a, b, c, a, c, d]) corner(p, m, dye, gloss, glow);
  };
  // a band that always shows its broad side to the eye
  function band(from, to, eye, thick, dye, at, gloss, glow = 0) {
    let a = null,
      b = null;
    const p = [0, 0, 0],
      q = [0, 0, 0];
    for (let i = 0; i <= SPANS; i++) {
      const s = i / SPANS;
      at(mix(from, to, s), s, p);
      at(mix(from, to, min(1, s + 0.01)) + (s > 0.985 ? 0.5 : 0), min(1, s + 0.01), q);
      const f = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
        v = [eye[0] - p[0], eye[1] - p[1], eye[2] - p[2]],
        c = [f[1] * v[2] - f[2] * v[1], f[2] * v[0] - f[0] * v[2], f[0] * v[1] - f[1] * v[0]],
        k = thick / (hypot(c[0], c[1], c[2]) || 1);
      const l = [p[0] - c[0] * k, p[1] - c[1] * k, p[2] - c[2] * k],
        r = [p[0] + c[0] * k, p[1] + c[1] * k, p[2] + c[2] * k];
      if (a) quad(a, b, r, l, [0, 0.8, 0.6], dye, gloss, glow);
      a = l;
      b = r;
    }
  }
  return {
    // `cars`: how far up each is. `big`: how much larger than life the line is. `pull`: 0 slack, 1 tight.
    // `wave`: { side, at, high } a wave on its way down
    write(cars, eye, { big = 1, pull = 1, wave = null, lamps = 0 }) {
      n = 0;
      if (big > 1.02) {
        const wide = 0.72 * big;
        for (const s of [-1, 1])
          band(
            -2,
            LONG + 1,
            eye,
            0.075 * big,
            0xdfe6e4,
            (d, _, p) => {
              const o = along(d);
              p[0] = o.x + o.r[0] * s * wide;
              p[1] = o.y + 0.25 * big;
              p[2] = o.z + o.r[2] * s * wide;
            },
            1,
          );
        for (let i = 0; i < RUNGS; i++) {
          const o = along(((i + 0.5) / RUNGS) * LONG),
            w = wide * 1.5,
            h = min(0.24 * big, 1.05),
            up = 0.14 * big;
          const at = (x, z) => [
            o.x + o.r[0] * x + o.f[0] * z,
            o.y + up + o.f[1] * z,
            o.z + o.r[2] * x + o.f[2] * z,
          ];
          quad(at(-w, -h), at(w, -h), at(w, h), at(-w, h), [0, 0.7, 0.7], 0x6b4632);
        }
      }
      const thick = max(0.055, 0.045 * big ** 1.05);
      cars.forEach((from, side) => {
        const off = side ? 0.16 : -0.16,
          far = LONG + 3 - from;
        band(
          from,
          LONG + 3,
          eye,
          thick,
          0x1b2a33,
          (d, s, p) => {
            const o = along(min(d, LONG + 3)),
              x = beside(d, side) + off * big;
            let y = 0.16 + 0.34 * big - (1 - pull) * 0.3 * sin(PI * 9 * s) ** 2;
            if (wave && wave.high > 0.001 && (wave.side === side || wave.side < 0)) {
              const w = (s - 1 + wave.at) * 9;
              y += wave.high * sin(w * 5) * Math.exp(-w * w) * min(1, (far * s) / 4);
            }
            p[0] = o.x + o.r[0] * x;
            p[1] = o.y + y;
            p[2] = o.z + o.r[2] * x;
          },
          0.6,
          lamps,
        );
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Uint8Array(all, 0, n * SIZE));
    },
    get piece() {
      return { vao, n };
    },
  };
}
