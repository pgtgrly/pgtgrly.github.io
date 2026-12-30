/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Whatever is somewhere else in every picture: rope, water, birds, letters, snow in the air. Flat pieces that are written anew
// each time, for the same program as everything solid, and all of them are one draw.
const SIZE = 32;

export function loose(gl, most) {
  const all = new ArrayBuffer(most * 6 * SIZE),
    floats = new Float32Array(all),
    small = new Int8Array(all),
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
  let n = 0,
    dye = 0xffffff,
    gloss = 0,
    glow = 0,
    skin = 0;
  function corner(p, m, u, v) {
    const f = n * 8,
      b = n * SIZE + 24;
    floats[f] = p[0];
    floats[f + 1] = p[1];
    floats[f + 2] = p[2];
    floats[f + 3] = u;
    floats[f + 4] = v;
    floats[f + 5] = skin;
    small[b] = m[0] * 127;
    small[b + 1] = m[1] * 127;
    small[b + 2] = m[2] * 127;
    small[b + 3] = gloss * 127;
    whole[b + 4] = dye >> 16;
    whole[b + 5] = (dye >> 8) & 255;
    whole[b + 6] = dye & 255;
    whole[b + 7] = glow * 255;
    n++;
  }
  return {
    start() {
      n = 0;
    },
    ink(colour, how = 0) {
      dye = colour;
      gloss = how.gloss ?? 0;
      glow = how.glow ?? 0;
      skin = how.skin ?? 0;
    },
    // against the clock, from below on the left. `m` is which way it faces
    quad(a, b, c, d, m, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
      if (n + 6 > most * 6) return;
      corner(a, m, u0, v1);
      corner(b, m, u1, v1);
      corner(c, m, u1, v0);
      corner(a, m, u0, v1);
      corner(c, m, u1, v0);
      corner(d, m, u0, v0);
    },
    send() {
      if (!n) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Uint8Array(all, 0, n * SIZE));
    },
    get piece() {
      return { vao, n };
    },
  };
}
