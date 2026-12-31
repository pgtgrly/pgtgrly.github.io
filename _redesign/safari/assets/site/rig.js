/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Bones. Each is a turn round a joint, on top of what the bone before it does. The numbers of all animals lie in one picture
// on the graphics card, a row for each animal, so a whole herd that walks out of step is one draw.
//
//   const yard = rows(gl, 260);
//   const bones = [[-1, 0, 2, 0], [0, 0, 2.5, 1.2], …];        the bone before it, and where its joint is
//   yard.set(row, bones, turns, { x, y, z, yaw, lean, size });   `turns` has three angles for each bone
//   yard.send();
export const BONES = 16;
const WIDE = BONES * 3;
const { sin, cos } = Math;

export function rows(gl, most) {
  const data = new Float32Array(WIDE * 4 * most),
    texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
    [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, WIDE, most);
  let low = 1e9,
    high = -1;
  const m = new Float64Array(12 * BONES);

  // m[out] = m[from] · turn round (px, py, pz) by the angles a (nod), b (look aside), c (roll)
  function joint(out, from, px, py, pz, a, b, c) {
    const f = from * 12,
      o = out * 12;
    const ca = cos(a),
      sa = sin(a),
      cb = cos(b),
      sb = sin(b),
      cc = cos(c),
      sc = sin(c);
    // aside, then nod, then roll
    const r0 = cb * cc + sb * sa * sc,
      r1 = -cb * sc + sb * sa * cc,
      r2 = sb * ca,
      r3 = ca * sc,
      r4 = ca * cc,
      r5 = -sa,
      r6 = -sb * cc + cb * sa * sc,
      r7 = sb * sc + cb * sa * cc,
      r8 = cb * ca;
    const tx = px - r0 * px - r1 * py - r2 * pz,
      ty = py - r3 * px - r4 * py - r5 * pz,
      tz = pz - r6 * px - r7 * py - r8 * pz;
    for (let i = 0; i < 3; i++) {
      const x = m[f + i * 4],
        y = m[f + i * 4 + 1],
        z = m[f + i * 4 + 2],
        w = m[f + i * 4 + 3];
      m[o + i * 4] = x * r0 + y * r3 + z * r6;
      m[o + i * 4 + 1] = x * r1 + y * r4 + z * r7;
      m[o + i * 4 + 2] = x * r2 + y * r5 + z * r8;
      m[o + i * 4 + 3] = x * tx + y * ty + z * tz + w;
    }
  }
  const spare = new Float64Array(12);

  return {
    texture,
    most,
    // `size` may be [x, y, z]. `sink` lowers the body between its legs: bone 0
    set(row, bones, turns, { x = 0, y = 0, z = 0, yaw = 0, lean = 0, roll = 0, size = 1, sink = 0 }) {
      const [kx, ky, kz] = size.length ? size : [size, size, size];
      const c = cos(yaw),
        s = sin(yaw),
        cl = cos(lean),
        sl = sin(lean),
        cr = cos(roll),
        sr = sin(roll);
      // where it stands: aside, lean, roll, then its size
      const root = spare;
      root[0] = (c * cr + s * sl * sr) * kx;
      root[1] = (-c * sr + s * sl * cr) * ky;
      root[2] = s * cl * kz;
      root[3] = x;
      root[4] = cl * sr * kx;
      root[5] = cl * cr * ky;
      root[6] = -sl * kz;
      root[7] = y;
      root[8] = (-s * cr + c * sl * sr) * kx;
      root[9] = (s * sr + c * sl * cr) * ky;
      root[10] = c * cl * kz;
      root[11] = z;
      const at = row * WIDE * 4;
      for (let b = 0; b < bones.length; b++) {
        const [from, px, py, pz] = bones[b];
        if (from < 0) {
          // the first bones stand on the ground themselves
          for (let i = 0; i < 12; i++) m[b * 12 + i] = root[i];
          if (turns[b * 3] || turns[b * 3 + 1] || turns[b * 3 + 2])
            joint(b, b, px, py, pz, turns[b * 3], turns[b * 3 + 1], turns[b * 3 + 2]);
          if (b === 0 && sink) for (let i = 0; i < 3; i++) m[i * 4 + 3] += m[i * 4 + 1] * sink;
        } else joint(b, from, px, py, pz, turns[b * 3], turns[b * 3 + 1], turns[b * 3 + 2]);
        data.set(m.subarray(b * 12, b * 12 + 12), at + b * 12);
      }
      if (row < low) low = row;
      if (row > high) high = row;
    },
    // where a point of bone `b` is now
    point(row, b, [x, y, z]) {
      const k = row * WIDE * 4 + b * 12;
      return [0, 4, 8].map(
        (i) => data[k + i] * x + data[k + i + 1] * y + data[k + i + 2] * z + data[k + i + 3],
      );
    },
    way(row, b, [x, y, z]) {
      const k = row * WIDE * 4 + b * 12;
      return [0, 4, 8].map((i) => data[k + i] * x + data[k + i + 1] * y + data[k + i + 2] * z);
    },
    send() {
      if (high < low) return;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        low,
        WIDE,
        high - low + 1,
        gl.RGBA,
        gl.FLOAT,
        data,
        low * WIDE * 4,
      );
      low = 1e9;
      high = -1;
    },
  };
}
