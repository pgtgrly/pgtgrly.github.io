/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything here that has a body: pillars, wheels, lead letters, a robot and a dog. All of them are blocks with rounded edges, in true
// perspective under the one lamp, and drawn in one go. A ball is a block with nothing but edges.
//
//   const b = solids(kit, fibres);
//   b.save(); b.move(x, y, z); b.turn('y', 0.4); … b.restore();        px of the window, z away from the eye
//   b.block(x, y, z, wide, high, deep, { r, tint, metal, gloss, letter, ink, wear })      x, y, z is its middle
//   b.rod(x0, y0, z0, x1, y1, z1, r, { … })                            from here to there. `butt`: a drum with flat ends
//   b.shade(veil, W, H, eye, lamp)                                       the shadows that they throw on the paper
//   b.draw({ … })                                                      and then they are gone. Ask again for the next picture
import { SHADE, SOLID, SOLIDS } from './shaders.js';
import { proof } from '../paintbox.js';

const SIZE = 28, // numbers for each
  CELL = 64,
  ACROSS = 8;
// what can stand on a letter
const SIGNS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&!?.,:;+=*#@()%$×/-\'"<>|~^';
export const sign = (letter) => SIGNS.indexOf(letter) + 1;

// a cube whose edges can be pulled round: for each corner which way it lies, and which way it looks
function* cube(angles) {
  const knots = [...angles.map((a) => [-a, -1]).reverse(), ...angles.map((a) => [a, 1])];
  for (let axis = 0; axis < 3; axis++)
    for (const side of [-1, 1])
      for (let i = 1; i < knots.length; i++)
        for (let j = 1; j < knots.length; j++) {
          const corners = [
            [knots[i - 1], knots[j - 1]],
            [knots[i], knots[j - 1]],
            [knots[i - 1], knots[j]],
            [knots[i], knots[j]],
          ].map(([[a, m], [b, n]]) => {
            const v = [side, Math.tan(a), Math.tan(b)],
              l = Math.hypot(...v),
              place = [side, m, n],
              turned = (q) => [q[(3 - axis) % 3], q[(4 - axis) % 3], q[(5 - axis) % 3]];
            return [...turned(place), ...turned(v.map((q) => q / l))];
          });
          const [a, b, c, d] = corners;
          yield* side > 0 ? [a, b, c, c, b, d] : [a, c, b, b, c, d];
        }
}

// a drum, for everything that is turned: its two ends are flat, and where they begin the edge is cut
function* drum(many) {
  const at = (i) => [Math.cos((i / many) * Math.PI * 2), Math.sin((i / many) * Math.PI * 2)];
  for (let i = 0; i < many; i++) {
    const [a, b] = [at(i), at(i + 1)];
    const side = (p, z) => [...p, z, ...p, 0],
      end = (p, z) => [...p, z, 0, 0, z];
    yield* [side(a, -1), side(b, -1), side(a, 1), side(a, 1), side(b, -1), side(b, 1)];
    yield* [side(a, 1), side(b, 1), end(a, 1), end(a, 1), side(b, 1), end(b, 1)];
    yield* [end(a, 1), end(b, 1), [0, 0, 1, 0, 0, 1]];
    yield* [side(a, -1), end(a, -1), side(b, -1), side(b, -1), end(a, -1), end(b, -1)];
    yield* [end(a, -1), [0, 0, -1, 0, 0, -1], end(b, -1)];
  }
}

export function solids(kit, { most = 900, weak = false } = {}) {
  const { gl } = kit,
    places = ['way', 'looks', 'm0', 'm1', 'm2', 'body', 'skin', 'more', 'ink'],
    seen = kit.program(SOLID(weak), SOLIDS(false), places),
    shade = kit.program(SHADE, SOLIDS(true), places);
  // the round one for whatever has a shape, and the one with cut edges for letters, of which there are hundreds
  const fine = [...cube([0, Math.PI / 8, Math.PI / 4])].flat(),
    plain = [...cube([0, Math.PI / 4])].flat(),
    round = [...drum(weak ? 18 : 28)].flat();
  const mesh = gl.createBuffer(),
    many = gl.createBuffer(),
    vao = gl.createVertexArray(),
    sets = [
      { numbers: new Float32Array(most * SIZE), n: 0, first: 0, corners: fine.length / 6 },
      { numbers: new Float32Array(most * SIZE), n: 0, first: fine.length / 6, corners: plain.length / 6 },
      {
        numbers: new Float32Array(most * SIZE),
        n: 0,
        first: (fine.length + plain.length) / 6,
        corners: round.length / 6,
      },
    ];
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, mesh);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([...fine, ...plain, ...round]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  gl.bindBuffer(gl.ARRAY_BUFFER, many);
  gl.bufferData(gl.ARRAY_BUFFER, most * SIZE * 4 * sets.length, gl.DYNAMIC_DRAW);
  for (let i = 2; i < places.length; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);

  /* ---- the letters that stand on them ---- */
  const letters = kit.texture();
  const sheet = proof(CELL * ACROSS, CELL * ACROSS, (c) => {
    c.fillStyle = '#000';
    c.fillRect(0, 0, CELL * ACROSS, CELL * ACROSS);
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.font = `400 ${CELL * 0.74}px "Alfa Slab One", Georgia, serif`;
    [...SIGNS].forEach((a, i) => {
      const m = c.measureText(a),
        wide = m.width,
        k = Math.min(1, (CELL * 0.82) / wide),
        [x, y] = [(i % ACROSS) + 0.5, Math.floor(i / ACROSS) + 0.5];
      c.save();
      c.translate(x * CELL, y * CELL + CELL * 0.27);
      c.scale(k, 1);
      c.fillText(a, 0, 0);
      c.restore();
    });
  });
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, letters);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  sheet.width = sheet.height = 1;

  /* ---- where the next one goes: three rows of a turn and a place ---- */
  let m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
    size = 1;
  const kept = [];
  // turned about an axis: only two of the three columns change, and this is asked for a few hundred times in every picture
  const COLUMNS = { x: [1, 2], y: [2, 0], z: [0, 1] };
  function turned(axis, a) {
    const [p, q] = COLUMNS[axis],
      c = Math.cos(a),
      s = Math.sin(a),
      o = m.slice();
    for (let i = 0; i < 12; i += 4) {
      o[i + p] = m[i + p] * c + m[i + q] * s;
      o[i + q] = m[i + q] * c - m[i + p] * s;
    }
    m = o;
  }
  const place = (x, y, z) => [0, 4, 8].map((i) => m[i] * x + m[i + 1] * y + m[i + 2] * z + m[i + 3]);
  const LEAD = [0.56, 0.6, 0.64],
    NONE = {};
  function put(set, x, y, z, w, h, d, o, turn = m) {
    if (set.n >= most) return;
    const a = set.numbers,
      k = set.n++ * SIZE,
      // the edge of a drum is cut a little, and that of a block as much as it likes
      r = Math.min((o.butt ? 0.1 : 1) * (o.r ?? 2) * size, (w * size) / 2, (h * size) / 2, (d * size) / 2),
      row = (i) => m[i] * x + m[i + 1] * y + m[i + 2] * z + m[i + 3];
    for (let i = 0; i < 3; i++) {
      a[k + i * 4] = turn[i * 4];
      a[k + i * 4 + 1] = turn[i * 4 + 1];
      a[k + i * 4 + 2] = turn[i * 4 + 2];
    }
    a[k + 3] = row(0);
    a[k + 7] = row(4);
    a[k + 11] = row(8);
    a[k + 12] = (w * size) / 2 - r;
    a[k + 13] = (h * size) / 2 - r;
    a[k + 14] = (d * size) / 2 - r;
    a[k + 15] = o.butt ? -r : r;
    const tint = o.tint ?? LEAD;
    a[k + 16] = tint[0];
    a[k + 17] = tint[1];
    a[k + 18] = tint[2];
    a[k + 19] = o.metal ?? 0;
    a[k + 20] = o.gloss ?? 0.4;
    a[k + 21] = (o.letter ?? 0) + (o.plainly ? 0.5 : 0); // read from the front, like print
    a[k + 22] = o.wear ?? 0.4;
    a[k + 23] = (o.glow ?? 0) + (o.free ? 10 : 0); // free: throws no shadow
    const ink = o.ink ?? NONE;
    a[k + 24] = ink[0] ?? 0;
    a[k + 25] = ink[1] ?? 0;
    a[k + 26] = ink[2] ?? 0;
    a[k + 27] = o.ink ? (o.wet ?? 1) : -1;
  }
  const own = {
    save: () => kept.push([m, size]),
    restore: () => ([m, size] = kept.pop()),
    move(x, y, z = 0) {
      const [a, b, c] = place(x, y, z);
      m = m.slice();
      m[3] = a;
      m[7] = b;
      m[11] = c;
    },
    turn: (axis, a) => a && turned(axis, a),
    // everything after this so many times as big
    zoom(k) {
      size *= k;
      m = m.map((q, i) => (i % 4 < 3 ? q * k : q));
    },
    where: place,
    block(x, y, z, w, h, d, o = NONE) {
      put(sets[o.butt ? 2 : o.simple ? 1 : 0], x, y, z, w, h, d, o, turning());
    },
    rod(x0, y0, z0, x1, y1, z1, r, o = NONE) {
      const [dx, dy, dz] = [x1 - x0, y1 - y0, z1 - z0],
        long = Math.hypot(dx, dy, dz) || 0.001;
      kept.push([m, size]);
      own.move((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      own.turn('y', Math.atan2(dx, dz));
      own.turn('x', -Math.asin(dy / long));
      own.block(0, 0, 0, r * 2 * (o.flat ?? 1), r * 2, long + (o.butt ? 0 : r * 2), { ...o, r });
      [m, size] = kept.pop();
    },
    get used() {
      return sets.reduce((n, set) => n + set.n, 0);
    },
    shade(veil, W, H, eye, lamp, sheet = 0) {
      send();
      kit.onto(veil);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      kit.use(shade, { view: [W, H, ...eye], lamp, sheet });
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.MAX);
      gl.blendFunc(gl.ONE, gl.ONE);
      each();
      gl.blendEquation(gl.FUNC_ADD);
      gl.disable(gl.BLEND);
    },
    // `again`: they are drawn a second time after this, somewhere else
    draw(values, again = false) {
      send();
      kit.use(seen, { ...values, letters });
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      each();
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.DEPTH_TEST);
      if (!again) for (const set of sets) set.n = set.sent = 0;
    },
    clear() {
      for (const set of sets) set.n = set.sent = 0;
    },
    putAway() {
      gl.deleteBuffer(mesh);
      gl.deleteBuffer(many);
      gl.deleteVertexArray(vao);
    },
  };
  // the turn alone, without how much bigger it makes things: the sizes are already that much bigger
  function turning() {
    return size === 1 ? m : m.map((q, i) => (i % 4 < 3 ? q / size : q));
  }
  // the nearest first, so that the card needn't work out what ends up behind something
  const sorted = new Float32Array(most * SIZE);
  function send() {
    gl.bindBuffer(gl.ARRAY_BUFFER, many);
    sets.forEach((set, i) => {
      if (set.n && set.sent !== set.n) {
        const { n, numbers } = set,
          away = (k) => numbers[k * SIZE + 11];
        Array.from({ length: n }, (_, k) => k)
          .sort((a, b) => away(a) - away(b))
          .forEach((from, to) => sorted.set(numbers.subarray(from * SIZE, (from + 1) * SIZE), to * SIZE));
        gl.bufferSubData(gl.ARRAY_BUFFER, i * most * SIZE * 4, sorted, 0, n * SIZE);
      }
      set.sent = set.n;
    });
  }
  function each() {
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, many);
    // drums are the largest things and the nearest
    [2, 0, 1].forEach((i) => {
      const set = sets[i];
      if (!set.n) return;
      for (let k = 2; k < places.length; k++)
        gl.vertexAttribPointer(k, 4, gl.FLOAT, false, SIZE * 4, (i * most * SIZE + (k - 2) * 4) * 4);
      gl.drawArraysInstanced(gl.TRIANGLES, set.first, set.corners, set.n);
    });
    gl.bindVertexArray(null);
  }
  return own;
}
