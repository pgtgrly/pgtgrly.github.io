/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// People seen through lit windows, by day's end: eight small shapes drawn once, for the train on the next track and for the houses of the sleeping town.
import * as T from './kit/three.min.js';

const SIZE = 256;
export const FOLK = 8;

const head = (x, px, py, r = 21) => {
  x.beginPath();
  x.ellipse(px, py, r, r * 1.18, 0, 0, 7);
  x.fill();
};
const body = (x, px, py, w = 46, h = 130) => {
  x.beginPath();
  x.moveTo(px - 12, py);
  x.bezierCurveTo(px - w, py + 12, px - w - 6, py + 50, px - w, py + h);
  x.lineTo(px + w, py + h);
  x.bezierCurveTo(px + w + 6, py + 50, px + w, py + 12, px + 12, py);
  x.fill();
};
const limb = (x, points, thick = 17) => {
  x.lineWidth = thick;
  x.beginPath();
  x.moveTo(...points[0]);
  for (const p of points.slice(1)) x.lineTo(...p);
  x.stroke();
};
const DRAW = [
  // reading, with the book held up
  (x) => {
    head(x, 96, 128);
    body(x, 92, 152);
    limb(x, [
      [128, 190],
      [160, 214],
      [176, 184],
    ]);
    x.fillStyle = 'rgb(210,190,150)';
    x.fillRect(166, 150, 44, 34);
  },
  // looking straight at you, chin in hand
  (x) => {
    head(x, 128, 140, 23);
    body(x, 128, 168, 54);
    limb(x, [
      [170, 236],
      [186, 206],
      [146, 164],
    ]);
  },
  // asleep against the side
  (x) => {
    x.save();
    x.translate(44, 160);
    x.rotate(-0.5);
    head(x, 0, 0, 22);
    x.restore();
    body(x, 74, 182, 48);
  },
  // two of them, talking
  (x) => {
    head(x, 74, 140);
    body(x, 68, 164, 42);
    head(x, 184, 134);
    body(x, 190, 158, 42);
    limb(
      x,
      [
        [152, 196],
        [132, 200],
        [118, 180],
      ],
      14,
    );
  },
  // a cup, halfway up
  (x) => {
    head(x, 150, 132);
    body(x, 154, 156);
    limb(
      x,
      [
        [118, 200],
        [92, 196],
        [104, 168],
      ],
      15,
    );
    x.fillStyle = 'rgb(230,225,210)';
    x.fillRect(94, 150, 20, 20);
  },
  // somebody small, standing on the seat
  (x) => {
    head(x, 118, 162, 24);
    body(x, 118, 190, 34);
    limb(
      x,
      [
        [88, 214],
        [70, 184],
        [66, 158],
      ],
      13,
    );
    limb(
      x,
      [
        [148, 214],
        [168, 184],
        [172, 158],
      ],
      13,
    );
  },
  // watering a plant
  (x) => {
    head(x, 72, 112);
    body(x, 70, 136, 40);
    limb(
      x,
      [
        [104, 168],
        [138, 174],
        [150, 168],
      ],
      14,
    );
    x.fillStyle = 'rgb(120,150,140)';
    x.fillRect(142, 158, 30, 24);
    x.strokeStyle = 'rgb(40,80,50)';
    for (let i = 0; i < 9; i++)
      limb(
        x,
        [
          [206, 232],
          [206 + (i - 4) * 9, 196],
          [206 + (i - 4) * 13, 184 - 12 * Math.cos((i - 4) * 0.5)],
        ],
        5,
      );
  },
  // nobody: a lamp and a chair
  (x) => {
    x.fillRect(60, 178, 14, 78);
    x.fillRect(60, 214, 56, 12);
    x.fillRect(104, 214, 12, 42);
    x.fillStyle = 'rgb(255,255,235)';
    x.beginPath();
    x.moveTo(170, 150);
    x.lineTo(198, 150);
    x.lineTo(212, 186);
    x.lineTo(156, 186);
    x.fill();
    x.fillStyle = 'rgb(20,14,10)';
    x.fillRect(181, 186, 6, 70);
  },
];

let sheet;
/* four across and two up, clear where you see past them */
export function folk() {
  if (sheet) return sheet;
  const c = document.createElement('canvas');
  c.width = SIZE * 4;
  c.height = SIZE * 2;
  const x = c.getContext('2d');
  x.lineCap = x.lineJoin = 'round';
  DRAW.forEach((draw, i) => {
    x.save();
    x.beginPath();
    x.rect((i % 4) * SIZE, (1 - (i >> 2)) * SIZE, SIZE, SIZE);
    x.clip();
    x.translate((i % 4) * SIZE, (1 - (i >> 2)) * SIZE);
    x.fillStyle = x.strokeStyle = 'rgb(20,14,10)';
    draw(x);
    x.restore();
  });
  sheet = new T.CanvasTexture(c);
  sheet.colorSpace = T.NoColorSpace;
  sheet.generateMipmaps = true;
  sheet.minFilter = T.LinearMipmapLinearFilter;
  return sheet;
}
