/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The treadwheel that turns every drum in the wall, and the two who keep it going: the dog runs in it, the robot minds the lever.
import { inputs } from '../wall/gl.js';
import { C } from '../wall/paint.js';
import { CREW_F, CREW_V } from './glsl.js';
import { dog, robot } from './figures.js';
import { Place, SIZE } from './puppet.js';

const TAU = Math.PI * 2;
const TURNED = 0.94; // which way he runs: towards the hole in the wall and towards the way through, so both see his face
const RUNGS = 28;

/* a ball in eight pieces, each with the corner it belongs to: which way it faces, and that corner */
function ball(steps = 5) {
  const out = [];
  for (let c = 0; c < 8; c++) {
    const sign = [c & 1 ? 1 : -1, c & 2 ? 1 : -1, c & 4 ? 1 : -1];
    const at = (i, j) => {
      const a = (i / steps) * (Math.PI / 2);
      const b = (j / steps) * (Math.PI / 2);
      return [
        Math.cos(a) * Math.cos(b) * sign[0],
        Math.sin(b) * sign[1],
        Math.sin(a) * Math.cos(b) * sign[2],
        ...sign,
      ];
    };
    for (let i = 0; i < steps; i++)
      for (let j = 0; j < steps; j++)
        out.push(
          ...at(i, j),
          ...at(i + 1, j),
          ...at(i + 1, j + 1),
          ...at(i, j),
          ...at(i + 1, j + 1),
          ...at(i, j + 1),
        );
  }
  // and the flat pieces between the corners
  const flat = (axis, s) => {
    const n = [0, 0, 0];
    n[axis] = s;
    const [u, v] = [0, 1, 2].filter((k) => k !== axis);
    const p = (a, b) => {
      const c = [0, 0, 0];
      c[axis] = s;
      c[u] = a;
      c[v] = b;
      return [...n, ...c];
    };
    out.push(...p(-1, -1), ...p(1, -1), ...p(1, 1), ...p(-1, -1), ...p(1, 1), ...p(-1, 1));
  };
  for (const axis of [0, 1, 2]) for (const s of [-1, 1]) flat(axis, s);
  for (const axis of [0, 1, 2]) edges(out, axis, steps);
  return new Float32Array(out);
}
function edges(out, axis, steps) {
  const [u, v] = [0, 1, 2].filter((k) => k !== axis);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const p = (i, end) => {
        const t = (i / steps) * (Math.PI / 2);
        const n = [0, 0, 0];
        const c = [0, 0, 0];
        [n[u], n[v]] = [Math.cos(t) * a, Math.sin(t) * b];
        [c[axis], c[u], c[v]] = [end, a, b];
        return [...n, ...c];
      };
      for (let i = 0; i < steps; i++)
        out.push(...p(i, -1), ...p(i + 1, -1), ...p(i + 1, 1), ...p(i, -1), ...p(i + 1, 1), ...p(i, 1));
    }
}

export class Wheel {
  static shaders = { crew: [CREW_V, CREW_F] };
  angle = 0;
  speed = 1;
  t = 0;
  barked = 9;
  push = 0;

  constructor(board) {
    this.board = board;
    const { gl } = board;
    this.array = gl.createVertexArray();
    this.parts = gl.createBuffer();
    gl.bindVertexArray(this.array);
    const corners = ball();
    this.corners = corners.length / 6;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW);
    inputs(gl, 6, [
      [0, 3, 0],
      [1, 3, 3],
    ]);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.parts);
    const each = [
      [2, 3, 0],
      [3, 3, 3],
      [4, 3, 6],
      [5, 3, 9],
      [6, 3, 12],
      [7, 3, 15],
      [8, 2, 18],
    ];
    inputs(gl, SIZE, each, 1);
    gl.bindVertexArray(null);
  }

  /* x, z: its middle. r: how large. deck: what it stands on. him: the robot's way, three points of it */
  place({ x, z, r, deck, him }) {
    Object.assign(this, { x, z, r, deck, him });
    this.y = deck + r + 1.1;
    this.wide = r * 0.36;
    this.scale = r / 8.5;
    this.lamps = [
      [x + 1, this.y + r + 3.5, z],
      [x + r * 1.1, this.y + r * 0.3, z + r * 0.9],
    ];
    this.gone = 0;
  }
  /* faster for a while */
  hurry() {
    this.push = 2.6;
    this.barked = 0;
  }
  /* ahead: how far the robot is on his way, 0 to 1 */
  step(dt, ahead) {
    this.t += dt;
    const strides = Math.hypot(...[0, 1].map((k) => this.him[2][k] - this.him[0][k])) / this.scale;
    this.stride = Math.min(1, (Math.abs(ahead - this.gone) * strides) / Math.max(dt, 0.001) / 6);
    this.gone = ahead;
    this.steps = ahead * strides * 0.9;
    this.barked += dt;
    this.push = Math.max(0, this.push - dt * 0.7);
    this.speed += (1 + this.push - this.speed) * (1 - Math.exp(-dt * 2.2));
    this.angle += this.speed * dt * 1.15;
  }

  #wheel(list) {
    const { r, wide, angle } = this;
    const hub = new Place(list, [this.x, this.y, this.z]).turn('y', TURNED);
    const seg = (TAU / RUNGS) * r * 1.03;
    for (let i = 0; i < RUNGS; i++) {
      const a = hub.turn('x', angle + (i / RUNGS) * TAU);
      a.move(0, -r, 0).put(wide * 2, 0.34, seg * 0.5, 0.12, C.sand, 3);
      for (const s of [-1, 1]) {
        a.move(s * wide, -r + 0.05, 0).put(0.5, 0.95, seg, 0.08, i % 5 ? C.coral : C.butter);
        if (i % 5 === 0) a.move(s * wide, -r + 1.1, 0).put(0.3, 1.5, 0.3, 0.12, C.ivory, 2);
      }
    }
    // what it rolls on
    for (const s of [-1, 1])
      for (const k of [-1, 1]) {
        const a = k * 0.5;
        const foot = hub.move(s * wide, -Math.cos(a) * (r + 1.05), Math.sin(a) * (r + 1.05));
        foot.turn('x', (-angle * r) / 0.9).put(0.8, 1.3, 1.3, [0.1, 0.6, 0.6], C.sky, 2);
        foot.move(0, -0.9, 0).put(1.3, 1.6, 1, 0.2, C.bottle, 2);
      }
    // the belt up to the works
    const drum = hub.move(-wide - 0.9, r * 0.98, 0);
    drum.turn('x', -angle * 3).put(1.2, 1.5, 1.5, [0.1, 0.7, 0.7], C.butter, 2);
    for (const s of [-1, 1]) drum.move(0, 0, s * 0.74).rod(0, 14, 0, 0.22, C.rust);
  }
  #dog(list) {
    const { r, angle, scale, t } = this;
    const ride = Math.sin(t * 0.7) * 0.05 * r;
    const at = new Place(list, [this.x, this.y - r + 0.3, this.z])
      .turn('y', TURNED)
      .move(0, 0.12, 0.4 + ride);
    const bark = Math.max(0, 1 - Math.abs(this.barked - 0.18) / 0.18);
    dog(at.size(scale * 1.12), (angle * r) / 1.75 / scale, { t, bark, look: 0 });
  }
  #robot(list, eye) {
    const { t, him, gone: e } = this;
    const [x, z] = [0, 1].map(
      (k) => him[0][k] * (1 - e) ** 2 + him[1][k] * 2 * e * (1 - e) + him[2][k] * e * e,
    );
    const near = Math.atan2(eye[0] - x, eye[2] - z);
    const lever = new Place(list, [him[0][0] - 3.6 * this.scale, this.deck, him[0][1] + 1.2]).size(
      this.scale,
    );
    lever.move(0, 0.4, 0).put(1.6, 0.9, 1.6, 0.2, C.bottle, 2);
    lever
      .move(0, 0.6, 0)
      .turn('z', 0.12 + this.push * 0.05)
      .rod(0, 3.4, 0.6, 0.3, C.sand, 2)
      .ball(0.5, C.coral);
    const wave = Math.max(0, Math.sin(t * 0.8)) ** 0.5 > 0.35 || this.push > 1 ? 1 : 0;
    this.waving = (this.waving ?? 0) + (wave - (this.waving ?? 0)) * 0.08;
    const face = Math.max(-1.9, Math.min(1.9, near));
    const at = new Place(list, [x, this.deck, z]).size(this.scale * 0.98).turn('y', face * 0.6);
    robot(at, {
      t,
      wave: this.waving,
      look: face * 0.4,
      blink: t % 3.7 < 0.13,
      pull: Math.min(1, this.push),
      glad: this.push > 0.6,
      step: this.steps,
      stride: this.stride,
    });
  }

  draw(s) {
    const { board } = this;
    const { gl } = board;
    const list = (this.list ??= []);
    list.length = 0;
    this.#wheel(list);
    this.#dog(list);
    this.#robot(list, s.eye);
    const at = board.use(board.programs.crew, s);
    gl.uniform4f(at.uDeck, this.x, this.deck, this.z, this.r);
    gl.bindVertexArray(this.array);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.parts);
    if (!this.values || this.values.length < list.length) {
      this.values = new Float32Array(2 ** Math.ceil(Math.log2(list.length)));
      gl.bufferData(gl.ARRAY_BUFFER, this.values.byteLength, gl.DYNAMIC_DRAW);
    }
    this.values.set(list);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.values, 0, list.length);
    gl.disable(gl.CULL_FACE);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, this.corners, list.length / SIZE);
  }
}
