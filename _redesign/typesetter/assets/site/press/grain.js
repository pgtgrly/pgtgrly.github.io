/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The skin of everything here: fibres and small hollows, on one tile that repeats. Red and green say which way the skin
// leans, blue how high it is. Paper, worn metal and sticky ink all read it, at other sizes and strengths.
import { proof, random, TAU } from '../paintbox.js';

const SIDE = 256;

export function* grain(kit) {
  const { gl } = kit,
    r = random(4409),
    around = [-SIDE, 0, SIDE];
  const sheet = proof(SIDE, SIDE, (c) => {
    c.fillStyle = '#808080';
    c.fillRect(0, 0, SIDE, SIDE);
    // soft hollows first, then threads of rag that lie in all directions
    for (let i = 0; i < 90; i++) {
      const [x, y, d] = [r() * SIDE, r() * SIDE, 10 + r() * 30];
      const g = c.createRadialGradient(0, 0, 0, 0, 0, d);
      g.addColorStop(0, i % 2 ? '#ffffff1c' : '#0000001c');
      g.addColorStop(1, i % 2 ? '#ffffff00' : '#00000000');
      c.fillStyle = g;
      for (const X of around)
        for (const Y of around) {
          if (Math.abs(x + X - 128) > 170 || Math.abs(y + Y - 128) > 170) continue;
          c.setTransform(1, 0, 0, 1, x + X, y + Y);
          c.fillRect(-d, -d, d * 2, d * 2);
        }
    }
    for (let i = 0; i < 420; i++) {
      const [x, y, a, long, bow] = [r() * SIDE, r() * SIDE, r() * TAU, 5 + r() * 21, (r() - 0.5) * 9];
      c.strokeStyle = r() > 0.45 ? '#ffffff2e' : '#0000002e';
      c.lineWidth = 0.7 + r() * 0.9;
      for (const X of around)
        for (const Y of around) {
          if (Math.abs(x + X - 128) > 160 || Math.abs(y + Y - 128) > 160) continue;
          c.setTransform(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), x + X, y + Y);
          c.beginPath();
          c.moveTo(-long, 0);
          c.quadraticCurveTo(0, bow, long, 0);
          c.stroke();
        }
    }
  });
  yield;
  const from = sheet.getContext('2d').getImageData(0, 0, SIDE, SIDE).data,
    high = new Float32Array(SIDE * SIDE),
    out = new Uint8Array(SIDE * SIDE * 4);
  for (let i = 0; i < high.length; i++) high[i] = from[i * 4] + (r() - 0.5) * 34;
  yield;
  for (let y = 0; y < SIDE; y++)
    for (let x = 0; x < SIDE; x++) {
      const i = y * SIDE + x,
        right = y * SIDE + ((x + 1) & 255),
        below = ((y + 1) & 255) * SIDE + x;
      out[i * 4] = 128 + (high[i] - high[right]) * 2.1;
      out[i * 4 + 1] = 128 + (high[i] - high[below]) * 2.1;
      out[i * 4 + 2] = Math.max(0, Math.min(255, (high[i] - 128) * 1.5 + 128));
      out[i * 4 + 3] = 255;
    }
  sheet.width = sheet.height = 1;
  const t = kit.texture(true, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, SIDE, SIDE, 0, gl.RGBA, gl.UNSIGNED_BYTE, out);
  gl.generateMipmap(gl.TEXTURE_2D);
  return { t };
}
