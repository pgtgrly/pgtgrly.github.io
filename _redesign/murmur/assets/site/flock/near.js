/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Birds close enough to count their feathers: the eight in front of the flock, and the falcon. The light comes through their wings.
const VERTEX = `
layout(location = 0) in vec3 part;   // along the bird, across it, height
layout(location = 1) in vec3 how;    // how far out on the wing, how thin, which feather
uniform vec2 uView; uniform vec3 uAt, uHead; uniform vec4 uPose; // roll, beat, wrist, size
out float thin, line, far;
void main() {
  vec3 h = normalize(uHead), side = normalize(cross(h, vec3(0., 1., .02))), up = cross(side, h);
  float s = sin(uPose.x), c = cos(uPose.x);
  vec3 a = side * c + up * s, b = up * c - side * s;
  // the wing bends twice: at the shoulder, and a little later at the wrist
  float w = sign(part.y), out_ = abs(part.y), arm = min(out_, .24), hand = max(out_ - .24, 0.);
  float one = uPose.y, two = uPose.y + uPose.z;
  float y = how.x > 0. ? .04 + (arm - .04) * cos(one) + hand * cos(two) : out_;
  float z = how.x > 0. ? (arm - .04) * sin(one) + hand * sin(two) : part.z;
  vec3 p = uAt + uPose.w * (h * part.x + a * y * w + b * z);
  thin = how.y; line = how.z; far = how.x;
  gl_Position = vec4(p.x / uView.x * 2. - 1., 1. - p.y / uView.y * 2., 0., 1.);
}`;
const FRAGMENT = `
in float thin, line, far; uniform vec3 uInk, uGlow; uniform float uPale, uShow; out vec4 colour;
void main() {
  float shaft = smoothstep(.16, .02, abs(fract(line) - .5));
  float through = thin * (.62 - .3 * shaft) * uPale;
  vec3 c = mix(uInk, uGlow * .62, through);
  colour = vec4(pow(c, vec3(1. / 2.2)), 1.) * uShow;
}`;
export const SHADERS = { near: [VERTEX, FRAGMENT] };

// one kind of bird. hand: how long the outer wing is, broad: how deep the wing, tail: how long the tail
function build({ hand, broad, tail, point }) {
  const out = [];
  const tri = (...list) => list.forEach((v) => out.push(...v));
  const V = (x, y, z = 0, wing = 0, thin = 0, line = 0) => [x, y, z, wing, thin, line];
  // the body, turned like a spindle
  const rows = [
    [-0.24, 0.012],
    [-0.14, 0.045],
    [0, 0.072],
    [0.13, 0.076],
    [0.24, 0.052],
    [0.3, 0.046],
    [0.36, 0.036],
    [0.4, 0.01],
    [0.47, 0.001],
  ];
  const sides = 8;
  for (let i = 0; i < rows.length - 1; i++)
    for (let j = 0; j < sides; j++) {
      const at = (k, n) => {
        const a = ((j + n) / sides) * Math.PI * 2;
        return V(rows[k][0], Math.cos(a) * rows[k][1], Math.sin(a) * rows[k][1]);
      };
      tri(at(i, 0), at(i + 1, 0), at(i + 1, 1), at(i, 0), at(i + 1, 1), at(i, 1));
    }
  // the tail, seven feathers
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * 0.105;
    const b = 0.055;
    const p = (l, t) => V(-0.17 - Math.cos(t) * l, Math.sin(t) * l, 0, 0, 0.7);
    tri(V(-0.15, 0, 0, 0, 0.2, 0.5), p(tail, a - b), p(tail * 1.03, a));
    tri(V(-0.15, 0, 0, 0, 0.2, 0.5), p(tail * 1.03, a), p(tail, a + b));
  }
  for (const s of [-1, 1]) {
    // the front of the wing: shoulder, wrist, and the long hand
    const front = [
      [0.16, 0.03],
      [0.2, 0.13],
      [0.235, 0.24],
      [0.2, 0.24 + hand * 0.3],
      [0.09, 0.24 + hand * 0.7],
      [-0.05 * point, 0.24 + hand],
    ];
    const back = [
      [-0.02, 0.03],
      [0.07, 0.13],
      [0.13, 0.24],
      [0.12, 0.24 + hand * 0.3],
      [0.04, 0.24 + hand * 0.7],
      [-0.06 * point, 0.24 + hand],
    ];
    for (let i = 0; i < front.length - 1; i++) {
      const p = (list, k) => V(list[k][0], s * list[k][1], 0, 1, 0.12, 0.5);
      tri(p(front, i), p(back, i), p(front, i + 1), p(front, i + 1), p(back, i), p(back, i + 1));
    }
    // sixteen flight feathers, each lying a little over the next
    const feathers = 17;
    for (let i = 0; i < feathers; i++) {
      const t = i / (feathers - 1);
      const outer = Math.max(0, (t - 0.42) / 0.58);
      const root =
        t < 0.42
          ? [0.05 + 0.08 * (t / 0.42), 0.04 + 0.2 * (t / 0.42)]
          : [0.16 - 0.14 * outer * point, 0.24 + hand * outer * 0.86];
      const turn = outer ** 1.15 * 1.22 * point;
      const long = broad * (0.92 + 0.22 * Math.sin(outer * 2.4)) + outer * 0.03;
      const wide = 0.024 + 0.006 * (1 - t);
      const d = [-Math.cos(turn), Math.sin(turn)];
      const e = [d[1], -d[0]];
      const p = (l, w, thin, line) =>
        V(root[0] + d[0] * l + e[0] * w, s * (root[1] + d[1] * l + e[1] * w), 0, 1, thin, line);
      tri(
        p(0, -wide, 0.3, 0),
        p(0, wide, 0.3, 1),
        p(long * 0.82, wide, 1, 1),
        p(0, -wide, 0.3, 0),
        p(long * 0.82, wide, 1, 1),
        p(long * 0.82, -wide, 1, 0),
      );
      tri(p(long * 0.82, -wide, 1, 0), p(long * 0.82, wide, 1, 1), p(long, wide * 0.1, 1, 0.55));
    }
  }
  return new Float32Array(out);
}

export function near(gl, { near: program }) {
  const kinds = Object.fromEntries(
    Object.entries({
      starling: { hand: 0.34, broad: 0.21, tail: 0.21, point: 1 },
      falcon: { hand: 0.42, broad: 0.23, tail: 0.3, point: 1.1 },
    }).map(([name, shape]) => {
      const data = build(shape);
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      for (const where of [0, 1]) {
        gl.enableVertexAttribArray(where);
        gl.vertexAttribPointer(where, 3, gl.FLOAT, false, 24, where * 12);
      }
      gl.bindVertexArray(null);
      return [name, { vao, count: data.length / 6 }];
    }),
  );
  const { at } = program;
  return {
    // list of { kind, x, y, head: [x, y, z], roll, beat (0 to 6.28), size, show }
    draw(list, view, light) {
      if (!list.length) return;
      gl.useProgram(program);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(at.uView, view.w, view.h);
      gl.uniform3f(at.uInk, ...light.ink);
      gl.uniform3f(at.uGlow, ...light.glow);
      gl.uniform1f(at.uPale, light.sun);
      for (const b of list) {
        const { vao, count } = kinds[b.kind ?? 'starling'];
        gl.bindVertexArray(vao);
        gl.uniform3f(at.uAt, b.x, b.y, 0);
        gl.uniform3f(at.uHead, ...b.head);
        gl.uniform4f(
          at.uPose,
          b.roll,
          0.12 + Math.sin(b.beat) * (b.glide ? 0.08 : 0.72),
          -0.15 - Math.cos(b.beat) * (b.glide ? 0.04 : 0.5),
          b.size,
        );
        gl.uniform1f(at.uShow, b.show ?? 1);
        gl.drawArrays(gl.TRIANGLES, 0, count);
      }
    },
  };
}
