/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Three slides on one card wheel, seen through a window: a plug, an API, a chart that found a gem.
import { phone } from './lamp.js';
import { drawn } from './kit/geo.js';
import { TAU } from './kit/shape.js';
import { PI, put, sp, spring } from './pop.js';
import { card } from './paper.js';

const plug = (x) => {
  x.fillRect(-150, -52, 120, 104);
  x.fillRect(-32, -30, 44, 16);
  x.fillRect(-32, 14, 44, 16);
  x.beginPath();
  x.moveTo(-150, 0);
  x.lineTo(-205, 0);
  x.stroke();
  x.beginPath();
  x.roundRect(40, -62, 122, 124, 14);
  x.stroke();
  x.beginPath();
  x.moveTo(162, 0);
  x.lineTo(205, 0);
  x.stroke();
};
const braces = (x) => {
  for (const s of [-1, 1]) {
    x.beginPath();
    x.moveTo(s * 105, -72);
    x.quadraticCurveTo(s * 145, -72, s * 145, -34);
    x.quadraticCurveTo(s * 145, 0, s * 178, 0);
    x.quadraticCurveTo(s * 145, 0, s * 145, 34);
    x.quadraticCurveTo(s * 145, 72, s * 105, 72);
    x.stroke();
  }
  for (let k = 0; k < 4; k++) x.fillRect(-78 + (k % 2) * 28, -56 + k * 34, 110 - (k % 3) * 24, 13);
};
const chart = (x) => {
  x.beginPath();
  x.moveTo(-190, 78);
  x.lineTo(-120, 18);
  x.lineTo(-66, 44);
  x.lineTo(10, -48);
  x.stroke();
  x.beginPath();
  x.moveTo(44, -30);
  x.lineTo(76, -66);
  x.lineTo(146, -66);
  x.lineTo(178, -30);
  x.lineTo(111, 52);
  x.closePath();
  x.fill();
  x.strokeStyle = '#d8402c';
  x.lineWidth = 7;
  x.beginPath();
  x.moveTo(44, -30);
  x.lineTo(178, -30);
  x.moveTo(84, -30);
  x.lineTo(111, 48);
  x.lineTo(138, -30);
  x.stroke();
};
const SLIDES = [
  ['#2f7fe0', plug],
  ['#1f7a5c', braces],
  ['#d8402c', chart],
];
const sheetSize = phone ? 512 : 1024;
const disc = () =>
  drawn(sheetSize, sheetSize, (x) => {
    const W = 1024;
    x.scale(sheetSize / W, sheetSize / W);
    x.fillStyle = '#e9e2cf';
    x.fillRect(0, 0, W, W);
    x.translate(512, 512);
    SLIDES.forEach(([colour, draw], i) => {
      x.save();
      x.rotate((i * TAU) / 3);
      x.fillStyle = colour;
      x.beginPath();
      x.moveTo(0, 0);
      x.arc(0, 0, 505, -PI / 2 - PI / 3, -PI / 2 + PI / 3);
      x.fill();
      x.translate(0, -285);
      x.lineWidth = 15;
      x.lineCap = x.lineJoin = 'round';
      x.strokeStyle = x.fillStyle = '#fffaf0';
      draw(x);
      x.restore();
    });
  });

// b: the back wall, with the window in it
export function slides(p, b) {
  const teeth = Array.from({ length: 96 }, (_, i) => {
      const a = (i / 96) * TAU,
        r = i % 4 < 2 ? 4.15 : 3.98;
      return [Math.cos(a) * r, Math.sin(a) * r];
    }),
    wm = p.w.printed(disc()),
    wheelG = card(teeth, '#ffffff', { t: 0.06, edge: '#fff' });
  {
    const P = wheelG.attributes.position,
      U = wheelG.attributes.uv;
    for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / 8.3 + 0.5, P.getY(i) / 8.3 + 0.5);
  }
  const turn = sp();
  p.slide = 0;
  const wheel = p.on(
    b,
    wheelG,
    1,
    (dt) => {
      spring(turn, (p.slide * TAU) / 3, dt, 60, 11);
      return put(3.25, 0.0, -0.16, 0, 0, -turn.x);
    },
    wm,
  );
  p.handle(wheel, { kind: 'wheel', label: 'Next talk' });
}
