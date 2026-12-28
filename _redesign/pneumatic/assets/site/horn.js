/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A flared copper horn. The folds in the metal catch the dawn along
// the length of the bell and in the rolled edge of the lip.
import { paper, oval, brush, line, bloom, wash, sin, cos, TAU, PI } from './paintbox.js';
import { night, ivory, rust, brass, copper, plate } from './metal.js';

function bell(c) {
  c.save();
  c.translate(108, 0);
  c.scale(0.566, 1);
  oval(c, 3, 7, 149, 149, '#512133');
  oval(c, 0, 0, 153, 153, brass(c, 0, -151, 0, 303), 0, night, 3.2);
  oval(c, 0, 0, 145, 145, copper(c, -65, -139, 143, 278), 0, ivory, 1.3);
  oval(c, 0, 0, 139, 139, rust);
  oval(c, 0, 0, 135, 135, bloom(c, -64, 2, 219, '#0c2634', '#491f29', '#9d472a', '#ea7941', '#ffab55'));
  c.save();
  c.beginPath();
  c.arc(0, 0, 134, 0, TAU);
  c.clip();
  for (let i = 0; i < 30; i++) {
    const a = (TAU * i) / 30;
    const q = a + TAU / 30;
    c.beginPath();
    c.moveTo(-62, 2);
    c.lineTo(139 * cos(a), 139 * sin(a));
    c.lineTo(139 * cos(q), 139 * sin(q));
    c.closePath();
    c.fillStyle = i % 2 ? '#ffffa40f' : '#68121910';
    c.fill();
  }
  brush(
    c,
    'M-97 115Q3 76 -61 9Q21 49 141 11Q123 145 -97 115Z',
    wash(c, -61, 21, 70, 86, '#d32b0a00', '#ff96183f', '#ffde6279', '#fffdb556'),
  );
  c.restore();
  oval(c, -62, 1, 37, 39, night, 0, '#8a351d', 3);
  oval(c, -62, 1, 24, 27, '#061e2b');
  for (let i = -1; i <= 1; i++) plate(c, -65 + 9 * i, -21, 3, 43, '#754331');
  line(c, new Path2D('M-127 -77A149 149 0 0 1 60 -136'), ivory, 4.5);
  line(c, new Path2D('M92 95A133 133 0 0 1 34 128'), '#fff8ad95', 6);
  c.restore();
}
function flare(c) {
  const body = new Path2D('M-134 -23C4 -25 56 -71 108 -148V148C56 71 4 25 -134 23Z');
  brush(c, body, copper(c, 0, -156, 0, 310), night, 2);
  c.save();
  c.clip(body);
  for (let j = 0; j < 23; j++) {
    const height = PI * (j / 23 - 0.5);
    const q = sin(height),
      p = sin(height + 0.134);
    c.beginPath();
    c.moveTo(-142, q * 26);
    c.bezierCurveTo(4, q * 24, 45, q * 54, 111, q * 155);
    c.lineTo(111, p * 155);
    c.bezierCurveTo(45, p * 54, 4, p * 24, -142, p * 26);
    c.closePath();
    c.fillStyle = j % 2 ? '#ffdd990a' : '#a22c1c16';
    c.fill();
  }
  brush(c, 'M-147 -14Q8 -15 94 -87L86 -62Q18 -7 -142 -7Z', '#fff6a4ae');
  brush(c, 'M-148 22Q23 23 54 71L41 13Q-10 18 -145 11Z', '#6f2e2396');
  c.restore();
  for (const [x, h] of [
    [-118, 30],
    [-97, 30],
    [-36, 39],
    [-14, 45],
  ]) {
    plate(c, x - 7, -h, 14, 2 * h, brass(c, 0, -h, 0, 2 * h), 6, rust, 1.2);
  }
  bell(c);
}

export function trumpet(sharp) {
  return paper(
    356,
    335,
    (c) => {
      c.translate(147, 166);
      flare(c);
    },
    sharp,
  );
}

export function speak(c, b, x, y, side, accent, t) {
  c.save();
  c.translate(x, y);
  c.scale(side, 1);
  c.rotate(-0.45 + 0.09 * accent * sin(t * 13.4));
  c.drawImage(b, -147, -166, 356, 335);
  if (accent > 0.001) {
    const a = c.globalAlpha;
    for (let i = 0; i < 3; i++) {
      const phase = (0.9 * t + i / 3) % 1;
      c.globalAlpha = a * accent * (1 - phase);
      c.beginPath();
      c.ellipse(124 + phase * 111, 0, 106 + phase * 34, 131 + phase * 71, 0, -0.83, 0.83);
      c.strokeStyle = ivory;
      c.lineWidth = 5.5 - phase * 3;
      c.stroke();
    }
  }
  c.restore();
}
