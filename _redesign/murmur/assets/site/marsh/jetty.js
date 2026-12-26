/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An old jetty seen from the side: boards, uneven posts, one that leans. Painted once for each window.
import { rng } from '../kit/shape.js';

// wide and tall in pixels. deck: how far down the boards are. The posts go on to the foot of the canvas
// step: how far below them a second, lower row of boards runs, or 0
export function jetty(wide, tall, deck, scale, edge, step = 0) {
  const c = Object.assign(document.createElement('canvas'), {
    width: Math.ceil(wide * scale),
    height: Math.ceil(tall * scale),
  });
  const x = c.getContext('2d');
  x.scale(scale, scale);
  const r = rng(12);
  const post = (px, top, thick, lean) => {
    const g = x.createLinearGradient(px - thick / 2, 0, px + thick / 2, 0);
    g.addColorStop(0, edge);
    g.addColorStop(0.22, '#3a2c2a');
    g.addColorStop(0.5, '#1d181c');
    g.addColorStop(1, '#131117');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(px - thick / 2 + lean, top + r() * 2);
    x.lineTo(px + thick / 2 + lean, top + r() * 3);
    x.lineTo(px + thick / 2, tall);
    x.lineTo(px - thick / 2, tall);
    x.fill();
  };
  const apart = 74;
  for (let px = 26, i = 0; px < wide + apart; px += apart * (0.85 + r() * 0.3), i++) {
    post(px + 9, deck + 6, 6, 0);
    post(px, i % 3 === 0 ? deck - 20 - r() * 14 : deck + 4, 10, i === 0 ? -3 : (r() - 0.5) * 3);
  }
  for (const level of step ? [deck + step, deck] : [deck]) {
    // the long beam, then the ends of the boards
    x.fillStyle = '#17141a';
    x.fillRect(6, level + 7, wide, 6);
    for (let px = 0; px < wide;) {
      const w = 9 + r() * 5;
      const y = level + (r() - 0.5) * 1.6;
      x.fillStyle = `hsl(${12 + r() * 14} 12% ${11 + r() * 7}%)`;
      x.fillRect(px, y, w - 1.1, 7);
      x.fillStyle = edge;
      x.globalAlpha = 0.5 + r() * 0.4;
      x.fillRect(px, y, w - 1.1, 1.3);
      x.globalAlpha = 1;
      px += w;
    }
  }
  return c;
}
