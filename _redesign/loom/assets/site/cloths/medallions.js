/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small jacquard card for each colourway. The warp makes the field,
// the weft draws the dark outline and the zari is wound around silk.
import { draw } from '../marks.js';
import { css } from '../draft.js';

const threads = [
  { name: 'red', rim: 'wine', ink: 'gamosa', pale: 'ivory', field: 'gold', trim: 'night' },
  { name: 'gold', rim: 'black', ink: 'gold', pale: 'indigo', field: 'sky', trim: 'chalk' },
  { name: 'blue', rim: 'navy', ink: 'blue', pale: 'frost', field: 'teal', trim: 'ice' },
];
const index = (app, dye) =>
  ((app?.motion === 'orbit' ? 1 : app?.motion === 'pour' ? 2 : 0) + dye) % threads.length;
export const weft = (app, dye = 0) => threads[index(app, dye)];
export const label = ({ app, dye }) => (app ? 'Weave in ' + weft(app, dye + 1).name : 'Light the fuse');
const TAU = Math.PI * 2;

export function medal(x, [a, b], r, { app, dye }) {
  const { rim, ink, pale, field, trim } = weft(app, dye);
  x.save();
  x.translate(a, b);
  x.scale(r, r);
  function dot(u, v, s, colour) {
    x.fillStyle = css(colour);
    x.beginPath();
    x.arc(u, v, s, 0, TAU);
    x.fill();
  }
  function diamond(u, v, s, colour) {
    x.fillStyle = css(colour);
    x.beginPath();
    x.moveTo(u, v - s);
    x.lineTo(u + s, v);
    x.lineTo(u, v + s);
    x.lineTo(u - s, v);
    x.fill();
  }
  dot(0, 0, 1, rim);
  dot(0, 0, 0.94, 'zari');
  dot(0, 0, 0.85, field);
  dot(0, 0, 0.74, rim);
  dot(0, 0, 0.68, pale);
  for (let i = 0; i < 20; i++) {
    x.save();
    x.rotate((TAU * i) / 20);
    if (app?.motion === 'orbit') {
      if (i % 5 === 1) diamond(0, 0.84, 0.112, trim);
      else dot(0, 0.835, 0.046, i % 2 ? rim : pale);
    } else if (app?.motion === 'attract') {
      x.fillStyle = css(i % 2 ? rim : trim);
      x.fillRect(-0.043, 0.758, 0.085, 0.164);
    } else {
      x.fillStyle = css(i % 2 ? trim : rim);
      x.beginPath();
      x.arc(0, 0.824, 0.111, 0, Math.PI);
      x.fill();
    }
    x.restore();
  }
  if (app?.motion === 'orbit') {
    x.strokeStyle = css('zari');
    x.lineWidth = 0.045;
    x.beginPath();
    x.ellipse(0, 0, 1.12, 0.24, -0.38, 0, TAU);
    x.stroke();
  }
  x.fillStyle = css(rim);
  draw(x, app, 0.032, 0.042, 1.26);
  x.fillStyle = css(ink);
  draw(x, app, -0.026, -0.026, 1.25);
  x.restore();
}

// A closing ornament in the narrow end of the band, where the guest
// of the word game sat.
export function repeat(x, card, a, b, s) {
  const { rim, ink } = weft(card.app, card.dye);
  x.save();
  x.translate(a, b);
  for (let j = 0; j < 3; j++) {
    x.save();
    x.translate((j - 1) * s * 0.92, 0);
    x.rotate(Math.PI * 0.25);
    const k = j === 1 ? 0.73 : 0.43;
    x.fillStyle = css(j === 1 ? ink : rim);
    x.fillRect((-s * k) / 2, (-s * k) / 2, s * k, s * k);
    if (j === 1) {
      x.fillStyle = css('ivory');
      x.fillRect(-0.14 * s, -0.14 * s, 0.28 * s, 0.28 * s);
    }
    x.restore();
  }
  x.restore();
}
