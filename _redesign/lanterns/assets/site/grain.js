/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What paper, sky and smoke are made of, as two tiles. The first is painted: red is how thick the paper is, green are its
// fibres, blue the stars. The second is worked out on the card: clouds in three sizes.
import { TAU, random } from './paintbox.js';

const SIDE = 512;

export function* paperTile(kit) {
  const { gl } = kit,
    canvas = document.createElement('canvas'),
    r = random(1127);
  canvas.width = canvas.height = SIDE;
  const c = canvas.getContext('2d', { alpha: false });
  c.fillStyle = '#5a3000';
  c.fillRect(0, 0, SIDE, SIDE);
  c.globalCompositeOperation = 'lighter';
  // what goes over an edge comes in on the other side
  const wrapped = (x, y, reach, draw) => {
    for (const a of [-SIDE, 0, SIDE])
      for (const b of [-SIDE, 0, SIDE]) {
        if (x + a + reach < 0 || x + a - reach > SIDE || y + b + reach < 0 || y + b - reach > SIDE) continue;
        c.setTransform(1, 0, 0, 1, x + a, y + b);
        draw();
      }
  };
  for (let i = 0; i < 260; i++) {
    const size = 14 + 74 * r() ** 2,
      g = c.createRadialGradient(0, 0, 0, 0, 0, size),
      k = 0.1 + 0.16 * r();
    g.addColorStop(0, `rgb(255 0 0 / ${k})`);
    g.addColorStop(1, 'rgb(255 0 0 / 0)');
    c.fillStyle = g;
    wrapped(SIDE * r(), SIDE * r(), size, () => c.fillRect(-size, -size, size * 2, size * 2));
    if (i % 90 === 89) yield;
  }
  for (let i = 0; i < 1500; i++) {
    c.fillStyle = `rgb(255 0 0 / ${0.05 + 0.2 * r()})`;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillRect(SIDE * r(), SIDE * r(), 1 + 2 * r(), 1 + 2 * r());
  }
  yield;
  // long threads of bark, most of them lying across
  c.lineCap = 'round';
  for (let i = 0; i < 620; i++) {
    const long = 12 + 90 * r() ** 2,
      a = (r() - 0.5) * (r() < 0.75 ? 1.1 : TAU / 2),
      bend = (r() - 0.5) * long * 0.5,
      thick = 0.5 + 1.5 * r() ** 3;
    c.strokeStyle = `rgb(${r() < 0.4 ? 90 : 0} 255 0 / ${0.16 + 0.42 * r()})`;
    c.lineWidth = thick;
    const [x, y] = [Math.cos(a) * long, Math.sin(a) * long];
    wrapped(SIDE * r(), SIDE * r(), long * 1.4, () => {
      c.beginPath();
      c.moveTo(-x / 2, -y / 2);
      c.quadraticCurveTo(-bend * Math.sin(a), bend * Math.cos(a), x / 2, y / 2);
      c.stroke();
    });
    if (i % 160 === 159) yield;
  }
  for (let i = 0; i < 150; i++) {
    const size = 0.6 + 1.5 * r() ** 4,
      bright = 0.25 + 0.75 * r() ** 2;
    const g = c.createRadialGradient(0, 0, 0, 0, 0, size * 2.2);
    g.addColorStop(0, `rgb(0 0 255 / ${bright})`);
    g.addColorStop(0.3, `rgb(0 0 255 / ${bright * 0.7})`);
    g.addColorStop(1, 'rgb(0 0 255 / 0)');
    c.fillStyle = g;
    wrapped(SIDE * r(), SIDE * r(), 5, () => c.fillRect(-6, -6, 12, 12));
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  yield;
  const t = kit.texture(true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, canvas);
  canvas.width = canvas.height = 1;
  return { t, w: SIDE, h: SIDE };
}

const CLOUD = `#version 300 es
precision highp float;
in vec2 v;
out vec4 o;
float dice(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1137));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.y * 7.13);
}
// repeats after n steps, so that the tile has no seam
float soft(vec2 p, float n, float seed) {
  vec2 i = floor(p), f = p - i;
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec2 a = mod(i, n) + seed, b = mod(i + 1.0, n) + seed;
  return mix(mix(dice(a), dice(vec2(b.x, a.y)), f.x), mix(dice(vec2(a.x, b.y)), dice(b), f.x), f.y);
}
float cloud(vec2 p, float n, float seed) {
  float sum = 0.0, k = 0.53;
  for (int i = 0; i < 5; i++) {
    sum += k * soft(p * n, n, seed + float(i) * 17.0);
    n *= 2.0;
    k *= 0.5;
  }
  return sum;
}
void main() {
  vec2 bend = vec2(cloud(v, 4.0, 90.0), cloud(v, 4.0, 40.0)) - 0.5;
  o = vec4(cloud(v + bend * 0.22, 4.0, 3.0), cloud(v + bend * 0.1, 9.0, 55.0), cloud(v, 16.0, 7.0), 1.0);
}`;
export function cloudTile(kit) {
  const { gl } = kit,
    program = kit.program(CLOUD);
  return () => {
    const map = kit.target(256, 256, { round: true });
    gl.bindTexture(gl.TEXTURE_2D, map.t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    kit.onto(map);
    kit.use(program, {});
    kit.fill();
    return map;
  };
}
