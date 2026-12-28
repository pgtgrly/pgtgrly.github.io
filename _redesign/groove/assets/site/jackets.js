/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Four sleeves from the same little printing press. The title is set
// in the record's wire lettering. Ink and paper are deliberately a
// few millimetres out of register, like cheap sleeves from the 1960s.
import { draw } from './marks.js';
import { spelling } from './words.js';
import { pieces } from './letters.js';

const { cos, sin, PI, min, max } = Math;
const tau = PI * 2;
const CARD = '#ffebbb',
  BLACK = '#201932',
  RED = '#ec421f',
  SUN = '#ffbe31',
  BLUE = '#173f6a';

function disc(c, x, y, r, colour) {
  c.fillStyle = colour;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}
function ring(c, x, y, r, w, colour) {
  c.lineWidth = w;
  c.strokeStyle = colour;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.stroke();
}
function star(c, x, y, r, colour) {
  c.fillStyle = colour;
  c.beginPath();
  for (let k = 0; k < 4; k++) {
    const a = (PI / 2) * k;
    c.lineTo(x + r * cos(a), y + r * sin(a));
    c.lineTo(x + 0.18 * r * cos(a + 0.78), y + 0.18 * r * sin(a + 0.78));
  }
  c.fill();
}
function title(c, text, x, y, w, h, colour) {
  const word = pieces(text, 0.23),
    k = min(h, w / max(0.01, word.wide));
  c.lineWidth = k * 0.16;
  c.strokeStyle = colour;
  c.beginPath();
  for (const [x0, y0, x1, y1] of word.list) {
    c.moveTo(x + x0 * k, y - y0 * k);
    c.lineTo(x + x1 * k, y - y1 * k);
  }
  c.stroke();
}
function print(c, app, ink, size = 315, x = 0, y = 0) {
  c.fillStyle = ink;
  draw(c, app, x, y, size);
}
// A stylus dropping into the middle of a fan of rays.
function pop(c, app) {
  const { before, after } = spelling(app);
  c.fillStyle = SUN;
  c.fillRect(-270, -240, 540, 480);
  c.fillStyle = RED;
  c.beginPath();
  for (let i = 0; i < 18; i++) {
    const a = ((i + 0.1) * tau) / 18;
    c.moveTo(-8, 24);
    c.lineTo(400 * cos(a), 400 * sin(a));
    c.lineTo(400 * cos(a + 0.18), 400 * sin(a + 0.18));
  }
  c.fill();
  disc(c, -2, 6, 163, BLACK);
  ring(c, -2, 6, 152, 3, CARD);
  print(c, app, RED, 280, 7, 0);
  print(c, app, CARD, 280, -4, -9);
  star(c, 143, -118, 35, CARD);
  star(c, -156, 81, 28, CARD);
  star(c, -112, -123, 14, SUN);
  // Read the two sides of today's single down at the foot of the sleeve.
  if (!before || !after) return;
  c.fillStyle = BLACK;
  c.fillRect(-256, 170, 512, 54);
  title(c, before, -224, 207, 180, 25, CARD);
  title(c, after, 45, 207, 184, 25, CARD);
  c.fillStyle = SUN;
  c.beginPath();
  c.moveTo(-12, 180);
  c.lineTo(12, 195);
  c.lineTo(-12, 209);
  c.fill();
}
// Nested flux lines. The filings sit tangent to them and get shorter
// as they approach the two pale poles.
function attract(c, app) {
  c.fillStyle = BLUE;
  c.fillRect(-270, -240, 540, 480);
  c.fillStyle = RED;
  c.fillRect(-266, -228, 532, 149);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (let i = 0; i < 9; i++) {
      const x = 75 + i * 18;
      c.strokeStyle = i % 3 ? SUN : CARD;
      c.lineWidth = i % 3 ? 4 : 8;
      c.beginPath();
      c.ellipse(82, -13, x, x * 0.78 + 0.24 * i * i, 0.45, -1.5, 2);
      c.stroke();
    }
    c.fillStyle = BLACK;
    for (let i = 0; i < 8; i++) {
      c.save();
      c.translate(83, -80);
      c.rotate(-0.5 + i * 0.234);
      c.fillRect(-4, -130 + (i % 3) * 11, 9, 24);
      c.restore();
    }
    c.restore();
  }
  disc(c, 0, 6, 151, BLACK);
  print(c, app, CARD, 318, 6, 8);
  print(c, app, RED, 318, -3, 0);
  c.save();
  c.beginPath();
  c.rect(-157, -139, 314, 72);
  c.clip();
  print(c, app, SUN, 318, -3, 0);
  c.restore();
  star(c, -176, 120, 27, CARD);
  star(c, 172, -147, 23, CARD);
  star(c, 185, -100, 10, CARD);
}
// A setting sun, the last contour of each stripe still visible
// through the others. The fine orbit in front of the planet returns
// to its far side under the mark.
function orbit(c, app) {
  c.fillStyle = BLACK;
  c.fillRect(-270, -240, 540, 480);
  for (let i = 0; i < 36; i++) {
    const x = ((i * 199) % 487) - 244,
      y = ((i * 111) % 411) - 202;
    if (Math.hypot(x, y) > 162) disc(c, x, y, i % 5 === 0 ? 4 : 2, CARD);
  }
  disc(c, -7, -9, 161, RED);
  c.save();
  c.beginPath();
  c.arc(-7, -9, 161, 0, tau);
  c.clip();
  c.fillStyle = SUN;
  c.fillRect(-180, -184, 360, 114);
  c.fillStyle = BLACK;
  for (let i = 0; i < 13; i++) c.fillRect(-172, -63 + 18 * i, 344, 2 + i);
  c.restore();
  c.save();
  c.rotate(-0.52);
  for (const y of [64, 73]) {
    c.strokeStyle = y === 64 ? CARD : RED;
    c.lineWidth = y === 64 ? 5 : 3;
    c.beginPath();
    c.ellipse(0, 0, 253, y, 0, 0, tau);
    c.stroke();
  }
  disc(c, 237, 20, 17, SUN);
  disc(c, -210, -36, 11, RED);
  c.restore();
  disc(c, 0, 4, 122, BLACK);
  print(c, app, RED, 312, 5, 10);
  print(c, app, CARD, 312, -2, 3);
  star(c, 150, 117, 36, SUN);
  star(c, -183, -112, 23, CARD);
  star(c, 199, 86, 15, CARD);
}
// Four screens of waves, printed from the horizon towards the listener.
function pour(c, app) {
  c.fillStyle = CARD;
  c.fillRect(-270, -240, 540, 480);
  disc(c, 0, -26, 162, RED);
  for (let i = 0; i < 6; i++) {
    const ink = [SUN, '#4aafa9', BLUE, CARD, '#1f808b', BLUE][i];
    const y = 22 + 32 * i;
    c.beginPath();
    c.moveTo(-266, 228);
    for (let x = -267; x <= 284; x += 6) c.lineTo(x, y - 33 * sin((x + 90 + i * 23) * 0.022) - 0.12 * x);
    c.lineTo(281, 225);
    c.fillStyle = ink;
    c.fill();
    c.strokeStyle = CARD;
    c.lineWidth = 5;
    c.stroke();
  }
  print(c, app, BLACK, 318, 5, 4);
  print(c, app, CARD, 318, -4, -8);
  print(c, app, BLUE, 260, -7, -12);
  disc(c, -30, -53, 16, CARD);
  disc(c, -47, -25, 6, CARD);
  for (const [x, y, r] of [
    [188, -65, 10],
    [220, -94, 5],
    [-182, -49, 7],
    [199, -37, 15],
    [-209, -75, 12],
  ])
    disc(c, x, y, r, BLUE);
}
const editions = {
  pop: [pop, RED, CARD],
  attract: [attract, BLACK, SUN],
  orbit: [orbit, SUN, BLACK],
  pour: [pour, BLUE, CARD],
};
export function sleeve(c, app) {
  const [press, stock, ink] = editions[app.motion] ?? [pop, RED, CARD];
  c.save();
  c.beginPath();
  c.rect(0, 87, 512, 425);
  c.clip();
  c.translate(256, 297);
  press(c, app);
  c.restore();
  c.fillStyle = stock;
  c.fillRect(0, 0, 512, 88);
  title(c, app.name, 26, 62, 375, 43, ink);
  // The paired circles and twin grooves are the printer's sign.
  ring(c, 445, 39, 14, 5, ink);
  ring(c, 466, 39, 14, 5, ink);
  c.fillStyle = ink;
  c.fillRect(427, 63, 56, 3);
  c.fillRect(0, 82, 512, 5);
}
