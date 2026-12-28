/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stars: each one a thin strip, so that it can stretch into a trail, and each with a place in a picture that it can fly to.
import { spare } from './stage.js';
import { clamp, rng } from './kit/shape.js';
import { mod, unit, STARS, milkyWay } from './sky.js';
import { gl, quad, make, use, buf, vao, tex, show } from './gl.js';
import { QUAD, MILK, SKY, STAR_V, STAR_F } from './light.js';

const PARTS = spare ? 6 : 10, // pieces of a strip
  PLANETS = 5,
  OWN = 7, // numbers for a star: direction, how bright, colour, whether it is a planet, chance
  AIM = 8, // and for where it flies to: two directions, whether it goes, and whether it will be a bright one there
  TINT = { Mercury: 0.5, Venus: 0.3, Mars: 1.5, Jupiter: 0.55, Saturn: 0.8 };
const N = STARS.length;
export const FREE = STARS.findIndex((s) => s[2] > 3.55); // stars brighter than this never leave their places
export const U3 = STARS.map((s) => unit(s[0], s[1]));

let star, milk, sky, milkyTex, strip, all, own, ownB, aimB;
export const aim = new Float32Array((N + 8) * AIM);

export function begin(broad) {
  milk = make(QUAD, MILK, ['p']);
  sky = make(QUAD, SKY, ['p']);
  star = make(STAR_V, STAR_F, ['q', 'd', 'm', 't1', 't2', 'w']);
  const corners = [];
  for (let i = 0; i <= PARTS + 2; i++) {
    const s = i === 0 ? 0 : i === PARTS + 2 ? 1 : clamp((i - 1) / PARTS, 0.0101, 0.9899);
    corners.push(s, -1, s, 1);
  }
  strip = corners.length / 2;
  const chance = rng(77);
  own = new Float32Array((N + 8) * OWN);
  STARS.forEach(([, , m, tint], i) => own.set([...U3[i], m, tint, 0, chance()], i * OWN));
  ownB = buf(own, gl.DYNAMIC_DRAW);
  aimB = buf(aim, gl.DYNAMIC_DRAW);
  all = vao([
    [0, buf(new Float32Array(corners)), 2, 2, 0],
    [1, ownB, 3, OWN, 0, 1],
    [2, ownB, 4, OWN, 3, 1],
    [3, aimB, 3, AIM, 0, 1],
    [4, aimB, 3, AIM, 3, 1],
    [5, aimB, 2, AIM, 6, 1],
  ]);
  milkyTex = [
    tex(0, 360, 90, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, soften(milkyWay())),
    tex(1, broad, broad / 4, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null),
    broad,
  ];
}
// the Milky Way is worked out once, into a map
export function bake() {
  const [from, to, broad] = milkyTex,
    f = gl.createFramebuffer();
  show(0, from);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, to, 0);
  gl.viewport(0, 0, broad, broad / 4);
  gl.bindVertexArray(quad);
  use(milk, { uG: 0, uRes: [broad, broad / 4], uK: 1 });
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(f);
  gl.deleteTexture(from);
  gl.deleteProgram(milk.p);
  milkyTex[0] = milk = null;
}
export function drawSky(vals) {
  show(1, milkyTex[1]);
  gl.bindVertexArray(quad);
  use(sky, { ...vals, uMW: 1 });
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
// the stars have been given new places to fly to
export const aimed = () => {
  gl.bindBuffer(gl.ARRAY_BUFFER, aimB);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, aim);
};
// planets are stars that move: they go in the spare places at the end of the list
export function setPlanets(list) {
  list.forEach((b, i) => own.set([...unit(b.ra, b.de), b.m, TINT[b.n], 0, 0.5], (N + i) * OWN));
  gl.bindBuffer(gl.ARRAY_BUFFER, ownB);
  gl.bufferSubData(gl.ARRAY_BUFFER, N * OWN * 4, own, N * OWN, PLANETS * OWN);
}
// mirrored: how many of the brightest are also seen in water
export function drawStars(vals, planets, mirrored) {
  const many = planets ? N + PLANETS : N;
  gl.bindVertexArray(all);
  use(star, { ...vals, uHere: 1, uMirror: 0 });
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, strip, many);
  if (!mirrored) return;
  use(star, { uMirror: 1 });
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, strip, Math.min(many, mirrored));
  use(star, { uMirror: 0 });
}

// the map of the Milky Way again, blurred by three degrees, for the glow that has no edge
function soften(M) {
  const W = 360,
    H = 90,
    k = Array.from({ length: 19 }, (_, i) => Math.exp(-((i - 9) ** 2) / 22)),
    sum = k.reduce((a, b) => a + b),
    A = new Float32Array(W * H),
    out = new Uint8Array(W * H * 2);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let v = 0;
      for (let i = -9; i < 10; i++) v += k[i + 9] * M[y * W + mod(x + i, W)];
      A[y * W + x] = v / sum;
    }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let v = 0;
      for (let i = -9; i < 10; i++) v += k[i + 9] * A[clamp(y + i, 0, H - 1) * W + x];
      out[(y * W + x) * 2] = M[y * W + x];
      out[(y * W + x) * 2 + 1] = v / sum;
    }
  return out;
}
