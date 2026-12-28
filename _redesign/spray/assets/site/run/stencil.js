/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A second cut of the stencil, registered to the same sprayed circle.
// Its colours go through the normal brick, mist and cracked-paint passes.
// The card changes but we keep the wall, the roller and the texture.
import { apps } from '../apps.js';
import { draw } from '../marks.js';
import { game } from '../speller.js';
import { gl, picture, TAU, hex } from '../spray/gl.js';
import { any, still, say } from './room.js';
import { now } from './now.js';
import { bits } from './alive.js';
const INKS = {
  attract: ['#221b4b', '#fffbe3', '#35dfd0'],
  orbit: ['#192669', '#ffffd3', '#ffed23'],
  pour: ['#093444', '#efffea', '#00deef'],
};
const plain = INKS.attract,
  S = 384;
let c,
  texture,
  normal,
  flipped,
  current,
  reverse = false;
export const printing = () => !!apps.app && apps.app !== game;
export const change = () => (reverse = false);
export function stencil() {
  const a = apps.app;
  if (!c) {
    c = document.createElement('canvas').getContext('2d');
    c.canvas.width = c.canvas.height = S;
  }
  if (current !== a) {
    current = a;
    const [dark, white, tint] = (INKS[a.motion] || plain).map((c) => hex(c));
    normal = new Float32Array([...dark, ...white, ...tint]);
    flipped = new Float32Array([...white, ...dark, ...tint]);
    c.fillStyle = '#000';
    c.fillRect(0, 0, S, S);
    // Three imperfect passes of a cut-paper screen.
    c.fillStyle = '#00f';
    draw(c, a, 201, 203, 257);
    c.fillStyle = '#0f0';
    draw(c, a, 187, 186, 257);
    c.fillStyle = '#f00';
    draw(c, a, 193, 192, 257);
    const pour = a.motion === 'pour',
      orbit = a.motion === 'orbit';
    for (let j = 0; j < 42; j++) {
      const t = (TAU * j) / 42,
        r = 128 + 19 * Math.sin(43 * t);
      const x = 192 + r * Math.cos(t),
        y = 192 + r * Math.sin(t);
      c.fillStyle = j % 3 ? '#00f' : '#0f0';
      c.beginPath();
      if (pour) c.roundRect(x, y, 2 + (j % 4), 7 + (j % 5) * 3, 3);
      else c.ellipse(x, y, orbit ? 6 : 2, (j % 4) + 1, t + 1.57, 0, TAU);
      c.fill();
    }
    if (!texture) texture = picture(c.canvas, { flat: true });
    else {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, c.canvas);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
  }
  return { texture, ink: reverse ? flipped : normal };
}
// The first squeeze sends paint towards the magnet, around the orbit or
// down through the water drop. A second squeeze reverses the stencil.
export function squeeze(flip = false) {
  if (flip) reverse = !reverse;
  if (still || now.piece !== 1 || now.Q < 1) return;
  const [x, y, r] = now.B.disc,
    m = apps.app.motion;
  const magnet = m === 'attract',
    pour = m === 'pour',
    orbit = m === 'orbit';
  say.slap();
  if (bits.length > 224) bits.splice(0, bits.length - 224);
  for (let i = 0; i < 32; i++) {
    const a = (TAU * i) / 32,
      dx = Math.cos(a),
      dy = Math.sin(a),
      f = any();
    const k = r * (magnet ? 1.2 : 0.6 + f * 0.2),
      v = r * (1.6 + 1.1 * f);
    bits.push({
      x: x + dx * k,
      y: y + dy * k,
      r: r * (0.03 + f * 0.068),
      vr: -r * 0.034,
      vx: v * (magnet ? -dx : orbit ? -dy : 0.17 * dx),
      vy: v * (pour ? 0.18 : orbit ? dx : magnet ? -dy : dy),
      g: pour ? r * 4 : 35,
      a: 0.83,
      life: 0.35 + f * 0.28,
      rgb: i % 3 ? [0.94, 0.91, 0.8] : [0.05, 0.85, 0.94],
    });
  }
}
