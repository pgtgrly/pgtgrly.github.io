/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is printed on things: planks, blocks of stone, shingles, gravel, and the lit inside of a carriage. Small pictures that
// repeat, each painted once.
import { random, PI } from './paintbox.js';

export const PLAIN = 0,
  PLANKS = 1,
  STONE = 2,
  SHINGLES = 3,
  GRAVEL = 4,
  INSIDE = 5,
  WINDOWS = 6;
const grey = (v) => `rgb(${v * 255} ${v * 255} ${v * 255})`;

const PAINT = [
  (c) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 256, 256);
  },
  // boards, standing
  (c, r) => {
    for (let i = 0; i < 8; i++) {
      c.fillStyle = grey(0.84 + 0.16 * r());
      c.fillRect(i * 32, 0, 32, 256);
      c.fillStyle = grey(0.56);
      c.fillRect(i * 32, 0, 3, 256);
      c.fillStyle = 'rgb(255 255 255 / .5)';
      c.fillRect(i * 32 + 3, 0, 2, 256);
      c.strokeStyle = 'rgb(70 40 20 / .2)';
      c.lineWidth = 1.6;
      for (let k = 0; k < 4; k++) {
        const x = i * 32 + 7 + 22 * r();
        c.beginPath();
        c.moveTo(x, 0);
        c.bezierCurveTo(x + 5 * r(), 90, x - 5 * r(), 170, x, 256);
        c.stroke();
      }
    }
  },
  // blocks in rows, every second row shifted
  (c, r) => {
    c.fillStyle = grey(0.55);
    c.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 8; j++)
      for (let i = -1; i < 5; i++) {
        const x = i * 64 + (j % 2) * 32,
          w = 60;
        const v = 0.78 + 0.2 * r();
        for (const dx of [0, 256]) {
          c.fillStyle = grey(v);
          c.beginPath();
          c.roundRect(x + 2 + dx * (i < 0 ? 1 : 0), j * 32 + 2, w, 28, 4);
          c.fill();
          c.fillStyle = 'rgb(255 255 255 / .55)';
          c.fillRect(x + 5 + dx * (i < 0 ? 1 : 0), j * 32 + 3, w - 8, 3);
          c.fillStyle = 'rgb(30 40 70 / .2)';
          c.fillRect(x + 5 + dx * (i < 0 ? 1 : 0), j * 32 + 25, w - 8, 4);
        }
      }
  },
  // shingles
  (c, r) => {
    c.fillStyle = grey(0.5);
    c.fillRect(0, 0, 256, 256);
    for (let j = 8; j >= 0; j--)
      for (let i = -1; i < 9; i++) {
        c.fillStyle = grey(0.74 + 0.26 * r());
        c.beginPath();
        c.roundRect(i * 32 + (j % 2) * 16 + 1, j * 32 - 34, 30, 62, 9);
        c.fill();
      }
  },
  // gravel
  (c, r) => {
    c.fillStyle = grey(0.62);
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 700; i++) {
      const x = 256 * r(),
        y = 256 * r(),
        q = 3 + 7 * r();
      c.fillStyle = grey(0.55 + 0.45 * r());
      for (const dx of [-256, 0, 256])
        for (const dy of [-256, 0, 256]) {
          c.beginPath();
          c.ellipse(x + dx, y + dy, q, q * 0.72, r() * PI, 0, 7);
          c.fill();
        }
    }
  },
  // inside a car: warm wood, a lamp under a green shade, curtains, and the backs of the seats
  (c, r) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#fff3c0');
    g.addColorStop(0.55, '#ffd078');
    g.addColorStop(1, '#ef9a3f');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = 'rgb(190 100 30 / .28)';
    c.lineWidth = 4;
    for (let x = 32; x < 256; x += 32) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 200);
      c.stroke();
    }
    c.fillStyle = '#fffdf0';
    c.beginPath();
    c.ellipse(128, 58, 34, 15, 0, 0, 7);
    c.fill();
    c.fillStyle = '#2f7a64';
    c.beginPath();
    c.moveTo(84, 56);
    c.quadraticCurveTo(128, 4, 172, 56);
    c.fill();
    c.fillRect(125, 0, 6, 24);
    // curtains, held back
    for (const s of [0, 1]) {
      c.save();
      if (s) c.setTransform(...((m) => [-m.a, 0, 0, m.d, 256 * m.a, 0])(c.getTransform()));
      c.fillStyle = '#2c8288';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(62, 0);
      c.quadraticCurveTo(62, 74, 18, 118);
      c.quadraticCurveTo(34, 170, 30, 214);
      c.lineTo(0, 214);
      c.fill();
      c.fillStyle = '#17505a';
      c.fillRect(0, 112, 26, 9);
      c.restore();
    }
    c.fillStyle = '#2a5f6a';
    for (let i = 0; i < 2; i++) {
      c.beginPath();
      c.roundRect(i * 128 + 8, 196 + 6 * r(), 112, 90, 26);
      c.fill();
    }
  },
  // little windows of a house, two by two, behind their crosses
  (c) => {
    c.fillStyle = '#ffd37a';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#fff2b8';
    c.fillRect(0, 0, 256, 96);
    c.fillStyle = '#8a4a26';
    c.fillRect(118, 0, 20, 256);
    c.fillRect(0, 112, 256, 18);
  },
];

export function* skins(kit, side) {
  const { gl } = kit,
    t = kit.texture(true, gl.LINEAR, gl.TEXTURE_2D_ARRAY),
    levels = Math.log2(side) + 1;
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(
    gl.TEXTURE_2D_ARRAY,
    gl.TEXTURE_MIN_FILTER,
    side > 128 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR_MIPMAP_NEAREST,
  );
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, side, side, PAINT.length);
  const sheet = Object.assign(document.createElement('canvas'), { width: side, height: side });
  for (let i = 0; i < PAINT.length; i++) {
    const c = sheet.getContext('2d');
    c.setTransform(side / 256, 0, 0, side / 256, 0, 0);
    PAINT[i](c, random(90 + i));
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, side, side, 1, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    yield;
  }
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  sheet.width = 0;
  return t;
}
