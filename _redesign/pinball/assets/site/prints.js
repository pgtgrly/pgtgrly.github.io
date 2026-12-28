/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The small printed pictures: a city at the top of each ramp, a sheet for every app on the lantern, and the letters on the drums.
import { draw } from './marks.js';
import { MIXED as TINT } from './paints.js';

const { PI, cos, sin } = Math;
const CELL = [256, 352];
const PRINTS = [2048, 1024];
const DRUM = 704; // where the row with the letters starts
export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ ';

// what the cards on the apron say
const RULES = [
  ['Three hits', 'for two more balls.', 'Stand back.'],
  ['On tour', 'Scroll to follow the ball.', 'Tap a lamp.'],
];

const hill = (c, w, y, high, colour, seed) => {
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(0, 352);
  for (let x = 0; x <= w; x += 4)
    c.lineTo(x, y - high * (0.5 + 0.5 * sin(x * 0.02 + seed) * cos(x * 0.011 + seed * 2)));
  c.lineTo(w, 352);
  c.fill();
};
const sun = (c, x, y, r) => {
  c.fillStyle = TINT.orange;
  for (let i = 0; i < 24; i += 2) {
    c.beginPath();
    c.moveTo(x, y);
    c.arc(x, y, 400, (i * PI) / 12, ((i + 1) * PI) / 12);
    c.fill();
  }
  c.fillStyle = TINT.red;
  c.beginPath();
  c.arc(x, y, r, 0, PI * 2);
  c.fill();
};
const palm = (c, x, y, high, lean) => {
  c.strokeStyle = c.fillStyle = TINT.black;
  c.lineWidth = 9;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x + lean * 0.2, y - high * 0.6, x + lean, y - high);
  c.stroke();
  for (let i = 0; i < 9; i++) {
    const a = PI + (i / 8) * PI + (i % 2) * 0.1;
    c.beginPath();
    c.moveTo(x + lean, y - high);
    c.quadraticCurveTo(
      x + lean + cos(a) * 46,
      y - high + sin(a) * 46 - 12,
      x + lean + cos(a) * 70,
      y - high + sin(a) * 30 + 34,
    );
    c.quadraticCurveTo(x + lean + cos(a) * 38, y - high + sin(a) * 34 + 4, x + lean, y - high);
    c.fill();
  }
};
// what is drawn for a place; one that is not here gets a skyline of its own
const PLACES = {
  // the observatory on the mountain over the valley
  'San Jose': (c) => {
    sun(c, 128, 150, 44);
    hill(c, 256, 240, 90, TINT.teal, 1);
    c.fillStyle = TINT.cream;
    c.beginPath();
    c.arc(176, 158, 26, PI, 0);
    c.rect(150, 158, 52, 24);
    c.fill();
    c.fillStyle = TINT.black;
    c.fillRect(172, 134, 8, 26);
    hill(c, 256, 292, 70, TINT.navy, 3.3);
  },
  Amsterdam: (c) => {
    sun(c, 60, 96, 34);
    const fronts = [TINT.red, TINT.navy, TINT.teal, TINT.black, TINT.mustard];
    fronts.forEach((colour, i) => {
      const [x, y, w] = [8 + i * 49, 128 + ((i * 37) % 44), 46];
      c.fillStyle = colour;
      c.beginPath();
      c.moveTo(x, 300);
      c.lineTo(x, y + 26);
      for (const [k, l] of [
        [0.18, 26],
        [0.18, 12],
        [0.34, 12],
        [0.34, 0],
        [0.66, 0],
        [0.66, 12],
        [0.82, 12],
        [0.82, 26],
      ])
        c.lineTo(x + w * k, y + l);
      c.lineTo(x + w, y + 26);
      c.lineTo(x + w, 300);
      c.fill();
      c.fillStyle = TINT.cream;
      for (let r = 0; r < 4; r++) for (const k of [0.2, 0.58]) c.fillRect(x + w * k, y + 38 + r * 28, 10, 17);
    });
    c.fillStyle = TINT.teal;
    c.fillRect(0, 280, 256, 72);
  },
  'Los Angeles': (c) => {
    sun(c, 150, 190, 62);
    hill(c, 256, 288, 54, TINT.navy, 2.1);
    palm(c, 70, 300, 190, 18);
    palm(c, 176, 300, 140, -14);
  },
};
const other = (c, name) => {
  let h = [...name].reduce((s, l) => (s * 31 + l.charCodeAt(0)) % 9973, 7);
  sun(c, 60 + (h % 130), 120, 40);
  for (let i = 0; i < 9; i++) {
    h = (h * 137 + 71) % 9973;
    c.fillStyle = [TINT.navy, TINT.teal, TINT.red][h % 3];
    c.fillRect(i * 30 - 6, 292 - 50 - (h % 130), 33, 300);
  }
};

const words = (c, text, y, most, size) => {
  c.font = `${size}px Chango`;
  const k = Math.min(1, most / c.measureText(text).width);
  c.save();
  c.translate(128, y);
  c.scale(k, k);
  c.fillText(text, 0, 0);
  c.restore();
};

function city(c, name) {
  c.fillStyle = TINT.mustard;
  c.fillRect(0, 0, 256, 352);
  (PLACES[name] ?? ((x) => other(x, name)))(c);
  c.fillStyle = TINT.black;
  c.fillRect(0, 296, 256, 56);
  c.fillStyle = TINT.cream;
  words(c, name, 319, 196, 32);
}

function sheet(c, app, i) {
  c.fillStyle = [TINT.mustard, TINT.teal, TINT.orange, TINT.navy, TINT.red][i % 5];
  c.fillRect(0, 0, 256, 352);
  c.fillStyle = TINT.cream;
  c.beginPath();
  c.arc(128, 146, 108, 0, PI * 2);
  c.fill();
  c.strokeStyle = TINT.black;
  c.lineWidth = 7;
  c.stroke();
  c.save();
  // the sheet is wider than its picture is drawn
  c.translate(128, 146);
  c.scale(1, 352 / 256 / (1.62 / 1.5));
  c.strokeStyle = c.fillStyle = TINT.black;
  if (app) {
    c.fillStyle = [TINT.red, TINT.orange, TINT.teal][i % 3];
    draw(c, app, 4.5, 4.5, 136);
    c.fillStyle = TINT.black;
    draw(c, app, 0, 0, 136);
  }
  c.restore();
  c.fillStyle = TINT.black;
  c.fillRect(0, 276, 256, 76);
  c.fillStyle = TINT.cream;
  words(c, app?.name ?? '', 314, 232, 38);
}

// Beyond the six physical faces, paste a new sheet on an existing
// panel. The acrylic bumper and reels read the very same cell.
export function panel(gl, texture, slot, app, pad = document.createElement('canvas')) {
  const [w, h] = CELL;
  if (pad.width !== w) pad.width = w;
  if (pad.height !== h) pad.height = h;
  const c = pad.getContext('2d');
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = c.lineCap = 'round';
  sheet(c, app, slot);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, slot * w, h, gl.RGBA, gl.UNSIGNED_BYTE, pad);
  gl.generateMipmap(gl.TEXTURE_2D);
  return pad;
}

// cities: names of places, in the order of the ramps; apps: from words.js; sides: how many sides the lantern has
export function prints(cities, apps, sides) {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = PRINTS;
  const c = canvas.getContext('2d');
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = c.lineCap = 'round';
  const cell = (i, paint) => {
    c.save();
    c.translate((i % 8) * CELL[0], Math.floor(i / 8) * CELL[1]);
    c.beginPath();
    c.rect(0, 0, ...CELL);
    c.clip();
    paint(c);
    c.restore();
  };
  cities.forEach((name, i) => cell(i, (x) => city(x, name)));
  for (let i = 0; i < sides; i++) cell(8 + i, (x) => sheet(x, apps[i % (apps.length || 1)], i));
  // the letters, one under a drum's window at a time
  c.fillStyle = '#f3e6c4';
  c.fillRect(0, DRUM, 2048, 320);
  c.fillStyle = TINT.black;
  c.font = '92px Chango';
  const step = 2048 / LETTERS.length;
  [...LETTERS].forEach((l, i) => c.fillText(l, (i + 0.5) * step, DRUM + 66, step - 8));
  // two cards for the apron
  RULES.forEach(([head, ...lines], i) => {
    const x = 250 + i * 520;
    c.fillStyle = TINT.red;
    c.font = '34px Chango';
    c.fillText(head, x, 868);
    c.fillStyle = TINT.black;
    c.font = '26px Overpass';
    lines.forEach((l, k) => c.fillText(l, x, 918 + k * 38));
    c.lineWidth = 3;
    c.strokeStyle = TINT.black;
    c.strokeRect(x - 242, 842, 484, 174);
  });
  return canvas;
}
