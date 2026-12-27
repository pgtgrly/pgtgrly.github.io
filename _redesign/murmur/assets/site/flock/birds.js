/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Draws every bird as a small folded shape: a body, two bent wings that beat, and a tail. Far ones go pale in the mist, near ones are dark.
// The turning is worked out here, once for each bird, so that the graphics side only has to add three arrows together.
export const LENS = 1500; // how far the eye is from the page, in the page's pixels
const EACH = 10; // numbers for each bird: x, y, shade, pale, then along it, across it and up from it as arrows on the page
export const AWAY = -9; // how much wing a bird shows that nobody can see

const VERTEX = `
layout(location = 0) in vec3 part;    // along the bird, across it, how much it beats
layout(location = 1) in vec4 at;
layout(location = 2) in vec4 arrows;
layout(location = 3) in vec2 up;
uniform vec2 uView; uniform float uFlip, uHorizon, uTime;
uniform vec4 uClear; uniform float uReserve;
out vec2 shade;
void main() {
  vec2 q = at.xy, d = arrows.xy * part.x + arrows.zw * part.y + up * part.z;
  shade = at.zw;
  if (uFlip > .5) {
    // the same bird in the water
    float t = max(uHorizon - q.y, 0.) / uHorizon;
    q.y = uHorizon + t * uHorizon * .30;
    q.x += sin(q.y * .21 + uTime * 1.7 + q.x * .013) * (1. + 9. * t) + sin(q.y * .07 - uTime) * 7. * t;
    d *= vec2(1.35, -.6);
    shade.x *= .42 * (1. - .5 * t);
  }
  // Reflections and stragglers fade in the mist before reaching the letters.
  vec2 away = max(uClear.xy - q, q - uClear.zw);
  shade.x *= mix(1., smoothstep(0., 22., max(away.x, away.y)), uReserve);
  q += d;
  gl_Position = vec4(q.x / uView.x * 2. - 1., 1. - q.y / uView.y * 2., 0., 1.);
}`;
const FRAGMENT = `
in vec2 shade; uniform vec3 uInk, uPale; out vec4 colour;
void main() { colour = vec4(mix(uInk, uPale, shade.y) * shade.x, shade.x); }`;
export const SHADERS = { birds: [VERTEX, FRAGMENT] };

// nose, two sides, tail, tail corners; then for each wing: front root, back root, wrist, tip, trailing edge
const POINTS = [
  [0.4, 0, 0],
  [0.12, 0.075, 0],
  [0.12, -0.075, 0],
  [-0.24, 0.05, 0],
  [-0.24, -0.05, 0],
  [-0.42, 0.085, 0],
  [-0.42, -0.085, 0],
  [0.17, 0.05, 0],
  [-0.13, 0.05, 0],
  [0.19, 0.3, 0.45],
  [-0.17, 0.62, 1],
  [-0.12, 0.24, 0.4],
  [0.17, -0.05, 0],
  [-0.13, -0.05, 0],
  [0.19, -0.3, 0.45],
  [-0.17, -0.62, 1],
  [-0.12, -0.24, 0.4],
];
const FACES = [
  0, 1, 2, 1, 3, 4, 1, 4, 2, 3, 5, 6, 3, 6, 4, 7, 8, 9, 8, 11, 9, 11, 10, 9, 12, 14, 13, 13, 14, 16, 16, 14,
  15,
];
// the same bird in four triangles, for when it is drawn too small to see more
const PLAIN = [
  [0.4, 0, 0],
  [-0.08, 0.08, 0],
  [-0.08, -0.08, 0],
  [-0.42, 0, 0],
  [0.18, 0.05, 0],
  [-0.13, 0.05, 0],
  [-0.1, 0.62, 1],
  [0.18, -0.05, 0],
  [-0.13, -0.05, 0],
  [-0.1, -0.62, 1],
];
const PLAIN_FACES = [0, 1, 2, 1, 3, 2, 4, 5, 6, 7, 9, 8];
const SMALL = 7; // that is, with its wings on fewer dots of the screen than this
// in the water a bird is only a smudge
const SMUDGE = [
  [0.34, 0, 0],
  [-0.1, 0.45, 0.6],
  [-0.36, 0, 0],
  [-0.1, -0.45, 0.6],
];

const light = (c) => c.map((v) => v ** (1 / 2.2));

export function birds(gl, { birds: program }, flock) {
  const data = new Float32Array(flock.most * EACH);
  const shared = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, shared);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  const mesh = (points, faces) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points.flat()), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, shared);
    [
      [1, 4, 0],
      [2, 4, 4],
      [3, 2, 8],
    ].forEach(([where, size, from]) => {
      gl.enableVertexAttribArray(where);
      gl.vertexAttribPointer(where, size, gl.FLOAT, false, EACH * 4, from * 4);
      gl.vertexAttribDivisor(where, 1);
    });
    gl.bindVertexArray(null);
    return { vao, n: faces.length };
  };
  const bird = mesh(POINTS, FACES);
  const plain = mesh(PLAIN, PLAIN_FACES);
  const smudge = mesh(SMUDGE, [0, 1, 2, 0, 2, 3]);

  // from places and flight to arrows on the page
  const unfold = (view, haze, size) => {
    const { at, go, look, count } = flock;
    const mx = view.w / 2;
    const my = view.horizon;
    for (let i = 0, k = 0, o = 0; i < count; i++, k += 4, o += EACH) {
      const wing = at[k + 3];
      const z = at[k + 2];
      const near = LENS / Math.max(LENS - z, 60);
      data[o] = mx + (at[k] - mx) * near;
      data[o + 1] = my + (at[k + 1] - my) * near;
      const s = size * near;
      if (wing < -5) {
        data.fill(0, o + 2, o + EACH);
        continue;
      }
      const vx = go[k];
      const vy = go[k + 1];
      const vz = go[k + 2];
      const speed = Math.sqrt(vx * vx + vy * vy + vz * vz) + 1;
      const moving = speed > 260 ? 1 : speed < 110 ? 0 : (speed - 110) / 150;
      let hx = look[i * 2] * (1 - moving) + (vx / speed) * moving + 1e-4;
      let hy = look[i * 2 + 1] * (1 - moving) + (vy / speed) * moving;
      let hz = 0.15 * (1 - moving) + (vz / speed) * moving;
      const l = 1 / Math.sqrt(hx * hx + hy * hy + hz * hz);
      hx *= l;
      hy *= l;
      hz *= l;
      const f = 1 / Math.sqrt(hx * hx + hz * hz + 1e-6);
      const sx = -hz * f;
      const sz = hx * f;
      const ux = -sz * hy;
      const uy = sz * hx - sx * hz;
      // broad side to you, or edge on: that is all the difference between a dark band and a pale one
      const w = wing > 1 ? 1 : wing < 0 ? 0 : wing;
      const roll = 0.12 + 1.33 * w;
      const c = Math.cos(roll) * s;
      const n = Math.sin(roll) * s;
      const beat = Math.sin(go[k + 3]) * (0.41 - 0.26 * w);
      const pale = haze * 0.82 * (z > 120 ? 0 : z < -900 ? 1 : (120 - z) / 1020);
      data[o + 2] = pale > 0.95 ? 0.05 : 1 - pale;
      data[o + 3] = wing > 1.7 ? 1 : wing > 1.1 ? (wing - 1.1) / 0.6 : 0;
      data[o + 4] = hx * s;
      data[o + 5] = hy * s;
      data[o + 6] = sx * c + ux * n;
      data[o + 7] = uy * n;
      data[o + 8] = (ux * c - sx * n) * beat;
      data[o + 9] = uy * c * beat;
    }
  };

  return {
    mirrored: 1, // how many of them the water shows
    draw(view, hour, time, size) {
      unfold(view, hour.haze, size);
      gl.bindBuffer(gl.ARRAY_BUFFER, shared);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, flock.count * EACH);
      const { at } = program;
      gl.useProgram(program);
      gl.uniform2f(at.uView, view.w, view.h);
      gl.uniform1f(at.uHorizon, view.horizon);
      gl.uniform1f(at.uTime, time);
      const room = flock.clear;
      gl.uniform1f(at.uReserve, room?.strength ?? 0);
      if (room) gl.uniform4f(at.uClear, room.left, room.top, room.right, room.bottom);
      gl.uniform3f(at.uInk, ...light(hour.ink));
      gl.uniform3f(at.uPale, ...light(hour.pale));
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const flying = size * (gl.canvas.width / view.w) < SMALL ? plain : bird;
      for (const [flip, { vao, n }, many] of [
        [1, smudge, this.mirrored],
        [0, flying, 1],
      ]) {
        gl.bindVertexArray(vao);
        gl.uniform1f(at.uFlip, flip);
        gl.drawElementsInstanced(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0, Math.round(flock.count * many));
      }
    },
  };
}
