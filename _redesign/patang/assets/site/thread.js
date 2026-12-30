/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The string in your hand. It is one long row of beads that pull at each other: tight, it carries every tug to the kite as a
// wave. Slack, it hangs. It lives in front of the eye, from the edge of the window to the kite, wherever that is.
import { FRAG, SKY, out } from './glsl.js';
import { hypot, max, min } from './paintbox.js';

const DOWN = 1.6, // how heavy it is
  STEP = 1 / 120;
const PLACE = `#version 300 es
precision highp float;
in vec4 at; // where in the picture, how far along, which side
in float deep;
uniform vec4 lens;
out vec2 q;
void main() {
  q = at.zw;
  gl_Position = vec4(at.xy * deep, lens.x * deep + lens.y, deep);
}`;
const LOOK = (fine) => `${FRAG}
in vec2 q;
out vec4 o;
uniform float time, lamps;
${SKY}
${out(fine)}
float hash(float x) { return fract(sin(x * 91.7) * 47453.5); }
void main() {
  // pink thread with ground glass on it: here and there a grain flashes
  float i = floor(q.x * 900.0), twist = 0.75 + 0.25 * sin(q.x * 2600.0 + q.y * 2.4);
  float round1 = sqrt(max(0.0, 1.0 - q.y * q.y));
  float grain = pow(hash(i), 26.0) * (0.35 + 0.65 * step(0.5, fract(hash(i + 0.5) * 7.0 + time * 0.8)));
  vec3 light = sunCol * 0.17 + horizon * 0.45 + middle * 0.35 + zenith * 0.3 + lamps * vec3(0.8, 0.42, 0.16);
  vec3 c = vec3(0.98, 0.10, 0.36) * light * twist * (0.5 + 0.7 * round1) + grain * (sunCol * 0.7 + vec3(2.0, 1.4, 0.8) * lamps);
  o = give(c, smoothstep(0.0, 0.5, round1));
}`;

export function thread(kit, { fine }) {
  const { gl } = kit,
    N = fine ? 72 : 40,
    look = kit.program(LOOK(fine), PLACE, ['at', 'deep']);
  // how far each bead is from the straight line, in halves of the picture's height
  const x = new Float32Array(N),
    y = new Float32Array(N),
    vx = new Float32Array(N),
    vy = new Float32Array(N),
    data = new Float32Array(N * 2 * 5);
  const all = gl.createVertexArray(),
    store = gl.createBuffer();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, store);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16);
  gl.bindVertexArray(null);
  let rest = 0,
    tight = 1; // 1 is a string that hums, 0 one that hangs
  const s = {
    // the hand pulls: a bend at the lower end that runs up
    tug(much = 1) {
      for (let i = 1; i < 7; i++) {
        vx[i] -= much * 5.5 * (1 - i / 7);
        vy[i] -= much * 3 * (1 - i / 7);
      }
    },
    // a finger plucks it at a height of the picture
    pluck(k, much) {
      const m = Math.round(k * (N - 1));
      for (let i = max(1, m - 5); i <= min(N - 2, m + 5); i++) vx[i] += much * (1 - Math.abs(i - m) / 6);
    },
    // the picture turns under it, and it stays behind
    swing(dx, dy) {
      for (let i = 1; i < N - 1; i++) {
        const k = (i / N) * (1 - i / N) * 4;
        x[i] -= dx * k;
        y[i] -= dy * k;
      }
    },
    step(dt, want) {
      rest += min(dt, 0.1);
      tight += (want - tight) * min(1, dt * 7);
      const pull = 900 + 5200 * tight,
        damp = Math.exp(-STEP * (2.2 + 2.5 * tight));
      for (; rest > STEP; rest -= STEP) {
        for (let i = 1; i < N - 1; i++) {
          vx[i] = (vx[i] + (x[i - 1] + x[i + 1] - 2 * x[i]) * pull * STEP * (72 / N) ** -2 * 0.9) * damp;
          vy[i] = (vy[i] + ((y[i - 1] + y[i + 1] - 2 * y[i]) * pull * (72 / N) ** -2 * 0.9 - DOWN * (1.1 - tight) * 6) * STEP) * damp;
        }
        for (let i = 1; i < N - 1; i++) {
          x[i] += vx[i] * STEP;
          y[i] += vy[i] * STEP;
        }
      } // prettier-ignore
    },
    settle(want) {
      tight = want;
      x.fill(0);
      vx.fill(0);
      vy.fill(0);
      const hang = (DOWN * (1.1 - tight) * 6) / ((900 + 5200 * tight) * 0.9 * (72 / N) ** -2);
      for (let i = 0; i < N; i++) y[i] = (-hang * i * (N - 1 - i)) / 2;
    },
    // from the hand to the kite: [across, up, how far in front of the eye], the first two from -1 to 1 in the picture
    draw(values, from, to, { aspect, eye, dots }) {
      const a = 1 / from[2],
        b = 1 / to[2],
        spot = (i) => {
          const k = i / (N - 1);
          return [from[0] + (to[0] - from[0]) * k + x[i] / aspect, from[1] + (to[1] - from[1]) * k + y[i]];
        };
      let [px, py] = spot(0);
      for (let i = 0; i < N; i++) {
        const [cx, cy] = spot(i),
          [nx, ny] = i < N - 1 ? spot(i + 1) : [cx, cy],
          k = i / (N - 1),
          deep = 1 / (a + (b - a) * k),
          tx = (nx - px) * aspect,
          ty = ny - py,
          l = hypot(tx, ty) || 1,
          wide = max(1.25, 4.6 / (1 + 7 * k * min(1, to[2] / 6))) / dots;
        for (const side of [0, 1]) {
          const w = (side * 2 - 1) * wide;
          data.set(
            [cx + ((-ty / l) * w) / aspect, cy + (tx / l) * w, k, side * 2 - 1, deep],
            (i * 2 + side) * 5,
          );
        }
        [px, py] = [cx, cy];
      }
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const { near, far } = eye;
      kit.use(look, {
        ...values,
        lens: [(far + near) / (far - near), (-2 * far * near) / (far - near), 0, 0],
      });
      gl.bindVertexArray(all);
      gl.bindBuffer(gl.ARRAY_BUFFER, store);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, N * 2);
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
    },
    // where it is in the picture, a part of the way up
    at(k, from, to, aspect) {
      const i = Math.round(k * (N - 1));
      return [from[0] + (to[0] - from[0]) * k + x[i] / aspect, from[1] + (to[1] - from[1]) * k + y[i]];
    },
  };
  return s;
}
