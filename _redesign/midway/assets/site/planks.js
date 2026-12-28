/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Mahogany stage with fan-shaped floorboards and a mirrored centre column.
import { paper, wash, brush, oval, line, sin, cos, PI, place } from './paintbox.js';
import {
  ink,
  brass,
  ivory,
  oak,
  ruby,
  gold,
  shaft,
  velvet,
  teal,
  rosette,
  plume,
  flare,
  stake,
  bar,
} from './gilt.js';

const radius = 439,
  half = 60,
  y0 = 206,
  boards = 36;
// An inlaid wheel of mahogany. Project the actual floor as one rigid
// turntable. The outer lamps belong to the stationary step around it.
const sectors = new Path2D();
for (let i = 0; i < boards; i++) {
  sectors.moveTo(0, 0);
  sectors.arc(0, 0, radius - 2, (2 * PI * i) / boards, (PI * (2 * i + 1)) / boards);
  sectors.closePath();
}
export function revolve(c, a) {
  c.save();
  c.translate(0, y0);
  c.scale(1, half / radius);
  c.rotate(-a);
  brush(c, sectors, '#ee7b352d', '#340f2d78', 1.9);
  c.restore();
}

function stage(c) {
  oval(c, 0, y0 + 43, radius, half, oak, 0, ink, 2);
  c.fillStyle = wash(c, -441, 0, 441, 0, ink, '#c34e3e', '#fc9c48', '#b43335', '#601730', ink);
  c.fillRect(-radius, y0, radius * 2, 43);
  for (const [ink, w, y] of [
    [gold(c, y0 + 10, 96), 39, y0 + 24],
    [oak, 27, y0 + 23],
    [velvet(c, y0 + 5, 75), 20, y0 + 23],
    [ivory, 2, y0 + 37],
    [brass, 1, y0 + 11],
  ]) {
    c.beginPath();
    c.ellipse(0, y, radius - 2, half, 0, 0, PI);
    c.lineWidth = w;
    c.strokeStyle = ink;
    c.stroke();
  }
  for (let i = 1; i < 36; i++) {
    const a = (PI * i) / 36;
    const x = (radius - 3) * cos(a),
      y = y0 + 24 + half * sin(a);
    if (i % 3 === 0) {
      oval(c, x, y, 14 * sin(a), 9, teal(c, y - 10, 20), 0, ivory, 2);
      flare(c, x, y, 6);
    } else oval(c, x, y, 6 * sin(a), 6, brass, 0, oak, 1);
  }
  oval(c, 0, y0, radius + 9, half + 6, '#461432', 0, brass, 1.7);
  oval(c, 0, y0, radius, half, '#7b2436');
  oval(
    c,
    0,
    y0,
    radius,
    half,
    wash(c, 0, y0 - half, 0, y0 + half, '#250629f8', '#6a204967', '#ffac4d69'),
    0,
    '#fdac3f',
    3,
  );
  oval(c, 0, y0, radius - 54, half - 8, null, 0, '#ffcf67bf', 1.5);
  oval(c, 0, y0, radius - 62, half - 9, null, 0, '#6a2428aa', 3);
}
export function deck(sharp) {
  return paper(
    942,
    202,
    (c) => {
      c.translate(471, -126);
      stage(c);
    },
    sharp,
  );
}

function mirror(c, i) {
  const x = 70 * i,
    w = 53;
  bar(
    c,
    x - w / 2,
    -54,
    w,
    210,
    wash(c, x - 20, -96, x + 41, 169, '#ee9a4c', '#8f4354', '#263064', '#116375', '#e28957'),
    brass,
    4,
    26,
  );
  bar(c, x - w / 2 + 5, -46, w - 10, 194, '#451b4080', ivory, 0.9, 23);
  line(c, 'M' + (x - 18) + ' 74l31 -58M' + (x - 17) + ' 90l34 -64', '#fed5c547', 4);
  place(c, x, 14, 0, 0.72, () => {
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d * 0.51, 0.8);
      plume(c, 0, 60, 1, -1.27);
      c.restore();
    }
    flare(c, 0, 4, 22);
  });
  rosette(c, x, -49, 12, ruby);
  rosette(c, x, 153, 12, '#48bcc6');
}
function drum(c) {
  oval(c, 4, 204, 172, 27, '#32132c91');
  bar(c, -135, -118, 270, 311, wash(c, -132, 0, 132, 0, ink, ruby, '#742042', '#cc5138', ink), ink, 3);
  for (const x of [-105, -35, 35, 105]) stake(c, x, -90, 10, 260);
  for (const i of [-1, 0, 1]) mirror(c, i);
  for (let i = 0; i < 3; i++) {
    const y = 170 + i * 15,
      w = 136 + i * 10;
    bar(c, -w, y, 2 * w, 19, shaft(c, -w, w * 2), ink, 1, 7);
    oval(c, 0, y + 15, w, 11, gold(c, y + 6, 24), 0, oak, 1.5);
    oval(c, 0, y + 9, w, 11, shaft(c, -w, w * 2), 0, ivory, 1);
  }
  bar(c, -159, -107, 318, 49, gold(c, -107, 55), ink, 1.5, 11);
  bar(
    c,
    -132,
    -88,
    264,
    260,
    wash(c, -132, 0, 132, 0, '#280926d9', '#5e133082', '#ff894611', '#271029d9'),
    null,
  );
}
export function organ(sharp) {
  return paper(
    370,
    362,
    (c) => {
      c.translate(185, 121);
      drum(c);
    },
    sharp,
  );
}

export function upright(sharp) {
  return paper(
    48,
    416,
    (c) => {
      stake(c, 24, 6, 12, 404);
      // Spiral cut by the lathe through the gilt.
      for (let i = 0; i < 26; i++) {
        const a = String(24 + 14 * i);
        line(c, 'M18 ' + a + 'l12 11', '#a84124bc', 2);
        line(c, 'M18 ' + a + 'l12 10', '#fff4c8ae', 1.4);
      }
      for (const y of [25, 380]) bar(c, 11, y, 26, 10, shaft(c, 11, 26), oak, 0.9, 5);
    },
    sharp,
  );
}
