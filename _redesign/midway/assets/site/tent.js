/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Striped pavilion, carved frieze and Pranav's name in raised letters.
// Coordinates are relative to the centre of the ride, in sign-painter's inches.
import { paper, wash, brush, oval, line, sin, cos, PI, TAU, place } from './paintbox.js';
import {
  ink,
  brass,
  ivory,
  oak,
  ruby,
  gold,
  velvet,
  teal,
  jewel,
  rosette,
  plume,
  flare,
  stake,
} from './gilt.js';
const ROOF = 449,
  SECTORS = 18,
  LEFT = -PI / 2;
const lane = (i) => LEFT + (PI * i) / SECTORS;
const pleat = (a) => [ROOF * sin(a), -144 + 48 * cos(a)];

function canvasRoof(c) {
  const top = -321;
  oval(c, 0, -146, ROOF, 51, '#521336', 0, oak, 3);
  for (let i = 0; i < SECTORS; i++) {
    const a = lane(i),
      b = lane(i + 1);
    const [x, y] = pleat(a),
      [X, Y] = pleat(b);
    const cloth = new Path2D();
    cloth.moveTo(0, top);
    cloth.bezierCurveTo(0.23 * x, -252, 0.69 * x, -171, x, y);
    cloth.quadraticCurveTo((x + X) / 2, (y + Y) / 2 + 2, X, Y);
    cloth.bezierCurveTo(0.69 * X, -171, 0.23 * X, -252, 0, top);
    brush(
      c,
      cloth,
      i % 2 ? velvet(c, top, 130) : wash(c, 0, top, 0, -120, '#ffb967', '#ffeaaa', '#fffadd', '#cb7846'),
      oak,
      0.82,
    );
    if (i % 2 === 0 && i > 0) {
      const ridge = new Path2D();
      ridge.moveTo(0, top);
      ridge.bezierCurveTo(0.23 * x, -252, 0.69 * x, -171, x, y);
      line(c, ridge, '#fff3b3d9', 2.8);
    }
    oval(c, (x + X) / 2, (y + Y) / 2, 3, 6, brass);
  }
  // The finial is a little globe atop a fluted cap.
  oval(c, 0, top + 3, 35, 7, gold(c, top - 4, 15), 0, oak, 1.6);
  stake(c, 0, top - 36, 5, 38);
  jewel(c, 0, top - 29, 13, '#0391a1');
  flare(c, 0, top - 45, 9.5);
}

function skirts(c) {
  const bands = [
    ['#2f1334', 31, -94],
    [gold(c, -143, 88), 25, -97],
    ['#76162f', 13, -97],
    [ivory, 1.4, -99],
  ];
  for (const [tint, width, y] of bands) {
    c.beginPath();
    c.ellipse(0, y, ROOF - 2, 43, 0, 0, PI);
    c.lineWidth = width;
    c.strokeStyle = tint;
    c.stroke();
  }
  for (let i = 0; i < SECTORS; i++) {
    const a = lane(i),
      b = lane(i + 1);
    const [x, y] = pleat(a),
      [X, Y] = pleat(b);
    const v = new Path2D();
    v.moveTo(x, y + 8);
    v.lineTo(x, y + 30);
    v.bezierCurveTo(x, y + 66, X, Y + 66, X, Y + 30);
    v.lineTo(X, Y + 8);
    v.closePath();
    brush(c, v, i % 2 ? teal(c, y, 60) : velvet(c, y, 60), oak, 3);
    const arc = new Path2D();
    arc.moveTo(x, y + 30);
    arc.bezierCurveTo(x, y + 68, X, Y + 68, X, Y + 30);
    line(c, arc, brass, 5);
    line(c, arc, ivory, 1.2);
    const mid = (x + X) * 0.5,
      V = (y + Y) * 0.5;
    if (X - x > 23) {
      const w = (X - x) * 0.23;
      oval(c, mid, V + 32, w, 16, gold(c, V + 16, 32), 0, oak, 1.5);
      oval(c, mid, V + 32, w * 0.76, 12, i % 2 ? '#a21437' : '#116075', 0, oak, 1);
      flare(c, mid, V + 32, 9);
    }
    jewel(c, x, y + 31, 5.5);
  }
}

const trim =
  'M-348 -139C-363 -148 -378 -155 -394 -152C-377 -164 -355 -173 -339 -182C-329 -197 -323 -201 -304 -201Q0 -271 304 -201C323 -201 329 -197 339 -182C355 -173 377 -164 394 -152C378 -155 363 -148 348 -139L344 -120Q320 -123 310 -110Q0 -174 -310 -110Q-320 -123 -344 -120Z';
function cartouche(c) {
  c.save();
  c.translate(0, 8);
  brush(c, trim, '#40082b', ink, 16);
  c.restore();
  line(c, trim, '#6b1f39', 25);
  line(c, trim, gold(c, -248, 155), 18);
  line(c, trim, ivory, 8);
  brush(c, trim, wash(c, 0, -236, 0, -109, '#171136', '#13295a', '#183d62', '#0a3248', '#11112b'), oak, 3.6);
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    plume(c, 320, -215, 1.04, 0.18);
    plume(c, 346, -131, 0.98, -0.14);
    rosette(c, 345, -159, 19, ruby);
    flare(c, 320, -158, 10, brass);
    c.restore();
  }
}

const BASE = -157,
  RISE = 0.000337,
  SIZE = 88,
  SPAN = 603;
function brand(c, name) {
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.font = '900 ' + SIZE + 'px Fraunces,serif';
  const chars = [...name.toUpperCase()];
  const spaces = chars.map((ch) => c.measureText(ch).width + 3);
  const width = spaces.reduce((a, b) => a + b, 0);
  const scale = SPAN / Math.max(1, width);
  let x = -SPAN / 2;
  chars.forEach((ch, i) => {
    x += spaces[i] * 0.5 * scale;
    const y = BASE + RISE * x * x;
    place(c, x, y, Math.atan(2 * x * RISE), 1, () => {
      c.scale(scale, 1);
      const print = (dy, colour, weight) => {
        if (weight) {
          c.strokeStyle = colour;
          c.lineWidth = weight;
          c.strokeText(ch, 0, dy);
        } else {
          c.fillStyle = colour;
          c.fillText(ch, 0, dy);
        }
      };
      print(5, ink, 4);
      print(3, '#be4c2d', 2.5);
      print(2, brass, 1.6);
      print(0, '#fff9ce', 1.6);
      print(0, wash(c, 0, -60, 0, 2, ivory, '#fffbd7', '#fff6bc', brass, '#e48737', ivory));
      c.save();
      c.scale(0.95, 0.96);
      print(-1, '#fff0a94c', 0.7);
      c.restore();
    });
    x += spaces[i] * 0.5 * scale;
  });
}

export function tent(sharp, name) {
  return paper(
    966,
    386,
    (c) => {
      c.translate(483, 382);
      canvasRoof(c);
      skirts(c);
      cartouche(c);
      brand(c, name);
    },
    sharp,
  );
}

// Two rows of bulbs follow the arch rather than a grid.
export function marquee() {
  const lights = [];
  for (let i = -14; i <= 14; i++) {
    const x = i * 21.4;
    lights.push([x, -243 + RISE * x * x, 3.85, i]);
    lights.push([x, -134 + RISE * x * x, 3.9, i]);
  }
  for (let i = 1; i < 47; i++) {
    const a = (TAU * i) / 94;
    lights.push([ROOF * cos(a), -96 + 43 * sin(a), 3.45, i]);
  }
  return lights;
}
