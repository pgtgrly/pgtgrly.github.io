/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything with a body: the boat, the robot, the dog, the strings. One batch for each kind of part. The buffers stay from
// one picture to the next.
import { max, hypot } from './paintbox.js';
import { reset } from './rig.js';
import { fragment, vertex } from './finish.js';
import { bar, ball, wheel, hull } from './mill.js';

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
  let last = 0;
  group.push((again) => {
    if (again) used = last;
    if (!used) return void (last = 0);
    gl.bindVertexArray(all);
    gl.bindBuffer(gl.ARRAY_BUFFER, things);
    if (size !== store.byteLength) gl.bufferData(gl.ARRAY_BUFFER, (size = store.byteLength), gl.DYNAMIC_DRAW);
    if (!again) gl.bufferSubData(gl.ARRAY_BUFFER, 0, store, 0, used);
    gl.drawElementsInstanced(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0, used / STRIDE);
    last = used;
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

export function solids(kit, { fine }) {
  const { gl } = kit;
  const names = ['position', 'normal', 'cut', 'right', 'up', 'front', 'dye', 'power'];
  const program = kit.program(fragment(fine), vertex, names);
  const bodies = [];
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
    (wide < (26 * away) ** 2 ? small : full)(m, tint, mode, amount);
  };
  const d = {
    cube: solid(bar(0.2), 32),
    bar: solid(bar(), 32),
    peg: solid(wheel(6, true), 96),
    hub: rounded(solid(wheel(12), 64), solid(wheel(24), 48)),
    ball: rounded(solid(ball(14), 64), solid(ball(30), 64)),
    hull: solid(hull(), 1),
    begin(eye, dots) {
      reset();
      seen.eye = eye;
      seen.dots = dots;
    },
    // `again`: the same bodies as before, from another side
    draw(values, again) {
      kit.use(program, values);
      for (const f of bodies) f(again);
      gl.bindVertexArray(null);
    },
  };
  return d;
}
