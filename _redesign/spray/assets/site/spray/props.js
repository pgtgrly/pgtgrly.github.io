/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The loose things, drawn once on one sheet: cans, roller, lamp, paper, a snail, moths, chips of paint.
import { TAU } from './gl.js';
import { x, o, blank, cell, grad, path } from './press.js';
import { tins } from './tins.js';
import { papers } from './paper.js';

export function sheet() {
  const c = blank();
  tins();
  papers();
  small();
  return c;
}
function small() {
  cell('snail', 660, 710, 260, 170, (w, h) => {
    x.lineCap = 'round';
    x.fillStyle = grad(0, 100, 0, 160, [
      [0, '#9c8a6a'],
      [1, '#5b4a34'],
    ]);
    x.beginPath();
    x.moveTo(6, 152);
    x.quadraticCurveTo(60, 116, 120, 126);
    x.quadraticCurveTo(180, 136, 196, 88);
    x.quadraticCurveTo(206, 60, 226, 74);
    x.quadraticCurveTo(246, 92, 232, 130);
    x.quadraticCurveTo(224, 156, 190, 156);
    x.lineTo(10, 158);
    x.fill();
    x.strokeStyle = '#7a6a4c';
    for (const [a, b] of [
      [214, 26],
      [240, 30],
    ]) {
      x.lineWidth = 6;
      x.beginPath();
      x.moveTo(222, 78);
      x.quadraticCurveTo(a, 58, a, b);
      x.stroke();
      x.fillStyle = '#2a2118';
      x.beginPath();
      x.arc(a, b, 6, 0, TAU);
      x.fill();
    }
  });
  cell('shell', 930, 710, 170, 150, (w, h) => {
    const g = x.createRadialGradient(60, 48, 8, 84, 78, 80);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.5, '#cfcfcf');
    g.addColorStop(1, '#5e5e5e');
    x.fillStyle = g;
    x.beginPath();
    x.ellipse(84, 78, 74, 66, 0, 0, TAU);
    x.fill();
    x.strokeStyle = 'rgba(40,28,18,.62)';
    x.lineWidth = 6;
    x.lineCap = 'round';
    x.beginPath();
    for (let i = 0; i < 90; i++) {
      const a = i * 0.165,
        r = 4 + i * 0.72;
      x.lineTo(86 + Math.cos(a) * r, 80 + Math.sin(a) * r * 0.9);
    }
    x.stroke();
  });
  cell('moth', 1110, 710, 120, 100, (w) => {
    x.fillStyle = '#d8c7a4';
    for (const s of [-1, 1]) {
      x.beginPath();
      x.moveTo(60, 46);
      x.quadraticCurveTo(60 + s * 40, 0, 60 + s * 56, 28);
      x.quadraticCurveTo(60 + s * 50, 60, 60, 60);
      x.fill();
      x.fillStyle = '#b9a47c';
      x.beginPath();
      x.ellipse(60 + s * 20, 70, 18, 20, s * 0.5, 0, TAU);
      x.fill();
      x.fillStyle = '#d8c7a4';
    }
    x.fillStyle = '#6d5a3c';
    x.beginPath();
    x.ellipse(60, 58, 6, 26, 0, 0, TAU);
    x.fill();
  });
  for (let i = 0; i < 4; i++)
    cell('chip' + i, 1240 + i * 104, 710, 100, 100, () => {
      const n = 7,
        p = [];
      for (let k = 0; k < n; k++) {
        const a = ((k + o() * 0.8) / n) * TAU,
          r = 24 + o() * 24;
        p.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r]);
      }
      path(p);
      x.fillStyle = '#fff';
      x.fill();
      x.strokeStyle = 'rgba(0,0,0,.35)';
      x.lineWidth = 3;
      x.stroke();
    });
}
