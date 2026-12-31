/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where every moving thing is. One small picture holds them all, three dots for each: its turn, its place and size, its colour.
// It goes to the card once a picture: about 400 things are 5 kB.
const ROW = 64;

export function poses(kit, list) {
  const { gl } = kit,
    first = {};
  let many = 1;
  for (const [name, n] of Object.entries(list)) {
    first[name] = many;
    many += n;
  }
  const rows = Math.ceil(many / ROW),
    data = new Float32Array(rows * ROW * 12),
    t = kit.texture(false, gl.NEAREST);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, ROW * 3, rows, 0, gl.RGBA, gl.FLOAT, null);
  for (let i = 0; i < many; i++) data.set([0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 0], i * 12);
  return {
    t,
    of: (name, i = 0) => first[name] + i,
    // q: a turn as four numbers. extra: above 0 how far along in its step somebody is who walks, below 0 how bright it glows
    set(i, q, at, size = 1) {
      const k = i * 12;
      data[k] = q[0];
      data[k + 1] = q[1];
      data[k + 2] = q[2];
      data[k + 3] = q[3];
      data[k + 4] = at[0];
      data[k + 5] = at[1];
      data[k + 6] = at[2];
      data[k + 7] = size;
    },
    tint(i, c, extra = 0) {
      data.set(c, i * 12 + 8);
      data[i * 12 + 11] = extra;
    },
    extra(i, v) {
      data[i * 12 + 11] = v;
    },
    get(i) {
      const k = i * 12;
      return { q: data.slice(k, k + 4), at: data.slice(k + 4, k + 7) };
    },
    send() {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ROW * 3, rows, gl.RGBA, gl.FLOAT, data);
    },
  };
}
