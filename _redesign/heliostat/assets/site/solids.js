/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything with a body: the tower, the lamps, the glider, the robots. One batch for each kind of part, and one last batch
// for flares and beams, which only add light. The buffers stay from one picture to the next.
import { max, hypot, atan2, PI } from './paintbox.js';
import { reset, place } from './rig.js';
import * as finish from './finish.js';
import { bar, ball, wheel, ring, pane, cast } from './mill.js';

export const bronze = 0xe9ab55,
  shadow = 0x1d2440,
  steel = 0x8f98ab,
  ceramic = 0xf3e7cc,
  ember = 0xe8501d,
  sky = 0xffe3a0;

const STRIDE = 17;
function batch(gl, group, { vertices, indices }, slots) {
  const all = gl.createVertexArray();
  gl.bindVertexArray(all);
  const buffer = (target, data) => {
    const b = gl.createBuffer();
    gl.bindBuffer(target, b);
    if (data) gl.bufferData(target, data, gl.STATIC_DRAW);
    return b;
  };
  const part = (index, n, step, offset, divisor = 0) => {
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, n, gl.FLOAT, false, 4 * step, 4 * offset);
    gl.vertexAttribDivisor(index, divisor);
  };
  buffer(gl.ARRAY_BUFFER, new Float32Array(vertices));
  part(0, 3, 7, 0);
  part(1, 3, 7, 3);
  part(2, 1, 7, 6);
  buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices));
  const things = buffer(gl.ARRAY_BUFFER);
  for (let i = 0; i < 4; i++) part(3 + i, 4, STRIDE, 4 * i, 1);
  part(7, 1, STRIDE, 16, 1);
  gl.bindVertexArray(null);
  let store = new Float32Array(STRIDE * slots),
    size = 0,
    used = 0;
  group.push(() => {
    if (!used) return;
    gl.bindVertexArray(all);
    gl.bindBuffer(gl.ARRAY_BUFFER, things);
    if (size !== store.byteLength) gl.bufferData(gl.ARRAY_BUFFER, (size = store.byteLength), gl.DYNAMIC_DRAW);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, store, 0, used);
    gl.drawElementsInstanced(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0, used / STRIDE);
    used = 0;
  });
  return (m, tint, mode, amount) => {
    if (used === store.length) {
      const more = new Float32Array(store.length * 2);
      more.set(store);
      store = more;
    }
    store.set(m, used);
    used += 12;
    store[used++] = ((tint >> 16) & 255) / 255;
    store[used++] = ((tint >> 8) & 255) / 255;
    store[used++] = (tint & 255) / 255;
    store[used++] = mode;
    store[used++] = amount;
  };
}

export function solids(kit) {
  const { gl } = kit;
  const program = kit.program(finish.fragment, finish.vertex, [
    'position',
    'normal',
    'cut',
    'right',
    'up',
    'front',
    'dye',
    'power',
  ]);
  const bodies = [],
    lights = [];
  const solid = (g, n) => batch(gl, bodies, g, n);
  // a round part that is seen small gets fewer corners
  const seen = { eye: [0, 0, 0], dots: 1 };
  const rounded = (small, full) => (m, tint, mode, amount) => {
    const wide = max(
      m[0] ** 2 + m[1] ** 2 + m[2] ** 2,
      m[4] ** 2 + m[5] ** 2 + m[6] ** 2,
      m[8] ** 2 + m[9] ** 2 + m[10] ** 2,
    );
    const away = hypot(m[3] - seen.eye[0], m[7] - seen.eye[1], m[11] - seen.eye[2]) / seen.dots;
    (wide < (16 * away) ** 2 ? small : full)(m, tint, mode, amount);
  };
  const flat = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]; // prettier-ignore
  return {
    bar: solid(bar(), 192),
    cube: solid(bar(0.162), 64),
    cross: solid(cast([flat], 0), 192),
    peg: solid(wheel(7, true), 128),
    hub: rounded(solid(wheel(12), 160), solid(wheel(), 64)),
    lens: solid(wheel(48), 16),
    dial: solid(ring(), 32),
    ball: rounded(solid(ball(12), 128), solid(ball(), 48)),
    glow: batch(gl, lights, pane(), 128),
    begin(eye, dots) {
      reset();
      seen.eye = eye;
      seen.dots = dots;
    },
    // `lamps` false: only the bodies, so that something can be drawn in between
    draw(values) {
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      kit.use(program, values);
      for (const f of bodies) f();
      gl.bindVertexArray(null);
    },
    shine(values) {
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      kit.use(program, values);
      for (const f of lights) f();
      gl.bindVertexArray(null);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    },
  };
}
// a light that is seen, with rays when `rays` is 1, soft when it is 0
export function flare(d, parent, x, y, z, size, colour, amount = 1, slant = 0.08, soft = false) {
  if (amount <= 0.002) return;
  place(d.glow, parent, colour, x, y, z, size, size, 1, 0, 0, slant, soft ? 9 : 7, amount);
}
// the shade under something that stands on the ground
export function under(d, x, y, z, wide, deep, amount = 0.6) {
  place(d.glow, null, 0x120b16, x, y + 0.03, z, wide, deep, 1, PI / 2, 0, 0, 10, amount);
}
// a spot of sun that lies on the ground
export function pool(d, x, z, r, amount) {
  if (amount <= 0.01) return;
  place(d.glow, null, 0xffd98c, x, 0.05, z, 2 * r, 2 * r, 1, PI / 2, 0, 0, 11, 0.8 * amount);
  place(d.glow, null, 0xff9a45, x, 0.04, z, 8 * r, 8 * r, 1, PI / 2, 0, 0, 9, 0.5 * amount);
}
// light on its way through dusty air, from one point to another
export function beam(d, parent, colour, x, y, z, u, v, w, width, amount) {
  if (amount <= 0.002) return;
  const a = u - x,
    b = v - y,
    c = w - z,
    flat = hypot(a, b),
    long = hypot(flat, c);
  place(
    d.glow,
    parent,
    colour,
    (x + u) / 2,
    (y + v) / 2,
    (z + w) / 2,
    long,
    width,
    1,
    0,
    -atan2(c, flat),
    atan2(b, a),
    8,
    amount,
  );
}
