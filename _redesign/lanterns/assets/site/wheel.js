/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// placeholder
import { sheets } from './stage/sheets.js';
import { RING, TAU } from './size.js';

export function wheel(kit, how) {
  const { gl } = kit,
    W = 1024,
    H = 256,
    full = how === 'full' ? 2 : 1;
  const S = sheets(kit, { pages: 4, most: 1200 });
  const ring = kit.target(W * full, H * full, { round: true }),
    stand = kit.target(256, 64, { round: true });
  gl.bindTexture(gl.TEXTURE_2D, ring.t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  const cat = S.paint(260, 130, (c) => {
    c.fillStyle = '#1c0507';
    c.beginPath();
    c.ellipse(0, 0, 90, 34, 0, 0, TAU);
    c.ellipse(92, -24, 30, 28, 0, 0, TAU);
    for (const x of [-70, -40, 40, 66]) c.roundRect(x, 10, 16, 50, 6);
    c.fill();
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.ellipse(-66 + i * 16, -6, 3, 18, 0.3, 0, TAU);
      c.fill();
    }
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#ffb020';
    c.beginPath();
    c.ellipse(100, -28, 7, 5, 0, 0, TAU);
    c.fill();
  });
  let turn = 0;
  return {
    S,
    ring,
    stand,
    fine: (W * full) / (TAU * RING[0]),
    get turn() {
      return turn;
    },
    step(dt) {
      turn += dt * 0.3;
    },
    draw() {
      for (const k of [0, 1, 2]) {
        const x = (((turn / TAU + k / 3) % 1) * W + W) % W;
        S.put(cat, x, 128);
        S.put(cat, x - W, 128);
      }
      gl.clearColor(0, 0, 0, 0);
      kit.onto(ring);
      gl.clear(gl.COLOR_BUFFER_BIT);
      S.draw(W, H);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, ring.t);
      gl.generateMipmap(gl.TEXTURE_2D);
      kit.onto(stand);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
  };
}
