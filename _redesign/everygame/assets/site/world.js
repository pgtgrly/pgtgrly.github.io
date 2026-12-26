/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The room and everybody in it as triangles on a graphics card, for the ages from 2000 to the 2010s. Each age says how finely the shapes are cut and brings its
// own shader for what it does with light; the shapes, and where they are, come from here.
//
//   const w = new World(stage, { fine: 1, cut: (box, length) => pieces });   w.size(view);   w.pose(scene);
//   w.draw(program, uniforms, ['room', 'letters', …])      models: room, outside, letters, ropes, cloths, bats, ball, robots, dog, mug
//   Every shader starts with VERTEX, or with its own that reads the same: at, normal, kind (which matrix, what stuff).
import { BALL, TAU, chance, clamp } from './place.js';
import { PARTS, moves, pose } from './figure.js';
import { MADE, bat as plank, furnish, sway } from './room.js';
import { boxes, mesh } from './solids.js';

export const VERTEX = `#version 300 es
precision highp float;
in vec3 at, normal; in vec2 kind; uniform vec4 rows[54]; uniform mat4 cam, sun; uniform float mirror, time;
out vec3 vAt, vLocal, vNormal; out vec4 vSun; flat out ivec2 vKind;
//more
void main(){ int i = int(kind.x) * 3; vec4 p = vec4(at, 1.); vec3 w = vec3(dot(rows[i], p), dot(rows[i + 1], p), dot(rows[i + 2], p)); vNormal = vec3(dot(rows[i].xyz, normal), dot(rows[i + 1].xyz, normal), dot(rows[i + 2].xyz, normal));
  vAt = w; vLocal = at; vKind = ivec2(kind); vSun = sun * vec4(w, 1.); if (mirror > .5) w.y = -w.y; gl_Position = cam * vec4(w, 1.); /*light*/ }`;

const STILL = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];

// the lens of place.js as a matrix
export function camera({ W, H, f, d, sin, cos, cx, cy }, near = 8, far = 60) {
  const [a, b] = [(cx * 2) / W - 1, 1 - (cy * 2) / H];
  const [k, m] = [(far + near) / (far - near), (-2 * far * near) / (far - near)];
  // depth = d - y sin - z cos, up = y cos - z sin
  const col = (x, up, depth, one) => [
    (2 * f * x) / W + a * depth,
    (2 * f * up) / H + b * depth,
    k * depth + m * one,
    depth,
  ];
  return new Float32Array([
    ...col(1, 0, 0, 0),
    ...col(0, cos, -sin, 0),
    ...col(0, -sin, -cos, 0),
    ...col(0, 0, d, 1),
  ]);
}

// what the sun sees: a box around the room, along the light
export function sunlight(dir, view) {
  const [x, y, z] = dir;
  const l = Math.hypot(x, z);
  const right = [z / l, 0, -x / l];
  const up = [-(x * y) / l, l, -(y * z) / l];
  const [w, h, deep] = [view.wall.side + 1, view.Z + 2.2, 16];
  const row = (v, k) => v.map((c) => c / k);
  const [r, u, f] = [row(right, w), row(up, h), row(dir, -deep)];
  return new Float32Array([r[0], u[0], f[0], 0, r[1], u[1], f[1], 0, r[2], u[2], f[2], 0, 0, -0.1, 0, 1]);
}

export class World {
  constructor(stage, { fine = 1, cut = () => 1, lawn = 1 } = {}) {
    Object.assign(this, { stage, fine, cut, lawn, models: {} });
    this.robot = this.make(mesh(PARTS.robot, fine), (i) => MADE.people + PARTS.robot[i].stuff);
    this.dog = this.make(mesh(PARTS.dog, fine), (i) => MADE.people + PARTS.dog[i].stuff);
    this.ball = this.make(
      mesh([{ shape: 'egg', half: [BALL, BALL, BALL], r: 0, stuff: 0 }], Math.min(fine + 1, 3)),
      () => MADE.ball,
    );
    this.bats = [-1, 1].map((s) => {
      const list = plank(s);
      return this.make(boxes(list), (i) => MADE[list[i].stuff], true);
    });
  }

  // a mesh on the card. `one`: everything in it moves together
  make(m, stuff, one = false) {
    const { gl } = this.stage;
    const n = m.part.length;
    const data = new Float32Array(n * 8);
    for (let i = 0; i < n; i++)
      data.set(
        [
          m.at[i * 3],
          m.at[i * 3 + 1],
          m.at[i * 3 + 2],
          m.normal[i * 3],
          m.normal[i * 3 + 1],
          m.normal[i * 3 + 2],
          one ? 0 : m.part[i],
          stuff(m.part[i], i),
        ],
        i * 8,
      );
    const vao = gl.createVertexArray();
    const buffers = [gl.createBuffer(), gl.createBuffer()];
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    [3, 3, 2].forEach((size, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, 32, [0, 12, 24][i]);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers[1]);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(m.faces), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, buffers, count: m.faces.length };
  }
  lose(model) {
    const { gl } = this.stage;
    if (!model) return;
    gl.deleteVertexArray(model.vao);
    model.buffers.forEach((b) => gl.deleteBuffer(b));
  }

  size(view) {
    this.view = view;
    this.cam = camera(view);
    this.furniture = furnish(view);
    for (const k of ['room', 'letters', 'ropes', 'outside', 'cloths', 'mug']) this.lose(this.models[k]);
    const { list, letters, ropes, mug } = this.furniture;
    const { name, wall, gaps } = view;
    this.models.room = this.make(boxes(list, this.cut), (i) => MADE[list[i].stuff], true);
    const all = letters.flat();
    const m = boxes(all);
    m.part = m.part.map((p) => all[p].i);
    this.models.letters = this.make(m, () => MADE.letter);
    const tie = view.high + 0.3;
    // ropes are thin boxes: they swing with their letter at the bottom and are tied at the top
    const lines = ropes.flatMap((two, i) =>
      two.map(([x, y]) => ({ i, at: [x, (y + tie) / 2, name.z], half: [0.011, (tie - y) / 2, 0.011] })),
    );
    const r = boxes(lines);
    r.part = r.part.map((p) => lines[p].i);
    this.models.ropes = this.make(r, () => MADE.rope);
    this.models.outside = this.make(this.country(wall), (p) => p);
    this.models.cloths = this.make(this.curtains(gaps, wall), () => MADE.cloth, true);
    this.models.mug = this.make(
      mesh([{ shape: 'rod', half: [0.05, 0.03, 0.05], r: 0.05, stuff: 0 }], 3),
      () => MADE.mug,
      true,
    );
    this.mug = moves.place(mug[0], mug[1] + 0.05, mug[2]);
  }

  // a slope with trees: `part` is the stuff here
  country(wall) {
    const m = { at: [], normal: [], uv: [], part: [], faces: [] };
    const z0 = wall.back - 0.2;
    const [nx, nz] = [48, 26].map((n) => Math.max(4, Math.round(n * this.lawn)));
    const high = (x, z) => {
      const back = z0 - z;
      return (
        -0.06 +
        Math.max(0, back - 1.3) * 0.34 +
        (Math.sin(x * 0.7) * 0.16 + Math.sin(x * 0.31 + z * 0.5) * 0.2) * clamp(back / 4)
      );
    };
    this.high = high;
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const [x, z] = [(i / nx - 0.5) * 22, z0 - (j / nz) ** 1.4 * 17];
        const e = 0.05;
        const n = [high(x - e, z) - high(x + e, z), 2 * e, high(x, z - e) - high(x, z + e)];
        const l = Math.hypot(...n);
        m.at.push(x, high(x, z), z);
        m.normal.push(...n.map((c) => c / l));
        m.part.push(MADE.lawn);
        if (i < nx && j < nz) {
          const k = j * (nx + 1) + i;
          m.faces.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1);
        }
      }
    // crowns: lumpy balls on sticks
    for (let t = 0; t < 15; t++) {
      const [x, back] = [(chance(t, 1) - 0.5) * 17, 3 + chance(t, 2) * 9];
      const [size, z] = [0.8 + chance(t, 3) * 0.7, z0 - back];
      const foot = high(x, z);
      const first = m.part.length;
      const [around, up] = this.fine > 1 ? [18, 12] : [9, 6];
      for (let j = 0; j <= up; j++)
        for (let i = 0; i <= around; i++) {
          const [a, b] = [(i / around) * TAU, (j / up) * Math.PI];
          const n = [Math.sin(b) * Math.cos(a), Math.cos(b), -Math.sin(b) * Math.sin(a)];
          const lump = 1 + (chance((i % around) * 3 + t, j) - 0.5) * 0.42;
          m.at.push(
            x + n[0] * size * lump,
            foot + 0.8 + size + n[1] * size * 1.15 * lump,
            z + n[2] * size * lump,
          );
          m.normal.push(...n);
          m.part.push(MADE.crown);
          if (i < around && j < up) {
            const k = first + j * (around + 1) + i;
            m.faces.push(k, k + around + 1, k + 1, k + 1, k + around + 1, k + around + 2);
          }
        }
    }
    const solid = m.part;
    const make = { ...m, part: solid };
    return make;
  }

  curtains(gaps, wall) {
    const m = { at: [], normal: [], uv: [], part: [], faces: [] };
    const [nx, ny] = [28, 16];
    for (const g of gaps)
      for (const s of [-1, 1]) {
        const first = m.part.length;
        for (let j = 0; j <= ny; j++)
          for (let i = 0; i <= nx; i++) {
            const [x, y] = [g.x + s * (g.w / 2 + 0.14 - (i / nx) * 0.66), (j / ny) * (g.h + 0.1) + 0.05];
            m.at.push(
              x,
              y,
              wall.back + 0.1 + Math.sin(x * 41 + g.x * 2) * 0.03 + Math.sin(x * 17 + y * 0.7) * 0.022,
            );
            m.normal.push(Math.cos(x * 41 + g.x * 2) * -0.75, 0, 0.66);
            m.part.push(0);
            if (i < nx && j < ny) {
              const k = first + j * (nx + 1) + i;
              m.faces.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1);
            }
          }
      }
    return m;
  }

  pose({ rally, t, lift = 0, shots, wind = 1.6 }) {
    const p = shots ?? pose(rally);
    const { bats, ball: b } = rally;
    const m = b.turn;
    const hang = this.view.name.letters.map((_, i) => {
      const s = sway(i, t, wind);
      return moves.place(s, lift * this.view.high, s * 0.7);
    });
    const { name, high } = this.view;
    const long = high + 0.3 - name.y0;
    const ropes = hang.map(([, , , x, , , , y, , , , z]) => {
      const [a, b] = [x / long, z / long];
      return [1, -a, 0, x + a * name.y0, 0, 1, 0, y, 0, -b, 1, z + b * name.y0];
    });
    const { room, letters, ropes: lines, outside, cloths, mug } = this.models;
    this.now = {
      room: [[room, [STILL]]],
      outside: [[outside, [STILL]]],
      letters: lift < 0.98 ? [[letters, hang]] : [],
      ropes: lift < 0.98 ? [[lines, ropes]] : [],
      cloths: [[cloths, [STILL]]],
      mug: [[mug, [this.mug]]],
      bats: bats.map((o, i) => [this.bats[i], [moves.place(o.side * (rally.X - o.kick * 0.05), 0, o.z)]]),
      ball: [[this.ball, [[m[0], m[1], m[2], b.x, m[3], m[4], m[5], BALL + b.h, m[6], m[7], m[8], b.z]]]],
      robots: [
        [this.robot, p.left, 0, p.faces[0]],
        [this.robot, p.right, 1, p.faces[1]],
      ],
      dog: [[this.dog, p.dog, 2, p.faces[2]]],
    };
  }

  draw(prog, uniforms, which) {
    const { stage } = this;
    const { gl } = stage;
    stage.use(prog, { mirror: 0, ...uniforms });
    for (const name of which)
      for (const [model, matrices, who = 0, mood] of this.now[name]) {
        const rows = new Float32Array(matrices.length * 12);
        matrices.forEach((v, i) => rows.set(v, i * 12));
        gl.uniform4fv(prog.at.rows.at, rows);
        if (prog.at.who) gl.uniform1i(prog.at.who.at, who);
        if (mood && prog.at.mood) gl.uniform4fv(prog.at.mood.at, mood);
        gl.bindVertexArray(model.vao);
        gl.drawElements(gl.TRIANGLES, model.count, gl.UNSIGNED_INT, 0);
      }
    gl.bindVertexArray(null);
  }
}
export const EVERYTHING = ['room', 'letters', 'ropes', 'cloths', 'mug', 'bats', 'ball', 'robots', 'dog'];
export const INPUTS = ['at', 'normal', 'kind'];
