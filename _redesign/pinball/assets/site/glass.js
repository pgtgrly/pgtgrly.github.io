/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The glass of the back box, painted from behind: the name, the two of them, a sun. Where there is no paint it is a mirror.
import { botch, fetch } from './crew.js';
import { MIXED } from './paints.js';
import words from './words.js';

const { PI, cos, sin } = Math;
export const SIZE = [1024, 733];

// the name, each letter for itself, a little larger towards the ends
function lettering({ c, ink, mx }, text, y, size, wide) {
  c.font = `${size}px Chango`;
  const all = [...text];
  const each = all.map((l) => c.measureText(l).width + size * 0.05);
  const sum = each.reduce((a, b) => a + b, 0);
  const fit = Math.min(1, wide / sum);
  let x = mx - (sum * fit) / 2;
  const set = all.map((l, i) => {
    const at = x + (each[i] * fit) / 2;
    x += each[i] * fit;
    const off = (at - mx) / (wide / 2);
    return [l, at, y + off * off * size * 0.2, 1 + off * off * 0.2, off * 0.09];
  });
  const paint = (name, draw) =>
    ink(name, () => {
      for (const [l, at, down, tall, lean] of set) {
        c.save();
        c.translate(at, down);
        c.rotate(lean);
        c.scale(fit, tall);
        draw(l);
        c.restore();
      }
    });
  paint('black', (l) => {
    c.lineWidth = size * 0.17;
    c.strokeText(l, size * 0.05, size * 0.06);
    c.strokeText(l, 0, 0);
  });
  // a line of bare mirror round every letter
  c.globalCompositeOperation = 'destination-out';
  paint('black', (l) => {
    c.lineWidth = size * 0.125;
    c.strokeText(l, 0, 0);
  });
  c.globalCompositeOperation = 'source-over';
  paint('orange', (l) => {
    for (let i = 9; i >= 0; i--) c.fillText(l, i * size * 0.009, i * size * 0.011);
    c.lineWidth = size * 0.085;
    c.strokeText(l, 0, 0);
  });
  paint('cream', (l) => c.fillText(l, 0, 0));
}

export function glass() {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = SIZE;
  const c = canvas.getContext('2d');
  const [w, h] = SIZE;
  const k = w / 20.4; // dots to the inch
  const ink = (name, draw) => {
    c.save();
    c.fillStyle = c.strokeStyle = MIXED[name];
    draw(c);
    c.restore();
  };
  const ring = (name, x, y, r) =>
    ink(name, () => {
      c.beginPath();
      c.arc(x, y, r, 0, PI * 2);
      c.fill();
    });
  c.lineJoin = c.lineCap = 'round';
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';

  // night, with rays left open: there the glass is a mirror
  const [mx, my] = [w / 2, h * 0.98];
  ink('navy', () => c.fillRect(0, 0, w, h));
  c.save();
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 19; i++) {
    const a = PI + ((i + 0.5) / 19) * PI;
    c.beginPath();
    c.moveTo(mx, my);
    c.arc(mx, my, w, a - 0.032, a + 0.032);
    c.fill();
  }
  c.restore();
  // the sun comes up in stripes, as on the board below it
  for (const [name, r] of [
    ['teal', 446],
    ['cream', 404],
    ['mustard', 364],
    ['orange', 324],
    ['cream', 284],
    ['red', 244],
  ]) {
    ring('black', mx, my, r + 3);
    ring(name, mx, my, r);
  }
  for (let i = 0; i < 24; i++)
    ink('orange', () => {
      const a = PI + (i / 24) * PI;
      c.beginPath();
      c.moveTo(mx, my);
      c.arc(mx, my, 240, a, a + PI / 48);
      c.fill();
    });

  const [first = '', ...rest] = (words.name ?? '').toUpperCase().split(' ');

  // the two of them, waist deep in the sun
  const size = k * 2.2;
  const pen = { ink, size };
  botch({ ...pen, x: w * 0.2, z: h * 0.71 });
  fetch({ ...pen, x: w * 0.81, z: h * 0.75, size: size * 0.92 });
  const place = { c, ink, mx };
  lettering(place, first, h * 0.3, 176, w * 0.9);
  lettering(place, rest.join(' '), h * 0.56, 166, w * 0.6);

  // the ball that all this is about
  ring('black', mx, h * 0.8, 62);
  c.save();
  c.globalCompositeOperation = 'destination-out';
  c.beginPath();
  c.arc(mx, h * 0.8, 57, 0, PI * 2);
  c.fill();
  c.restore();
  ink('cream', () => {
    c.lineWidth = 7;
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6 + 0.13;
      c.beginPath();
      c.moveTo(mx + cos(a) * 74, h * 0.8 + sin(a) * 74);
      c.lineTo(mx + cos(a) * (i % 2 ? 90 : 104), h * 0.8 + sin(a) * (i % 2 ? 90 : 104));
      c.stroke();
    }
  });
  return canvas;
}
